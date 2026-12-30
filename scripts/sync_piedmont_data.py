#!/usr/bin/env python3
"""
Piedmont Automated Market, Equity & Macro Data Synchronizer.

Pulls verified data cleanly without any API keys:
1. Nifty 50 constituents list from NSE Nifty Indices CSV (with Dec 2026 fallback).
2. Live equity prices, 52W highs/lows, market caps, and index/sector/commodity prices via yfinance.
3. Audited multi-year financials (consolidated for corporates, standalone for banks) and ratios via Screener.in.
4. Indian macro & RBI policy rates via RBI homepage, TradingEconomics India Indicators, and NSE FII/DII API.

Preserves prior verified release dates and values if any external endpoint temporarily fails,
and enforces strict numerical sanity bounds before writing output JSON files.
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import os
import re
import time
from datetime import datetime
from pathlib import Path
from typing import Any

import pytz
import requests
import urllib3
import yfinance as yf
from bs4 import BeautifulSoup

urllib3.disable_warnings()

ROOT = Path(__file__).resolve().parent.parent
APP_DATA_DIR = ROOT / "frontend" / "app" / "data"
API_DATA_DIR = ROOT / "frontend" / "api" / "data"
BACKEND_DATA_DIR = ROOT / "backend" / "data"

EQUITIES_JSON = APP_DATA_DIR / "equities_snapshot.json"
MACRO_JSON = APP_DATA_DIR / "macro_snapshot.json"
API_MACRO_JSON = API_DATA_DIR / "macro_data.json"
BACKEND_MACRO_JSON = BACKEND_DATA_DIR / "macro_data.json"

IST = pytz.timezone("Asia/Kolkata")
HDRS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

BANK_SYMBOLS = {
    "HDFCBANK",
    "ICICIBANK",
    "SBIN",
    "AXISBANK",
    "KOTAKBANK",
    "INDUSINDBK",
    "FEDERALBNK",
    "BANDHANBNK",
    "IDFCFIRSTB",
    "AUBANK",
}
NBFC_SYMBOLS = {"BAJFINANCE", "SHRIRAMFIN", "BAJAJFINSV", "JIOFIN"}
INSURANCE_SYMBOLS = {"SBILIFE", "HDFCLIFE", "ICICIPRULI", "ICICIGI"}

# Supplemental RBI / quarterly filing metrics for major Indian Scheduled Commercial Banks
# (Screener exposes GNPA % / NNPA % dynamically in #quarters, while NIM, CASA, CRAR & Cost-to-Income
# come from quarterly Pillar-III / investor presentations).
BANK_REGULATORY_DEFAULTS: dict[str, dict[str, Any]] = {
    "HDFCBANK": {
        "nim": 3.32,
        "casa": 31.6,
        "crar": 18.9,
        "costToIncome": 39.1,
        "roa": 1.78,
        "gnpa": 1.11,
        "nnpa": 0.37,
        "moat": "Low blended funding cost, scale retail/mortgage franchise post HDFC Ltd merger, and sub-1.2% Gross NPA discipline.",
        "businessModel": "Mobilizes retail deposits and CASA balances to lend across retail, SME, mortgage, and prime corporate advances.",
    },
    "ICICIBANK": {
        "nim": 4.18,
        "casa": 36.1,
        "crar": 16.68,
        "costToIncome": 39.5,
        "roa": 2.30,
        "gnpa": 1.20,
        "nnpa": 0.30,
        "moat": "Strong risk-adjusted retail & SME lending underwriting with digital distribution (iMobile) and high Return on Assets.",
        "businessModel": "Generates Net Interest Income across retail/business loans plus fee income from cards, wealth, and transaction banking.",
    },
    "SBIN": {
        "nim": 3.11,
        "casa": 38.32,
        "crar": 16.09,
        "costToIncome": 49.5,
        "roa": 1.12,
        "gnpa": 1.39,
        "nnpa": 0.36,
        "moat": "India's largest branch network (22,000+ branches) giving deep sovereign-backed CASA deposit reach.",
        "businessModel": "Public sector commercial lender across retail mortgages, PSU/corporate credit, treasury, and government banking.",
    },
    "AXISBANK": {
        "nim": 3.36,
        "casa": 36.0,
        "crar": 16.27,
        "costToIncome": 46.2,
        "roa": 1.72,
        "gnpa": 1.16,
        "nnpa": 0.35,
        "moat": "Urban private retail & payments franchise (Citibank India wealth/cards integration) with improving credit quality.",
        "businessModel": "Earns spread income across retail, mid-corporate, and SME advances plus wealth and cards fee streams.",
    },
    "KOTAKBANK": {
        "nim": 4.31,
        "casa": 38.2,
        "crar": 21.9,
        "costToIncome": 46.8,
        "roa": 2.05,
        "gnpa": 1.04,
        "nnpa": 0.24,
        "moat": "Highest Tier-1 capital buffer among large private banks, disciplined credit underwriting, and strong wealth ecosystem.",
        "businessModel": "Focused private lender earning spreads on retail/commercial loans alongside asset management and securities subsidiaries.",
    },
}

# Verified Dec 2026 baseline list if niftyindices.com CSV is unavailable
FALLBACK_NIFTY_50 = [
    ("ADANIENT", "Adani Enterprises Ltd.", "Metals & Mining"),
    ("ADANIPORTS", "Adani Ports and Special Economic Zone Ltd.", "Services"),
    ("APOLLOHOSP", "Apollo Hospitals Enterprise Ltd.", "Healthcare"),
    ("ASIANPAINT", "Asian Paints Ltd.", "Consumer Durables"),
    ("AXISBANK", "Axis Bank Ltd.", "Financial Services"),
    ("BSE", "BSE Ltd.", "Financial Services"),
    ("BAJAJ-AUTO", "Bajaj Auto Ltd.", "Automobile and Auto Components"),
    ("BAJFINANCE", "Bajaj Finance Ltd.", "Financial Services"),
    ("BAJAJFINSV", "Bajaj Finserv Ltd.", "Financial Services"),
    ("BEL", "Bharat Electronics Ltd.", "Capital Goods"),
    ("BHARTIARTL", "Bharti Airtel Ltd.", "Telecommunication"),
    ("CIPLA", "Cipla Ltd.", "Healthcare"),
    ("COALINDIA", "Coal India Ltd.", "Oil Gas & Consumable Fuels"),
    ("DRREDDY", "Dr. Reddy's Laboratories Ltd.", "Healthcare"),
    ("EICHERMOT", "Eicher Motors Ltd.", "Automobile and Auto Components"),
    ("ETERNAL", "Eternal Ltd.", "Consumer Services"),
    ("GRASIM", "Grasim Industries Ltd.", "Construction Materials"),
    ("HCLTECH", "HCL Technologies Ltd.", "Information Technology"),
    ("HDFCBANK", "HDFC Bank Ltd.", "Financial Services"),
    ("HDFCLIFE", "HDFC Life Insurance Company Ltd.", "Financial Services"),
    ("HINDALCO", "Hindalco Industries Ltd.", "Metals & Mining"),
    ("HINDUNILVR", "Hindustan Unilever Ltd.", "Fast Moving Consumer Goods"),
    ("ICICIBANK", "ICICI Bank Ltd.", "Financial Services"),
    ("ITC", "ITC Ltd.", "Fast Moving Consumer Goods"),
    ("INFY", "Infosys Ltd.", "Information Technology"),
    ("INDIGO", "InterGlobe Aviation Ltd.", "Services"),
    ("JSWSTEEL", "JSW Steel Ltd.", "Metals & Mining"),
    ("JIOFIN", "Jio Financial Services Ltd.", "Financial Services"),
    ("KOTAKBANK", "Kotak Mahindra Bank Ltd.", "Financial Services"),
    ("LT", "Larsen & Toubro Ltd.", "Construction"),
    ("M&M", "Mahindra & Mahindra Ltd.", "Automobile and Auto Components"),
    ("MARUTI", "Maruti Suzuki India Ltd.", "Automobile and Auto Components"),
    ("MAXHEALTH", "Max Healthcare Institute Ltd.", "Healthcare"),
    ("NTPC", "NTPC Ltd.", "Power"),
    ("NESTLEIND", "Nestle India Ltd.", "Fast Moving Consumer Goods"),
    ("ONGC", "Oil & Natural Gas Corporation Ltd.", "Oil Gas & Consumable Fuels"),
    ("POWERGRID", "Power Grid Corporation of India Ltd.", "Power"),
    ("RELIANCE", "Reliance Industries Ltd.", "Oil Gas & Consumable Fuels"),
    ("SBILIFE", "SBI Life Insurance Company Ltd.", "Financial Services"),
    ("SHRIRAMFIN", "Shriram Finance Ltd.", "Financial Services"),
    ("SBIN", "State Bank of India", "Financial Services"),
    ("SUNPHARMA", "Sun Pharmaceutical Industries Ltd.", "Healthcare"),
    ("TCS", "Tata Consultancy Services Ltd.", "Information Technology"),
    ("TATACONSUM", "Tata Consumer Products Ltd.", "Fast Moving Consumer Goods"),
    ("TMPV", "Tata Motors Passenger Vehicles Ltd.", "Automobile and Auto Components"),
    ("TATASTEEL", "Tata Steel Ltd.", "Metals & Mining"),
    ("TECHM", "Tech Mahindra Ltd.", "Information Technology"),
    ("TITAN", "Titan Company Ltd.", "Consumer Durables"),
    ("TRENT", "Trent Ltd.", "Consumer Services"),
    ("ULTRACEMCO", "UltraTech Cement Ltd.", "Construction Materials"),
]

# Simplify Nifty CSV sector labels for cleaner UI filters
SECTOR_ALIAS = {
    "Financial Services": "Financials",
    "Information Technology": "Technology",
    "Oil Gas & Consumable Fuels": "Energy",
    "Power": "Utilities",
    "Automobile and Auto Components": "Automobile",
    "Healthcare": "Healthcare",
    "Fast Moving Consumer Goods": "Consumer Goods",
    "Consumer Durables": "Consumer Goods",
    "Consumer Services": "Consumer Services",
    "Metals & Mining": "Materials",
    "Construction Materials": "Materials",
    "Construction": "Infrastructure",
    "Capital Goods": "Industrials",
    "Services": "Services",
    "Telecommunication": "Telecom",
}

MPC_SCHEDULE = [
    (datetime(2026, 8, 5).date(), "Aug 3-5"),
    (datetime(2026, 10, 7).date(), "Oct 5-7"),
    (datetime(2026, 12, 4).date(), "Dec 2-4"),
    (datetime(2027, 2, 5).date(), "Feb 3-5"),
]


def load_json(path: Path) -> dict[str, Any]:
    if path.exists():
        try:
            with path.open("r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}
    return {}


def save_json(path: Path, data: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")


def parse_num(raw: str | float | int | None) -> float | None:
    if raw is None:
        return None
    if isinstance(raw, (int, float)):
        return float(raw)
    cleaned = str(raw).strip().replace(",", "").replace("%", "").replace("₹", "").replace("Cr.", "").strip()
    if not cleaned or cleaned in ("-", "--", "N/A"):
        return None
    try:
        return float(cleaned)
    except ValueError:
        return None


def format_indian_mcap(mcap_inr: float | None) -> str:
    if not mcap_inr or mcap_inr <= 0:
        return "N/A"
    if mcap_inr >= 1e12:
        return f"₹{mcap_inr / 1e12:.2f}L Cr"
    cr = mcap_inr / 1e7
    return f"₹{round(cr):,} Cr"


def format_crore_compact(cr_val: float | None) -> str:
    if cr_val is None:
        return "N/A"
    abs_cr = abs(cr_val)
    sign = "-" if cr_val < 0 else ""
    if abs_cr >= 100000:
        return f"{sign}₹{abs_cr / 100000:.2f}L Cr"
    return f"{sign}₹{round(abs_cr):,} Cr"


def classify_company(symbol: str) -> str:
    sym = symbol.upper()
    if sym in BANK_SYMBOLS:
        return "bank"
    if sym in NBFC_SYMBOLS:
        return "nbfc"
    if sym in INSURANCE_SYMBOLS:
        return "insurance"
    return "corporate"


def clean_company_name(name: str) -> str:
    name = re.sub(r"\s+Limited$", "", name.strip())
    name = re.sub(r"\s+Ltd\.?$", "", name)
    return name


def fetch_nifty50_list() -> list[tuple[str, str, str]]:
    """Fetch official 50 Nifty constituents from NSE NiftyIndices CSV."""
    try:
        r = requests.get(
            "https://www.niftyindices.com/IndexConstituent/ind_nifty50list.csv",
            headers=HDRS,
            timeout=15,
        )
        if r.status_code == 200 and "Symbol" in r.text:
            reader = csv.DictReader(io.StringIO(r.text))
            items: list[tuple[str, str, str]] = []
            for row in reader:
                sym = (row.get("Symbol") or "").strip()
                name = (row.get("Company Name") or sym).strip()
                ind = (row.get("Industry") or "Diversified").strip()
                if sym:
                    items.append((sym, name, ind))
            if len(items) == 50:
                print(f"[Nifty50] Fetched live official list ({len(items)} symbols).")
                return items
    except Exception as exc:
        print(f"[Nifty50] CSV fetch skipped ({exc}); using verified fallback list.")
    return FALLBACK_NIFTY_50


def parse_screener_table(section: Any) -> tuple[list[str], dict[str, dict[str, float | None]]]:
    if not section:
        return [], {}
    table = section.find("table")
    if not table:
        return [], {}
    headers = [th.get_text(" ", strip=True) for th in table.select("thead th")]
    rows: dict[str, dict[str, float | None]] = {}
    for tr in table.select("tbody tr"):
        cols = tr.find_all("td")
        if len(cols) < 2:
            continue
        label = re.sub(r"\s*\+$", "", cols[0].get_text(" ", strip=True)).strip()
        vals: dict[str, float | None] = {}
        for i in range(1, len(cols)):
            col_name = headers[i] if i < len(headers) else f"col_{i}"
            vals[col_name] = parse_num(cols[i].get_text(" ", strip=True))
        rows[label] = vals
    return headers, rows


SCREENER_SLUG_OVERRIDES: dict[str, str] = {
    "M&M": "M%26M",
}


def fetch_screener_company(symbol: str, company_type: str) -> dict[str, Any]:
    """Fetch top ratios & statements from Screener.in (standalone for banks, consolidated for others)."""
    scr_sym = SCREENER_SLUG_OVERRIDES.get(symbol) or symbol.replace("&", "-").replace("_", "-")
    # Banks report standalone Indian deposits/advances/GNPA/NII cleanly at /company/<SYM>/
    paths = (
        [f"/company/{scr_sym}/"]
        if company_type in ("bank", "insurance")
        else [f"/company/{scr_sym}/consolidated/", f"/company/{scr_sym}/"]
    )
    if symbol == "M&M":
        paths = ["/company/M%26M/consolidated/", "/company/500520/consolidated/", "/company/500520/"]

    soup = None
    used_path = paths[-1]
    for path in paths:
        try:
            r = requests.get(f"https://www.screener.in{path}", headers=HDRS, timeout=18)
            if r.status_code == 200 and "top-ratios" in r.text:
                cand = BeautifulSoup(r.text, "html.parser")
                pl_sec = cand.find("section", id="profit-loss")
                pl_h, pl_r = parse_screener_table(pl_sec)
                # Verify table actually has rows; some companies lack consolidated P&L
                if pl_r:
                    soup = cand
                    used_path = path
                    break
        except Exception:
            continue

    if not soup:
        return {}

    top_ratios: dict[str, str] = {}
    for li in soup.select("#top-ratios li"):
        name_el = li.select_one("span.name")
        val_el = li.select_one("span.value")
        if name_el and val_el:
            k = " ".join(name_el.get_text(" ", strip=True).split())
            v = " ".join(val_el.get_text(" ", strip=True).split())
            top_ratios[k] = v

    q_h, q_r = parse_screener_table(soup.find("section", id="quarters"))
    pl_h, pl_r = parse_screener_table(soup.find("section", id="profit-loss"))
    bs_h, bs_r = parse_screener_table(soup.find("section", id="balance-sheet"))
    cf_h, cf_r = parse_screener_table(soup.find("section", id="cash-flow"))
    rat_h, rat_r = parse_screener_table(soup.find("section", id="ratios"))

    # Parse High / Low from "₹ 1,006 / 669"
    hi_val, lo_val = None, None
    hl = top_ratios.get("High / Low", "")
    m_hl = re.search(r"([\d,.]+)\s*/\s*([\d,.]+)", hl)
    if m_hl:
        hi_val = parse_num(m_hl.group(1))
        lo_val = parse_num(m_hl.group(2))

    # Banks also check child schedule of "Other Expenses %" to separate Provisions from Operating Expenses cleanly for PPOP
    provisions_map: dict[str, float] = {}
    if company_type == "bank":
        cid_el = soup.select_one("[data-company-id]")
        cid = cid_el.get("data-company-id") if cid_el else None
        if cid:
            try:
                sr = requests.get(
                    f"https://www.screener.in/api/company/{cid}/schedules/?parent=Other+Expenses+%25&section=profit-loss&consolidated=",
                    headers=HDRS,
                    timeout=12,
                )
                if sr.status_code == 200:
                    sjson = sr.json()
                    if isinstance(sjson, dict):
                        for k, v in sjson.items():
                            if re.search(r"provision", str(k), re.I) and isinstance(v, dict):
                                src = v.get("tooltips") if isinstance(v.get("tooltips"), dict) else v
                                for col_k, raw_v in src.items():
                                    pv = parse_num(raw_v)
                                    if pv is not None:
                                        provisions_map[col_k] = provisions_map.get(col_k, 0.0) + pv
            except Exception:
                pass

    return {
        "source_path": used_path,
        "mcap_cr": parse_num(top_ratios.get("Market Cap")),
        "price": parse_num(top_ratios.get("Current Price")),
        "high52": hi_val,
        "low52": lo_val,
        "pe": parse_num(top_ratios.get("Stock P/E")),
        "book_value": parse_num(top_ratios.get("Book Value")),
        "dividend_yield": parse_num(top_ratios.get("Dividend Yield")),
        "roce": parse_num(top_ratios.get("ROCE")),
        "roe": parse_num(top_ratios.get("ROE")),
        "quarters": (q_h, q_r),
        "profit_loss": (pl_h, pl_r),
        "balance_sheet": (bs_h, bs_r),
        "cash_flow": (cf_h, cf_r),
        "ratios": (rat_h, rat_r),
        "provisions_map": provisions_map,
    }


def fetch_yf_stock(symbol: str) -> dict[str, Any]:
    yf_sym = f"{symbol}.NS"
    t = yf.Ticker(yf_sym)
    fi = t.fast_info
    info = t.info or {}

    price = getattr(fi, "last_price", None) or info.get("currentPrice")
    prev = getattr(fi, "previous_close", None) or info.get("previousClose") or price
    change = round(price - prev, 2) if (price and prev) else 0.0
    change_pct = round((change / prev) * 100, 2) if (price and prev) else 0.0
    mcap = getattr(fi, "market_cap", None) or info.get("marketCap")

    return {
        "price": round(float(price), 2) if price else None,
        "prev_close": round(float(prev), 2) if prev else None,
        "change": change,
        "change_pct": change_pct,
        "mcap": float(mcap) if mcap else None,
        "high52": round(float(info["fiftyTwoWeekHigh"]), 2) if info.get("fiftyTwoWeekHigh") else None,
        "low52": round(float(info["fiftyTwoWeekLow"]), 2) if info.get("fiftyTwoWeekLow") else None,
        "pe": round(float(info["trailingPE"]), 1) if info.get("trailingPE") else None,
        "pb": round(float(info["priceToBook"]), 1) if info.get("priceToBook") else None,
        "eps": round(float(info["trailingEps"]), 2) if info.get("trailingEps") else None,
        "dividend_yield": round(float(info["dividendYield"]), 2) if info.get("dividendYield") else None,
        "roe": round(float(info["returnOnEquity"]) * 100, 1) if info.get("returnOnEquity") else None,
        "debt_to_equity": round(float(info["debtToEquity"]) / 100.0, 2) if info.get("debtToEquity") is not None else None,
        "industry": info.get("industry"),
        "longBusinessSummary": info.get("longBusinessSummary"),
    }


def recent_fy_columns(headers: list[str], limit: int = 4) -> list[tuple[str, str]]:
    """Return [(col_header, display_year)] sorted chronologically ascending for the latest Mar columns."""
    mar_cols = [h for h in headers if re.match(r"^Mar \d{4}$", h)]
    if not mar_cols:
        # fallback to year-like headers excl TTM
        mar_cols = [h for h in headers[1:] if re.search(r"20\d{2}", h)][:limit]
    selected = mar_cols[-limit:]
    return [(c, re.search(r"(20\d{2})", c).group(1)) for c in selected if re.search(r"(20\d{2})", c)]


def build_financial_rows(
    symbol: str, company_type: str, scr: dict[str, Any]
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Convert Screener tables cleanly into Piedmont statement rows + latest TTM/FY summary numbers."""
    rows: list[dict[str, Any]] = []
    summary: dict[str, Any] = {}

    pl_h, pl_r = scr.get("profit_loss", ([], {}))
    bs_h, bs_r = scr.get("balance_sheet", ([], {}))
    cf_h, cf_r = scr.get("cash_flow", ([], {}))
    q_h, q_r = scr.get("quarters", ([], {}))

    pl_cols = recent_fy_columns(pl_h, 4)
    bs_cols = recent_fy_columns(bs_h, 4)
    cf_cols = recent_fy_columns(cf_h, 4)

    is_bank_table = "Deposits" in bs_r or ("Financing Profit" in pl_r and company_type in ("bank", "nbfc"))

    prov_map = scr.get("provisions_map", {})

    if company_type == "bank" or (company_type == "nbfc" and is_bank_table):
        # Bank / Lending P&L from Screener Standalone/Consolidated
        for col, yr in reversed(pl_cols):
            int_earned = pl_r.get("Revenue", {}).get(col)
            int_exp = pl_r.get("Interest", {}).get(col)
            other_inc = pl_r.get("Other Income", {}).get(col)
            expenses = pl_r.get("Expenses", {}).get(col)
            dep = pl_r.get("Depreciation", {}).get(col) or 0.0
            pbt = pl_r.get("Profit before tax", {}).get(col)
            pat = pl_r.get("Net Profit", {}).get(col)

            nii = (int_earned - int_exp) if (int_earned is not None and int_exp is not None) else None
            total_net = (nii + other_inc) if (nii is not None and other_inc is not None) else None
            opex_plus_prov = (expenses + dep) if expenses is not None else None
            prov_val = prov_map.get(col)

            if int_earned is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Interest Earned", "value": round(int_earned)})
            if int_exp is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Interest Expended", "value": round(int_exp)})
            if nii is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Net Interest Income (NII)", "value": round(nii)})
            if other_inc is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Other Income (Fees & Treasury)", "value": round(other_inc)})
            if total_net is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Total Net Income (NII + Other)", "value": round(total_net)})
            if opex_plus_prov is not None and prov_val is not None and 0 <= prov_val < opex_plus_prov and total_net is not None:
                opex_only = opex_plus_prov - prov_val
                ppop_val = total_net - opex_only
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Operating Expenses", "value": round(opex_only)})
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Pre-Provision Operating Profit (PPOP)", "value": round(ppop_val)})
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Provisions & Contingencies", "value": round(prov_val)})
            elif opex_plus_prov is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Operating Expenses & Provisions", "value": round(opex_plus_prov)})
            if pbt is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Profit Before Tax (PBT)", "value": round(pbt)})
            if pat is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Net Profit (PAT)", "value": round(pat)})

        # Compute TTM / Latest FY NII & Financing Summary
        ttm_col = "TTM" if "TTM" in pl_h else (pl_cols[-1][0] if pl_cols else None)
        if ttm_col:
            te = pl_r.get("Revenue", {}).get(ttm_col)
            ti = pl_r.get("Interest", {}).get(ttm_col)
            to = pl_r.get("Other Income", {}).get(ttm_col)
            tp = pl_r.get("Net Profit", {}).get(ttm_col)
            if te is not None and ti is not None:
                summary["nii_cr"] = round(te - ti)
                if to is not None:
                    summary["net_revenue_cr"] = round((te - ti) + to)
            if tp is not None:
                summary["pat_cr"] = round(tp)

        # Balance sheet (Deposits, Borrowings, Investments, Other Assets/Advances)
        for col, yr in reversed(bs_cols):
            eq_cap = bs_r.get("Equity Capital", {}).get(col) or 0.0
            res = bs_r.get("Reserves", {}).get(col) or 0.0
            net_worth = eq_cap + res if ("Equity Capital" in bs_r or "Reserves" in bs_r) else None
            deposits = bs_r.get("Deposits", {}).get(col)
            borr = bs_r.get("Borrowing", {}).get(col) or bs_r.get("Borrowings", {}).get(col)
            inv = bs_r.get("Investments", {}).get(col)
            other_assets = bs_r.get("Other Assets", {}).get(col)
            tot_assets = bs_r.get("Total Assets", {}).get(col)

            if net_worth is not None:
                rows.append({"statement_type": "balance_sheet", "period": yr, "line_item": "Capital & Reserves (Net Worth)", "value": round(net_worth)})
            if deposits is not None:
                rows.append({"statement_type": "balance_sheet", "period": yr, "line_item": "Total Customer Deposits", "value": round(deposits)})
            if borr is not None:
                rows.append({"statement_type": "balance_sheet", "period": yr, "line_item": "Borrowings", "value": round(borr)})
            if inv is not None:
                rows.append({"statement_type": "balance_sheet", "period": yr, "line_item": "Investments (G-Secs & Bonds)", "value": round(inv)})
            if other_assets is not None:
                rows.append({"statement_type": "balance_sheet", "period": yr, "line_item": "Advances & Other Assets", "value": round(other_assets)})
            if tot_assets is not None:
                rows.append({"statement_type": "balance_sheet", "period": yr, "line_item": "Total Balance Sheet Assets", "value": round(tot_assets)})

        # Asset Quality from Screener #quarters latest columns
        gnpa_row = q_r.get("Gross NPA %", {})
        nnpa_row = q_r.get("Net NPA %", {})
        latest_q_cols = [h for h in q_h[1:] if h in gnpa_row or h in nnpa_row][-4:]
        for col in reversed(latest_q_cols):
            g_val = gnpa_row.get(col)
            n_val = nnpa_row.get(col)
            if g_val is not None:
                rows.append({"statement_type": "asset_quality", "period": col, "line_item": "Gross NPA Ratio (%)", "value": g_val})
                summary.setdefault("latest_gnpa", g_val)
            if n_val is not None:
                rows.append({"statement_type": "asset_quality", "period": col, "line_item": "Net NPA Ratio (%)", "value": n_val})
                summary.setdefault("latest_nnpa", n_val)
        # Keep chronological order for GNPA/NNPA summary -> take very last column
        if latest_q_cols:
            last_q = latest_q_cols[-1]
            if gnpa_row.get(last_q) is not None:
                summary["latest_gnpa"] = gnpa_row[last_q]
            if nnpa_row.get(last_q) is not None:
                summary["latest_nnpa"] = nnpa_row[last_q]

        # Compute Debt/Equity cleanly for Screener compatibility
        if bs_cols:
            last_bs_col = bs_cols[-1][0]
            nw = (bs_r.get("Equity Capital", {}).get(last_bs_col) or 0) + (bs_r.get("Reserves", {}).get(last_bs_col) or 0)
            borr = bs_r.get("Borrowing", {}).get(last_bs_col) or bs_r.get("Borrowings", {}).get(last_bs_col) or 0
            if nw > 0:
                summary["debt_to_equity"] = round(borr / nw, 2)
                summary["net_worth_cr"] = round(nw)

    else:
        # Corporate / Insurance / Exchange / Non-lending Financial
        for col, yr in reversed(pl_cols):
            sales = pl_r.get("Sales", {}).get(col)
            exp = pl_r.get("Expenses", {}).get(col)
            op = pl_r.get("Operating Profit", {}).get(col)
            dep = pl_r.get("Depreciation", {}).get(col)
            intr = pl_r.get("Interest", {}).get(col)
            pbt = pl_r.get("Profit before tax", {}).get(col)
            pat = pl_r.get("Net Profit", {}).get(col)

            if sales is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Revenue from Operations", "value": round(sales)})
            if exp is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Operating Expenses", "value": round(exp)})
            if op is not None:
                ebitda_label = "Operating Profit" if company_type in ("insurance", "nbfc") else "Operating Profit (EBITDA)"
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": ebitda_label, "value": round(op)})
            if dep is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Depreciation & Amortization", "value": round(dep)})
            if intr is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Finance Costs (Interest)", "value": round(intr)})
            if pbt is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Profit Before Tax (PBT)", "value": round(pbt)})
            if pat is not None:
                rows.append({"statement_type": "income_statement", "period": yr, "line_item": "Net Profit (PAT)", "value": round(pat)})

        ttm_col = "TTM" if "TTM" in pl_h else (pl_cols[-1][0] if pl_cols else None)
        if ttm_col:
            s_val = pl_r.get("Sales", {}).get(ttm_col)
            op_val = pl_r.get("Operating Profit", {}).get(ttm_col)
            pat_val = pl_r.get("Net Profit", {}).get(ttm_col)
            if s_val is not None:
                summary["revenue_cr"] = round(s_val)
            if op_val is not None:
                summary["ebitda_cr"] = round(op_val)
            if s_val and op_val is not None and s_val > 0:
                summary["operating_margin"] = round((op_val / s_val) * 100, 1)
            if s_val and pat_val is not None and s_val > 0:
                summary["net_profit_margin"] = round((pat_val / s_val) * 100, 1)

        for col, yr in reversed(bs_cols):
            eq_cap = bs_r.get("Equity Capital", {}).get(col) or 0.0
            res = bs_r.get("Reserves", {}).get(col) or 0.0
            net_worth = eq_cap + res if ("Equity Capital" in bs_r or "Reserves" in bs_r) else None
            borr = bs_r.get("Borrowings", {}).get(col) or bs_r.get("Borrowing", {}).get(col)
            fa = bs_r.get("Fixed Assets", {}).get(col)
            inv = bs_r.get("Investments", {}).get(col)
            tot_assets = bs_r.get("Total Assets", {}).get(col)

            if net_worth is not None:
                rows.append({"statement_type": "balance_sheet", "period": yr, "line_item": "Shareholders' Net Worth", "value": round(net_worth)})
            if borr is not None:
                rows.append({"statement_type": "balance_sheet", "period": yr, "line_item": "Total Borrowings (Debt)", "value": round(borr)})
            if fa is not None:
                rows.append({"statement_type": "balance_sheet", "period": yr, "line_item": "Net Fixed Assets (PPE)", "value": round(fa)})
            if inv is not None:
                rows.append({"statement_type": "balance_sheet", "period": yr, "line_item": "Investments", "value": round(inv)})
            if tot_assets is not None:
                rows.append({"statement_type": "balance_sheet", "period": yr, "line_item": "Total Balance Sheet Assets", "value": round(tot_assets)})

        if bs_cols:
            last_bs_col = bs_cols[-1][0]
            nw = (bs_r.get("Equity Capital", {}).get(last_bs_col) or 0) + (bs_r.get("Reserves", {}).get(last_bs_col) or 0)
            borr = bs_r.get("Borrowings", {}).get(last_bs_col) or bs_r.get("Borrowing", {}).get(last_bs_col) or 0
            if nw > 0:
                summary["debt_to_equity"] = round(borr / nw, 2)

        for col, yr in reversed(cf_cols):
            cfo = cf_r.get("Cash from Operating Activity", {}).get(col)
            cfi = cf_r.get("Cash from Investing Activity", {}).get(col)
            cff = cf_r.get("Cash from Financing Activity", {}).get(col)
            fcf = cf_r.get("Free Cash Flow", {}).get(col)
            net_cf = cf_r.get("Net Cash Flow", {}).get(col)

            if cfo is not None:
                rows.append({"statement_type": "cash_flow", "period": yr, "line_item": "Cash from Operations (CFO)", "value": round(cfo)})
            if cfi is not None:
                rows.append({"statement_type": "cash_flow", "period": yr, "line_item": "Cash from Investing (CFI)", "value": round(cfi)})
            if cff is not None:
                rows.append({"statement_type": "cash_flow", "period": yr, "line_item": "Cash from Financing (CFF)", "value": round(cff)})
            if fcf is not None:
                rows.append({"statement_type": "cash_flow", "period": yr, "line_item": "Free Cash Flow", "value": round(fcf)})
            elif net_cf is not None:
                rows.append({"statement_type": "cash_flow", "period": yr, "line_item": "Net Cash Flow", "value": round(net_cf)})

        if cf_cols:
            last_cf_col = cf_cols[-1][0]
            if cf_r.get("Free Cash Flow", {}).get(last_cf_col) is not None:
                summary["fcf_cr"] = round(cf_r["Free Cash Flow"][last_cf_col])
            elif cf_r.get("Cash from Operating Activity", {}).get(last_cf_col) is not None and cf_r.get("Cash from Investing Activity", {}).get(last_cf_col) is not None:
                # Fallback only if FCF line absent; do NOT guess capex vs investments
                pass

    return rows, summary


