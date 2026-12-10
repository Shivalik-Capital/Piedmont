export type ShockYear = '2016' | '2008' | '2020';

export interface DatedFact {
  id: string;
  category: 'index' | 'policy' | 'macro' | 'corporate' | 'global';
  label: string;
  value: string;
  signedChange?: string; // Reserved strictly for signed numerical changes (+/-)
  observation_period: string;
  available_on: string;
  source: string;
  needsSourceCheck: boolean;
  note?: string;
}

export interface ArrivedLaterItem {
  id: string;
  label: string;
  summary: string;
  observation_period: string;
  available_on: string;
  lagLabel: string;
  source: string;
  needsSourceCheck: boolean;
}

export interface SectorExample {
  sector: string;
  exampleName: string;
  ticker: string;
  reaction: string;
  explainerSlug?: 'repo-rate' | 'cpi' | 'brent-crude' | 'gold';
}

export interface InflectionWeek {
  id: string;
  weekNumber: number;
  weekLabel: string;
  dateRange: string;
  cutoffIsoDate: string;
  skippedAfterLabel: string | null;
  summaryLine: string;
  datedFacts: DatedFact[];
  callPrompt: string;
  callPlaceholder: string;
  outcome: {
    headline: string;
    whatFollowed: string;
    whatHindsightHides: string;
    sectorReactions: SectorExample[];
  };
  whatWasKnown: {
    summary: string;
    macroTransmission: string;
    whereChainBroke: string;
    arrivedLater: ArrivedLaterItem[];
  };
  whatBreaksCode: {
    bugType:
      | 'Lookahead bias'
      | 'Revision trap'
      | 'Proxy mismatch'
      | 'Survivorship bias'
      | 'Halt & liquidity gap';
    title: string;
    brokenAssumption: string;
    badCode: string;
    fixRule: string;
  };
}

export interface ReplayEpisode {
  year: ShockYear;
  slug: string;
  title: string;
  span: string;
  totalCalendarWeeks: number;
  summaryQuestion: string;
  caseLabel: string;
  contextNote: string;
  sectorScope: SectorExample[];
  weeks: InflectionWeek[];
}

