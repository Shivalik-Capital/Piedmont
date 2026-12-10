import type { ShockYear } from './episodes';

export type ExplainerSlug = 'repo-rate' | 'cpi' | 'brent-crude' | 'gold';

export interface ExplainerSnapshotMetric {
  label: string;
  value: string;
  signedChange?: string;
  observationPeriod: string;
  availableOn: string;
  source: string;
  needsSourceCheck: boolean;
}

export interface ExplainerSectorLink {
  sector: string;
  companyExample: string;
  ticker: string;
  mechanism: string;
}

export interface MacroExplainer {
  slug: ExplainerSlug;
  title: string;
  shortLabel: string;
  question: string;
  snapshotHeader: string;
  snapshotNote: string;
  metrics: ExplainerSnapshotMetric[];
  whatMoved: string[];
  howItMovesSectors: {
    step: string;
    detail: string;
  }[];
  sectorLinks: ExplainerSectorLink[];
  whenRuleFails: string[];
  builderWatchout: {
    title: string;
    detail: string;
  };
  relatedEpisodes: {
    year: ShockYear;
    weekNumber: number;
    label: string;
  }[];
}

export const EXPLAINER_ORDER: ExplainerSlug[] = [
  'repo-rate',
  'cpi',
  'brent-crude',
  'gold',
];