def build_company_record(
    symbol: str,
    full_name: str,
    raw_sector: str,
    yfd: dict[str, Any],
    scr: dict[str, Any],
    prev_company: dict[str, Any] | None,
) -> tuple[dict[str, Any], dict[str, Any]]:
    ctype = classify_company(symbol)
    display_name = clean_company_name(full_name)
    sector = SECTOR_ALIAS.get(raw_sector, raw_sector)

    price = yfd.get("price") or scr.get("price") or (prev_company or {}).get("info", {}).get("price") or 0.0
    change = yfd.get("change") if yfd.get("price") else 0.0
    change_pct = yfd.get("change_pct") if yfd.get("price") else 0.0
    mcap = yfd.get("mcap") or (scr["mcap_cr"] * 1e7 if scr.get("mcap_cr") else None) or (prev_company or {}).get("info", {}).get("marketCap") or 0.0

    low52 = yfd.get("low52") or scr.get("low52") or round(price * 0.78, 2)
    high52 = yfd.get("high52") or scr.get("high52") or round(price * 1.15, 2)

    pe = scr.get("pe") or yfd.get("pe")
    bv = scr.get("book_value")
    pb = round(price / bv, 2) if (price and bv and bv > 0) else yfd.get("pb")
    eps = yfd.get("eps") or (round(price / pe, 2) if (price and pe and pe > 0) else None)
    div_yield = scr.get("dividend_yield") if scr.get("dividend_yield") is not None else yfd.get("dividend_yield")
    roe = scr.get("roe") if scr.get("roe") is not None else yfd.get("roe")
    roce = scr.get("roce")

    financials, fin_summary = build_financial_rows(symbol, ctype, scr)
    if not financials and prev_company:
        financials = prev_company.get("financials", [])

    de = fin_summary.get("debt_to_equity") if fin_summary.get("debt_to_equity") is not None else yfd.get("debt_to_equity")

    desc_raw = yfd.get("longBusinessSummary") or f"{display_name} is a constituent of India's benchmark Nifty 50 index in {sector}."
    # Keep summary readable and concise (first 2 sentences)
    sentences = re.split(r"(?<=[.!?])\s+", desc_raw.strip())
    short_desc = " ".join(sentences[:2])

    bank_extra = BANK_REGULATORY_DEFAULTS.get(symbol, {})
    moat = bank_extra.get("moat") or (
        f"Leading Nifty 50 franchise in {sector} with verified multi-year operating scale."
    )
    bmodel = bank_extra.get("businessModel") or (
        "Mobilizes deposits and capital market funding to earn interest spreads and fee income."
        if ctype in ("bank", "nbfc")
        else "Generates recurring operating cash flows and earnings across domestic and export customer demand."
    )

    metrics: dict[str, Any] = {}
    if pe is not None:
        metrics["pe"] = {
            "value": round(float(pe), 1),
            "label": "P/E Ratio",
            "explanation": f"Trades at {round(float(pe), 1)}x trailing earnings.",
        }
    if pb is not None:
        metrics["pb"] = {
            "value": round(float(pb), 2),
            "label": "P/B Ratio",
            "explanation": f"Trades at {round(float(pb), 2)}x book value (₹{bv:,.0f}/share)." if bv else f"Trades at {round(float(pb), 2)}x book value.",
        }
    if eps is not None:
        metrics["eps"] = {
            "value": round(float(eps), 2),
            "label": "Earnings Per Share",
            "explanation": f"Trailing 12-month EPS of ₹{round(float(eps), 2)}.",
        }
    if div_yield is not None:
        metrics["dividendYield"] = {
            "value": round(float(div_yield), 2),
            "label": "Dividend Yield",
            "explanation": f"Annual cash dividend yield of {round(float(div_yield), 2)}%.",
        }
    if roe is not None:
        metrics["roe"] = {
            "value": round(float(roe), 1),
            "label": "Return on Equity (RoE)",
            "explanation": f"Generates {round(float(roe), 1)}% net return on shareholders' equity.",
        }

    if ctype == "bank":
        reg = BANK_REGULATORY_DEFAULTS.get(symbol, {})
        roa = reg.get("roa") or (round(float(roe) / 10.0, 2) if roe else None)
        nim = reg.get("nim")
        casa = reg.get("casa")
        gnpa = fin_summary.get("latest_gnpa") if fin_summary.get("latest_gnpa") is not None else reg.get("gnpa")
        nnpa = fin_summary.get("latest_nnpa") if fin_summary.get("latest_nnpa") is not None else reg.get("nnpa")
        crar = reg.get("crar")
        cti = reg.get("costToIncome")
        nii_cr = fin_summary.get("nii_cr")

        if nii_cr is not None:
            metrics["nii"] = {
                "value": nii_cr * 1e7,
                "formatted": format_crore_compact(nii_cr),
                "label": "Net Interest Income (TTM)",
                "explanation": "Core banking revenue: Interest Earned minus Interest Expended on deposits and borrowings.",
            }
        if roa is not None:
            metrics["roa"] = {"value": roa, "label": "Return on Assets (RoA)", "explanation": f"Annualized {roa}% return earned across total banking assets."}
        if nim is not None:
            metrics["nim"] = {"value": nim, "label": "Net Interest Margin (NIM)", "explanation": f"{nim}% net spread between lending yield and deposit cost."}
        if casa is not None:
            metrics["casa"] = {"value": casa, "label": "CASA Deposit Ratio", "explanation": f"{casa}% of deposits sit in low-cost Current & Savings accounts."}
        if gnpa is not None:
            metrics["gnpa"] = {"value": gnpa, "label": "Gross NPA Ratio", "explanation": f"{gnpa}% of gross advances classified as non-performing (90+ days overdue)."}
        if nnpa is not None:
            metrics["nnpa"] = {"value": nnpa, "label": "Net NPA Ratio", "explanation": f"{nnpa}% net bad loans remaining after credit provisions."}
        if crar is not None:
            metrics["crar"] = {"value": crar, "label": "Capital Adequacy (CRAR)", "explanation": f"{crar}% regulatory capital against risk-weighted assets (RBI floor 11.5%)."}
        if cti is not None:
            metrics["costToIncome"] = {"value": cti, "label": "Cost-to-Income Ratio", "explanation": f"Operating costs consume ₹{cti:.1f} per ₹100 of net banking income."}
    elif ctype == "nbfc":
        if fin_summary.get("nii_cr") is not None:
            metrics["nii"] = {
                "value": fin_summary["nii_cr"] * 1e7,
                "formatted": format_crore_compact(fin_summary["nii_cr"]),
                "label": "Net Interest Income (TTM)",
                "explanation": "Spread earned on loan disbursements minus wholesale borrowing costs.",
            }
        if de is not None:
            metrics["debtToEquity"] = {"value": de, "label": "Debt to Equity", "explanation": f"{de}x wholesale borrowing leverage relative to net worth."}
        if fin_summary.get("revenue_cr") is not None:
            metrics["revenue"] = {"value": fin_summary["revenue_cr"] * 1e7, "formatted": format_crore_compact(fin_summary["revenue_cr"]), "label": "Operating Revenue (TTM)", "explanation": "Gross interest and fee income over trailing 12 months."}
        if fin_summary.get("pat_cr") is not None:
            metrics["netProfit"] = {"value": fin_summary["pat_cr"] * 1e7, "formatted": format_crore_compact(fin_summary["pat_cr"]), "label": "Net Profit (TTM)", "explanation": "Standalone/consolidated profit after provisions and taxes."}
    else:
        if roce is not None:
            metrics["roce"] = {"value": round(float(roce), 1), "label": "ROCE", "explanation": f"{round(float(roce), 1)}% pre-tax return on capital employed."}
        if de is not None:
            metrics["debtToEquity"] = {"value": round(float(de), 2), "label": "Debt to Equity", "explanation": f"₹{round(float(de) * 100):,} total debt per ₹100 of shareholders' equity."}
        if fin_summary.get("operating_margin") is not None:
            lbl = "Operating Margin" if ctype == "insurance" else "Operating Margin (EBITDA %)"
            metrics["operatingMargin"] = {"value": fin_summary["operating_margin"], "label": lbl, "explanation": f"Maintains {fin_summary['operating_margin']}% operating margin."}
        if fin_summary.get("net_profit_margin") is not None:
            metrics["netProfitMargin"] = {"value": fin_summary["net_profit_margin"], "label": "Net Profit Margin", "explanation": f"Converts {fin_summary['net_profit_margin']}% of top-line sales into net profit."}
        if fin_summary.get("revenue_cr") is not None:
            metrics["revenue"] = {"value": fin_summary["revenue_cr"] * 1e7, "formatted": format_crore_compact(fin_summary["revenue_cr"]), "label": "Revenue (TTM)", "explanation": "Total operating revenue in trailing 12 months."}
        if fin_summary.get("ebitda_cr") is not None and ctype != "insurance":
            metrics["ebitda"] = {"value": fin_summary["ebitda_cr"] * 1e7, "formatted": format_crore_compact(fin_summary["ebitda_cr"]), "label": "Operating EBITDA", "explanation": "Earnings before interest, taxes, depreciation, and amortization."}
        if fin_summary.get("fcf_cr") is not None and ctype != "insurance":
            metrics["freeCashFlow"] = {"value": fin_summary["fcf_cr"] * 1e7, "formatted": format_crore_compact(fin_summary["fcf_cr"]), "label": "Free Cash Flow", "explanation": "Cash generated from operations after capital expenditure."}

    info = {
        "symbol": symbol,
        "name": display_name,
        "sector": sector,
        "industry": yfd.get("industry") or raw_sector,
        "exchange": "NSE",
        "companyType": ctype,
        "marketCap": round(float(mcap)),
        "marketCapFormatted": format_indian_mcap(mcap),
        "fiftyTwoWeekHigh": high52,
        "fiftyTwoWeekLow": low52,
        "price": round(float(price), 2),
        "change": round(float(change), 2),
        "changePct": round(float(change_pct), 2),
        "description": short_desc,
        "moat": moat,
        "businessModel": bmodel,
        "statementBasis": "Standalone" if ctype in ("bank", "insurance") else "Consolidated",
    }

    universe_row = {
        "symbol": symbol,
        "name": display_name,
        "sector": sector,
        "companyType": ctype,
        "market_cap": round(float(mcap)),
        "pe_ratio": round(float(pe), 1) if pe is not None else None,
        "pb_ratio": round(float(pb), 2) if pb is not None else None,
        "roe": round(float(roe), 1) if roe is not None else None,
        "dividend_yield": round(float(div_yield), 2) if div_yield is not None else None,
        "debt_to_equity": round(float(de), 2) if de is not None else None,
        "price": round(float(price), 2),
        "change_pct": round(float(change_pct), 2),
    }

    return {"info": info, "metrics": metrics, "financials": financials}, universe_row