export const EPISODES: Record<ShockYear, ReplayEpisode> = {
  '2016': {
    year: '2016',
    slug: 'demonetization-2016',
    title: '2016 Currency Note Ban (Demonetisation)',
    span: 'Nov 2016 to May 2017 · 4 inflection weeks',
    totalCalendarWeeks: 26,
    summaryQuestion:
      'When 86% of cash stops working overnight, what breaks first: retail demand or bank credit?',
    caseLabel: 'Historical case study · Dates mark when each notice became public',
    contextNote:
      'Instead of charting every trading day, this case tracks four turning-point weeks across six months. Bank cash queues, policy reversals, and Q3 corporate filings did not arrive on the same schedule.',
    sectorScope: [
      {
        sector: 'Organized Jewellery',
        exampleName: 'Titan Company',
        ticker: 'TITAN',
        reaction: 'Initial drop in wedding cash purchases, then formal share gains over smaller jewellers.',
        explainerSlug: 'gold',
      },
      {
        sector: 'Commercial Banking',
        exampleName: 'HDFC Bank / SBI',
        ticker: 'HDFCBANK',
        reaction: 'Flooded with low-cost deposits, briefly offset by RBI 100% incremental CRR.',
        explainerSlug: 'repo-rate',
      },
      {
        sector: 'Discretionary & Auto',
        exampleName: 'Rural cash demand',
        ticker: 'MARUTI',
        reaction: 'Sharp short-term pause in tier-3 dealer cash bookings before digital recovery.',
      },
    ],
    weeks: [
      {
        id: '2016-w1',
        weekNumber: 1,
        weekLabel: 'Week of 8 Nov 2016',
        dateRange: '7 to 11 Nov 2016',
        cutoffIsoDate: '2016-11-11',
        skippedAfterLabel: 'Week of 8 Nov 2016 -> Week of 5 Dec 2016 · 4 weeks skipped',
        summaryLine: 'Rs 500 and Rs 1,000 notes invalidated overnight; US election surprise lands next morning.',
        datedFacts: [
          {
            id: '2016-w1-f1',
            category: 'policy',
            label: 'Currency note ban order',
            value: 'Rs 500 & Rs 1,000 cease to be legal tender at midnight (~86% of currency value in circulation)',
            observation_period: 'Evening of 8 Nov 2016',
            available_on: '2016-11-08',
            source: 'Govt of India Gazette notification / PM address (verify circular no. S.O. 3407(E))',
            // TODO: verify source & date against Gazette of India S.O. 3407(E) and RBI Annual Report 2016-17 exact %
            needsSourceCheck: true,
            note: 'Exact % share of high-denomination notes needs primary RBI Nov 2016 bulletin check.',
          },
          {
            id: '2016-w1-f2',
            category: 'index',
            label: 'Nifty 50 close (8 Nov -> 9 Nov)',
            value: '8,543 -> 8,432 (intraday gap lower ~6% before partial close recovery)',
            signedChange: '-1.30%',
            observation_period: 'Daily closes, 8–9 Nov 2016',
            available_on: '2016-11-09',
            source: 'Prior repo historical draft (attributed to NSE index series)',
            // TODO: verify source & date against official NSE historical daily index bhavcopy for Nov 8-11 2016
            needsSourceCheck: true,
            note: 'Carried from earlier repo dataset; cross-check 9 Nov exact intraday low.',
          },
          {
            id: '2016-w1-f3',
            category: 'global',
            label: 'US presidential election shock',
            value: 'Donald Trump wins presidency same morning IST; global risk-off open',
            observation_period: '9 Nov 2016 morning IST',
            available_on: '2016-11-09',
            source: 'Public election wire / market open reports',
            // TODO: verify source & date for US Treasury 10Y jump on Nov 9 2016
            needsSourceCheck: true,
          },
          {
            id: '2016-w1-f4',
            category: 'macro',
            label: 'Prevailing RBI Repo Rate',
            value: '6.25% (pre-shock stance)',
            observation_period: 'Oct 2016 policy',
            available_on: '2016-10-04',
            source: 'Prior repo draft (RBI MPC resolution)',
            // TODO: verify source & date against RBI Oct 4, 2016 MPC statement
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'Cash withdrawals are capped, ATMs are closed for 48 hours, and two shocks hit in 12 hours. Over the next month, do bond yields fall on surging bank deposits, or do equity earnings drop first?',
        callPlaceholder: 'Write 1 to 2 lines: e.g. Real estate & small jewellery take an immediate hit, while idle bank cash pushes bond yields down...',
        outcome: {
          headline: 'Cash deposits flooded banks fast, pulling sovereign yields lower while cash-heavy stocks slid through late December.',
          whatFollowed:
            'Over the next four weeks, bank deposits swelled past Rs 5 lakh crore in prior repo notes, 10-year G-Sec yields fell sharply from ~6.80% toward ~6.22%, and Nifty drifted below 8,000 before bottoming late in December.',
          whatHindsightHides:
            'In week 1, official guidance framed this as a 50-day normalization window. Nobody had live rural sales data, nobody knew RBI would freeze idle deposits with a temporary 100% CRR rule in late November, and nobody knew 99%+ of notes would eventually return.',
          sectorReactions: [
            {
              sector: 'Commercial Banking',
              exampleName: 'HDFC Bank / SBI',
              ticker: 'HDFCBANK',
              reaction: 'Huge CASA deposit inflows initially boosted bond portfolios, though credit growth paused.',
              explainerSlug: 'repo-rate',
            },
            {
              sector: 'Organized Jewellery',
              exampleName: 'Titan Company',
              ticker: 'TITAN',
              reaction: 'Fell roughly 8.5% in early shock trading (prior repo draft) as wedding cash sales stalled.',
              explainerSlug: 'gold',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'Only the midnight note-ban notification, immediate exchange limits, the US election outcome on Nov 9, and October macro prints were public during this week.',
          macroTransmission:
            'In normal conditions, a sudden drop in physical cash slows retail velocity and encourages rate-cut bets, pulling short-term and sovereign yields lower.',
          whereChainBroke:
            'Deposit inflows arrived faster than banks could lend. Instead of banks earning spread on free deposits, RBI drained excess liquidity later in November with a temporary 100% incremental CRR requirement.',
          arrivedLater: [
            {
              id: '2016-w1-l1',
              label: 'Temporary 100% incremental CRR notice',
              summary: 'RBI absorbed surplus bank deposits earned between Sep 16 and Nov 11 to stabilize overnight rates.',
              observation_period: 'Fortnights ending Nov 2016',
              available_on: '2016-11-26',
              lagLabel: 'Arrived ~2.5 weeks later',
              source: 'RBI press release archive',
              // TODO: verify source & date of exact Nov 26, 2016 RBI incremental CRR circular
              needsSourceCheck: true,
            },
            {
              id: '2016-w1-l2',
              label: 'Nov 2016 CPI retail inflation print',
              summary: 'Food price disinflation accelerated from distress selling of perishables, pulling Nov CPI lower.',
              observation_period: 'Nov 2016',
              available_on: '2016-12-13',
              lagLabel: 'Arrived ~5 weeks later',
              source: 'MoSPI CPI press note',
              // TODO: verify source & date of Nov 2016 MoSPI CPI print (exact release date Dec 12 or 13, 2016)
              needsSourceCheck: true,
            },
            {
              id: '2016-w1-l3',
              label: 'Q3 FY17 corporate earnings (Oct–Dec 2016)',
              summary: 'Actual quarterly revenue contraction in two-wheelers, cement, and discretionary retail.',
              observation_period: 'Q3 FY17 (ended 31 Dec 2016)',
              available_on: '2017-01-20',
              lagLabel: 'Arrived 10 to 13 weeks later',
              source: 'NSE / BSE quarterly filings',
              // TODO: verify source & date of individual Q3 FY17 company filing dates
              needsSourceCheck: true,
            },
            {
              id: '2016-w1-l4',
              label: 'Final count of returned currency notes (~99.3%)',
              summary: 'Almost all invalidated banknotes returned into the banking system, revising fiscal windfall assumptions.',
              observation_period: '2016–2017 return process',
              available_on: '2018-08-29',
              lagLabel: 'Arrived ~21 months later',
              source: 'RBI Annual Report 2017–18',
              // TODO: verify source & date of RBI 2017-18 Annual Report release date (Aug 2018 vs Aug 2017 interim count)
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Lookahead bias',
          title: 'Joining Q3 FY17 earnings on period_end instead of filing date',
          brokenAssumption:
            'Many student pandas pipelines align quarterly fundamentals to 2016-12-31 or forward-fill quarter outcomes back into November.',
          badCode: `# BUG: leaks Q3 earnings weeks before filings exist
df = prices.merge(fundamentals, left_on="date", right_on="quarter_end")
signal = df[df["date"] >= "2016-11-08"]["q3_revenue_growth"]`,
          fixRule:
            'Store both observation_period_end and available_on on every fundamental row, then filter strictly on available_on <= simulation_date.',
        },
      },
      {
        id: '2016-w2',
        weekNumber: 2,
        weekLabel: 'Week of 5 Dec 2016',
        dateRange: '5 to 9 Dec 2016',
        cutoffIsoDate: '2016-12-09',
        skippedAfterLabel: 'Week of 5 Dec 2016 -> Week of 30 Jan 2017 · 7 weeks skipped',
        summaryLine: 'First RBI MPC meeting post note ban surprisingly holds repo rate flat at 6.25%.',
        datedFacts: [
          {
            id: '2016-w2-f1',
            category: 'policy',
            label: 'RBI MPC rate decision',
            value: 'Repo held steady at 6.25%; temporary 100% incremental CRR withdrawn effective Dec 10',
            observation_period: 'Dec 2016 policy meeting',
            available_on: '2016-12-07',
            source: 'RBI MPC statement archive (carried from prior repo notes)',
            // TODO: verify source & date against RBI Dec 7, 2016 MPC resolution
            needsSourceCheck: true,
          },
          {
            id: '2016-w2-f2',
            category: 'index',
            label: 'Nifty 50 reference close (Dec 7)',
            value: '8,102 (approx -5.2% vs Nov 8)',
            signedChange: '-5.2%',
            observation_period: '7 Dec 2016 close',
            available_on: '2016-12-07',
            source: 'Prior repo chartPath series',
            // TODO: verify source & date against NSE historical close for Dec 7, 2016 (note Dec 7 RBI cut-hold triggered reaction)
            needsSourceCheck: true,
          },
          {
            id: '2016-w2-f3',
            category: 'global',
            label: 'Post-OPEC cut oil & INR',
            value: 'Brent firming after Nov 30 OPEC supply agreement; USD/INR weaker near 68s',
            observation_period: 'Early Dec 2016',
            available_on: '2016-12-05',
            source: 'Prior repo macro notes / OPEC Nov 30 release',
            // TODO: verify source & date for exact Brent & FBIL USD/INR spot on Dec 7, 2016
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'Markets priced in a rate cut to cushion the cash crunch. Instead, RBI held at 6.25%, citing OPEC oil upside and US Fed hikes. How does that hit equities and bonds over the next month?',
        callPlaceholder: 'Write 1 to 2 lines on how a hawkish pause hits rate-sensitive stocks vs bond yields...',
        outcome: {
          headline: 'Equities dipped into late December before turning sharply upward in January ahead of the Union Budget.',
          whatFollowed:
            'Nifty hit its December low near 7,893 later that month (prior repo series), while sovereign bond yields backed up briefly from their Nov 24 lows once markets saw RBI was not rushing into emergency cuts.',
          whatHindsightHides:
            'At the Dec 7 MPC, nobody had Q3 GDP or December CPI yet. Holding rates looked stubborn in real time, yet domestic SIP inflows and easing vegetable prices soon absorbed selling pressure.',
          sectorReactions: [
            {
              sector: 'Commercial Banking',
              exampleName: 'SBI / HDFC Bank',
              ticker: 'HDFCBANK',
              reaction: 'Withdrawing 100% CRR freed liquidity back into treasuries and T-bills.',
              explainerSlug: 'repo-rate',
            },
            {
              sector: 'Energy & Downstream',
              exampleName: 'OMC / Paints input watch',
              ticker: 'ASIANPAINT',
              reaction: 'Rising post-OPEC Brent started pressuring paint & fuel margin forecasts.',
              explainerSlug: 'brent-crude',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'By Dec 7, traders saw November bank deposit numbers, the OPEC Nov 30 production deal, and RBI prioritizing external FX stability over a domestic rate cut.',
          macroTransmission:
            'Normally, collapsing domestic demand pushes the central bank to cut repo rates cleanly.',
          whereChainBroke:
            'External constraints (rising global oil prices and a looming US Fed rate hike) overruled domestic disinflation for that meeting.',
          arrivedLater: [
            {
              id: '2016-w2-l1',
              label: 'Late Dec Nifty trough',
              summary: 'Equity index bottomed around 7,893 in late Dec before the Jan rally began.',
              observation_period: '26 Dec 2016 close',
              available_on: '2016-12-26',
              lagLabel: 'Arrived ~2.5 weeks later',
              source: 'Prior repo series (needs NSE verification)',
              // TODO: verify source & date against NSE closing prices Dec 12–30, 2016
              needsSourceCheck: true,
            },
            {
              id: '2016-w2-l2',
              label: 'Q3 FY17 GDP first release (and later revisions)',
              summary: 'Initial Q3 GDP printed ~7.0% YoY, surprising bears who expected an immediate crash, though back-series revisions shifted historical comparisons.',
              observation_period: 'Oct–Dec 2016 (Q3 FY17)',
              available_on: '2017-02-28',
              lagLabel: 'Arrived ~12 weeks later (+ revised years later)',
              source: 'MoSPI / NSO quarterly GDP release',
              // TODO: verify source & date of exact Q3 FY17 print released Feb 28, 2017 & subsequent MoSPI revision
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Revision trap',
          title: 'Using revised 2020 GDP tables to model Dec 2016 sentiment',
          brokenAssumption:
            'Pulling Q3 FY17 GDP growth from an unversioned macro API silently gives you statistics revised years later, not what anyone saw in late 2016 or Feb 2017.',
          badCode: `# BUG: modern macro API returns restated historical GDP
gdp = fetch_macro_series("IN_GDP_YOY").loc["2016-12-31"]`,
          fixRule:
            'Treat macro prints as vintage series keyed by (reference_quarter, release_date), or log release lag explicitly so Dec weeks never read February prints.',
        },
      },
      {
        id: '2016-w3',
        weekNumber: 3,
        weekLabel: 'Week of 30 Jan 2017',
        dateRange: '30 Jan to 3 Feb 2017',
        cutoffIsoDate: '2017-02-03',
        skippedAfterLabel: 'Week of 30 Jan 2017 -> Week of 8 May 2017 · 13 weeks skipped',
        summaryLine: 'First Feb 1 Union Budget and early Q3 corporate filings reveal listed vs unorganized divergence.',
        datedFacts: [
          {
            id: '2016-w3-f1',
            category: 'policy',
            label: 'Union Budget FY18 tabled Feb 1',
            value: 'Presented Feb 1 (moved forward from end-Feb); focus on digital payments and fiscal discipline',
            observation_period: 'Budget Day 2017',
            available_on: '2017-02-01',
            source: 'Ministry of Finance Budget Speech 2017-18',
            // TODO: verify source & date for exact Budget FY18 fiscal deficit target %
            needsSourceCheck: true,
          },
          {
            id: '2016-w3-f2',
            category: 'index',
            label: 'Nifty 50 reference close (Feb 1)',
            value: '8,716 (reclaims pre-note-ban range)',
            observation_period: '1 Feb 2017 close',
            available_on: '2017-02-01',
            source: 'Prior repo chartPath series',
            // TODO: verify source & date against NSE historical close for Feb 1, 2017
            needsSourceCheck: true,
          },
          {
            id: '2016-w3-f3',
            category: 'corporate',
            label: 'Early Q3 FY17 earnings window',
            value: 'Listed consumer/jewellery companies report sharp Nov dip followed by Dec recovery',
            observation_period: 'Oct–Dec 2016 quarter',
            available_on: '2017-02-03',
            source: 'BSE/NSE Q3 earnings notes (draft summary)',
            // TODO: verify source & date for specific Titan/HDFC Q3 FY17 filing dates & exact revenue % change
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'Nifty is already back above its Nov 8 level as Q3 filings trickle in. Should a researcher treat weak Nov–Dec volumes as temporary noise or a permanent hit to informal suppliers?',
        callPlaceholder: 'Write 1 to 2 lines on listed companies vs unorganized competitors...',
        outcome: {
          headline: 'Organized listed leaders rallied strongly into May as capital rotated out of informal cash channels.',
          whatFollowed:
            'Markets interpreted stable Budget arithmetic and mild Q3 hit among top brands as confirmation that large organized companies gained share from cash-only competitors.',
          whatHindsightHides:
            'Stock index recovery masked severe working-capital distress among unlisted MSMEs and cash-reliant builders whose numbers never entered Nifty 50 EPS totals.',
          sectorReactions: [
            {
              sector: 'Organized Jewellery',
              exampleName: 'Titan Company',
              ticker: 'TITAN',
              reaction: 'Recovery began as buyers moved toward formal billed showrooms.',
              explainerSlug: 'gold',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'Investors had Budget Day deficit targets, early Q3 filings from large-caps, and normalizing ATM cash limits.',
          macroTransmission:
            'Fiscal clarity plus recovering formal consumption typically tightens risk spreads.',
          whereChainBroke:
            'Large-cap listed earnings stopped reflecting average small-business reality, breaking the link between Nifty earnings growth and informal employment.',
          arrivedLater: [
            {
              id: '2016-w3-l1',
              label: 'GST launch disruption',
              summary: 'Rollout on July 1, 2017 forced another inventory destocking cycle across wholesale distributors.',
              observation_period: 'Q2 FY18 (Jul–Sep 2017)',
              available_on: '2017-07-01',
              lagLabel: 'Arrived ~5 months later',
              source: 'GST Council / corporate filings',
              // TODO: verify source & date for exact GST transition commentary in Q1/Q2 FY18 filings
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Proxy mismatch',
          title: 'Using Nifty 50 Q3 profit growth to proxy SME or national demand',
          brokenAssumption:
            'Assuming a 50-stock index sample represents aggregate domestic commerce ignores formal-vs-informal market-share transfers.',
          badCode: `# BUG: treats Nifty 50 formal-retail EPS as total economy demand
macro_proxy = nifty50_df.groupby("quarter")["net_profit"].sum().pct_change()`,
          fixRule:
            'Cross-check listed company revenue against broad IIP, GST/tax collections, or credit surveys rather than extrapolating mega-cap growth.',
        },
      },
      {
        id: '2016-w4',
        weekNumber: 4,
        weekLabel: 'Week of 8 May 2017',
        dateRange: '8 to 12 May 2017',
        cutoffIsoDate: '2017-05-12',
        skippedAfterLabel: null,
        summaryLine: 'Six months post shock: Nifty hits fresh 9,400 highs, INR strengthens, and CPI falls below 3%.',
        datedFacts: [
          {
            id: '2016-w4-f1',
            category: 'index',
            label: 'Nifty 50 reference close (May 9)',
            value: '9,400 area (+10% vs Nov 8 pre-shock)',
            signedChange: '+10.0%',
            observation_period: '9 May 2017 close',
            available_on: '2017-05-09',
            source: 'Prior repo historical draft',
            // TODO: verify source & date against NSE close on May 9, 2017 (or closest session)
            needsSourceCheck: true,
          },
          {
            id: '2016-w4-f2',
            category: 'macro',
            label: 'Spring 2017 CPI & USD/INR context',
            value: 'CPI near 2.99% (Apr print); USD/INR firmer near 64.6',
            observation_period: 'Apr–May 2017',
            available_on: '2017-05-12',
            source: 'Prior repo macro draft (MoSPI / RBI reference)',
            // TODO: verify source & date for Apr 2017 CPI exact print (2.99% on May 12 release) & May 2017 INR
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'Six months on, the index is +10% above Nov 8 and CPI is near 3%. Before closing the episode, what survivor risk is hiding inside the sectors that recovered slowest?',
        callPlaceholder: 'Write 1 to 2 lines on leveraged real estate, regional banks, or MSME credit...',
        outcome: {
          headline: 'Headline indices hit highs, but balance-sheet cracks in real estate and leveraged NBFCs compounded into 2018.',
          whatFollowed:
            'Over the next 15 months, Nifty climbed higher led by private banks, IT, and retail franchises, even as smaller real-estate developers and non-bank lenders faced tightening wholesale funding culminating in late-2018 IL&FS stress.',
          whatHindsightHides:
            'Checking only Nifty 50 survivors makes Nov 2016 look like an uncomplicated dip-buying setup; checking delisted or distressed credit issuers tells a different risk story.',
          sectorReactions: [
            {
              sector: 'Commercial Banking',
              exampleName: 'Private retail banks',
              ticker: 'HDFCBANK',
              reaction: 'Captured CASA share while PSU NPAs kept asset recognition heavy.',
              explainerSlug: 'repo-rate',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'Markets saw sub-3% CPI, appreciating INR, steady domestic mutual fund SIP inflows, and upcoming July 2017 GST launch.',
          macroTransmission:
            'Disinflation + INR appreciation drew foreign equity and bond inflows, expanding large-cap P/E multiples.',
          whereChainBroke:
            'Abundant deposit liquidity compressed risk spreads too aggressively inside shadow lenders (NBFCs), masking asset-liability duration mismatches.',
          arrivedLater: [
            {
              id: '2016-w4-l1',
              label: '2018 IL&FS & NBFC wholesale funding squeeze',
              summary: 'Over-leveraged property & infrastructure borrowers defaulted when commercial paper markets froze in Sep 2018.',
              observation_period: 'Sep–Oct 2018',
              available_on: '2018-09-15',
              lagLabel: 'Arrived ~16 months later',
              source: 'RBI FSR / Credit rating downgrades',
              // TODO: verify source & date of first IL&FS CP default notices in Aug/Sep 2018
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Survivorship bias',
          title: 'Testing a 2016 "post-shock winner" basket using current index constituents',
          brokenAssumption:
            'Querying today’s Nifty 50 or Midcap list back to 2016 drops lenders and mid-caps that collapsed or lost index membership in 2018–2020.',
          badCode: `# BUG: filters history using 2026 constituent list
universe = get_current_index_constituents("NIFTY50")
hist = prices[prices["symbol"].isin(universe) & (prices["date"] >= "2016-11-08")]`,
          fixRule:
            'Always fetch historical index membership tables keyed by effective_from and effective_to dates.',
        },
      },
    ],
  },

  '2008': {
    year: '2008',
    slug: 'gfc-2008',
    title: '2008 · Global Credit Freeze',
    span: 'Sep 2008 to May 2009 · 5 inflection weeks',
    totalCalendarWeeks: 36,
    summaryQuestion:
      'If Indian banks held almost no US subprime debt, why did Nifty drop more than half?',
    caseLabel: 'Historical case study · Dates mark when each notice became public',
    contextNote:
      'Focuses on five inflection weeks from Lehman week to May 2009 upper circuits. Tracks how offshore dollar funding, double-digit wholesale inflation, and an accounting scandal collided.',
    sectorScope: [
      {
        sector: 'Private Banking',
        exampleName: 'ICICI Bank',
        ticker: 'ICICIBANK',
        reaction: 'Hit hard by UK subsidiary exposure rumors and wholesale funding stress.',
        explainerSlug: 'repo-rate',
      },
      {
        sector: 'IT Services',
        exampleName: 'TCS / Satyam shock',
        ticker: 'TCS',
        reaction: 'Client tech freeze plus Satyam Jan 2009 governance panic tested survivor multiples.',
      },
      {
        sector: 'Energy & Refining',
        exampleName: 'Reliance / ONGC context',
        ticker: 'RELIANCE',
        reaction: 'Brent fell from ~$95 to ~$42 across the crisis, scrambling global margin models.',
        explainerSlug: 'brent-crude',
      },
    ],
    weeks: [
      {
        id: '2008-w1',
        weekNumber: 1,
        weekLabel: 'Week of 15 Sep 2008',
        dateRange: '15 to 19 Sep 2008',
        cutoffIsoDate: '2008-09-19',
        skippedAfterLabel: 'Week of 15 Sep 2008 -> Week of 6 Oct 2008 · 3 weeks skipped',
        summaryLine: 'Lehman files Chapter 11; RBI stresses minimal Indian bank subprime holdings.',
        datedFacts: [
          {
            id: '2008-w1-f1',
            category: 'global',
            label: 'Lehman Brothers bankruptcy',
            value: 'Chapter 11 filing in New York; Merrill Lynch rescue sale announced',
            observation_period: '15 Sep 2008',
            available_on: '2008-09-15',
            source: 'US bankruptcy filing / wire news',
            needsSourceCheck: true, // TODO: verify source & date of Lehman filing timestamp in IST
          },
          {
            id: '2008-w1-f2',
            category: 'index',
            label: 'Nifty 50 / Sensex (Sep 15 reference)',
            value: 'Nifty ~4,038 · Sensex ~13,531',
            signedChange: '-3.35%',
            observation_period: '15 Sep 2008 close',
            available_on: '2008-09-15',
            source: 'Prior repo draft (cross-check NSE Sep 15 exact close)',
            // TODO: verify source & date: verify exact NSE Sep 15 2008 Nifty close (note 4,074 vs 4,038 in drafts)
            needsSourceCheck: true,
          },
          {
            id: '2008-w1-f3',
            category: 'macro',
            label: 'RBI Repo Rate & WPI context',
            value: 'Repo at 9.00%; double-digit WPI inflation (~12% area) + Brent ~$95.7/bbl',
            observation_period: 'Sep 2008',
            available_on: '2008-09-15',
            source: 'Prior repo draft (RBI / Commerce Ministry)',
            // TODO: verify source & date against RBI DBIE weekly Sep 2008 bulletin
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'RBI states Indian banks have no direct US subprime holdings, yet foreign funds need dollar cash immediately. Does India decouple over the next three weeks, or sell off anyway?',
        callPlaceholder: 'Write 1 to 2 lines on foreign redemption selling vs domestic fundamentals...',
        outcome: {
          headline: 'No decoupling: FII cash redemptions and frozen commercial paper crushed liquid large-caps within weeks.',
          whatFollowed:
            'Even without direct subprime losses, global hedge funds sold their most liquid emerging-market holdings to meet Western margin calls. Nifty fell nearly 19% further by Oct 10.',
          whatHindsightHides:
            'In mid-September, domestic brokerage notes still cited high domestic GDP growth (~7%+) as insulation against Wall Street contagion.',
          sectorReactions: [
            {
              sector: 'Private Banking',
              exampleName: 'ICICI Bank',
              ticker: 'ICICIBANK',
              reaction: 'Sold off on international bond-book exposure concerns.',
              explainerSlug: 'repo-rate',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'Traders knew Lehman failed and RBI held repo rates tight at 9.00% to fight double-digit inflation.',
          macroTransmission:
            'Tight repo (9%) + high crude oil ($95+) kept domestic borrowing costs elevated right as external dollar funding froze.',
          whereChainBroke:
            'Accounting solvency on Indian loan books did not stop equity prices from dropping: foreign funds sold India because India was liquid enough to convert to USD fast.',
          arrivedLater: [
            {
              id: '2008-w1-l1',
              label: 'AIG $85B rescue & global interbank freeze',
              summary: 'Credit markets seized within days of Sep 15, pushing global money funds into Treasury hoarding.',
              observation_period: 'Mid–late Sep 2008',
              available_on: '2008-09-17',
              lagLabel: 'Arrived days/weeks later',
              source: 'US Federal Reserve press archive',
              // TODO: verify source & date of exact Federal Reserve AIG facility announcement
              needsSourceCheck: true,
            },
            {
              id: '2008-w1-l2',
              label: 'Q2 FY09 India GDP slowdown print',
              summary: 'Showed industrial deceleration hitting domestic demand, published end-November.',
              observation_period: 'Q2 FY09 (Jul–Sep 2008)',
              available_on: '2008-11-28',
              lagLabel: 'Arrived ~10 weeks later',
              source: 'CSO / MoSPI archive',
              // TODO: verify source & date of exact Nov 28, 2008 CSO Q2 FY09 GDP release
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Proxy mismatch',
          title: 'Relying on "zero direct subprime exposure" balance-sheet flags',
          brokenAssumption:
            'Screening out crisis exposure solely via direct US asset holdings misses foreign fund ownership (FII flow sensitivity).',
          badCode: `# BUG: marks banks "safe" using domestic asset exposure alone
safe = banks[banks["us_subprime_exposure"] == 0]`,
          fixRule:
            'Include foreign fund ownership concentration and short-term commercial-paper funding dependence in stress scripts.',
        },
      },
      {
        id: '2008-w2',
        weekNumber: 2,
        weekLabel: 'Week of 6 Oct 2008',
        dateRange: '6 to 10 Oct 2008',
        cutoffIsoDate: '2008-10-10',
        skippedAfterLabel: 'Week of 6 Oct 2008 -> Week of 20 Oct 2008 · 2 weeks skipped',
        summaryLine: 'Black Friday liquidation hits; RBI cuts CRR 150 bps while holding 9% repo rate.',
        datedFacts: [
          {
            id: '2008-w2-f1',
            category: 'index',
            label: 'Nifty 50 reference close (Oct 10)',
            value: '3,279 · Sensex ~10,527',
            signedChange: '-7.95%',
            observation_period: '10 Oct 2008 session',
            available_on: '2008-10-10',
            source: 'Prior repo draft (NSE / BSE close series)',
            // TODO: verify source & date against NSE Oct 10, 2008 daily close
            needsSourceCheck: true,
          },
          {
            id: '2008-w2-f2',
            category: 'policy',
            label: 'RBI emergency 150 bps CRR cut',
            value: 'Cash Reserve Ratio reduced toward 7.50% to unlock Rs 60,000 Cr into money markets; Repo unchanged at 9.00%',
            observation_period: '10 Oct 2008 notice',
            available_on: '2008-10-10',
            source: 'RBI Oct 2008 press release (prior repo draft)',
            // TODO: verify source & date of exact Oct 10 vs Oct 6/11 staged CRR cut notifications by RBI
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'Domestic debt mutual funds are facing sudden corporate redemptions, yet WPI inflation is still over 11%. Will RBI cut the policy repo rate next, or stick to liquidity injections?',
        callPlaceholder: 'Write 1 to 2 lines on inflation vs interbank freeze...',
        outcome: {
          headline: 'Just 10 days later, RBI abandoned inflation restraint and delivered an emergency 100 bps repo rate cut.',
          whatFollowed:
            'Mutual fund redemption pressure spread briefly to bank deposit rumors (ICICI Bank branches mid-October), forcing RBI to slash the repo rate to 8.00% on Oct 20 and open dedicated mutual fund repo windows.',
          whatHindsightHides:
            'On Oct 10, double-digit WPI still made mainstream economists bet against an immediate repo cut.',
          sectorReactions: [
            {
              sector: 'Energy / Refining',
              exampleName: 'Reliance Industries',
              ticker: 'RELIANCE',
              reaction: 'Sold off sharply alongside FII baskets despite solid prior refining margins.',
              explainerSlug: 'brent-crude',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'Commercial paper rates spiked, global equities suffered severe weekly drops, and Brent slid quickly from $95 toward $77.',
          macroTransmission:
            'Falling oil reduces future inflation, opening eventual central-bank room to ease.',
          whereChainBroke:
            'Mutual funds holding corporate commercial paper could not sell illiquid paper at par during redemptions, turning bond redemptions into an equity/money-market scramble.',
          arrivedLater: [
            {
              id: '2008-w2-l1',
              label: 'Emergency 100 bps Repo cut (Oct 20)',
              summary: 'First unscheduled repo rate reduction in four years.',
              observation_period: '20 Oct 2008',
              available_on: '2008-10-20',
              lagLabel: 'Arrived 10 days later',
              source: 'RBI press release archive',
              // TODO: verify source & date of Oct 20, 2008 RBI repo rate notification
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Halt & liquidity gap',
          title: 'Assuming corporate debt and equity baskets always clear at close',
          brokenAssumption:
            'Using last-traded corporate bond or mid-cap closing marks assumes zero bid-ask widening during redemption waves.',
          badCode: `# BUG: values illiquid CP / mid-cap holdings with zero haircut in stress
nav = (positions * last_close).sum()`,
          fixRule:
            'Check traded volume / circuit-limit flags and apply liquidity haircuts whenever interbank call rates spike.',
        },
      },
      {
        id: '2008-w3',
        weekNumber: 3,
        weekLabel: 'Week of 20 Oct 2008',
        dateRange: '20 to 24 Oct 2008',
        cutoffIsoDate: '2008-10-24',
        skippedAfterLabel: 'Week of 20 Oct 2008 -> Week of 5 Jan 2009 · 10 weeks skipped',
        summaryLine: 'RBI slashes repo 100 bps to 8.00%; Nifty slides to 2,584 on Oct 24.',
        datedFacts: [
          {
            id: '2008-w3-f1',
            category: 'policy',
            label: 'RBI Repo Rate Cut',
            value: '9.00% -> 8.00% (-100 bps) + special mutual fund liquidity window',
            signedChange: '-1.00%',
            observation_period: '20 Oct 2008',
            available_on: '2008-10-20',
            source: 'Prior repo draft (RBI release)',
            // TODO: verify source & date against RBI Oct 20, 2008 circular
            needsSourceCheck: true,
          },
          {
            id: '2008-w3-f2',
            category: 'index',
            label: 'Nifty 50 reference close (Oct 24)',
            value: '2,584 · Sensex ~8,701 · Brent crude ~$64.5 · USD/INR ~49.85',
            signedChange: '-7.20%',
            observation_period: '24 Oct 2008',
            available_on: '2008-10-24',
            source: 'Prior repo draft (NSE/BSE)',
            // TODO: verify source & date for Oct 24, 2008 Nifty/Sensex/USD-INR exact closes (note intraday bottom Oct 27)
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'Even after an emergency 100 bps repo cut, Nifty hits 2,584 (~60% off peak). Do aggressive rate cuts trigger a quick V-bottom from here, or does another domestic shock break the floor?',
        callPlaceholder: 'Write 1 to 2 lines on whether Oct 2008 marks the final bottom or another leg lower...',
        outcome: {
          headline: 'Nifty stabilized around 2,500–3,000 for months, only to re-test the low in March 2009 after Satyam.',
          whatFollowed:
            'After touching intraday lows near 2,252–2,524 in late Oct (verify primary NSE intraday print), Nifty bounced past 3,000 in Nov before January accounting fraud at Satyam and global S&P lows pulled it back to 2,573 in March 2009.',
          whatHindsightHides:
            'In October 2008, many analysts argued Nifty would break 2,000; almost nobody anticipated a major corporate fraud in a Nifty IT heavyweight two months later.',
          sectorReactions: [
            {
              sector: 'IT Services',
              exampleName: 'TCS Q2 FY09 print',
              ticker: 'TCS',
              reaction: 'Solid core margins cushioned longer-term compounding relative to leveraged peers.',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'Markets saw central banks cutting fast, crude collapsing under $65, and foreign outflows exhausting late in the month.',
          macroTransmission:
            'Lower oil + aggressive rate cuts typically lay the floor for equity valuations.',
          whereChainBroke:
            'Credit aversion kept corporate spreads wide for months; rate cuts do not repair balance sheets or governance overnight.',
          arrivedLater: [
            {
              id: '2008-w3-l1',
              label: 'Oct 27 intraday trough',
              summary: 'Subsequent Monday printed the intraday crisis low before stabilizing.',
              observation_period: '27 Oct 2008',
              available_on: '2008-10-27',
              lagLabel: 'Arrived 3 days later',
              source: 'NSE archive (check exact intraday low 2,252.75 vs 2,524)',
              // TODO: verify source & date of exact NSE Oct 27, 2008 Nifty intraday low
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Lookahead bias',
          title: 'Labeling Oct 24 as "the bottom" in feature prep',
          brokenAssumption:
            'Marking October 2008 as a known market bottom ahead of time uses knowledge that 2,573 in March 2009 would hold.',
          badCode: `# BUG: looks forward across the full crisis to tag "capitulation"
df["is_bottom"] = df["nifty"] == df["nifty"].min()`,
          fixRule:
            'Any market-phase classifier in a script may use only rolling trailing windows [t - lookback, t], never min/max over future dates.',
        },
      },
      {
        id: '2008-w4',
        weekNumber: 4,
        weekLabel: 'Week of 5 Jan 2009',
        dateRange: '5 to 9 Jan 2009',
        cutoffIsoDate: '2009-01-09',
        skippedAfterLabel: 'Week of 5 Jan 2009 -> Week of 18 May 2009 · 18 weeks skipped',
        summaryLine: 'Satyam chairman confesses multi-year accounting fraud on Jan 7; IT index drops ~20%.',
        datedFacts: [
          {
            id: '2008-w4-f1',
            category: 'corporate',
            label: 'Satyam Computer confession letter',
            value: 'Chairman admits falsifying cash balances and earnings (~Rs 7,136 Cr noted in prior draft)',
            signedChange: '-78%',
            observation_period: '7 Jan 2009 disclosure',
            available_on: '2009-01-07',
            source: 'BSE / SEBI disclosure archive (prior repo draft)',
            // TODO: verify source & date against exact BSE Jan 7, 2009 Satyam filing & exact single-day % drop
            needsSourceCheck: true,
          },
          {
            id: '2008-w4-f2',
            category: 'index',
            label: 'Nifty 50 / Sensex (Jan 7 reference)',
            value: 'Nifty ~2,950 · Sensex ~9,586 · RBI Repo cut to 5.50%',
            signedChange: '-6.15%',
            observation_period: '7 Jan 2009 close',
            available_on: '2009-01-07',
            source: 'Prior repo draft',
            // TODO: verify source & date against NSE Jan 7, 2009 close and exact Jan 2 2009 RBI repo cut print
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'Just as rate cuts reach 5.50%, India’s fourth-largest IT company confesses its audited cash doesn’t exist. How does this change risk pricing for the whole IT sector and auditor-checked stocks?',
        callPlaceholder: 'Write 1 to 2 lines on governance contagion vs flight to quality...',
        outcome: {
          headline: 'Nifty re-tested ~2,573 in March 2009 before Tech Mahindra acquired Satyam and markets rallied.',
          whatFollowed:
            'Within 90 days, the government-appointed board auctioned Satyam to Tech Mahindra, containing systemic IT spillover while quality capital concentrated in Tata Group and Infosys.',
          whatHindsightHides:
            'On Jan 7, foreign investors openly questioned audited Indian financials broadly; a fast court-backed rescue wasn’t assured.',
          sectorReactions: [
            {
              sector: 'IT Services',
              exampleName: 'TCS / Infosys vs Satyam',
              ticker: 'TCS',
              reaction: 'Initial sector panic turned into market-share flight toward tier-1 Tata/Infosys balances.',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'Satyam confessed Jan 7; global WPI had collapsed toward ~5.6% as crude fell to ~$42, enabling 350 bps of cumulative RBI repo cuts.',
          macroTransmission:
            'Cheaper borrowing rates normally lift valuation multiples cleanly.',
          whereChainBroke:
            'An idiosyncratic fraud shock raised equity risk premiums across every company regardless of cheap RBI liquidity.',
          arrivedLater: [
            {
              id: '2008-w4-l1',
              label: 'Satyam auction to Tech Mahindra',
              summary: 'Auction completed April 2009, stabilizing customer contracts.',
              observation_period: 'Apr 2009',
              available_on: '2009-04-13',
              lagLabel: 'Arrived ~14 weeks later',
              source: 'MCA / Exchange filing archive',
              // TODO: verify source & date of Tech Mahindra winning bid announcement in Apr 2009
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Survivorship bias',
          title: 'Omitting SATYAMCOMP when backtesting Nifty 50 or Nifty IT in 2008–09',
          brokenAssumption:
            'Modern market databases drop delisted/merged tickers like Satyam Computer, artificially inflating historical IT basket returns.',
          badCode: `# BUG: downloads only currently active *.NS tickers for 2008 test
it_stocks = ["TCS.NS", "INFY.NS", "WIPRO.NS", "HCLTECH.NS"]
returns = download_prices(it_stocks, start="2008-09-01")`,
          fixRule:
            'Include historical index additions/removals and delisted/acquired names (`SATYAMCOMP`) at dated membership weights.',
        },
      },
      {
        id: '2008-w5',
        weekNumber: 5,
        weekLabel: 'Week of 18 May 2009',
        dateRange: '18 to 22 May 2009',
        cutoffIsoDate: '2009-05-22',
        skippedAfterLabel: null,
        summaryLine: 'General election verdict triggers two consecutive upper circuits; trading halts for the day.',
        datedFacts: [
          {
            id: '2008-w5-f1',
            category: 'index',
            label: 'Nifty 50 / Sensex (May 18)',
            value: 'Nifty ~4,321 · Sensex ~14,284 · Upper circuit triggered twice, market halted',
            signedChange: '+17.74%',
            observation_period: '18 May 2009 session',
            available_on: '2009-05-18',
            source: 'Prior repo draft (NSE May 18 halt archive)',
            // TODO: verify source & date against exact NSE May 18, 2009 open/halt timestamps and close
            needsSourceCheck: true,
          },
          {
            id: '2008-w5-f2',
            category: 'macro',
            label: 'Policy rate & inflation (May 2009)',
            value: 'RBI Repo at 4.75%; WPI near 0.6%; Brent crude ~58.2',
            observation_period: 'May 2009',
            available_on: '2009-05-18',
            source: 'Prior repo draft',
            // TODO: verify source & date against RBI May 2009 policy release
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'A stable election mandate flips market sentiment overnight, locking NSE at a +20% upper limit within minutes. How could a stop-loss / momentum strategy actually fill orders that morning?',
        callPlaceholder: 'Write 1 to 2 lines on execution gaps during upper circuit freezes...',
        outcome: {
          headline: 'Upper circuits prevented shorts from covering at market open, locking in huge gap slippage.',
          whatFollowed:
            'Indian equities recovered most of the 2008 crisis losses over the following year as global QE and 4.75% domestic repo rates fueled earnings expansion.',
          whatHindsightHides:
            'Simulated backtests assume you bought May 18 at the prior Friday close of ~3,670; in reality, exchange circuit halts meant almost zero volume cleared until the next session.',
          sectorReactions: [
            {
              sector: 'Banking & Infra',
              exampleName: 'Private & PSU Financials',
              ticker: 'ICICIBANK',
              reaction: 'Surged over 20% on policy continuity expectations.',
              explainerSlug: 'repo-rate',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'Election seat counts over the weekend removed coalition breakup fears, colliding with 4.75% RBI policy rates.',
          macroTransmission:
            'Political certainty compressed sovereign risk premiums right on top of low interest rates.',
          whereChainBroke:
            'Order-book liquidity vanished on the upside: zero sellers meant continuous-price assumptions failed completely.',
          arrivedLater: [
            {
              id: '2008-w5-l1',
              label: '2009–2010 CPI food inflation rebound',
              summary: 'Weak 2009 monsoon + stimulus later pushed CPI back up, forcing RBI tightening by 2010.',
              observation_period: 'Late 2009 – 2010',
              available_on: '2010-01-29',
              lagLabel: 'Arrived ~8 months later',
              source: 'RBI policy archive',
              // TODO: verify source & date of 2010 RBI CRR/repo tightening cycle start
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Halt & liquidity gap',
          title: 'Filling gap-open orders at yesterday’s close during a 20% circuit halt',
          brokenAssumption:
            'Standard daily-bar backtesters fill entry/stop orders at Open or Close even on sessions halted with zero sellers.',
          badCode: `# BUG: assumes unlimited fill liquidity on 18 May 2009
if signal_on_friday:
    fill_price = next_day["open"] # locked at +10% / +20% halt`,
          fixRule:
            'Guard entry/exit fills with volume > threshold and abs(pct_gap) < exchange_circuit_limit; carry unfilled orders to the next open session.',
        },
      },
    ],
  },

  '2020': {
    year: '2020',
    slug: 'covid-2020',
    title: '2020 · Nationwide Lockdown Shock',
    span: 'Mar 2020 to Oct 2020 · 4 inflection weeks',
    totalCalendarWeeks: 33,
    summaryQuestion:
      'Why did equities hit a bottom in March while GDP printed its worst contraction months later?',
    caseLabel: 'Historical case study · Dates mark when each notice became public',
    contextNote:
      'Tracks four turning-point weeks from March 2020 oil war + Yes Bank week through the Oct 2020 recovery above 12,000, highlighting the gap between same-day asset repricing and delayed quarterly GDP prints.',
    sectorScope: [
      {
        sector: 'Private Banking',
        exampleName: 'HDFC Bank / Moratorium book',
        ticker: 'HDFCBANK',
        reaction: 'Sold off sharply on moratorium NPA fears in March before stabilizing as collections recovered.',
        explainerSlug: 'repo-rate',
      },
      {
        sector: 'Energy & Telecom',
        exampleName: 'Reliance Industries (Jio deal)',
        ticker: 'RELIANCE',
        reaction: 'Hit hard in March by oil crash, then surged in April on Rs 43,574 Cr Facebook-Jio investment.',
        explainerSlug: 'brent-crude',
      },
      {
        sector: 'IT & Cloud Services',
        exampleName: 'Infosys / WFH shift',
        ticker: 'INFY',
        reaction: 'Recovered rapidly as enterprise remote work accelerated digital contracts.',
      },
    ],
    weeks: [
      {
        id: '2020-w1',
        weekNumber: 1,
        weekLabel: 'Week of 2 Mar 2020',
        dateRange: '2 to 6 Mar 2020',
        cutoffIsoDate: '2020-03-06',
        skippedAfterLabel: 'Week of 2 Mar 2020 -> Week of 23 Mar 2020 · 3 weeks skipped',
        summaryLine: 'Yes Bank placed under RBI moratorium on Mar 5 just as global travel slows.',
        datedFacts: [
          {
            id: '2020-w1-f1',
            category: 'policy',
            label: 'RBI Yes Bank moratorium',
            value: '30-day moratorium & Rs 50,000 withdrawal cap imposed Mar 5; SBI consortium rescue outlined',
            observation_period: '5 Mar 2020',
            available_on: '2020-03-05',
            source: 'Prior repo draft (RBI press release)',
            // TODO: verify source & date against RBI Mar 5, 2020 Yes Bank press note
            needsSourceCheck: true,
          },
          {
            id: '2020-w1-f2',
            category: 'index',
            label: 'Nifty 50 (Mar 5 close)',
            value: '11,269 (down ~2.25% on session) · Brent ~$46.8 · RBI Repo 5.15%',
            signedChange: '-2.25%',
            observation_period: '5 Mar 2020',
            available_on: '2020-03-05',
            source: 'Prior repo draft (NSE)',
            // TODO: verify source & date against NSE Mar 5, 2020 exact close
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'A private bank just went under an RBI moratorium while Brent crude is sliding toward $46. Are Indian equities pricing an isolated domestic bank cleanup or an economy-wide freeze?',
        callPlaceholder: 'Write 1 to 2 lines on banking stress vs pandemic lockdown odds...',
        outcome: {
          headline: 'Three days later OPEC+ collapsed oil talks, and within 18 days India entered a 21-day nationwide lockdown.',
          whatFollowed:
            'On Monday Mar 9 Brent dropped ~25%, WHO called a pandemic on Mar 11/12, and Nifty hit 10% lower circuits by Mar 23.',
          whatHindsightHides:
            'In the first week of March, domestic analysts focused mostly on Yes Bank AT1 bond write-downs; almost no model carried a 21-day total national shutdown.',
          sectorReactions: [
            {
              sector: 'Private Banking',
              exampleName: 'Private lenders',
              ticker: 'HDFCBANK',
              reaction: 'Sold off on deposit flight fears across mid-tier private banks.',
              explainerSlug: 'repo-rate',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'Investors had the Yes Bank moratorium terms, rising European COVID cases, and pre-war Brent at $46.80.',
          macroTransmission:
            'Normally, falling crude oil is bullish for India (lower import bill and lower inflation).',
          whereChainBroke:
            'Demand-destruction crude drops (because flights and factories stop) hurt equities alongside falling oil instead of boosting margins.',
          arrivedLater: [
            {
              id: '2020-w1-l1',
              label: 'OPEC+ breakdown & Mar 9 oil crash',
              summary: 'Brent plunged ~25% toward $31 on Saudi-Russia supply clash.',
              observation_period: '9 Mar 2020',
              available_on: '2020-03-09',
              lagLabel: 'Arrived 3 days later',
              source: 'ICE / Energy wire',
              // TODO: verify source & date of exact Mar 9, 2020 Brent intraday/close print
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Proxy mismatch',
          title: 'Assuming negative Nifty-to-Brent correlation always means "lower oil = rally"',
          brokenAssumption:
            'Hardcoding historical negative beta (`oil down => buy paints/aviation`) breaks when crude drops from global travel shutdowns.',
          badCode: `# BUG: buys aviation blindly on every crude drop
if brent_pct_1d < -0.10:
    weight["INDIGO"] = +0.20`,
          fixRule:
            'Distinguish supply-driven oil drops (margin boost) from global demand shocks where passenger volumes fall faster than fuel bills.',
        },
      },
      {
        id: '2020-w2',
        weekNumber: 2,
        weekLabel: 'Week of 23 Mar 2020',
        dateRange: '23 to 27 Mar 2020',
        cutoffIsoDate: '2020-03-27',
        skippedAfterLabel: 'Week of 23 Mar 2020 -> Week of 20 Apr 2020 · 4 weeks skipped',
        summaryLine: '10% lower circuit halt & 21-day lockdown on Mar 23/24, followed by RBI 75 bps repo cut on Mar 27.',
        datedFacts: [
          {
            id: '2020-w2-f1',
            category: 'index',
            label: 'Nifty 50 lower circuit session (Mar 23)',
            value: '7,610 close (trading halted 45 min on 10% circuit; intraday low 7,511 noted in prior draft)',
            signedChange: '-12.98%',
            observation_period: '23 Mar 2020',
            available_on: '2020-03-23',
            source: 'Prior repo draft (NSE)',
            // TODO: verify source & date against NSE Mar 23, 2020 exact open, halt, low & close
            needsSourceCheck: true,
          },
          {
            id: '2020-w2-f2',
            category: 'policy',
            label: 'Nationwide 21-day lockdown + RBI Mar 27 package',
            value: 'Lockdown declared Mar 24 evening; RBI cuts Repo 75 bps to 4.40%, announces 3-month EMI moratorium & TLTRO liquidity',
            signedChange: '-0.75%',
            observation_period: '24–27 Mar 2020',
            available_on: '2020-03-27',
            source: 'Govt order / RBI Mar 27 statement (prior repo draft)',
            // TODO: verify source & date against RBI Mar 27, 2020 Governor statement & exact Rs 3.74L Cr calculation
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'Factories and trains are shut, Nifty is down ~40% from peak, and RBI just cut repo to 4.40% with an EMI moratorium. Does India wait for Q1 GDP numbers before bouncing, or do liquidity cuts reprice faster?',
        callPlaceholder: 'Write 1 to 2 lines on EMI moratorium / liquidity vs upcoming Q1 earnings...',
        outcome: {
          headline: 'March 23 turned out to be the absolute price bottom (~7,511 intraday) despite terrible Q1 economic prints arriving months later.',
          whatFollowed:
            'From 7,610 on Mar 23, Nifty recovered past 8,660 by Mar 27 and climbed steadily toward 9,200+ in April.',
          whatHindsightHides:
            'In March 2020, nobody knew whether loan moratoriums would hide massive permanent bank NPAs or last 3 vs 6 months.',
          sectorReactions: [
            {
              sector: 'Banking',
              exampleName: 'HDFC Bank',
              ticker: 'HDFCBANK',
              reaction: 'Deep March drawdown followed by gradual stabilization once moratorium & RBI TLTRO eased funding fear.',
              explainerSlug: 'repo-rate',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'Markets saw trading halts, complete lockdown restrictions, Brent under $25, and synchronized Fed/RBI liquidity support on Mar 27.',
          macroTransmission:
            'Central bank TLTRO windows + lower policy rates lower the risk-free discount rate quickly.',
          whereChainBroke:
            'With physical commerce halted, lower borrowing rates couldn’t spur new capital expenditure immediately; instead, excess liquidity repriced financial assets ahead of real output.',
          arrivedLater: [
            {
              id: '2020-w2-l1',
              label: 'Q1 FY21 India GDP contraction (-23.9% first print)',
              summary: 'Historic Apr–Jun quarter contraction only published at the end of August.',
              observation_period: 'Apr–Jun 2020 (Q1 FY21)',
              available_on: '2020-08-31',
              lagLabel: 'Arrived ~5 months later',
              source: 'NSO / MoSPI press release',
              // TODO: verify source & date against Aug 31, 2020 MoSPI release (-23.9% initial vs later revisions)
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Halt & liquidity gap',
          title: 'Executing limit orders inside a 45-minute circuit freeze',
          brokenAssumption:
            'Assuming stop-losses fill cleanly at -10.0% when NSE halts all continuous matching at circuit thresholds.',
          badCode: `# BUG: simulates exact -10% stop execution during market-wide halt
stop_fill = entry_price * 0.90`,
          fixRule:
            'Model lower-circuit gap behavior: if day open/halt breaches your stop, fill no higher than the post-halt reopen or closing auction.',
        },
      },
      {
        id: '2020-w3',
        weekNumber: 3,
        weekLabel: 'Week of 20 Apr 2020',
        dateRange: '20 to 24 Apr 2020',
        cutoffIsoDate: '2020-04-24',
        skippedAfterLabel: 'Week of 20 Apr 2020 -> Week of 19 Oct 2020 · 25 weeks skipped',
        summaryLine: 'WTI May futures print negative intraday (-$37 area) on Apr 20; Facebook buys Jio stake on Apr 22.',
        datedFacts: [
          {
            id: '2020-w3-f1',
            category: 'global',
            label: 'Negative US WTI futures anomaly',
            value: 'Expiring WTI May 2020 crude contract drops temporarily negative on US storage congestion; Brent holds positive (~$13–20 area)',
            observation_period: '20 Apr 2020 expiry',
            available_on: '2020-04-20',
            source: 'NYMEX / Prior repo draft',
            // TODO: verify source & date of exact WTI May 2020 settlement (-$37.63) & MCX crude settlement dispute
            needsSourceCheck: true,
          },
          {
            id: '2020-w3-f2',
            category: 'corporate',
            label: 'Facebook invests in Jio Platforms',
            value: '$5.7B / Rs 43,574 Cr for ~9.99% stake announced Apr 22; Nifty closes ~9,187',
            signedChange: '+2.11%',
            observation_period: '22 Apr 2020',
            available_on: '2020-04-22',
            source: 'Prior repo draft (RIL exchange filing)',
            // TODO: verify source & date against BSE/NSE Apr 22, 2020 RIL corporate disclosure
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'Crude futures just turned negative on delivery expiry while Reliance raises $5.7B with India still locked down. What breaks if a student script feeds raw WTI front-month close into an Indian fuel model?',
        callPlaceholder: 'Write 1 to 2 lines on physical Brent vs WTI expiry contract distortion...',
        outcome: {
          headline: 'Reliance kicked off a massive tech deleveraging cycle while India’s energy basket stayed tied to positive Brent/Dubai prices.',
          whatFollowed:
            'Tech capital inflows pushed Nifty above 9,800 by June and back to 12,000 by October, even though domestic fuel prices didn’t drop below zero like Cushing WTI futures.',
          whatHindsightHides:
            'Many retail commodity traders in India were caught off-guard because MCX crude settlement rules referenced NYMEX negative settlement.',
          sectorReactions: [
            {
              sector: 'Telecom / Digital',
              exampleName: 'Reliance Jio Platforms',
              ticker: 'RELIANCE',
              reaction: 'Deleveraging inflows shifted index leadership toward digital/IT weights.',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'Investors saw WTI expiring contract mechanics break vs Brent spot, while global tech allocated directly to Indian digital rails.',
          macroTransmission:
            'Lower crude reduces India’s import bill broadly; FX inflows into tech equity offset FII outflows.',
          whereChainBroke:
            'US landlocked WTI expiry squeeze was a futures-delivery bottleneck, NOT a global pump price going negative; Indian refiners still paid positive Brent/Urals prices plus duties.',
          arrivedLater: [
            {
              id: '2020-w3-l1',
              label: 'May 2020 central government fuel excise hikes',
              summary: 'India raised petrol/diesel excise duties steeply in May 2020 to bolster revenue rather than dropping pump prices 1:1.',
              observation_period: 'May 2020',
              available_on: '2020-05-06',
              lagLabel: 'Arrived ~2 weeks later',
              source: 'CBIC / Govt notification',
              // TODO: verify source & date of May 5/6, 2020 fuel excise notification
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Proxy mismatch',
          title: 'Dividing by zero or taking log(price) on negative WTI futures',
          brokenAssumption:
            'Scripts using `np.log(price / prev_price)` or front-month NYMEX WTI as an Indian oil proxy crash or return NaN on Apr 20, 2020.',
          badCode: `# BUG: crashes on negative WTI print (-37.63) and mis-proxies Brent
log_ret = np.log(wti["close"] / wti["close"].shift(1))`,
          fixRule:
            'Use Brent ICE / Indian Basket benchmarks for India macro models and handle percentage returns with arithmetic/adjusted spreads around expiry.',
        },
      },
      {
        id: '2020-w4',
        weekNumber: 4,
        weekLabel: 'Week of 19 Oct 2020',
        dateRange: '19 to 23 Oct 2020',
        cutoffIsoDate: '2020-10-23',
        skippedAfterLabel: null,
        summaryLine: 'Nifty reclaims 12,000 (~7 months from trough) while RBI holds repo at 4.00%.',
        datedFacts: [
          {
            id: '2020-w4-f1',
            category: 'index',
            label: 'Nifty 50 reference close (Oct 19)',
            value: '12,000 area (Sensex ~40,758; +60% from Mar 23 trough)',
            signedChange: '+0.65%',
            observation_period: '19 Oct 2020',
            available_on: '2020-10-19',
            source: 'Prior repo draft (NSE)',
            // TODO: verify source & date against exact NSE close on Oct 19, 2020
            needsSourceCheck: true,
          },
          {
            id: '2020-w4-f2',
            category: 'macro',
            label: 'Repo rate & CPI divergence (Oct 2020)',
            value: 'Repo at 4.00%, yet headline CPI sticky around 7.61% (prior repo draft)',
            observation_period: 'Sep–Oct 2020',
            available_on: '2020-10-19',
            source: 'Prior repo draft (RBI / MoSPI)',
            // TODO: verify source & date against Oct 9, 2020 RBI MPC statement & Sep/Oct 2020 CPI print
            needsSourceCheck: true,
          },
        ],
        callPrompt:
          'Nifty is back near pre-COVID levels while headline CPI is over 7% and Q1 GDP printed -23.9% in August. What risk builds when low rates hold well past recovery?',
        callPlaceholder: 'Write 1 to 2 lines on sticky inflation vs 4.00% policy rates...',
        outcome: {
          headline: 'Low rates carried the 2021 rally much higher, until 2022 inflation forced rapid global and RBI tightening.',
          whatFollowed:
            'Nifty climbed past 18,000 in 2021 led by IT, metals, and new retail demat inflows before sticky inflation forced rate hikes in 2022.',
          whatHindsightHides:
            'At Oct 2020 P/E ~34x (trailing EPS depressed by lockdown quarters!), simple trailing-P/E screens flagged Indian equities as "most expensive ever" right before cyclical earnings normalized.',
          sectorReactions: [
            {
              sector: 'IT Services',
              exampleName: 'Infosys / Cloud transition',
              ticker: 'INFY',
              reaction: 'Margin expansion and digital deal wins drove strong re-rating.',
            },
          ],
        },
        whatWasKnown: {
          summary:
            'By Oct 19, markets already saw August’s -23.9% Q1 GDP contraction and RBI keeping 4.00% accommodation intact.',
          macroTransmission:
            'Negative real interest rates (4.00% repo vs ~7%+ CPI) encourage household reallocation from fixed deposits into equities and gold.',
          whereChainBroke:
            'Trailing 12-month P/E multiples broke down as a valuation timing tool because temporary lockdown Q1 losses inflated trailing P/E above 34x right as earnings recovered.',
          arrivedLater: [
            {
              id: '2020-w4-l1',
              label: '2022 RBI hiking cycle (4.00% -> 6.50%)',
              summary: 'Commodity inflation post-2022 eventually ended ultra-accommodative policy.',
              observation_period: 'May 2022 – Feb 2023',
              available_on: '2022-05-04',
              lagLabel: 'Arrived ~18 months later',
              source: 'RBI off-cycle MPC release',
              // TODO: verify source & date of May 4, 2022 off-cycle RBI 40 bps hike
              needsSourceCheck: true,
            },
          ],
        },
        whatBreaksCode: {
          bugType: 'Revision trap',
          title: 'Running trailing-12-month P/E valuation filters across shock quarters',
          brokenAssumption:
            'Hardcoding `pe < 25` drops entire equity indices when a temporary 1-quarter lockdown depresses denominator EPS.',
          badCode: `# BUG: sells recovering cyclical markets whenever trailing EPS drops
if nifty_trailing_pe > 30:
    allocation["EQUITY"] = 0.0`,
          fixRule:
            'Compare trailing multiples against multi-year normalized earnings or cyclical margins before triggering automated valuation exits.',
        },
      },
    ],
  },
};

export const YEAR_ORDER: ShockYear[] = ['2016', '2008', '2020'];

export function buildEpisodeExportJson(episode: ReplayEpisode) {
  return {
    project: 'Piedmont (student project, India)',
    data_note:
      'Curated historical teaching dataset. Items with needs_source_check: true come from project notes or public summaries and still need primary checking against official files.',
    episode_id: episode.slug,
    shock_year: episode.year,
    title: episode.title,
    span: episode.span,
    summary_question: episode.summaryQuestion,
    sector_examples: episode.sectorScope,
    weeks: episode.weeks.map((w) => ({
      week_id: w.id,
      week_number: w.weekNumber,
      week_label: w.weekLabel,
      date_range: w.dateRange,
      cutoff_date: w.cutoffIsoDate,
      skipped_after_gap: w.skippedAfterLabel,
      dated_items: w.datedFacts.map((f) => ({
        id: f.id,
        category: f.category,
        label: f.label,
        value: f.value,
        signed_change: f.signedChange ?? null,
        observation_period: f.observation_period,
        available_on: f.available_on,
        source: f.source,
        needs_source_check: f.needsSourceCheck,
        note: f.note ?? null,
      })),
      arrived_later_items: w.whatWasKnown.arrivedLater.map((l) => ({
        id: l.id,
        label: l.label,
        summary: l.summary,
        observation_period: l.observation_period,
        available_on: l.available_on,
        lag_label: l.lagLabel,
        source: l.source,
        needs_source_check: l.needsSourceCheck,
      })),
      outcome_note: {
        headline: w.outcome.headline,
        what_followed: w.outcome.whatFollowed,
        what_hindsight_hides: w.outcome.whatHindsightHides,
      },
      code_bug: {
        bug_type: w.whatBreaksCode.bugType,
        title: w.whatBreaksCode.title,
        broken_assumption: w.whatBreaksCode.brokenAssumption,
        fix_rule: w.whatBreaksCode.fixRule,
      },
    })),
  };
}
