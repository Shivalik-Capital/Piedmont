from fastapi import FastAPI, HTTPException, Request
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi.middleware.cors import CORSMiddleware
import yfinance as yf
from datetime import datetime
import pytz
import requests
import json
import os
import time
from concurrent.futures import ThreadPoolExecutor
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY") # Use service key for backend bypass RLS

if SUPABASE_URL and SUPABASE_KEY:
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
else:
    supabase = None
    
limiter = Limiter(key_func=get_remote_address)
app = FastAPI(title="Piedmont API")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "https://piedmont-two.vercel.app",
        "https://*.vercel.app",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

IST = pytz.timezone("Asia/Kolkata")

INDEX_SYMBOLS = {
    "nifty50": {"symbol": "^NSEI", "name": "Nifty 50", "exchange": "NSE", "prefix": ""},
    "sensex": {"symbol": "^BSESN", "name": "Sensex", "exchange": "BSE", "prefix": ""},
    "banknifty": {"symbol": "^NSEBANK", "name": "Bank Nifty", "exchange": "NSE", "prefix": ""},
}

SECTOR_SYMBOLS = {
    "nifty_it": {"symbol": "^CNXIT", "name": "Nifty IT", "exchange": "NSE", "prefix": ""},
    "nifty_pharma": {"symbol": "^CNXPHARMA", "name": "Nifty Pharma", "exchange": "NSE", "prefix": ""},
    "nifty_auto": {"symbol": "^CNXAUTO", "name": "Nifty Auto", "exchange": "NSE", "prefix": ""},
    "nifty_fmcg": {"symbol": "^CNXFMCG", "name": "Nifty FMCG", "exchange": "NSE", "prefix": ""},
    "nifty_metal": {"symbol": "^CNXMETAL", "name": "Nifty Metal", "exchange": "NSE", "prefix": ""},
    "nifty_realty": {"symbol": "^CNXREALTY", "name": "Nifty Realty", "exchange": "NSE", "prefix": ""},
}

COMMODITY_SYMBOLS = {
    "usd_inr": {"symbol": "INR=X", "name": "USD / INR", "exchange": "FOREX", "prefix": "₹"},
    "gold": {"symbol": "GC=F", "name": "Gold (INR Landed Parity)", "exchange": "COMEX/INR", "prefix": "₹"},
    "crude_oil": {"symbol": "BZ=F", "name": "Brent Crude Oil", "exchange": "ICE", "prefix": "$"},
    "silver": {"symbol": "SI=F", "name": "Silver (INR Landed Parity)", "exchange": "COMEX/INR", "prefix": "₹"},
    "natural_gas": {"symbol": "NG=F", "name": "Natural Gas", "exchange": "NYMEX/INR", "prefix": "₹"},
    "copper": {"symbol": "HG=F", "name": "Copper", "exchange": "COMEX/INR", "prefix": "₹"},
}

def fetch_quote(symbol: str) -> dict:
    ticker = yf.Ticker(symbol)
    info = ticker.fast_info
    price = round(info.last_price, 2)
    prev_close = round(info.previous_close, 2)
    if not price or not prev_close:
        raise HTTPException(status_code=502, detail=f"Invalid data for {symbol}")
    change = round(price - prev_close, 2)
    change_pct = round((change / prev_close) * 100, 2)
    return {
        "price": price,
        "change": change,
        "change_pct": change_pct,
        "previous_close": prev_close,
    }

@app.get("/api/health")
def health():
    return {"status": "ok", "timestamp": datetime.now(IST).isoformat()}

@app.get("/")
def root():
    return {"message": "Piedmont API is running"}

@app.get("/api/market/indices")
@limiter.limit("60/minute")
def get_indices(request: Request):
    result = {"indices": {}, "meta": {
        "source": "Yahoo Finance via yfinance",
        "fetched_at": datetime.now(IST).strftime("%-d %b at %I:%M:%S %p IST"),
        "timezone": "IST"
    }}
    for key, config in INDEX_SYMBOLS.items():
        quote = fetch_quote(config["symbol"])
        result["indices"][key] = {**config, **quote}
    return result

@app.get("/api/market/sectors")
@limiter.limit("60/minute")
def get_sectors(request: Request):
    result = {"sectors": {}, "meta": {
        "source": "Yahoo Finance via yfinance",
        "fetched_at": datetime.now(IST).strftime("%-d %b at %I:%M:%S %p IST"),
        "timezone": "IST"
    }}
    for key, config in SECTOR_SYMBOLS.items():
        try:
            quote = fetch_quote(config["symbol"])
            result["sectors"][key] = {**config, **quote}
        except Exception:
            # If one sector fails, skip it rather than failing the whole request
            result["sectors"][key] = {**config, "price": None, "change": None, "change_pct": None, "previous_close": None}
    return result

@app.get("/api/market/commodities")
@limiter.limit("60/minute")
def get_commodities(request: Request):
    result = {"commodities": {}, "meta": {
        "source": "Yahoo Finance via yfinance (INR Parity)",
        "fetched_at": datetime.now(IST).strftime("%-d %b at %I:%M:%S %p IST"),
        "timezone": "IST"
    }}
    usdinr = 93.57
    try:
        fx = fetch_quote("INR=X")
        usdinr = fx["price"]
        result["commodities"]["usd_inr"] = {**COMMODITY_SYMBOLS["usd_inr"], **fx}
    except Exception:
        pass

    for key, config in COMMODITY_SYMBOLS.items():
        if key == "usd_inr":
            continue
        try:
            quote = fetch_quote(config["symbol"])
            if key == "gold":
                # COMEX $/oz -> INR / 10g parity (+9% customs & GST approximation matching snapshot parity)
                factor = (usdinr / 31.1035) * 10 * 1.09
                quote["price"] = round(quote["price"] * factor, 2)
                quote["change"] = round(quote["change"] * factor, 2)
            elif key == "silver":
                s_factor = (usdinr / 31.1035) * 1000 * 1.09
                quote["price"] = round(quote["price"] * s_factor, 2)
                quote["change"] = round(quote["change"] * s_factor, 2)
            elif key == "natural_gas":
                quote["price"] = round(quote["price"] * usdinr, 2)
                quote["change"] = round(quote["change"] * usdinr, 2)
            elif key == "copper":
                c_factor = 2.20462 * usdinr
                quote["price"] = round(quote["price"] * c_factor, 2)
                quote["change"] = round(quote["change"] * c_factor, 2)
            result["commodities"][key] = {**config, **quote}
        except Exception:
            pass

    try:
        file_path = os.path.join(os.path.dirname(__file__), "data", "macro_data.json")
        with open(file_path, "r") as f:
            macro_data = json.load(f)
        gsec = macro_data.get("external_sector", {}).get("gsec_10y")
        if gsec and isinstance(gsec.get("value"), str):
            val_num = float(gsec["value"].replace("%", "").strip())
            result["commodities"]["10y_gsec"] = {
                "name": "10Y G-Sec Yield",
                "exchange": "NSE",
                "prefix": "",
                "price": val_num,
                "change": 0.0,
                "change_pct": 0.0,
            }
    except Exception:
        pass
    return result