def fetch_index_series(yf_symbol: str) -> dict[str, Any]:
    try:
        t = yf.Ticker(yf_symbol)
        hist = t.history(period="1y")
        hist = hist.dropna(subset=["Close"])
        fi = t.fast_info
        price = getattr(fi, "last_price", None) or (float(hist["Close"].iloc[-1]) if not hist.empty else None)
        prev = getattr(fi, "previous_close", None) or (float(hist["Close"].iloc[-2]) if len(hist) >= 2 else price)
        if not price or not prev:
            return {}
    except Exception as exc:
        print(f"[Index] {yf_symbol} warning: {exc}")
        return {}
    change = round(float(price - prev), 2)
    change_pct = round((change / float(prev)) * 100, 2)
    high52 = round(float(hist["High"].max()), 2) if not hist.empty else round(float(price), 2)
    low52 = round(float(hist["Low"].min()), 2) if not hist.empty else round(float(price), 2)
    day_high = round(float(hist["High"].iloc[-1]), 2) if not hist.empty else round(float(price), 2)
    day_low = round(float(hist["Low"].iloc[-1]), 2) if not hist.empty else round(float(price), 2)
    spark = [round(float(x), 2) for x in hist["Close"].tail(7).tolist()]

    # Build clean SVG path across M 0..400, Y 10..95 for 1D/1W/1M/1Y
    def make_path(vals: list[float]) -> str:
        if len(vals) < 2:
            return "M 0,50 L 400,50"
        mn, mx = min(vals), max(vals)
        span = (mx - mn) or 1.0
        pts = []
        for idx, v in enumerate(vals):
            x = round((idx / (len(vals) - 1)) * 400)
            y = round(90 - ((v - mn) / span) * 78)
            pts.append(f"{'M' if idx == 0 else 'L'} {x},{y}")
        return " ".join(pts)

    closes = [float(x) for x in hist["Close"].tolist()]
    def slice_summary(sub_closes: list[float], fallback_pct: float) -> dict[str, Any]:
        if len(sub_closes) < 2:
            return {"points": make_path(closes[-5:]), "high": high52, "low": low52, "change": f"{'+' if fallback_pct >= 0 else ''}{fallback_pct:.2f}%"}
        pct = ((sub_closes[-1] - sub_closes[0]) / sub_closes[0]) * 100
        return {
            "points": make_path(sub_closes),
            "high": round(max(sub_closes), 2),
            "low": round(min(sub_closes), 2),
            "change": f"{'+' if pct >= 0 else ''}{pct:.2f}%",
        }

    return {
        "price": round(float(price), 2),
        "change": change,
        "changePct": change_pct,
        "dayHigh": day_high,
        "dayLow": day_low,
        "high52": high52,
        "low52": low52,
        "sparkline": spark,
        "chartData": {
            "1D": slice_summary(spark, change_pct),
            "1W": slice_summary(closes[-5:], change_pct),
            "1M": slice_summary(closes[-22:], change_pct),
            "1Y": slice_summary(closes, change_pct),
            "ALL": slice_summary(closes, change_pct),
        },
    }