export const EXPLAINERS: Record<ExplainerSlug, MacroExplainer> = {
  'repo-rate': {
    slug: 'repo-rate',
    title: 'RBI Repo Rate',
    shortLabel: 'Repo rate',
    question: 'When the RBI cuts or raises its policy rate, who actually feels it first?',
    // TODO: check primary source & date (Oct 2026 draft note imported from earlier repo JSON)
    snapshotHeader: 'Static draft note · RBI MPC snapshot (Oct 2026 draft)',
    snapshotNote:
      'Numbers below come from an older project note and are not fetched live. Check official RBI MPC press releases before citing them.',
    metrics: [
      {
        label: 'Policy Repo Rate',
        // TODO: check primary source & date
        value: '5.50%',
        observationPeriod: 'Oct 2026 draft',
        availableOn: 'Check official RBI release',
        source: 'RBI MPC note (project draft)',
        needsSourceCheck: true,
      },
      {
        label: '10Y Government Bond Yield',
        // TODO: check primary source & date
        value: '6.78%',
        observationPeriod: 'Oct 2026 draft',
        availableOn: 'Check CCIL / RBI archive',
        source: 'CCIL note (project draft)',
        needsSourceCheck: true,
      },
    ],
    whatMoved: [
      'The repo rate is the overnight rate commercial banks pay when borrowing rupees from the RBI against government bonds.',
      'Across Indian market cycles, the RBI moves it to cool rising prices (as in 2022) or cushion sudden freezes in credit (as in Oct 2008 and Mar 2020).',
    ],
    howItMovesSectors: [
      {
        step: '1. Overnight money markets reprice on day one',
        detail:
          'Call money rates and 3-month Treasury bill yields usually shift within days of an RBI rate vote.',
      },
      {
        step: '2. Floating home & retail loans move before fixed deposit costs',
        detail:
          'Since Oct 2019, new retail loans track external benchmarks like the repo rate. When rates fall, loan yields drop quickly while fixed deposits reprice over months, squeezing short-term bank margins.',
      },
      {
        step: '3. Non-bank lenders feel wholesale funding costs quickly',
        detail:
          'Finance companies without everyday branch deposits borrow through short-term bonds and commercial paper, so tight market cash raises their borrowing cost rapidly.',
      },
    ],
    sectorLinks: [
      {
        sector: 'Private Banks',
        companyExample: 'HDFC Bank',
        ticker: 'HDFCBANK',
        mechanism:
          'Deposit growth and net interest margins matter more than the headline rate alone. Rate cuts squeeze yields until fixed deposits reset lower over 2 to 4 quarters.',
      },
      {
        sector: 'Consumer Finance',
        companyExample: 'Bajaj Finance',
        ticker: 'BAJFINANCE',
        mechanism:
          'Funding costs follow bond and commercial-paper market spreads closely, not only the policy headline.',
      },
    ],
    whenRuleFails: [
      'A sudden cash flood overrides the policy rate: in Nov 2016, banned-note deposits poured into banks so fast that overnight rates fell below target even before RBI cut, forcing RBI to lock up excess cash via CRR.',
      'Panic freezes lending despite cuts: in Oct 2008 and Mar 2020, RBI cut rates fast, yet investors still pulled money away from NBFCs and real estate.',
      'Heavy government borrowing can hold 10-year bond yields up even after short policy rates drop.',
    ],
    builderWatchout: {
      title: 'Policy announcement date vs bank margin lag',
      detail:
        'Matching quarterly bank profit margins straight against same-quarter RBI cuts misses deposit repricing delays of 1 to 3 quarters. Keep separate announcement_date and bank reporting dates.',
    },
    relatedEpisodes: [
      {
        year: '2008',
        weekNumber: 2,
        label: '2008 Week 2 · RBI cuts CRR and repo as call money freezes',
      },
      {
        year: '2016',
        weekNumber: 2,
        label: '2016 Week 2 · RBI holds repo unchanged despite giant deposit surge',
      },
      {
        year: '2020',
        weekNumber: 3,
        label: '2020 Week 3 · Emergency 75 bps cut and loan moratorium',
      },
    ],
  },

  cpi: {
    slug: 'cpi',
    title: 'CPI Inflation (Consumer Price Index)',
    shortLabel: 'CPI inflation',
    question: 'Why can retail CPI jump above 6% while wholesale WPI stays near 2%?',
    // TODO: check primary source & date
    snapshotHeader: 'Static draft note · MoSPI / NSO snapshot (Oct 2026 draft)',
    snapshotNote:
      'Values below come from an older project snapshot. Primary MoSPI PDF releases are not stored inside this repo yet.',
    metrics: [
      {
        label: 'CPI Headline (Oct draft)',
        // TODO: check primary source & date
        value: '6.09%',
        observationPeriod: 'Oct 2026 draft',
        availableOn: 'Usually released ~12th of following month',
        source: 'MoSPI note (project draft)',
        needsSourceCheck: true,
      },
      {
        label: 'Food CPI sub-index (Oct draft)',
        // TODO: check primary source & date
        value: '8.94%',
        observationPeriod: 'Oct 2026 draft',
        availableOn: 'Check MoSPI archive',
        source: 'MoSPI note (project draft)',
        needsSourceCheck: true,
      },
      {
        label: 'WPI Inflation (Oct draft)',
        // TODO: check primary source & date
        value: '2.36%',
        observationPeriod: 'Oct 2026 draft',
        availableOn: 'Check OEA press archive',
        source: 'OEA note (project draft)',
        needsSourceCheck: true,
      },
    ],
    whatMoved: [
      'Roughly 46% of India CPI basket comes from food and beverages (far higher than in US CPI, where housing rent makes up most of the index).',
      'Because of that weight, sudden tomato, onion, or grain spikes can pull retail CPI above RBI 6% upper comfort limit even while factory raw-material prices stay mild.',
    ],
    howItMovesSectors: [
      {
        step: '1. Food spikes squeeze lower- and middle-income household cash',
        detail:
          'When staples get expensive, households cut back on packaged snacks, personal care upgrades, and small discretionary items first.',
      },
      {
        step: '2. Sticky food inflation limits room for RBI rate cuts',
        detail:
          'Rate hikes do not grow extra onions, yet prolonged headline prints above 6% still push back central bank rate cuts.',
      },
      {
        step: '3. Profit margin vs sales volume splits consumer stocks',
        detail:
          'FMCG firms can hold rupee revenue steady by hiking pack prices, yet rural unit sales volumes slow down until incomes catch up.',
      },
    ],
    sectorLinks: [
      {
        sector: 'Consumer Staples',
        companyExample: 'Hindustan Unilever',
        ticker: 'HINDUNILVR',
        mechanism:
          'Rural pack volume growth weakens during high food inflation; benign WPI helps factory margins, yet weak household spending still caps unit volume.',
      },
      {
        sector: 'Private Banks',
        companyExample: 'HDFC Bank',
        ticker: 'HDFCBANK',
        mechanism:
          'Persistent high CPI keeps policy rates elevated for longer, delaying funding-cost relief.',
      },
    ],
    whenRuleFails: [
      'High CPI alongside low WPI: consumer food prices hurt shoppers while industrial raw materials stay cheap for factories, splitting grocery pressure from corporate costs.',
      'Crash-sales create brief misleading drops: in late 2016, cash shortages forced farmers to dump vegetables cheaply for a few weeks before next-season planting took a hit.',
    ],
    builderWatchout: {
      title: 'The 12-day publishing delay inside every monthly CPI row',
      detail:
        'October CPI reflects October store surveys, yet MoSPI releases it around November 12. Joining October stock prices against "October CPI" sneaks 12 days of future information into backtests unless keyed by available_on.',
    },
    relatedEpisodes: [
      {
        year: '2016',
        weekNumber: 3,
        label: '2016 Week 3 · Mandi cash crunch pushes vegetable prices down briefly',
      },
    ],
  },

  'brent-crude': {
    slug: 'brent-crude',
    title: 'Brent Crude Oil',
    shortLabel: 'Brent crude',
    question: 'India imports over 85% of its oil. When crude jumps or crashes, which sectors move cleanly and which do not?',
    // TODO: check primary source & date
    snapshotHeader: 'Static draft note · Oil & FX snapshot (Oct 2026 draft)',
    snapshotNote:
      'Live commodity feeds are excluded from Piedmont. Figures below come from static project notes.',
    metrics: [
      {
        label: 'Brent Crude (Oct draft)',
        // TODO: check primary source & date
        value: '$72.88 / bbl',
        observationPeriod: 'Oct 2026 draft',
        availableOn: 'Check ICE / EIA archive',
        source: 'ICE Brent note (project draft)',
        needsSourceCheck: true,
      },
      {
        label: 'USD / INR rate (Oct draft)',
        // TODO: check primary source & date
        value: '84.38',
        observationPeriod: 'Oct 2026 draft',
        availableOn: 'Check FBIL / RBI archive',
        source: 'FBIL note (project draft)',
        needsSourceCheck: true,
      },
    ],
    whatMoved: [
      'For Indian buyers, what matters is Brent priced in rupees (USD barrel price multiplied by USD/INR), not dollars alone.',
      'In past crashes (late 2008 and early 2020), falling oil looked positive on paper while other forces like grounded planes or excise duties blocked the benefit.',
    ],
    howItMovesSectors: [
      {
        step: '1. Import bill & rupee pressure',
        detail:
          'Expensive crude widens India monthly trade deficit and weighs on the rupee unless foreign capital inflows offset it.',
      },
      {
        step: '2. Aviation fuel and petrochemical inputs',
        detail:
          'Jet fuel (ATF) forms a large slice of airline expenses, while oil-linked chemicals and solvents drive costs in decorative paints and plastics.',
      },
      {
        step: '3. Refiners vs upstream oil producers',
        detail:
          'Oil producers like ONGC earn less when oil falls, while petrol/diesel marketers gain margin only if retail pump prices stay above wholesale costs.',
      },
    ],
    sectorLinks: [
      {
        sector: 'Decorative Paints',
        companyExample: 'Asian Paints',
        ticker: 'ASIANPAINT',
        mechanism:
          'Crude derivatives (solvents, titanium dioxide, monomers) flow into raw-material margins after a 1 to 2 quarter inventory lag.',
      },
      {
        sector: 'Aviation',
        companyExample: 'InterGlobe Aviation (IndiGo)',
        ticker: 'INDIGO',
        mechanism:
          'Jet fuel follows crude + USD/INR closely, helping airline margins when crude falls, except when travel is halted (as in 2020).',
      },
    ],
    whenRuleFails: [
      'Excise duty hikes eat oil crashes: in Mar to May 2020, global Brent plunged while Indian central excise hikes held petrol/diesel prices near steady and parked airplanes erased revenue.',
      'Storage tank inventory losses: a sudden single-quarter crude crash forces refiners to mark down barrels bought earlier at higher prices.',
      'A falling rupee cancels dollar drops: a 10% crude decline alongside a 6% INR drop leaves domestic rupee fuel cost far stickier than USD charts suggest.',
    ],
    builderWatchout: {
      title: 'Multiply USD Brent by USD/INR and avoid WTI contract confusion',
      detail:
        'Running stock correlations on raw USD Brent misses currency moves. Also note US WTI oil futures briefly traded negative in April 2020 due to US storage limits, which is NOT the Indian import basket (Brent).',
    },
    relatedEpisodes: [
      {
        year: '2008',
        weekNumber: 4,
        label: '2008 Week 4 · Brent drops toward $40 as global slowdown hits demand',
      },
      {
        year: '2020',
        weekNumber: 4,
        label: '2020 Week 4 · Oil crash meets grounded flights and higher fuel excise',
      },
    ],
  },

  gold: {
    slug: 'gold',
    title: 'Gold',
    shortLabel: 'Gold',
    question: 'Why does gold show up both in Indian wedding demand and inside RBI foreign reserves?',
    // TODO: check primary source & date
    snapshotHeader: 'Static draft note · Gold gap noted honestly (Oct 2026 draft)',
    snapshotNote:
      'Earlier project files saved an RBI reserve number ($104.80B) without a domestic MCX 10g spot table. Rather than guessing a price, the gap is kept explicit.',
    metrics: [
      {
        label: 'MCX Gold Spot (10g INR)',
        // TODO: check primary source & date
        value: 'Missing from repo',
        observationPeriod: 'No primary table saved',
        availableOn: 'Add primary MCX / IBJA CSV before testing',
        source: 'Not saved in project notes',
        needsSourceCheck: true,
      },
      {
        label: 'RBI Gold inside FX reserves (Oct draft)',
        // TODO: check primary source & date
        value: '$104.80B',
        observationPeriod: 'Oct 2026 draft',
        availableOn: 'Check RBI Weekly Supplement',
        source: 'RBI WSS note (project draft)',
        needsSourceCheck: true,
      },
    ],
    whatMoved: [
      'India mines very little gold locally, so household buying adds directly to monthly import bills alongside crude oil.',
      'Unlike industrial metals, gold rallies both when US real interest rates fall and when local buyers hedge currency or inflation worries.',
    ],
    howItMovesSectors: [
      {
        step: '1. Global price + rupee rate + customs duty set local shop rates',
        detail:
          'Retail buyers pay international dollar gold converted at USD/INR, plus Indian import duty, 3% GST, and local making charges.',
      },
      {
        step: '2. Price spikes push wedding buyers toward exchanges and lighter weight',
        detail:
          'Rapid gold jumps often trim gram volumes as families trade in old jewellery rather than bringing fresh cash.',
      },
      {
        step: '3. RBI reserve valuation shifts',
        detail:
          'Because RBI holds gold inside forex reserves, global bullion swings move India total FX reserve numbers even without dollar buying or selling.',
      },
    ],
    sectorLinks: [
      {
        sector: 'Organized Jewellery',
        companyExample: 'Titan Company',
        ticker: 'TITAN',
        mechanism:
          'Higher prices push up invoice size in rupees, yet abrupt spikes slow walk-ins unless organized chains win shoppers away from unorganized stores.',
      },
    ],
    whenRuleFails: [
      'Sudden customs duty cuts break global parity: a single Indian Budget duty change drops local MCX prices sharply overnight while global USD gold barely budges.',
      'Cash vs digital shocks: in Nov 2016, panic cash-buying drove huge grey-market local gold premiums even while world gold prices dipped.',
      'Bullion leasing hedges inventory: large listed jewellers hedge gold stock via bank gold loans, so profits do not move 1-to-1 with bullion.',
    ],
    builderWatchout: {
      title: 'Never swap COMEX USD gold in place of Indian MCX 10g series',
      detail:
        'Indian domestic gold combines USD gold, USD/INR, grams-per-troy-ounce conversion (31.1035g), and import duty changes. Skipping customs duty resets creates fake outliers.',
    },
    relatedEpisodes: [
      {
        year: '2016',
        weekNumber: 1,
        label: '2016 Week 1 · Cash rush vs organized jewellery demand shock',
      },
      {
        year: '2020',
        weekNumber: 1,
        label: '2020 Week 1 · Dollar cash scramble briefly pulls down even gold',
      },
    ],
  },
};