fii_dii_cache = {
    "data": None,
    "last_fetched": None
}

def get_fii_dii_data():
    now = datetime.now(IST)
    if fii_dii_cache["data"] and fii_dii_cache["last_fetched"]:
        if (now - fii_dii_cache["last_fetched"]).total_seconds() < 21600:
            return fii_dii_cache["data"]
            
    try:
        url = "https://www.nseindia.com/api/fiidiiTradeReact"
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': '*/*',
            'Accept-Language': 'en-US,en;q=0.9',
        }
        session = requests.Session()
        session.get("https://www.nseindia.com/", headers=headers, timeout=10)
        res = session.get(url, headers=headers, timeout=10)
        data = res.json()
        
        fii_val, dii_val, date_str = "N/A", "N/A", ""
        
        for item in data:
            if item.get("category") == "FII/FPI":
                net = float(item.get("netValue", 0))
                fii_val = f"₹{net:,.2f} Cr"
                date_str = item.get("date", "")
            elif item.get("category") == "DII":
                net = float(item.get("netValue", 0))
                dii_val = f"₹{net:,.2f} Cr"
                
        result = {
            "fii": {"name": "FII Flows (Cash)", "value": fii_val, "trend": "Up" if not fii_val.startswith("₹-") else "Down", "date": date_str},
            "dii": {"name": "DII Flows (Cash)", "value": dii_val, "trend": "Up" if not dii_val.startswith("₹-") else "Down", "date": date_str}
        }
        fii_dii_cache["data"] = result
        fii_dii_cache["last_fetched"] = now
        return result
    except Exception:
        return None

rbi_cache = {
    "data": None,
    "last_fetched": None
}

def get_rbi_rates():
    now = datetime.now(IST)
    if rbi_cache["data"] and rbi_cache["last_fetched"]:
        if (now - rbi_cache["last_fetched"]).total_seconds() < 86400:
            return rbi_cache["data"]
            
    try:
        url = "https://www.rbi.org.in/"
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
        import urllib3
        urllib3.disable_warnings()
        import re
        res = requests.get(url, headers=headers, timeout=10, verify=False)
        from bs4 import BeautifulSoup
        soup = BeautifulSoup(res.text, 'html.parser')
        text = soup.text
        
        repo = re.search(r'Policy Repo Rate\s*:\s*([\d.]+%?)', text)
        sdf = re.search(r'Standing Deposit Facility Rate\s*:\s*([\d.]+%?)', text)
        rev_repo = re.search(r'Fixed Reverse Repo Rate\s*:\s*([\d.]+%?)', text)
        
        repo_val = repo.group(1) if repo else "N/A"
        sdf_val = sdf.group(1) if sdf else "N/A"
        rev_repo_val = rev_repo.group(1) if rev_repo else "N/A"
        
        result = {
            "rbi_repo": {"name": "RBI Repo Rate", "value": repo_val, "trend": "Stable", "date": "Current"},
            "reverse_repo": {"name": "Reverse Repo", "value": rev_repo_val, "trend": "Stable", "date": "Current"},
            "sdf": {"name": "Standing Deposit Facility", "value": sdf_val, "trend": "Stable", "date": "Current"}
        }
        rbi_cache["data"] = result
        rbi_cache["last_fetched"] = now
        return result
    except Exception:
        return None

# RBI MPC Meeting Schedule FY 2026-27
# Each entry: (last_day_of_meeting, display_label)
# After the last day passes, we roll to the next meeting
MPC_SCHEDULE = [
    (datetime(2026, 8, 5, tzinfo=pytz.UTC).astimezone(IST).date(), "Aug 3-5"),
    (datetime(2026, 10, 7, tzinfo=pytz.UTC).astimezone(IST).date(), "Oct 5-7"),
    (datetime(2026, 12, 4, tzinfo=pytz.UTC).astimezone(IST).date(), "Dec 2-4"),
    (datetime(2027, 2, 5, tzinfo=pytz.UTC).astimezone(IST).date(), "Feb 3-5"),
]

def get_next_mpc_meeting():
    today = datetime.now(IST).date()
    for end_date, label in MPC_SCHEDULE:
        if today <= end_date:
            return {"name": "Next RBI MPC", "value": label, "trend": "Stable", "date": "Scheduled"}
    # If all meetings have passed, show the last one as completed
    return {"name": "Next RBI MPC", "value": "TBA", "trend": "Stable", "date": "FY28"}

@app.get("/api/market/macro")
@limiter.limit("60/minute")
def get_macro(request: Request):
    indicators = {}

    headers = {'User-Agent': 'Piedmont-App/1.0'}

    # Fetch macro_data.json first so current MoSPI quarterly GDP & Dec 2026 policy rates aren't overwritten by stale annual feeds
    try:
        file_path = os.path.join(os.path.dirname(__file__), "data", "macro_data.json")
        with open(file_path, "r") as f:
            macro_data = json.load(f)

            # RBI Rates & Reserve Ratios
            rbi_rates = get_rbi_rates()
            indicators["rbi_repo"] = macro_data["rbi_rates"]["repo_rate"]
            indicators["sdf"] = macro_data["rbi_rates"]["sdf"]
            indicators["msf"] = macro_data["rbi_rates"].get("msf", {"name": "MSF & Bank Rate", "value": "6.25%", "trend": "Up", "date": "Dec 4, 2026"})
            indicators["reverse_repo"] = macro_data["rbi_rates"]["reverse_repo"]
            indicators["crr"] = macro_data["rbi_rates"].get("crr", {"name": "Cash Reserve Ratio (CRR)", "value": "3.00%", "trend": "Stable", "date": "Dec 2026"})
            indicators["slr"] = macro_data["rbi_rates"].get("slr", {"name": "Statutory Liquidity Ratio (SLR)", "value": "18.00%", "trend": "Stable", "date": "Dec 2026"})
            if rbi_rates:
                if rbi_rates["rbi_repo"]["value"] not in ("N/A", ""):
                    indicators["rbi_repo"]["value"] = rbi_rates["rbi_repo"]["value"]
                if rbi_rates["sdf"]["value"] not in ("N/A", ""):
                    indicators["sdf"]["value"] = rbi_rates["sdf"]["value"]
                if rbi_rates["reverse_repo"]["value"] not in ("N/A", ""):
                    indicators["reverse_repo"]["value"] = rbi_rates["reverse_repo"]["value"]

            # Domestic
            if "gdp" in macro_data["domestic_macro"]:
                indicators["gdp"] = macro_data["domestic_macro"]["gdp"]
            indicators["inflation"] = macro_data["domestic_macro"]["cpi"]
            indicators["wpi"] = macro_data["domestic_macro"]["wpi"]
            indicators["pmi"] = macro_data["domestic_macro"]["pmi"]
            indicators["iip"] = macro_data["domestic_macro"]["iip"]
            indicators["fiscal_deficit"] = macro_data["domestic_macro"]["fiscal_deficit"]

            # External Sector & Sovereign Yield
            indicators["forex"] = macro_data["external_sector"]["forex_reserves"]
            if "gsec_10y" in macro_data["external_sector"]:
                indicators["gsec_10y"] = macro_data["external_sector"]["gsec_10y"]

            # Markets (use MTD flow figures unless live NSE snapshot overrides intentionally)
            fii_dii = get_fii_dii_data()
            if fii_dii and fii_dii["fii"]["value"] != "N/A":
                indicators["fii_flows"] = fii_dii["fii"]
                indicators["dii_flows"] = fii_dii["dii"]
            else:
                indicators["fii_flows"] = macro_data["market_liquidity"]["fii_flows"]
                indicators["dii_flows"] = macro_data["market_liquidity"]["dii_flows"]

            indicators["borrowing_cal"] = macro_data["market_liquidity"]["borrowing_cal"]
            indicators["current_account"] = macro_data["market_liquidity"]["current_account"]
            indicators["econ_cal"] = get_next_mpc_meeting()
    except Exception:
        pass

    # World Bank GDP fallback only if quarterly GDP wasn't loaded from macro_data.json
    if "gdp" not in indicators:
        try:
            res = requests.get("http://api.worldbank.org/v2/country/IN/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=1", headers=headers, timeout=5)
            data = res.json()
            val = round(data[1][0]['value'], 2)
            date = data[1][0]['date']
            indicators["gdp"] = {"name": "GDP Growth", "value": f"{val}%", "trend": "Up", "date": date}
        except Exception:
            indicators["gdp"] = {"name": "GDP Growth", "value": "7.9%", "trend": "Up", "date": "Q2 FY27"}

    result = {
        "indicators": indicators,
        "meta": {
            "source": "RBI (Dec 4 MPC), MoSPI, CGA, NSE",
            "fetched_at": datetime.now(IST).strftime("%-d %b at %I:%M:%S %p IST"),
            "timezone": "IST"
        }
    }
    return result
@app.get("/api/market/history/{symbol}")
@limiter.limit("120/minute")
def get_history(symbol: str, request: Request, period: str = "1mo"):
    valid_periods = ["1mo", "3mo", "6mo", "1y"]
    if period not in valid_periods:
        raise HTTPException(status_code=400, detail=f"Period must be one of {valid_periods}")
    
    symbol_map = {**{k: v["symbol"] for k, v in INDEX_SYMBOLS.items()},
                  **{k: v["symbol"] for k, v in SECTOR_SYMBOLS.items()},
                  **{k: v["symbol"] for k, v in COMMODITY_SYMBOLS.items()}}
    
    if symbol not in symbol_map:
        raise HTTPException(status_code=404, detail=f"Symbol '{symbol}' not found")
    
    ticker = yf.Ticker(symbol_map[symbol])
    hist = ticker.history(period=period)
    hist = hist.dropna(subset=['Open', 'High', 'Low', 'Close'])
    
    if hist.empty:
        raise HTTPException(status_code=502, detail="No historical data available")
    
    data = [
        {
            "date": str(index.date()),
            "open": round(row["Open"], 2),
            "high": round(row["High"], 2),
            "low": round(row["Low"], 2),
            "close": round(row["Close"], 2),
            "volume": int(row["Volume"]),
        }
        for index, row in hist.iterrows()
    ]
    
    return {"symbol": symbol, "period": period, "data": data}

NIFTY_50 = {
    "RELIANCE": {"name": "Reliance Industries", "sector": "Energy", "symbol": "RELIANCE.NS"},
    "HDFCBANK": {"name": "HDFC Bank", "sector": "Financials", "symbol": "HDFCBANK.NS"},
    "BHARTIARTL": {"name": "Bharti Airtel", "sector": "Telecom", "symbol": "BHARTIARTL.NS"},
    "ICICIBANK": {"name": "ICICI Bank", "sector": "Financials", "symbol": "ICICIBANK.NS"},
    "SBIN": {"name": "State Bank of India", "sector": "Financials", "symbol": "SBIN.NS"},
    "TCS": {"name": "Tata Consultancy Services", "sector": "Technology", "symbol": "TCS.NS"},
    "BAJFINANCE": {"name": "Bajaj Finance", "sector": "Financials", "symbol": "BAJFINANCE.NS"},
    "LT": {"name": "Larsen & Toubro", "sector": "Infrastructure", "symbol": "LT.NS"},
    "SUNPHARMA": {"name": "Sun Pharmaceutical Industries", "sector": "Healthcare", "symbol": "SUNPHARMA.NS"},
    "KOTAKBANK": {"name": "Kotak Mahindra Bank", "sector": "Financials", "symbol": "KOTAKBANK.NS"},
    "HINDUNILVR": {"name": "Hindustan Unilever", "sector": "Consumer Goods", "symbol": "HINDUNILVR.NS"},
    "INFY": {"name": "Infosys", "sector": "Technology", "symbol": "INFY.NS"},
    "AXISBANK": {"name": "Axis Bank", "sector": "Financials", "symbol": "AXISBANK.NS"},
    "TITAN": {"name": "Titan Company", "sector": "Consumer Goods", "symbol": "TITAN.NS"},
    "ADANIPORTS": {"name": "Adani Ports and Special Economic Zone", "sector": "Services", "symbol": "ADANIPORTS.NS"},
    "M&M": {"name": "Mahindra & Mahindra", "sector": "Automobile", "symbol": "M&M.NS"},
    "MARUTI": {"name": "Maruti Suzuki India", "sector": "Automobile", "symbol": "MARUTI.NS"},
    "ETERNAL": {"name": "Eternal", "sector": "Consumer Services", "symbol": "ETERNAL.NS"},
    "HCLTECH": {"name": "HCL Technologies", "sector": "Technology", "symbol": "HCLTECH.NS"},
    "ITC": {"name": "ITC", "sector": "Consumer Goods", "symbol": "ITC.NS"},
    "ULTRACEMCO": {"name": "UltraTech Cement", "sector": "Materials", "symbol": "ULTRACEMCO.NS"},
    "JSWSTEEL": {"name": "JSW Steel", "sector": "Materials", "symbol": "JSWSTEEL.NS"},
    "NTPC": {"name": "NTPC", "sector": "Utilities", "symbol": "NTPC.NS"},
    "ADANIENT": {"name": "Adani Enterprises", "sector": "Materials", "symbol": "ADANIENT.NS"},
    "BEL": {"name": "Bharat Electronics", "sector": "Industrials", "symbol": "BEL.NS"},
    "BAJAJFINSV": {"name": "Bajaj Finserv", "sector": "Financials", "symbol": "BAJAJFINSV.NS"},
    "BAJAJ-AUTO": {"name": "Bajaj Auto", "sector": "Automobile", "symbol": "BAJAJ-AUTO.NS"},
    "ONGC": {"name": "Oil & Natural Gas Corporation", "sector": "Energy", "symbol": "ONGC.NS"},
    "NESTLEIND": {"name": "Nestle India", "sector": "Consumer Goods", "symbol": "NESTLEIND.NS"},
    "POWERGRID": {"name": "Power Grid Corporation of India", "sector": "Utilities", "symbol": "POWERGRID.NS"},
    "COALINDIA": {"name": "Coal India", "sector": "Energy", "symbol": "COALINDIA.NS"},
    "ASIANPAINT": {"name": "Asian Paints", "sector": "Consumer Goods", "symbol": "ASIANPAINT.NS"},
    "EICHERMOT": {"name": "Eicher Motors", "sector": "Automobile", "symbol": "EICHERMOT.NS"},
    "GRASIM": {"name": "Grasim Industries", "sector": "Materials", "symbol": "GRASIM.NS"},
    "INDIGO": {"name": "InterGlobe Aviation", "sector": "Services", "symbol": "INDIGO.NS"},
    "SHRIRAMFIN": {"name": "Shriram Finance", "sector": "Financials", "symbol": "SHRIRAMFIN.NS"},
    "HINDALCO": {"name": "Hindalco Industries", "sector": "Materials", "symbol": "HINDALCO.NS"},
    "TATASTEEL": {"name": "Tata Steel", "sector": "Materials", "symbol": "TATASTEEL.NS"},
    "TRENT": {"name": "Trent", "sector": "Consumer Services", "symbol": "TRENT.NS"},
    "SBILIFE": {"name": "SBI Life Insurance Company", "sector": "Financials", "symbol": "SBILIFE.NS"},
    "BSE": {"name": "BSE", "sector": "Financials", "symbol": "BSE.NS"},
    "TECHM": {"name": "Tech Mahindra", "sector": "Technology", "symbol": "TECHM.NS"},
    "JIOFIN": {"name": "Jio Financial Services", "sector": "Financials", "symbol": "JIOFIN.NS"},
    "APOLLOHOSP": {"name": "Apollo Hospitals Enterprise", "sector": "Healthcare", "symbol": "APOLLOHOSP.NS"},
    "HDFCLIFE": {"name": "HDFC Life Insurance Company", "sector": "Financials", "symbol": "HDFCLIFE.NS"},
    "CIPLA": {"name": "Cipla", "sector": "Healthcare", "symbol": "CIPLA.NS"},
    "DRREDDY": {"name": "Dr. Reddy's Laboratories", "sector": "Healthcare", "symbol": "DRREDDY.NS"},
    "TATACONSUM": {"name": "Tata Consumer Products", "sector": "Consumer Goods", "symbol": "TATACONSUM.NS"},
    "MAXHEALTH": {"name": "Max Healthcare Institute", "sector": "Healthcare", "symbol": "MAXHEALTH.NS"},
    "TMPV": {"name": "Tata Motors Passenger Vehicles", "sector": "Automobile", "symbol": "TMPV.NS"},
}

def format_indian_number(n):
    if not isinstance(n, (int, float)) or n is None:
        return "N/A"
    if n >= 1_000_000_000_000:
        return f"₹{n / 1_000_000_000_000:.1f}L Cr"
    elif n >= 10_000_000:
        if n % 10_000_000 == 0:
            return f"₹{int(n / 10_000_000)} Cr"
        return f"₹{n / 10_000_000:.1f} Cr"
    else:
        return f"₹{round(n, 2)}"

company_list_cache = {
    "data": None,
    "last_fetched": 0
}

@app.get("/api/company/list")
@limiter.limit("30/minute")
def get_company_list(request: Request):
    now = time.time()
    if company_list_cache["data"] and now - company_list_cache["last_fetched"] < 300:
        return company_list_cache["data"]

    def fetch_company(key, data):
        symbol = data.get("symbol", f"{key}.NS")
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.fast_info
            price = round(info.last_price, 2) if hasattr(info, 'last_price') and info.last_price else None
            prev_close = round(info.previous_close, 2) if hasattr(info, 'previous_close') and info.previous_close else price
            if price is not None and prev_close is not None:
                change = round(price - prev_close, 2)
                change_pct = round((change / prev_close) * 100, 2) if prev_close else 0
            else:
                change, change_pct = 0, 0
                
            mcap = info.market_cap if hasattr(info, 'market_cap') else None
            return {
                "id": key,
                "symbol": symbol,
                "name": data["name"],
                "sector": data["sector"],
                "price": price,
                "change": change,
                "change_pct": change_pct,
                "marketCap": mcap
            }
        except Exception as e:
            return None

    results = []
    with ThreadPoolExecutor(max_workers=10) as executor:
        futures = []
        for k, v in NIFTY_50.items():
            futures.append(executor.submit(fetch_company, k, v))
        for f in futures:
            res = f.result()
            if res:
                results.append(res)
                
    company_list_cache["data"] = results
    company_list_cache["last_fetched"] = now
    return results

@app.get("/api/company/search")
@limiter.limit("30/minute")
def search_companies(q: str, request: Request):
    try:
        results = []
        if supabase:
            # Search across symbol and name in Supabase
            res = supabase.table("companies") \
                .select("symbol, name, sector") \
                .or_(f"symbol.ilike.%{q}%,name.ilike.%{q}%") \
                .limit(20) \
                .execute()
            results = res.data or []
            
        # Fallback to Yahoo Finance if empty
        if not results:
            import requests
            headers = {'User-Agent': 'Mozilla/5.0'}
            yf_url = f"https://query2.finance.yahoo.com/v1/finance/search?q={q}"
            resp = requests.get(yf_url, headers=headers)
            if resp.status_code == 200:
                data = resp.json()
                quotes = data.get('quotes', [])
                for idx, item in enumerate(quotes):
                    if idx >= 10: break
                    results.append({
                        "symbol": item.get('symbol'),
                        "name": item.get('shortname') or item.get('longname') or item.get('symbol'),
                        "sector": item.get('sectorDisp', 'Unknown')
                    })
                    
        return results
    except Exception as e:
        print(f"Search failed: {e}")
        raise HTTPException(status_code=500, detail="Search failed")


@app.get("/api/company/screen")
def screen_companies(
    request: Request,
    sector: str = None,
    min_market_cap: float = None,
    max_pe: float = None,
    max_pb: float = None,
    min_roe: float = None,
    min_dividend_yield: float = None,
    max_debt_to_equity: float = None,
    sort_by: str = "market_cap",
    sort_order: str = "desc"
):
    # If Supabase is available, attempt database query
    if supabase:
        try:
            query = supabase.table("company_metrics").select(
                "*, companies!inner(*)"
            )
            
            if sector:
                query = query.eq("companies.sector", sector)
            if min_market_cap:
                query = query.gte("companies.market_cap", min_market_cap)
            if max_pe:
                query = query.lte("pe_value", max_pe)
            if max_pb:
                query = query.lte("pb_value", max_pb)
            if min_roe:
                query = query.gte("roe_value", min_roe)
            if min_dividend_yield:
                query = query.gte("dividend_yield_value", min_dividend_yield)
            if max_debt_to_equity:
                query = query.lte("debt_to_equity_value", max_debt_to_equity)
                
            res = query.execute()
            results = res.data
            
            if results:
                filtered = []
                for row in results:
                    comp = row.get('companies') or {}
                    symbol = row.get('symbol')
                    filtered.append({
                        "symbol": symbol,
                        "name": comp.get("name") or symbol,
                        "sector": comp.get("sector") or "Unknown",
                        "market_cap": comp.get("market_cap") or 0,
                        "pe_ratio": row.get('pe_value') or row.get('pe_ratio'),
                        "pb_ratio": row.get('pb_value') or row.get('pb_ratio'),
                        "roe": row.get('roe_value') or row.get('roe'),
                        "dividend_yield": row.get('dividend_yield_value') or row.get('dividend_yield'),
                        "debt_to_equity": row.get('debt_to_equity_value') or row.get('debt_to_equity')
                    })
                    
                def sort_key(x):
                    if sort_by == 'market_cap': return x.get('market_cap') or 0
                    if sort_by == 'pe': return x.get('pe_ratio') or float('inf')
                    if sort_by == 'pb': return x.get('pb_ratio') or float('inf')
                    if sort_by == 'roe': return x.get('roe') or -float('inf')
                    if sort_by == 'dividend_yield': return x.get('dividend_yield') or 0
                    if sort_by == 'debt_to_equity': return x.get('debt_to_equity') or float('inf')
                    return x.get('market_cap') or 0

                rev = (sort_order == "desc")
                filtered.sort(key=sort_key, reverse=rev)
                return filtered[:50]
        except Exception as e:
            print(f"Supabase screening failed, falling back to default universe: {e}")

    # Fallback to institutional Nifty 50 screening universe
    fallback_data = [
        {"symbol": "RELIANCE", "name": "Reliance Industries", "sector": "Energy", "market_cap": 19800000000000, "pe_ratio": 27.8, "pb_ratio": 2.1, "roe": 14.2, "dividend_yield": 0.4, "debt_to_equity": 0.38},
        {"symbol": "TCS", "name": "Tata Consultancy Services", "sector": "Technology", "market_cap": 14200000000000, "pe_ratio": 29.5, "pb_ratio": 12.8, "roe": 48.5, "dividend_yield": 1.4, "debt_to_equity": 0.05},
        {"symbol": "HDFCBANK", "name": "HDFC Bank", "sector": "Financials", "market_cap": 12900000000000, "pe_ratio": 18.2, "pb_ratio": 2.7, "roe": 16.8, "dividend_yield": 1.1, "debt_to_equity": 1.2},
        {"symbol": "INFY", "name": "Infosys", "sector": "Technology", "market_cap": 7800000000000, "pe_ratio": 28.1, "pb_ratio": 8.4, "roe": 31.8, "dividend_yield": 2.2, "debt_to_equity": 0.08},
        {"symbol": "ICICIBANK", "name": "ICICI Bank", "sector": "Financials", "market_cap": 8900000000000, "pe_ratio": 17.4, "pb_ratio": 2.9, "roe": 18.4, "dividend_yield": 0.8, "debt_to_equity": 1.1},
        {"symbol": "BHARTIARTL", "name": "Bharti Airtel", "sector": "Telecom", "market_cap": 9600000000000, "pe_ratio": 54.0, "pb_ratio": 8.6, "roe": 19.5, "dividend_yield": 0.5, "debt_to_equity": 1.4},
        {"symbol": "SBIN", "name": "State Bank of India", "sector": "Financials", "market_cap": 7200000000000, "pe_ratio": 10.5, "pb_ratio": 1.6, "roe": 17.2, "dividend_yield": 1.7, "debt_to_equity": 1.5},
        {"symbol": "ITC", "name": "ITC", "sector": "Consumer Goods", "market_cap": 6100000000000, "pe_ratio": 28.6, "pb_ratio": 7.9, "roe": 29.4, "dividend_yield": 2.8, "debt_to_equity": 0.01},
        {"symbol": "LT", "name": "Larsen & Toubro", "sector": "Infrastructure", "market_cap": 5100000000000, "pe_ratio": 35.8, "pb_ratio": 5.2, "roe": 16.2, "dividend_yield": 0.9, "debt_to_equity": 0.85},
        {"symbol": "BAJFINANCE", "name": "Bajaj Finance", "sector": "Financials", "market_cap": 4400000000000, "pe_ratio": 29.8, "pb_ratio": 5.4, "roe": 21.6, "dividend_yield": 0.5, "debt_to_equity": 3.8},
        {"symbol": "HINDUNILVR", "name": "Hindustan Unilever", "sector": "Consumer Goods", "market_cap": 5800000000000, "pe_ratio": 56.4, "pb_ratio": 10.8, "roe": 20.3, "dividend_yield": 1.7, "debt_to_equity": 0.03},
        {"symbol": "MARUTI", "name": "Maruti Suzuki", "sector": "Automobile", "market_cap": 3900000000000, "pe_ratio": 28.2, "pb_ratio": 4.3, "roe": 17.1, "dividend_yield": 1.0, "debt_to_equity": 0.02},
        {"symbol": "HCLTECH", "name": "HCL Technologies", "sector": "Technology", "market_cap": 4800000000000, "pe_ratio": 27.4, "pb_ratio": 6.8, "roe": 26.5, "dividend_yield": 2.9, "debt_to_equity": 0.12},
        {"symbol": "SUNPHARMA", "name": "Sun Pharmaceutical", "sector": "Healthcare", "market_cap": 4500000000000, "pe_ratio": 38.6, "pb_ratio": 6.1, "roe": 17.4, "dividend_yield": 0.7, "debt_to_equity": 0.08},
        {"symbol": "TITAN", "name": "Titan Company", "sector": "Consumer Goods", "market_cap": 3100000000000, "pe_ratio": 78.4, "pb_ratio": 21.0, "roe": 32.5, "dividend_yield": 0.3, "debt_to_equity": 0.45},
        {"symbol": "ULTRACEMCO", "name": "UltraTech Cement", "sector": "Materials", "market_cap": 3200000000000, "pe_ratio": 42.5, "pb_ratio": 4.8, "roe": 12.8, "dividend_yield": 0.6, "debt_to_equity": 0.28},
        {"symbol": "NTPC", "name": "NTPC", "sector": "Energy", "market_cap": 3900000000000, "pe_ratio": 18.2, "pb_ratio": 2.3, "roe": 13.5, "dividend_yield": 1.9, "debt_to_equity": 1.3},
        {"symbol": "ONGC", "name": "Oil & Natural Gas Corp", "sector": "Energy", "market_cap": 3600000000000, "pe_ratio": 7.8, "pb_ratio": 1.1, "roe": 14.8, "dividend_yield": 4.2, "debt_to_equity": 0.42},
        {"symbol": "COALINDIA", "name": "Coal India", "sector": "Materials", "market_cap": 2900000000000, "pe_ratio": 8.4, "pb_ratio": 3.1, "roe": 42.0, "dividend_yield": 5.4, "debt_to_equity": 0.05},
    ]

    filtered = []
    for c in fallback_data:
        if sector and c["sector"] != sector:
            continue
        if min_market_cap and c["market_cap"] < min_market_cap:
            continue
        if max_pe and c["pe_ratio"] and c["pe_ratio"] > max_pe:
            continue
        if max_pb and c["pb_ratio"] and c["pb_ratio"] > max_pb:
            continue
        if min_roe and c["roe"] and c["roe"] < min_roe:
            continue
        if min_dividend_yield and c["dividend_yield"] and c["dividend_yield"] < min_dividend_yield:
            continue
        if max_debt_to_equity and c["debt_to_equity"] and c["debt_to_equity"] > max_debt_to_equity:
            continue
        filtered.append(c)

    def sort_key(x):
        if sort_by == 'market_cap': return x.get('market_cap') or 0
        if sort_by == 'pe': return x.get('pe_ratio') or float('inf')
        if sort_by == 'pb': return x.get('pb_ratio') or float('inf')
        if sort_by == 'roe': return x.get('roe') or -float('inf')
        if sort_by == 'dividend_yield': return x.get('dividend_yield') or 0
        if sort_by == 'debt_to_equity': return x.get('debt_to_equity') or float('inf')
        return x.get('market_cap') or 0

    rev = (sort_order == "desc")
    filtered.sort(key=sort_key, reverse=rev)
    return filtered[:50]
@app.get("/api/company/{symbol}")
@limiter.limit("60/minute")
def get_company_detail(symbol: str, request: Request):
    try:
        symbol_upper = symbol.upper()
        symbol_lower = symbol.lower()
        
        if symbol_upper in NIFTY_50:
            yf_symbol = NIFTY_50[symbol_upper].get("symbol", f"{symbol_upper}.NS")
        elif symbol_lower in INDEX_SYMBOLS:
            yf_symbol = INDEX_SYMBOLS[symbol_lower]["symbol"]
        elif symbol_lower in SECTOR_SYMBOLS:
            yf_symbol = SECTOR_SYMBOLS[symbol_lower]["symbol"]
        elif symbol_lower in COMMODITY_SYMBOLS:
            yf_symbol = COMMODITY_SYMBOLS[symbol_lower]["symbol"]
        else:
            yf_symbol = symbol_upper if symbol_upper.endswith(".NS") or symbol_upper.startswith("^") or "=" in symbol_upper else f"{symbol_upper}.NS"
            
        ticker = yf.Ticker(yf_symbol)
        info = ticker.info
        fast_info = ticker.fast_info
        
        price = round(fast_info.last_price, 2) if hasattr(fast_info, 'last_price') and fast_info.last_price else info.get('currentPrice', 0)
        prev_close = round(fast_info.previous_close, 2) if hasattr(fast_info, 'previous_close') and fast_info.previous_close else info.get('previousClose', price)
        change = round(price - prev_close, 2)
        change_pct = round((change / prev_close) * 100, 2) if prev_close else 0
        
        market_cap = info.get('marketCap')
        if not market_cap and hasattr(fast_info, 'market_cap'):
             market_cap = fast_info.market_cap
        
        info_dict = {
            "name": info.get('longName', NIFTY_50.get(symbol, {}).get("name", symbol)),
            "sector": info.get('sector', NIFTY_50.get(symbol, {}).get("sector", "Unknown")),
            "industry": info.get('industry', 'Unknown'),
            "exchange": "NSE",
            "marketCap": market_cap,
            "marketCapFormatted": format_indian_number(market_cap) if market_cap else "N/A",
            "fiftyTwoWeekHigh": info.get('fiftyTwoWeekHigh'),
            "fiftyTwoWeekLow": info.get('fiftyTwoWeekLow'),
            "price": price,
            "change": change,
            "changePct": change_pct
        }
        
        metrics = {}
        
        if info.get('trailingPE'):
            val = round(info['trailingPE'], 1)
            exp = f"Very cheap — investors pay only ₹{val} for every ₹1 of earnings" if val < 15 else f"Investors pay ₹{val} for every ₹1 of annual earnings"
            metrics['pe'] = {"value": val, "label": "P/E Ratio", "explanation": exp}
            
        if info.get('priceToBook'):
            val = round(info['priceToBook'], 1)
            metrics['pb'] = {"value": val, "label": "P/B Ratio", "explanation": f"Stock trades at {val}× its book value"}
            
        if info.get('trailingEps'):
            val = round(info['trailingEps'], 1)
            metrics['eps'] = {"value": val, "label": "Earnings Per Share", "explanation": f"Company earned ₹{val} per share last year"}
            
        if info.get('dividendYield'):
            val = round(info['dividendYield'] * 100, 1) 
            div = round(info['dividendYield'] * 10000)
            metrics['dividendYield'] = {"value": val, "label": "Dividend Yield", "explanation": f"₹{div} annual dividend per ₹10,000 invested"}
            
        if info.get('returnOnEquity'):
            val = round(info['returnOnEquity'] * 100, 1) 
            if val > 20:
                exp = f"Excellent — generates ₹{round(val)} profit for every ₹100 of equity"
            elif val < 10:
                exp = f"Modest — generates only ₹{round(val)} profit for every ₹100 of equity"
            else:
                exp = f"Generates ₹{round(val)} profit for every ₹100 of equity"
            metrics['roe'] = {"value": val, "label": "Return on Equity", "explanation": exp}
            
        if info.get('debtToEquity'):
            val = round(info['debtToEquity'], 1)
            if val > 100:
                exp = f"Highly leveraged — ₹{round(val)} debt for every ₹100 of equity"
            elif val < 20:
                exp = f"Almost debt-free — only ₹{round(val)} debt per ₹100 equity"
            else:
                exp = f"Low leverage — ₹{round(val)} debt per ₹100 equity"
            metrics['debtToEquity'] = {"value": val, "label": "Debt to Equity", "explanation": exp}
            
        if info.get('totalRevenue'):
            val = info['totalRevenue']
            metrics['revenue'] = {"value": val, "formatted": format_indian_number(val), "label": "Revenue (TTM)", "explanation": "Total sales in the trailing 12 months"}
            
        if info.get('netIncomeToCommon'):
            val = info['netIncomeToCommon']
            metrics['netProfit'] = {"value": val, "formatted": format_indian_number(val), "label": "Net Profit (TTM)", "explanation": "Bottom line profit after all expenses"}
            
        return {"info": info_dict, "metrics": metrics}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to fetch data for {symbol}: {str(e)}")

@app.get("/api/company/{symbol}/history")
@limiter.limit("120/minute")
def get_company_history(symbol: str, request: Request, period: str = "1y"):
    valid_periods = ["1mo", "3mo", "6mo", "1y", "5y"]
    if period not in valid_periods:
        raise HTTPException(status_code=400, detail=f"Period must be one of {valid_periods}")
    
    symbol_upper = symbol.upper()
    symbol_lower = symbol.lower()
    
    if symbol_upper in NIFTY_50:
        yf_symbol = NIFTY_50[symbol_upper].get("symbol", f"{symbol_upper}.NS")
    elif symbol_lower in INDEX_SYMBOLS:
        yf_symbol = INDEX_SYMBOLS[symbol_lower]["symbol"]
    elif symbol_lower in SECTOR_SYMBOLS:
        yf_symbol = SECTOR_SYMBOLS[symbol_lower]["symbol"]
    elif symbol_lower in COMMODITY_SYMBOLS:
        yf_symbol = COMMODITY_SYMBOLS[symbol_lower]["symbol"]
    else:
        yf_symbol = symbol_upper if symbol_upper.endswith(".NS") or symbol_upper.startswith("^") or "=" in symbol_upper else f"{symbol_upper}.NS"
        
    ticker = yf.Ticker(yf_symbol)
    hist = ticker.history(period=period)
    hist = hist.dropna(subset=['Open', 'High', 'Low', 'Close'])
    
    if hist.empty:
        raise HTTPException(status_code=502, detail="No historical data available")
    
    data = [
        {
            "date": str(index.date()),
            "open": round(row["Open"], 2),
            "high": round(row["High"], 2),
            "low": round(row["Low"], 2),
            "close": round(row["Close"], 2),
            "volume": int(row["Volume"]),
        }
        for index, row in hist.iterrows()
    ]
    
    return {"symbol": symbol, "period": period, "data": data}

LENDER_SYMBOLS = {
    "HDFCBANK", "ICICIBANK", "SBIN", "KOTAKBANK", "AXISBANK",
    "INDUSINDBK", "BAJFINANCE", "BAJAJFINSV", "SHRIRAMFIN", "JIOFIN",
}

@app.get("/api/company/{symbol}/financials")
@limiter.limit("60/minute")
def get_company_financials(symbol: str, request: Request):
    clean_sym = symbol.upper()[:-3] if symbol.upper().endswith(".NS") else symbol.upper()
    if clean_sym in LENDER_SYMBOLS:
        # Audited standalone banking/NBFC schedules (NII, PPOP, Deposits, GNPA) are served from the synced snapshot
        return []
    # Try Supabase first
    if supabase:
        try:
            db_symbol = symbol if not symbol.endswith(".NS") else symbol[:-3]
            res = supabase.table("financial_statements").select("*").eq("symbol", db_symbol).execute()
            if res.data and len(res.data) > 0:
                raw_data = res.data[0]
                flat_data = []
                type_map = {
                    'profit_loss': 'income_statement',
                    'balance_sheet': 'balance_sheet',
                    'cash_flow': 'cash_flow'
                }
                for s_key, s_name in type_map.items():
                    if s_key in raw_data and raw_data[s_key] and 'rows' in raw_data[s_key]:
                        for item in raw_data[s_key]['rows']:
                            metric = str(item.get('metric', '')).replace('\xa0+', '').replace('+', '').strip()
                            if not metric: continue
                            for k, v in item.items():
                                if k not in ['metric', 'TTM'] and 'Mar ' in k:
                                    period = k.replace('Mar ', '')
                                    try:
                                        if isinstance(v, str) and '%' in v:
                                            v = float(v.replace('%', '').strip())
                                        elif isinstance(v, str):
                                            v = float(v.replace(',', '').strip())
                                        else:
                                            v = float(v)
                                            
                                        flat_data.append({
                                            'statement_type': s_name,
                                            'period': period,
                                            'line_item': metric,
                                            'value': v
                                        })
                                    except Exception as e:
                                        pass
                if flat_data:
                    return flat_data
        except Exception as e:
            print("Supabase fetch failed for financials:", str(e))
            
    # Fallback to yfinance if Supabase returns nothing or fails
    try:
        yf_symbol = symbol if symbol.endswith(".NS") else f"{symbol}.NS"
        ticker = yf.Ticker(yf_symbol)
        
        # Get yearly financials
        income_stmt = ticker.financials
        balance_sheet = ticker.balance_sheet
        cashflow = ticker.cashflow
        
        def safe_extract(df, is_balance=False, statement_type='income_statement'):
            if df is None or df.empty:
                return []
            
            # Get last 4 years
            cols = df.columns[:4]
            results = []
            
            for col in cols:
                date_str = str(col)[:4] # just the year
                try:
                    if not is_balance:
                        # Income / Cashflow
                        if 'Total Revenue' in df.index:
                            results.append({"statement_type": statement_type, "period": date_str, "line_item": "Total Revenue", "value": float(df.loc['Total Revenue', col]) / 10000000})
                        if 'Operating Income' in df.index:
                            results.append({"statement_type": statement_type, "period": date_str, "line_item": "Operating Income", "value": float(df.loc['Operating Income', col]) / 10000000})
                        if 'Net Income' in df.index:
                            results.append({"statement_type": statement_type, "period": date_str, "line_item": "Net Income", "value": float(df.loc['Net Income', col]) / 10000000})
                        if 'Operating Cash Flow' in df.index:
                            results.append({"statement_type": statement_type, "period": date_str, "line_item": "Operating Cash Flow", "value": float(df.loc['Operating Cash Flow', col]) / 10000000})
                        if 'Free Cash Flow' in df.index:
                            results.append({"statement_type": statement_type, "period": date_str, "line_item": "Free Cash Flow", "value": float(df.loc['Free Cash Flow', col]) / 10000000})
                    else:
                        # Balance sheet
                        if 'Total Assets' in df.index:
                            results.append({"statement_type": statement_type, "period": date_str, "line_item": "Total Assets", "value": float(df.loc['Total Assets', col]) / 10000000})
                        if 'Total Liabilities Net Minority Interest' in df.index:
                            results.append({"statement_type": statement_type, "period": date_str, "line_item": "Total Liabilities", "value": float(df.loc['Total Liabilities Net Minority Interest', col]) / 10000000})
                        if 'Stockholders Equity' in df.index:
                            results.append({"statement_type": statement_type, "period": date_str, "line_item": "Stockholders Equity", "value": float(df.loc['Stockholders Equity', col]) / 10000000})
                except Exception as e:
                    pass
            return results
            
        flat_list = []
        flat_list.extend(safe_extract(income_stmt, False, 'income_statement'))
        flat_list.extend(safe_extract(balance_sheet, True, 'balance_sheet'))
        flat_list.extend(safe_extract(cashflow, False, 'cash_flow'))
        return flat_list
    except Exception as e:
        print(f"YFinance fallback failed for {symbol}:", e)
        
    return []

@app.get("/api/company/{symbol}/quarterly")
@limiter.limit("60/minute")
def get_company_quarterly(symbol: str, request: Request):
    if supabase:
        try:
            db_symbol = symbol if not symbol.endswith(".NS") else symbol[:-3]
            res = supabase.table("quarterly_results").select("*").eq("symbol", db_symbol).execute()
            if res.data and len(res.data) > 0:
                return res.data[0]
        except Exception as e:
            print("Supabase fetch failed for quarterly:", str(e))
    return {"results": None}

@app.get("/api/company/{symbol}/peers")
@limiter.limit("60/minute")
def get_company_peers(symbol: str, request: Request):
    if supabase:
        try:
            db_symbol = symbol if not symbol.endswith(".NS") else symbol[:-3]
            res = supabase.table("peer_comparisons").select("*").eq("symbol", db_symbol).execute()
            if res.data and len(res.data) > 0:
                return res.data[0]
        except Exception as e:
            print("Supabase fetch failed for peers:", str(e))
    return {"peers": None}