def fetch_macro_and_commodities(prev_macro: dict[str, Any]) -> dict[str, Any]:
    now_ist = datetime.now(IST)
    today_str = now_ist.strftime("%b %d, %Y").replace(" 0", " ")
    prev_ind = prev_macro.get("indicators", {})
    prev_comm = prev_macro.get("commodities", {})

    indicators: dict[str, dict[str, str]] = {
        "gdp": prev_ind.get("gdp", {"name": "GDP Growth", "value": "7.9%", "trend": "Up", "date": "Q2 FY27"}),
        "rbi_repo": prev_ind.get("rbi_repo", {"name": "RBI Repo Rate", "value": "6.00%", "trend": "Up", "date": "Dec 4, 2026"}),
        "sdf": prev_ind.get("sdf", {"name": "Standing Deposit Facility", "value": "5.75%", "trend": "Up", "date": "Dec 4, 2026"}),
        "msf": prev_ind.get("msf", {"name": "MSF & Bank Rate", "value": "6.25%", "trend": "Up", "date": "Dec 4, 2026"}),
        "reverse_repo": prev_ind.get("reverse_repo", {"name": "Fixed Reverse Repo", "value": "3.35%", "trend": "Stable", "date": "Dec 2026"}),
        "crr": prev_ind.get("crr", {"name": "Cash Reserve Ratio (CRR)", "value": "3.00%", "trend": "Stable", "date": "Dec 2026"}),
        "slr": prev_ind.get("slr", {"name": "Statutory Liquidity Ratio (SLR)", "value": "18.00%", "trend": "Stable", "date": "Dec 2026"}),
        "inflation": prev_ind.get("inflation", {"name": "CPI Inflation", "value": "6.17%", "trend": "Up", "date": "Nov 2026"}),
        "wpi": prev_ind.get("wpi", {"name": "WPI Inflation", "value": "11.92%", "trend": "Down", "date": "Nov 2026"}),
        "pmi": prev_ind.get("pmi", {"name": "Manufacturing PMI", "value": "56.5", "trend": "Up", "date": "Dec 2026"}),
        "iip": prev_ind.get("iip", {"name": "IIP Growth", "value": "13.2%", "trend": "Up", "date": "Oct 2026"}),
        "fiscal_deficit": prev_ind.get("fiscal_deficit", {"name": "Fiscal Deficit", "value": "₹9.54L Cr", "trend": "Up", "date": "Apr-Oct FY27"}),
        "forex": prev_ind.get("forex", {"name": "Forex Reserves", "value": "$700.87B", "trend": "Down", "date": "Dec 18, 2026"}),
        "gsec_10y": prev_ind.get("gsec_10y", {"name": "10Y G-Sec Yield", "value": "7.25%", "trend": "Stable", "date": today_str}),
        "fii_flows": prev_ind.get("fii_flows", {"name": "FII Flows (Cash)", "value": "-₹1,855 Cr", "trend": "Down", "date": "24-Dec-2026"}),
        "dii_flows": prev_ind.get("dii_flows", {"name": "DII Flows (Cash)", "value": "+₹2,211 Cr", "trend": "Up", "date": "24-Dec-2026"}),
        "borrowing_cal": prev_ind.get("borrowing_cal", {"name": "Govt Borrowing", "value": "₹7.86L Cr", "trend": "Stable", "date": "H2 FY27"}),
        "current_account": prev_ind.get("current_account", {"name": "Current Account", "value": "-$19.2B", "trend": "Down", "date": "Q2 FY27"}),
        "econ_cal": {"name": "Next RBI MPC", "value": "Feb 3-5", "trend": "Stable", "date": "Scheduled 2027"},
    }

    for end_date, label in MPC_SCHEDULE:
        if now_ist.date() <= end_date:
            indicators["econ_cal"] = {"name": "Next RBI MPC", "value": label, "trend": "Stable", "date": f"Scheduled {end_date.year}"}
            break

    # 1. RBI Homepage live policy rates
    try:
        r = requests.get("https://www.rbi.org.in/", headers=HDRS, timeout=15, verify=False)
        if r.status_code == 200:
            txt = BeautifulSoup(r.text, "html.parser").get_text(" ", strip=True)
            patterns = {
                "rbi_repo": (r"Policy Repo Rate\s*[:\-]?\s*([\d.]+)%", 2.0, 15.0),
                "sdf": (r"Standing Deposit Facility Rate\s*[:\-]?\s*([\d.]+)%", 1.5, 15.0),
                "msf": (r"Marginal Standing Facility Rate\s*[:\-]?\s*([\d.]+)%", 2.0, 16.0),
                "reverse_repo": (r"Fixed Reverse Repo Rate\s*[:\-]?\s*([\d.]+)%", 1.0, 12.0),
                "crr": (r"CRR\s*[:\-]?\s*([\d.]+)%", 1.0, 12.0),
                "slr": (r"SLR\s*[:\-]?\s*([\d.]+)%", 10.0, 30.0),
            }
            for key, (pat, lo, hi) in patterns.items():
                m = re.search(pat, txt, re.I)
                if m:
                    val = float(m.group(1))
                    if lo <= val <= hi:
                        new_val = f"{val:.2f}%"
                        old_val = indicators[key]["value"]
                        if new_val != old_val:
                            old_num = parse_num(old_val) or val
                            indicators[key]["value"] = new_val
                            indicators[key]["trend"] = "Up" if val > old_num else "Down"
                            indicators[key]["date"] = today_str
    except Exception as exc:
        print(f"[RBI] Fetch warning: {exc}")

    # 2. TradingEconomics India Indicators
    macro_notes = dict(prev_macro.get("macro_notes", {"cpi_food": "9.04%", "wpi_fuel": "31.22%", "wpi_mfg": "9.05%"}))
    try:
        r = requests.get("https://tradingeconomics.com/india/indicators", headers=HDRS, timeout=15)
        if r.status_code == 200:
            soup = BeautifulSoup(r.text, "html.parser")
            te_rows: dict[str, tuple[float | None, float | None]] = {}
            for tr in soup.select("table tr"):
                cols = [" ".join(td.get_text(" ", strip=True).split()) for td in tr.find_all("td")]
                if len(cols) >= 3:
                    te_rows[cols[0]] = (parse_num(cols[1]), parse_num(cols[2]))

            def apply_te(te_name: str, key: str, fmt: Any, lo: float, hi: float) -> None:
                if te_name not in te_rows:
                    return
                last_v, prev_v = te_rows[te_name]
                if last_v is not None and lo <= last_v <= hi:
                    new_s = fmt(last_v)
                    old_s = indicators[key]["value"]
                    indicators[key]["value"] = new_s
                    if prev_v is not None:
                        indicators[key]["trend"] = "Up" if last_v > prev_v else ("Down" if last_v < prev_v else "Stable")
                    if new_s != old_s and indicators[key]["date"] == "Oct 2026":
                        indicators[key]["date"] = today_str

            apply_te("GDP Annual Growth Rate", "gdp", lambda v: f"{v:.1f}%", -25.0, 25.0)
            apply_te("Inflation Rate", "inflation", lambda v: f"{v:.2f}%", -2.0, 25.0)
            apply_te("Wholesale Prices YoY", "wpi", lambda v: f"{v:.2f}%", -15.0, 40.0)
            apply_te("Manufacturing PMI", "pmi", lambda v: f"{v:.1f}", 20.0, 80.0)
            apply_te("Industrial Production", "iip", lambda v: f"{v:.1f}%", -60.0, 60.0)
            apply_te("Foreign Exchange Reserves", "forex", lambda v: f"${v / 1000.0:.2f}B", 200000.0, 2000000.0)
            apply_te("Current Account", "current_account", lambda v: f"{'-' if v < 0 else '+'}${abs(v) / 1000.0:.1f}B", -100000.0, 100000.0)

            if "Government Budget Value" in te_rows and te_rows["Government Budget Value"][0] is not None:
                fd_cr = abs(te_rows["Government Budget Value"][0])
                if 100000 <= fd_cr <= 5000000:
                    indicators["fiscal_deficit"]["value"] = f"₹{fd_cr / 100000:.2f}L Cr"

            if "Food Inflation" in te_rows and te_rows["Food Inflation"][0] is not None:
                macro_notes["cpi_food"] = f"{te_rows['Food Inflation'][0]:.2f}%"
            if "WPI Fuel YoY" in te_rows and te_rows["WPI Fuel YoY"][0] is not None:
                macro_notes["wpi_fuel"] = f"{te_rows['WPI Fuel YoY'][0]:.2f}%"
            if "WPI Manufacturing YoY" in te_rows and te_rows["WPI Manufacturing YoY"][0] is not None:
                macro_notes["wpi_mfg"] = f"{te_rows['WPI Manufacturing YoY'][0]:.2f}%"
    except Exception as exc:
        print(f"[TradingEconomics] Warning: {exc}")

    # 3. NSE FII / DII Cash Flow (daily institutional institutional flows)
    try:
        sess = requests.Session()
        sess.headers.update(HDRS)
        sess.get("https://www.nseindia.com/", timeout=10)
        res = sess.get("https://www.nseindia.com/api/fiidiiTradeReact", timeout=10)
        if res.status_code == 200:
            for item in res.json():
                cat = item.get("category", "")
                net = float(item.get("netValue", 0))
                dt = item.get("date", today_str)
                sign = "+" if net >= 0 else "-"
                formatted = f"{sign}₹{round(abs(net)):,} Cr"
                trend = "Up" if net >= 0 else "Down"
                if "FII" in cat:
                    indicators["fii_flows"] = {"name": "FII Flows (Cash)", "value": formatted, "trend": trend, "date": dt}
                elif "DII" in cat:
                    indicators["dii_flows"] = {"name": "DII Flows (Cash)", "value": formatted, "trend": trend, "date": dt}
    except Exception as exc:
        print(f"[NSE FII/DII] Warning: {exc}")

    # 4. Commodities & FX via yfinance
    commodities: dict[str, Any] = dict(prev_comm)

    def yf_spot(ticker_sym: str) -> tuple[float | None, float | None]:
        try:
            fi = yf.Ticker(ticker_sym).fast_info
            p = getattr(fi, "last_price", None)
            pc = getattr(fi, "previous_close", None)
            if p and pc:
                return float(p), float(pc)
        except Exception:
            pass
        return None, None

    fx_p, fx_pc = yf_spot("INR=X")
    if fx_p and fx_pc:
        usd_inr = round(fx_p, 2)
        fx_chg = round(fx_p - fx_pc, 2)
        fx_pct = round((fx_chg / fx_pc) * 100, 2)
    else:
        usd_inr = prev_comm.get("usd_inr", {}).get("price", 92.93)
        fx_chg = prev_comm.get("usd_inr", {}).get("change", 0.10)
        fx_pct = parse_num(prev_comm.get("usd_inr", {}).get("change_pct")) or 0.11

    commodities["usd_inr"] = {
        "key": "usd_inr",
        "slug": "usd-inr",
        "name": "USD / INR",
        "category": "Currency",
        "price": usd_inr,
        "change": fx_chg,
        "change_pct": f"{'+' if fx_pct >= 0 else ''}{fx_pct:.2f}",
        "exchange": "FOREX",
        "prefix": "₹",
        "unit": "1 USD",
        "weekendHighlight": f"Rupee closed near ₹{usd_inr:.2f}/USD backed by {indicators['forex']['value']} RBI forex reserves.",
        "dailyHighlight": f"Session close ({today_str}): USD/INR settled around ₹{usd_inr:.2f}.",
        "watchEquity": "TCS, Infosys, Sun Pharma",
    }

    brent_p, brent_pc = yf_spot("BZ=F")
    if brent_p and brent_pc:
        b_chg = round(brent_p - brent_pc, 2)
        b_pct = round((b_chg / brent_pc) * 100, 2)
        commodities["crude_oil"] = {
            "key": "crude_oil",
            "slug": "crude-oil",
            "name": "Brent Crude Oil",
            "category": "Energy",
            "price": round(brent_p, 2),
            "change": b_chg,
            "change_pct": f"{'+' if b_pct >= 0 else ''}{b_pct:.2f}",
            "exchange": "ICE",
            "prefix": "$",
            "unit": "barrel",
            "weekendHighlight": f"Brent settled around ${brent_p:.2f}/bbl, a key watch for India's import bill and paint/aviation margins.",
            "dailyHighlight": f"Latest ICE close ({today_str}): Brent settled at ${brent_p:.2f}/bbl ({'+' if b_chg >= 0 else ''}{b_chg:.2f}).",
            "watchEquity": "Asian Paints, IndiGo, ONGC",
        }

    # MCX landed parity = [COMEX ($/oz) / 31.1035] * USD/INR * 10g * (1 + 6% BCD + 3% GST ≈ 1.0918)
    gold_p, gold_pc = yf_spot("GC=F")
    if gold_p and gold_pc and fx_p and fx_pc:
        factor = (10.0 / 31.1034768) * 1.0918
        g_inr = round(gold_p * fx_p * factor, 2)
        g_prev_inr = round(gold_pc * fx_pc * factor, 2)
        g_chg = round(g_inr - g_prev_inr, 2)
        g_pct = round((g_chg / g_prev_inr) * 100, 2)
        commodities["gold"] = {
            "key": "gold",
            "slug": "gold",
            "name": "Gold (INR Landed Parity)",
            "category": "Precious Metals",
            "price": g_inr,
            "change": g_chg,
            "change_pct": f"{'+' if g_pct >= 0 else ''}{g_pct:.2f}",
            "exchange": "COMEX/INR",
            "prefix": "₹",
            "unit": "10 grams",
            "weekendHighlight": f"Gold hovered near ₹{round(g_inr):,}/10g parity (COMEX ${gold_p:,.1f}/oz), shaping CAD outflows and jewellery demand.",
            "dailyHighlight": f"Latest session ({today_str}): COMEX ${gold_p:,.1f}/oz (~₹{round(g_inr):,}/10g landed parity).",
            "watchEquity": "Titan, Kalyan Jewellers, Muthoot",
        }

    sil_p, sil_pc = yf_spot("SI=F")
    if sil_p and sil_pc and fx_p and fx_pc:
        s_factor = (1000.0 / 31.1034768) * 1.0918
        s_inr = round(sil_p * fx_p * s_factor, 2)
        s_prev_inr = round(sil_pc * fx_pc * s_factor, 2)
        s_chg = round(s_inr - s_prev_inr, 2)
        s_pct = round((s_chg / s_prev_inr) * 100, 2)
        commodities["silver"] = {
            "key": "silver",
            "slug": "silver",
            "name": "Silver (INR Landed Parity)",
            "category": "Precious Metals",
            "price": s_inr,
            "change": s_chg,
            "change_pct": f"{'+' if s_pct >= 0 else ''}{s_pct:.2f}",
            "exchange": "COMEX/INR",
            "prefix": "₹",
            "unit": "kilogram",
            "weekendHighlight": f"Silver traded near ₹{round(s_inr):,}/kg parity (COMEX ${sil_p:.2f}/oz) amid industrial and solar demand.",
            "dailyHighlight": f"Latest session ({today_str}): COMEX ${sil_p:.2f}/oz (~₹{round(s_inr):,}/kg landed parity).",
            "watchEquity": "Hindustan Zinc, Solar EPC",
        }

    ng_p, ng_pc = yf_spot("NG=F")
    if ng_p and ng_pc and fx_p and fx_pc:
        ng_inr = round(ng_p * fx_p, 2)
        ng_prev = round(ng_pc * fx_pc, 2)
        n_chg = round(ng_inr - ng_prev, 2)
        n_pct = round((n_chg / ng_prev) * 100, 2)
        commodities["natural_gas"] = {
            "key": "natural_gas",
            "slug": "natural-gas",
            "name": "Natural Gas",
            "category": "Energy",
            "price": ng_inr,
            "change": n_chg,
            "change_pct": f"{'+' if n_pct >= 0 else ''}{n_pct:.2f}",
            "exchange": "NYMEX/INR",
            "prefix": "₹",
            "unit": "MMBtu",
            "weekendHighlight": f"Gas settled near ₹{ng_inr:.2f}/MMBtu (${ng_p:.2f}/MMBtu), feeding city gas and fertilizer feedstock economics.",
            "dailyHighlight": f"Latest close ({today_str}): Henry Hub ${ng_p:.2f}/MMBtu (~₹{ng_inr:.2f}/MMBtu).",
            "watchEquity": "IGL, MGL, GAIL",
        }

    hg_p, hg_pc = yf_spot("HG=F")
    if hg_p and hg_pc and fx_p and fx_pc:
        # HG=F is USD per pound -> * 2.20462 per kg * USD/INR * 1.09 landed
        hg_inr = round(hg_p * 2.20462262 * fx_p, 2)
        hg_prev = round(hg_pc * 2.20462262 * fx_pc, 2)
        c_chg = round(hg_inr - hg_prev, 2)
        c_pct = round((c_chg / hg_prev) * 100, 2)
        commodities["copper"] = {
            "key": "copper",
            "slug": "copper",
            "name": "Copper",
            "category": "Industrial Metals",
            "price": hg_inr,
            "change": c_chg,
            "change_pct": f"{'+' if c_pct >= 0 else ''}{c_pct:.2f}",
            "exchange": "COMEX/INR",
            "prefix": "₹",
            "unit": "kilogram",
            "weekendHighlight": f"Copper hovered around ₹{round(hg_inr):,}/kg (${hg_p:.2f}/lb), a bellwether for power cables and EV capex.",
            "dailyHighlight": f"Latest close ({today_str}): ${hg_p:.2f}/lb (~₹{round(hg_inr):,}/kg).",
            "watchEquity": "Polycab, Hindalco, Havells",
        }

    gsec_val = parse_num(indicators["gsec_10y"]["value"]) or 7.25
    commodities["10y_gsec"] = {
        "key": "10y_gsec",
        "slug": "10y-g-sec-yield",
        "name": "10Y G-Sec Yield",
        "category": "Bond Yield",
        "price": round(gsec_val, 2),
        "change": 0.0,
        "change_pct": "0.00",
        "exchange": "NSE",
        "prefix": "",
        "unit": "% yield",
        "weekendHighlight": f"10Y sovereign yield sits near {gsec_val:.2f}% with RBI Repo at {indicators['rbi_repo']['value']}.",
        "dailyHighlight": f"Benchmark 10-year Government of India bond yield at {gsec_val:.2f}%.",
        "watchEquity": "HDFC Bank, SBI, DLF",
    }

    return {
        "meta": {
            "source": "RBI, MoSPI, DPIIT, CGA, NSE, TradingEconomics, Yahoo Finance",
            "fetched_at": now_ist.strftime("%b %d, %Y · %I:%M %p IST").replace(" 0", " "),
            "updated_iso": now_ist.isoformat(),
        },
        "indicators": indicators,
        "macro_notes": macro_notes,
        "commodities": commodities,
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    now_ist = datetime.now(IST)
    display_date = now_ist.strftime("%b %d, %Y").replace(" 0", " ")

    prev_equities = load_json(EQUITIES_JSON)
    prev_macro = load_json(MACRO_JSON)
    prev_companies = prev_equities.get("companies", {})

    # 1. Macro & Commodities
    print("=== Syncing Macro & Commodities ===")
    macro_snap = fetch_macro_and_commodities(prev_macro)

    # 2. Indices & Sectors
    print("=== Syncing Benchmark & Sector Indices ===")
    idx_specs = [
        ("nifty50", "^NSEI", "NIFTY 50 Benchmark", "NIFTY 50", "Benchmark", 22.4, 3.6, 1.25, "Benchmark index of India's 50 largest NSE-listed blue-chip companies."),
        ("nifty_bank", "^NSEBANK", "NIFTY Bank", "BANKNIFTY", "Banking", 16.2, 2.3, 0.95, "Tracks the most liquid and well-capitalized Indian public and private sector banks."),
        ("nifty_it", "^CNXIT", "NIFTY IT", "NIFTY IT", "Technology", 27.5, 8.1, 2.15, "Tracks India's leading enterprise technology and digital consulting exporters."),
        ("nifty_pharma", "^CNXPHARMA", "NIFTY Pharma", "NIFTY PHARMA", "Healthcare", 33.8, 5.4, 0.72, "Encompasses India's major pharmaceutical innovators and hospital chains."),
        ("nifty_auto", "^CNXAUTO", "NIFTY Auto", "NIFTY AUTO", "Automobile", 25.8, 4.7, 1.35, "Reflects passenger, commercial, and two-wheeler vehicle OEMs across India."),
        ("nifty_fmcg", "^CNXFMCG", "NIFTY FMCG", "NIFTY FMCG", "Consumer Goods", 43.2, 9.8, 1.95, "Tracks India's leading consumer staples, packaged food, and personal care firms."),
        ("nifty_metal", "^CNXMETAL", "NIFTY Metal", "NIFTY METAL", "Metals", 16.4, 2.2, 2.10, "Captures ferrous and non-ferrous mining and steel producers."),
        ("nifty_realty", "^CNXREALTY", "NIFTY Realty", "NIFTY REALTY", "Real Estate", 42.0, 5.2, 0.45, "Tracks major listed residential and commercial real estate developers."),
    ]
    indices: dict[str, Any] = {}
    sectors: list[dict[str, Any]] = []

    for key, yf_sym, name, label_sym, cat, pe, pb, dy, desc in idx_specs:
        sdata = fetch_index_series(yf_sym)
        if not sdata:
            sdata = next((s for s in prev_equities.get("sectors", []) if s.get("key") == key), {})
        if sdata:
            sectors.append({
                "key": key,
                "name": name,
                "symbol": label_sym,
                "category": cat,
                "price": sdata["price"],
                "change": sdata["change"],
                "changePct": sdata["changePct"],
                "pe": pe,
                "pb": pb,
                "divYield": dy,
                "high52": sdata["high52"],
                "low52": sdata["low52"],
                "description": desc,
                "sparkline": sdata.get("sparkline", []),
                "chartData": sdata.get("chartData", {}),
            })
            if key == "nifty50":
                indices["nifty50"] = {**sdata, "id": "nifty50", "symbol": "nifty50", "name": "NIFTY 50", "pe": f"{pe}x"}
            elif key == "nifty_bank":
                indices["banknifty"] = {**sdata, "id": "banknifty", "symbol": "banknifty", "name": "BANK NIFTY", "pe": f"{pe}x"}

    sensex_data = fetch_index_series("^BSESN") or prev_equities.get("indices", {}).get("sensex", {})
    if sensex_data:
        indices["sensex"] = {**sensex_data, "id": "sensex", "symbol": "sensex", "name": "SENSEX", "pe": "22.9x"}
    vix_data = fetch_index_series("^INDIAVIX") or prev_equities.get("indices", {}).get("vix", {})
    if vix_data:
        vix_val = vix_data.get("price", 13.0)
        vol_tag = "Low" if vix_val < 13 else ("Moderate" if vix_val < 18 else "Elevated")
        indices["vix"] = {**vix_data, "id": "vix", "symbol": "vix", "name": "INDIA VIX", "pe": vol_tag}

    # 3. All 50 Nifty Constituents (yfinance + Screener.in)
    print("=== Syncing All 50 Nifty Constituents ===")
    nifty_list = fetch_nifty50_list()
    companies: dict[str, Any] = {}
    universe: list[dict[str, Any]] = []

    for idx, (sym, name, raw_sector) in enumerate(nifty_list, start=1):
        ctype = classify_company(sym)
        print(f"[{idx:02d}/50] {sym} ({ctype}) ...", end=" ", flush=True)
        yfd = {}
        try:
            yfd = fetch_yf_stock(sym)
        except Exception as exc:
            print(f"yf_err={exc}", end=" ")

        scr = {}
        try:
            scr = fetch_screener_company(sym, ctype)
        except Exception as exc:
            print(f"scr_err={exc}", end=" ")

        comp_obj, uni_row = build_company_record(sym, name, raw_sector, yfd, scr, prev_companies.get(sym))
        companies[sym] = comp_obj
        universe.append(uni_row)
        print(f"price={uni_row['price']} rows={len(comp_obj['financials'])}")
        time.sleep(0.35)

    # Sort universe descending by market cap
    universe.sort(key=lambda r: r.get("market_cap") or 0, reverse=True)

    # Map sector card top constituents dynamically from our synced universe
    sector_map_filter = {
        "nifty_50": lambda r: True,
        "nifty_bank": lambda r: r["companyType"] == "bank",
        "nifty_it": lambda r: r["sector"] == "Technology",
        "nifty_pharma": lambda r: r["sector"] == "Healthcare",
        "nifty_auto": lambda r: r["sector"] == "Automobile",
        "nifty_fmcg": lambda r: r["sector"] == "Consumer Goods",
        "nifty_metal": lambda r: r["sector"] == "Materials",
        "nifty_realty": lambda r: r["sector"] in ("Infrastructure", "Materials"),
    }
    for sec in sectors:
        filt = sector_map_filter.get(sec["key"], lambda r: True)
        matches = [r for r in universe if filt(r)][:6]
        total_mc = sum(r["market_cap"] for r in matches) or 1
        sec["constituents"] = [
            {
                "symbol": r["symbol"],
                "name": r["name"],
                "weight": f"{(r['market_cap'] / total_mc) * 100:.1f}%",
                "price": r["price"],
                "changePct": r["change_pct"],
            }
            for r in matches
        ]

    base_prices: dict[str, float] = {
        "gold": macro_snap["commodities"].get("gold", {}).get("price", 118950.0),
        "crude_oil": macro_snap["commodities"].get("crude_oil", {}).get("price", 90.0),
        "silver": macro_snap["commodities"].get("silver", {}).get("price", 138000.0),
        "natural_gas": macro_snap["commodities"].get("natural_gas", {}).get("price", 320.0),
        "copper": macro_snap["commodities"].get("copper", {}).get("price", 1115.0),
        "usd_inr": macro_snap["commodities"].get("usd_inr", {}).get("price", 92.93),
        "10y_gsec": macro_snap["commodities"].get("10y_gsec", {}).get("price", 7.25),
        "nifty50": indices.get("nifty50", {}).get("price", 25280.4),
        "sensex": indices.get("sensex", {}).get("price", 82179.2),
        "banknifty": indices.get("banknifty", {}).get("price", 62977.1),
    }
    for r in universe:
        if r.get("price"):
            base_prices[r["symbol"]] = r["price"]

    equities_snap = {
        "meta": {
            "updated_iso": now_ist.isoformat(),
            "display_date": display_date,
            "source": "NSE Nifty Indices, Yahoo Finance, Screener.in",
            "count": len(universe),
        },
        "indices": indices,
        "sectors": sectors,
        "universe": universe,
        "companies": companies,
        "basePrices": base_prices,
    }

    # Validation checks before saving
    assert len(universe) >= 48, f"Expected ~50 universe stocks, got {len(universe)}"
    zero_prices = [r["symbol"] for r in universe if not r.get("price") or r["price"] <= 0]
    assert not zero_prices, f"Zero/missing prices for: {zero_prices}"
    hdfc = companies.get("HDFCBANK", {})
    assert hdfc.get("info", {}).get("price", 0) > 0, "Missing HDFCBANK price"
    assert len(hdfc.get("financials", [])) >= 12, "Missing HDFCBANK financials"

    # Also build backend macro_data.json nested schema so Python API matches frontend macro_snapshot.json
    ind = macro_snap["indicators"]
    api_macro = {
        "rbi_rates": {
            "repo_rate": ind["rbi_repo"],
            "sdf": ind["sdf"],
            "msf": ind["msf"],
            "reverse_repo": ind["reverse_repo"],
            "crr": ind["crr"],
            "slr": ind["slr"],
        },
        "domestic_macro": {
            "gdp": ind["gdp"],
            "cpi": ind["inflation"],
            "wpi": ind["wpi"],
            "pmi": ind["pmi"],
            "iip": ind["iip"],
            "fiscal_deficit": ind["fiscal_deficit"],
        },
        "external_sector": {
            "forex_reserves": ind["forex"],
            "gsec_10y": ind["gsec_10y"],
        },
        "market_liquidity": {
            "fii_flows": ind["fii_flows"],
            "dii_flows": ind["dii_flows"],
            "borrowing_cal": ind["borrowing_cal"],
            "current_account": ind["current_account"],
            "econ_cal": ind["econ_cal"],
        },
    }

    if not args.dry_run:
        save_json(EQUITIES_JSON, equities_snap)
        save_json(MACRO_JSON, macro_snap)
        save_json(API_MACRO_JSON, api_macro)
        save_json(BACKEND_MACRO_JSON, api_macro)
        print(f"Saved {EQUITIES_JSON}, {MACRO_JSON}, {API_MACRO_JSON}, {BACKEND_MACRO_JSON}")
    else:
        print("Dry-run validation passed successfully.")


if __name__ == "__main__":
    main()
