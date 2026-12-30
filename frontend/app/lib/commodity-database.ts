// Piedmont Commodity Database & Cross-Asset Impact Guide
// Cross-asset sensitivity, daily trading session updates, and weekend market wraps
import macroSnapshot from '../data/macro_snapshot.json';

export interface TransmissionChannel {
  macroFactor: string;
  targetEquityOrIndex: string;
  direction: 'tailwind' | 'headwind' | 'neutral';
  sensitivityMetric: string;
  mechanism: string;
  historicalPrecedent: string;
}

export interface CommodityDailyUpdate {
  tradingDate: string;
  sessionVerdict: string;
  marketImpactSummary: string;
  sectorWinners: { name: string; rationale: string }[];
  sectorLosers: { name: string; rationale: string }[];
  niftyTransmission: string;
}

export interface CommodityWeekendWrap {
  weekEnding: string;
  weeklyPerformance: string;
  weeklyNarrative: string;
  globalDrivers: string[];
  mondayOpeningWatchlist: string;
  weeklyTakeaway: string;
}

export interface CommodityDefinition {
  slug: string;
  name: string;
  symbol: string;
  exchange: 'MCX' | 'NYMEX' | 'COMEX' | 'ICE' | 'LME' | 'FOREX';
  benchmarkUnit: string;
  livePriceDisplay: string;
  liveChangeDisplay: string;
  isPositive: boolean;
  category: 'Precious Metals' | 'Energy' | 'Industrial Metals' | 'Currency';
  
  // Static Core Knowledge (Matching /learn/[term] standard)
  title: string;
  intro: string;
  analogy: string;
  deepDive: string[];
  formulaOrCalculation: string;
  historicalRange: {
    tenYearHigh: string;
    tenYearLow: string;
    historicalMedian: string;
  };
  goodBad: {
    good: string;
    bad: string;
  };
  indianContext: string;
  
  // Cross-Asset Macro Transmission Matrix
  transmissionChannels: TransmissionChannel[];
  
  // Dynamic Daily & Weekend Commentary
  dailyUpdate: CommodityDailyUpdate;
  weekendWrap: CommodityWeekendWrap;
}

export const COMMODITIES_DATABASE: Record<string, CommodityDefinition> = {
  gold: {
    slug: 'gold',
    name: 'Gold',
    symbol: 'GOLD',
    exchange: 'MCX',
    benchmarkUnit: '₹ / 10 grams (MCX) | $ / troy oz (COMEX)',
    livePriceDisplay: '₹1,29,600',
    liveChangeDisplay: '-₹520 (-0.40%)',
    isPositive: false,
    category: 'Precious Metals',
    title: 'Gold: Bullion Dynamics & CAD Transmission',
    intro: 'Gold is the world\'s premiere monetary hedge, store of value, and safe-haven asset. For the Indian macroeconomic framework, it is the single most critical import line-item after crude oil, directly dictating the Current Account Deficit (CAD), Rupee stability, and household wealth storage.',
    analogy: 'Imagine a country\'s bank account as a joint family budget. When Indian families buy gold, they are exchanging productive Rupee cash for shiny metal that sits in bank lockers producing zero interest and zero factories. Because India produces almost zero gold locally, every gram must be bought in US Dollars from Switzerland and Dubai. A sudden jump in gold prices or imports is like a massive family splurge that drains the savings account (Forex reserves) and weakens the family currency.',
    deepDive: [
      'India is the second-largest consumer of physical gold in the world (after China), consuming between 800 to 900 metric tonnes annually. This represents a colossal annual foreign exchange import bill of $45 Billion to $50 Billion.',
      'Because physical gold in India pays no dividend and generates no cash flow, macroeconomists categorize physical bullion accumulation as "unproductive capital formation." High gold demand diverts domestic retail savings away from productive financial assets (mutual funds, corporate bonds, bank deposits, equity IPOs).',
      'The Indian government manages gold import flows via the Basic Customs Duty (BCD) and Agriculture Infrastructure and Development Cess (AIDC). In July 2024, the Indian government slashed the basic import duty on gold from 15% to 6%, drastically crushing grey-market smuggling and formalizing retail jewellery transactions through organized players like Titan and Kalyan Jewellers.',
      'Gold shares a structural inverse correlation with US real interest rates (10-Year US TIPS yields). When global central banks hike interest rates, the opportunity cost of holding non-yielding gold rises, pushing bullion prices down. Conversely, during sovereign debt debasement or geopolitical flare-ups, gold serves as the ultimate counter-party-free reserve currency.',
      'For domestic equity markets, falling gold prices are an unmitigated structural tailwind. Every 5% correction in international gold realizations saves ~$1.8B to $2.2B in foreign exchange outflows, directly compressing the Current Account Deficit and supporting the Indian Rupee.'
    ],
    formulaOrCalculation: 'MCX Landed Gold Price = [COMEX Spot ($/oz) ÷ 31.1035] × USD/INR × 10 × (1 + Customs Duty 6% + AIDC) + MCX Premium + GST (3%)',
    historicalRange: {
      tenYearHigh: '₹1,35,000+ / 10g (Late 2026)',
      tenYearLow: '₹24,800 / 10g (December 2015)',
      historicalMedian: '₹62,000 / 10g'
    },
    goodBad: {
      good: 'Gold consolidating cleanly without import volume spikes: Keeps CAD anchored within target bounds and stabilizes jewellery demand and gold loan NBFC collateral books.',
      bad: 'Vertical parabolic bullion rallies: Trigger import bill surges, weigh on INR liquidity, and compress rural jewellery affordability.'
    },
    indianContext: 'Indian households are estimated to privately hold over 25,000 metric tonnes of physical gold — exceeding the combined gold reserves of the world\'s top five central banks. Gold functions as an informal private social safety net across rural India and serves as prime collateral for NBFC credit disbursals.',
    transmissionChannels: [
      {
        macroFactor: 'Bullion Price Compression',
        targetEquityOrIndex: 'Titan Company & Kalyan Jewellers',
        direction: 'tailwind',
        sensitivityMetric: 'Volume elasticity: +1.4x demand expansion for every 5% price drop',
        mechanism: 'Indian bridal and festival jewellery buyers exhibit high price sensitivity. Lower gram prices trigger heavy advance wedding bookings and expand retail store footfalls, driving higher operating leverage across retail footprints.',
        historicalPrecedent: 'Following the July 2024 import duty reduction from 15% to 6%, Titan and Kalyan recorded quarterly volume surges of over 24% year-over-year.'
      },
      {
        macroFactor: 'Sustained Bullion Correction',
        targetEquityOrIndex: 'Gold Loan NBFCs (Muthoot Finance, Manappuram)',
        direction: 'headwind',
        sensitivityMetric: 'Collateral LTV Headroom: Collateral buffer contracts toward 75% regulatory cap',
        mechanism: 'When gold prices decline, existing borrower collateral declines in value. This increases average Loan-to-Value (LTV) ratios, forcing NBFCs to issue margin calls, restrict fresh disbursal ticket sizes, or auction pledges.',
        historicalPrecedent: 'During the 2013 gold crash from $1,800 to $1,200/oz, gold loan NBFCs suffered a 35% contraction in loan growth and compressed return on equity.'
      },
      {
        macroFactor: 'Import Bill Contraction',
        targetEquityOrIndex: 'USD/INR & Current Account Deficit (CAD)',
        direction: 'tailwind',
        sensitivityMetric: 'Every 5% drop saves ~$2.0 Billion annually in net FX import outflows',
        mechanism: 'Lower dollar demand from bullion clearing houses directly reduces sovereign dollar leakage, alleviating downward pressure on the Rupee and preserving RBI foreign exchange reserves.',
        historicalPrecedent: 'The 2013-2015 gold bear cycle compressed India\'s CAD from 4.8% of GDP to 1.3%, laying the foundation for a 63% Nifty 50 rally.'
      }
    ],
    dailyUpdate: {
      tradingDate: 'Thursday, December 10, 2026',
      sessionVerdict: 'MCX Gold Feb futures settled softer near ₹1,29,440–1,29,848/10g after US Fed policy signals.',
      marketImpactSummary: 'Gold futures closed ~0.4% lower following the US Federal Reserve\'s 25 bps hike and firmer Treasury yields, cooling recent bullish momentum while keeping domestic NBFC gold collateral coverage comfortable.',
      sectorWinners: [
        { name: 'Muthoot & Manappuram Finance', rationale: 'Elevated structural gold price base keeps loan-to-value cushions comfortable.' },
        { name: 'Organised Jewellery Retail (Titan, Kalyan)', rationale: 'Pullbacks from record highs bring sidelined bridal buyers back into showrooms.' }
      ],
      sectorLosers: [
        { name: 'Bullion & Gold ETF Momentum Flows', rationale: 'Higher real US yields weigh on short-term non-yielding bullion inflows.' }
      ],
      niftyTransmission: 'Defensive offset: Softer bullion trims monthly import bill pressure while USD/INR holds near ₹92.71.'
    },
    weekendWrap: {
      weekEnding: 'Week of December 7–11, 2026',
      weeklyPerformance: 'Feb MCX contracts hovering ~₹1,29,600/10g (retail 24K ~₹1,31,180/10g)',
      weeklyNarrative: 'Precious metals consolidated lower after US central bank hawkishness lifted US bond yields, while RBI forex reserves moderated to $699.39B partly on gold valuation adjustments.',
      globalDrivers: [
        'RBI foreign exchange reserves stood at $699.39B (week ended Nov 27, 2026), moderating slightly on gold valuation.',
        'US Federal Reserve delivered a 25 bps hike and signaled cautious policy through 2027, supporting the US dollar.',
        'Jewellery buyers in domestic markets watched the ₹1.28L–₹1.30L MCX support zone closely.'
      ],
      mondayOpeningWatchlist: 'Monitor MCX Gold Feb futures around ₹1,28,000 support alongside Titan Company and Muthoot Finance.',
      weeklyTakeaway: 'Neutral weighting on bullion. Organized retail jewellery franchisors (Titan, Kalyan) continue to gain formal market share over physical bullion.'
    }
  },

  crude_oil: {
    slug: 'crude-oil',
    name: 'Brent Crude Oil',
    symbol: 'CRUDE_OIL',
    exchange: 'ICE',
    benchmarkUnit: '$ / barrel (Brent ICE) | ₹ / barrel (MCX)',
    livePriceDisplay: '$90.18',
    liveChangeDisplay: '+$0.48 (+0.54%)',
    isPositive: true,
    category: 'Energy',
    title: 'Brent Crude Oil: India\'s Macro Master Variable',
    intro: 'Crude oil is the supreme macroeconomic variable for India. Because India imports approximately 85% to 88% of its petroleum needs, crude prices govern imported inflation, the sovereign trade deficit, corporate operating margins across five major industries, and RBI monetary policy.',
    analogy: 'Imagine running a transport fleet where fuel is 70% of your daily operating expense. When diesel costs ₹90, you make a healthy profit. If it spikes to ₹120, your entire margin is wiped out, and you must hike delivery charges for every customer, triggering price increases everywhere. That transport fleet is the entire Indian economy — when oil spikes, every single goods truck, plastic bottle, paint bucket, and flight ticket gets more expensive.',
    deepDive: [
      'India imports approximately 5 million barrels of crude oil every single day. At $75 per barrel, this translates into an annual crude import bill of roughly $135 Billion to $140 Billion — making it India\'s single largest source of foreign exchange demand.',
      'The standard rule of thumb: Every $10 per barrel increase in Brent crude widens India\'s Current Account Deficit by ~0.5% of GDP ($14B–$16B) and adds approximately 30 to 40 basis points to headline CPI inflation.',
      'The transmission of crude oil into Indian equities is direct and structural across distinct industry verticals: (1) Paints (Asian Paints, Berger), where petrochemical derivatives account for 50-60% of raw material costs; (2) Aviation (IndiGo), where Aviation Turbine Fuel (ATF) represents 40% of operating expenses; (3) Tyre manufacturers (MRF, Apollo Tyres), consuming synthetic rubber derived from crude; and (4) Upstream producers (ONGC, Oil India), whose realization is directly tied to international spot prices.',
      'Oil Marketing Companies (OMCs) like IOCL, BPCL, and HPCL operate under semi-regulated retail pricing. When global crude drops below $70, their marketing margins expand to ₹6–₹8 per litre on petrol and diesel. When crude surges past $90, retail pump prices often stay capped, compressing OMC marketing margins.',
      'The strategic diversification of India\'s crude basket (including long-term discounted Urals crude purchases from Russia settled in non-dollar bilateral mechanisms) has saved India an estimated $10B+ in foreign exchange reserves since 2022, providing substantial macro insulation.'
    ],
    formulaOrCalculation: 'Refinery Landed Cost = [Brent Spot ($/bbl) + Ocean Freight + Insurance] × USD/INR ÷ 159 (litres/bbl) + Customs Duty + Refining Margin',
    historicalRange: {
      tenYearHigh: '$139.13 / bbl (March 2022)',
      tenYearLow: '$19.33 / bbl (April 2020)',
      historicalMedian: '$74.50 / bbl'
    },
    goodBad: {
      good: 'Brent Crude between $65 and $75 / barrel: The "Goldilocks Zone" for India. Fiscal deficit remains protected, OMCs enjoy steady margins, paint and airline companies expand EBITDA, and inflation remains anchored.',
      bad: 'Brent Crude above $95 / barrel: Massive fiscal stress. Widens trade deficit, triggers heavy Rupee depreciation, forces fuel excise duty cuts, and pressures the RBI into rate hikes.'
    },
    indianContext: 'India\'s crude basket is a benchmark blend of Oman/Dubai sour crude and Brent sweet crude (roughly 75:25 ratio). The Indian government collects substantial excise duty on fuel, making petroleum taxation a cornerstone of Central and State tax revenues.',
    transmissionChannels: [
      {
        macroFactor: 'Crude Price Decline to $70-$75',
        targetEquityOrIndex: 'Asian Paints, Berger Paints & Kansai Nerolac',
        direction: 'tailwind',
        sensitivityMetric: 'Gross Margin Expansion: +120 bps margin expansion for every $5 drop in Brent',
        mechanism: 'Paints are 50-60% petrochemical derivatives (solvents, resins, phthalic anhydride, titanium dioxide). Falling oil drops raw material costs while retail paint prices remain sticky, unlocking huge gross margin expansion.',
        historicalPrecedent: 'In FY15-16, when crude collapsed from $110 to $45, Asian Paints expanded EBITDA margins from 16.5% to over 21.8%, sending the stock up 85%.'
      },
      {
        macroFactor: 'Crude Price Decline to $70-$75',
        targetEquityOrIndex: 'InterGlobe Aviation (IndiGo)',
        direction: 'tailwind',
        sensitivityMetric: 'Aviation Turbine Fuel (ATF): Fuel represents ~40% of total airline operating expenses',
        mechanism: 'ATF prices are revised fortnightly in India based on international oil benchmarks. Lower fuel burns directly augment airline cash generation, boosting EBITDAR margins.',
        historicalPrecedent: 'IndiGo generated record quarterly free cash flow in Q3 FY24 as crude retreated to $75/bbl.'
      },
      {
        macroFactor: 'Crude Price Softening Below $75',
        targetEquityOrIndex: 'Upstream Oil Explorers (ONGC & Oil India)',
        direction: 'headwind',
        sensitivityMetric: 'Net Realization Cap: Realizations drop dollar-for-dollar below $75/bbl',
        mechanism: 'Upstream explorers generate revenue by selling unrefined crude to domestic refiners. Lower realizations compress upstream operating EBITDA and return on capital employed.',
        historicalPrecedent: 'ONGC earnings contracted 18% in FY16 during the prolonged global crude supply glut.'
      }
    ],
    dailyUpdate: {
      tradingDate: 'Thursday, December 10, 2026',
      sessionVerdict: 'Brent Crude settles near $90.18/bbl (+$0.48), while MCX Crude hovers near ₹7,642/bbl keeping imported inflation elevated.',
      marketImpactSummary: 'Brent crude holding near $89–90/bbl reinforces upstream energy realizations while keeping OMCs, paints, and aviation sensitive to margin pressure after October WPI fuel & power rose +32.84% YoY.',
      sectorWinners: [
        { name: 'Upstream Oil & Gas (ONGC, Oil India)', rationale: 'Firm international crude realizations near $90/bbl boost upstream revenue and cash flow.' }
      ],
      sectorLosers: [
        { name: 'Paints & Aviation (Asian Paints, IndiGo)', rationale: 'Elevated crude and ATF costs pressure input margins while rupee hovers near ₹92.71.' }
      ],
      niftyTransmission: 'Policy watch: Crude near $90/bbl contributed to Oct WPI jumping 12.29% and RBI hiking repo +50 bps to 6.00% on Dec 4.'
    },
    weekendWrap: {
      weekEnding: 'Week of December 7–11, 2026',
      weeklyPerformance: 'Brent around $89–$90.18/bbl (MCX near ₹7,642/bbl)',
      weeklyNarrative: 'Oil stayed firm in the $89–90 corridor on evolving Middle East supply risks and mixed global inventories, testing India\'s Q2 FY27 current account deficit (2.0% of GDP) and keeping the RBI on calibrated tightening.',
      globalDrivers: [
        'RBI cited elevated inflation risks (Oct CPI 6.09%, Oct WPI 12.29%) when raising the policy repo rate to 6.00% on Dec 4.',
        'Q2 FY27 Current Account Deficit widened to $19.2 Billion (2.0% of GDP), reflecting higher energy import values.',
        'US Fed rate tightening and shifting crude inventory prints kept energy volatility elevated.'
      ],
      mondayOpeningWatchlist: 'Watch ONGC, Oil India, Asian Paints, and IndiGo as Brent tests the $90/bbl level.',
      weeklyTakeaway: 'Above $90/bbl favors upstream producers (ONGC, Oil India) while squeezing downstream OMC marketing spreads, airlines, and paint makers.'
    }
  },

  silver: {
    slug: 'silver',
    name: 'Silver',
    symbol: 'SILVER',
    exchange: 'MCX',
    benchmarkUnit: '₹ / kg (MCX) | $ / troy oz (COMEX)',
    livePriceDisplay: '₹1,59,300',
    liveChangeDisplay: '-₹1,680 (-1.04%)',
    isPositive: false,
    category: 'Precious Metals',
    title: 'Silver: The Green Energy Industrial Supercycle',
    intro: 'Unlike gold, which is almost purely a monetary asset, silver is a dual-nature hybrid: 55% of global silver demand is strictly industrial (solar photovoltaic panels, electric vehicles, electronics, 5G), while 45% is jewelry and retail investment. In India, it is a key driver for Hindustan Zinc and green-energy manufacturing.',
    analogy: 'Think of gold as a vintage diamond ring — you keep it in a safe, and it just looks pretty. Think of silver as copper\'s aristocratic cousin: it looks shiny in jewellery, but it is also the best conductor of electricity on earth. Every solar panel on an Indian roof and every electric bus on an Indian street MUST have silver paste inside to conduct solar power. So when the world builds solar farms, it literally consumes silver forever.',
    deepDive: [
      'Silver has the highest electrical conductivity, thermal conductivity, and reflectivity of any metal on earth. Because of these physics, it cannot be substituted in high-efficiency N-type solar photovoltaic (PV) cells without drastic performance degradation.',
      'The global solar industry consumed over 190 million ounces of silver in 2024 (up from 60 million ounces in 2018), driven heavily by India\'s PM Surya Ghar Muft Bijli Yojana (10 million rooftop solar installations) and massive utility-scale solar parks in Rajasthan and Gujarat.',
      'On the supply side, over 70% of global silver is mined as a secondary by-product of lead, zinc, and copper mining. In India, Hindustan Zinc (a Vedanta subsidiary) is the world\'s 3rd largest silver producer, producing ~750 metric tonnes of refined silver annually.',
      'Silver enjoys extraordinary operating leverage inside Hindustan Zinc. Because mining costs are largely absorbed by zinc production, silver operates at an astounding 80%+ EBITDA margin, contributing nearly 35% of Hindustan Zinc\'s total corporate operating profit.',
      'The Gold-to-Silver Ratio (GSR) measures how many ounces of silver it takes to buy one ounce of gold. Historically, a GSR above 85 indicates silver is deeply undervalued relative to gold, often preceding explosive multi-year catch-up rallies.'
    ],
    formulaOrCalculation: 'MCX Landed Silver Price = [COMEX Spot ($/oz) ÷ 31.1035] × 1000 × USD/INR × (1 + Duty 6% + AIDC) + GST (3%)',
    historicalRange: {
      tenYearHigh: '₹1,75,000+ / kg (Late 2026)',
      tenYearLow: '₹34,000 / kg (March 2020)',
      historicalMedian: '₹72,000 / kg'
    },
    goodBad: {
      good: 'Silver in the ₹88,000 - ₹96,000 / kg range: Provides massive dividend-yielding cash flow to Hindustan Zinc, encourages domestic solar panel fabrication, and supports industrial fabrication.',
      bad: 'Silver crashing below ₹65,000 / kg: Squeezes profitability for secondary metal smelters and weakens Hindustan Zinc dividend payouts.'
    },
    indianContext: 'India is the world\'s largest importer of silver, importing over 4,000 metric tonnes annually. In rural India, silver is known as the "poor man\'s gold," functioning as the primary portable store of wealth for agricultural workers and smallholder farmers.',
    transmissionChannels: [
      {
        macroFactor: 'Surging Industrial Silver Prices',
        targetEquityOrIndex: 'Hindustan Zinc Ltd',
        direction: 'tailwind',
        sensitivityMetric: 'Every ₹5,000/kg increase in silver adds ~₹750 Crore to corporate EBITDA',
        mechanism: 'Hindustan Zinc produces over 700 tonnes of silver annually as a by-product of zinc smelting at near-zero incremental mining cost, flowing directly into net profit.',
        historicalPrecedent: 'In FY24, silver contributed over 38% of Hindustan Zinc\'s net profit despite being only 15% of total mined metal volume.'
      },
      {
        macroFactor: 'Elevated Silver Prices (>₹95,000/kg)',
        targetEquityOrIndex: 'Solar Module Manufacturers (Tata Power, Waaree, Websol)',
        direction: 'headwind',
        sensitivityMetric: 'BOM Cost: Silver metallization paste represents 10-12% of total solar cell bill-of-materials',
        mechanism: 'High silver paste prices increase the cost of producing solar PV cells, compressing gross margins for module assemblers unless passed on to EPC contractors.',
        historicalPrecedent: 'Solar cell manufacturers accelerated the shift to copper-plated busbars during the 2024 silver price spike.'
      }
    ],
    dailyUpdate: {
      tradingDate: 'Thursday, December 10, 2026',
      sessionVerdict: 'MCX Silver Mar futures eased to ₹1,58,679–1,59,947/kg (-1.04%) on global rate pressure.',
      marketImpactSummary: 'Silver gave back part of its recent rally following firmer US Treasury yields and profit booking, though solar photovoltaic fabrication demand continues to anchor industrial consumption.',
      sectorWinners: [
        { name: 'Solar Module Assemblers (Waaree, Tata Power)', rationale: 'Pullbacks from ₹1.75L/kg ease silver metallization paste cost per watt.' }
      ],
      sectorLosers: [
        { name: 'Hindustan Zinc & Primary Silver Producers', rationale: 'Near-term byproduct realization moderates from cycle highs.' }
      ],
      niftyTransmission: 'Mild headwind on metal names as Nifty closed down 0.94% at 25,719.45.'
    },
    weekendWrap: {
      weekEnding: 'Week of December 7–11, 2026',
      weeklyPerformance: 'Mar MCX Silver trading ~₹1,58,679–₹1,75,000/kg band',
      weeklyNarrative: 'Silver saw heightened two-way volatility as Fed hawkishness pressured bullion while strong domestic solar cell production kept long-term industrial demand intact.',
      globalDrivers: [
        'US Federal Reserve rate tightening weighed across global precious metals.',
        'Domestic solar module production under PLI continues absorbing steady industrial silver paste volumes.',
        'Retail physical rates in India hovered near ₹175/gram amid volatile futures sessions.'
      ],
      mondayOpeningWatchlist: 'Watch Hindustan Zinc and Vedanta alongside MCX Mar Silver ₹1,58,000–₹1,62,000 band.',
      weeklyTakeaway: 'Silver acts as a high-beta expression of both green energy expansion and currency hedging.'
    }
  },

  natural_gas: {
    slug: 'natural-gas',
    name: 'Natural Gas',
    symbol: 'NATURAL_GAS',
    exchange: 'MCX',
    benchmarkUnit: '₹ / mmBtu (MCX) | $ / mmBtu (Henry Hub / JKM LNG)',
    livePriceDisplay: '₹338.25',
    liveChangeDisplay: '+₹4.10 (+1.23%)',
    isPositive: true,
    category: 'Energy',
    title: 'Natural Gas: Fertilizers, City Gas & Power Transmission',
    intro: 'Natural Gas is the cleanest fossil fuel and an indispensable building block for the Indian economy. It is the primary feedstock for agricultural urea fertilizer production and the fuel powering City Gas Distribution (CGD) networks for Compressed Natural Gas (CNG) vehicles and Piped Natural Gas (PNG) kitchens.',
    analogy: 'Imagine natural gas as the flour for a giant bakery. Half the flour is baked into bread (urea fertilizer) that feeds every farmer\'s field, and the other half powers the ovens and delivery vans (CNG auto-rickshaws and cabs). When the price of flour drops, the bakery can bake bread cheaply without asking the government for bread subsidies, and every auto driver takes home more money at the end of the day.',
    deepDive: [
      'India consumes approximately 185 million standard cubic meters per day (mmscmd) of natural gas. Roughly 50% is produced domestically (primarily from ONGC offshore fields and Reliance-bp KG-D6 deepwater basin), while the remaining 50% is imported as Liquefied Natural Gas (LNG) via cryogenic tankers from Qatar, the US, and Australia.',
      'Domestic natural gas pricing is regulated under the Kirit Parikh Committee guidelines. Domestic gas is capped at a floor of $4.00/mmBtu and a ceiling of $6.50/mmBtu, indexed to 10% of the Indian crude import basket price.',
      'The fertilizer sector consumes ~30% of total Indian natural gas supplies. Because the Indian government fixes the retail price of urea for farmers at a subsidized rate (~₹242 per 45kg bag), any drop in LNG import prices directly reduces the Central Government\'s annual fertilizer subsidy bill, easing fiscal deficit pressures.',
      'City Gas Distribution (CGD) companies like Indraprastha Gas (IGL), Mahanagar Gas (MGL), and Gujarat Gas rely on domestic Administered Price Mechanism (APM) gas allocations. Reductions in APM allocation force CGD players to blend more expensive imported LNG, compressing EBITDA per standard cubic meter.',
      'For industrial power and tile manufacturing clusters (such as the Morbi ceramic cluster in Gujarat), affordable natural gas is vital to remain cost-competitive against Chinese imports in export markets.'
    ],
    formulaOrCalculation: 'Domestic Gas Ceiling = Min($6.50/mmBtu, 10% of Indian Crude Basket Price) | Imported LNG Landed = Henry Hub/JKM Spot + Liquefaction + Shipping + Regasification + Pipeline Tariff',
    historicalRange: {
      tenYearHigh: '₹780 / mmBtu (August 2022 European Energy Crisis)',
      tenYearLow: '₹115 / mmBtu (June 2020)',
      historicalMedian: '₹240 / mmBtu'
    },
    goodBad: {
      good: 'Imported LNG in the $9.00 - $11.00 / mmBtu range: Allows CGD companies to sustain 15-20% volume growth, keeps urea subsidies below ₹1.6 Lakh Crore, and protects Morbi tile exports.',
      bad: 'LNG spiking above $25 / mmBtu: Forces massive fertilizer subsidy budget revisions, triggers CNG price hikes that push drivers back to diesel, and halts gas-based power generation.'
    },
    indianContext: 'The Government of India has a stated policy goal to increase the share of natural gas in the primary energy basket from 6.3% to 15% by 2030, building a nationwide National Gas Grid ("One Nation One Gas Grid") and expanding city gas coverage to 90%+ of the population.',
    transmissionChannels: [
      {
        macroFactor: 'Lower Imported Spot LNG Realizations',
        targetEquityOrIndex: 'Fertilizer Subsidies & Government Fiscal Deficit',
        direction: 'tailwind',
        sensitivityMetric: 'Every $1/mmBtu drop in LNG saves ~₹5,000 Crore in Central Urea Subsidies',
        mechanism: 'Fertilizer plants use natural gas as hydrogen feedstock to synthesize ammonia and urea. Lower feedstock costs reduce the cash outflow required from the Ministry of Finance.',
        historicalPrecedent: 'In FY24, softening global LNG prices enabled the government to reduce the fertilizer subsidy budget from ₹2.5 Lakh Cr to ₹1.88 Lakh Cr without raising farm urea prices.'
      },
      {
        macroFactor: 'Domestic APM Gas Allocation Cuts',
        targetEquityOrIndex: 'Indraprastha Gas (IGL) & Mahanagar Gas (MGL)',
        direction: 'headwind',
        sensitivityMetric: 'EBITDA per SCM: Every 10% cut in APM allocation compresses EBITDA/scm by ₹0.80 to ₹1.20',
        mechanism: 'When the government redirects domestic APM gas to high-priority fertilizer units, CGD players must procure expensive imported LNG or HP-HT gas, forcing price hikes or margin contraction.',
        historicalPrecedent: 'In late 2024, a 20% cut in APM gas allocation triggered a 15-18% correction across IGL and MGL share prices.'
      },
      {
        macroFactor: 'Deepwater Gas Production Ramp-Up',
        targetEquityOrIndex: 'Reliance Industries (RIL) & ONGC',
        direction: 'tailwind',
        sensitivityMetric: 'KG-D6 deepwater production touching 30 mmscmd at ceiling prices of ~$9.80/mmBtu',
        mechanism: 'High-Pressure High-Temperature (HPHT) deepwater gas earns market-linked capped prices, generating billions in annual free cash flow for upstream operators.',
        historicalPrecedent: 'RIL upstream gas division EBITDA surged to record highs in FY24 as KG-D6 field reached plateau production.'
      }
    ],
    dailyUpdate: {
      tradingDate: 'Thursday, December 10, 2026',
      sessionVerdict: 'MCX Natural Gas Dec contracts settled firmer around ₹337.50–339.00/mmBtu on seasonal demand.',
      marketImpactSummary: 'Natural Gas traded steadily in the ₹325–₹348/mmBtu Dec range on winter heating demand and steady industrial off-take, keeping city gas input spreads and fertilizer subsidy outlays closely tracked.',
      sectorWinners: [
        { name: 'Upstream Gas Producers (ONGC, Oil India)', rationale: 'Firm realization band supports domestic HP-HT and offshore gas economics.' }
      ],
      sectorLosers: [
        { name: 'CGD & Industrial Ceramic Clusters', rationale: 'Higher gas procurement costs compress unit margins if spot LNG stays elevated.' }
      ],
      niftyTransmission: 'Modest energy bias: monitored alongside Oct WPI fuel & power jumping +32.84% YoY.'
    },
    weekendWrap: {
      weekEnding: 'Week of December 7–11, 2026',
      weeklyPerformance: 'Dec MCX Natural Gas trading in ₹325–₹348/mmBtu band',
      weeklyNarrative: 'Winter heating forecasts kept gas elevated versus autumn lows, prompting close tracking of Gujarat Gas, IGL, and MGL volume/margin balances.',
      globalDrivers: [
        'Seasonal winter storage draws across North America and Asia supported front-month contracts.',
        'Domestically, city gas utilities continued balancing APM gas allocations with long-term LNG contracts.',
        'Electricity & gas supply output surged +21.0% YoY in October 2026 IIP data.'
      ],
      mondayOpeningWatchlist: 'Watch Gujarat Gas, IGL, and GAIL alongside the ₹325–₹348/mmBtu MCX range.',
      weeklyTakeaway: 'City Gas Distribution names where APM gas allocation cuts are already reflected in prices remain closely watched alongside industrial volume recovery.'
    }
  },

  copper: {
    slug: 'copper',
    name: 'Copper',
    symbol: 'COPPER',
    exchange: 'MCX',
    benchmarkUnit: '₹ / kg (MCX) | $ / tonne (LME)',
    livePriceDisplay: '₹1,168.00',
    liveChangeDisplay: '-₹6.40 (-0.54%)',
    isPositive: false,
    category: 'Industrial Metals',
    title: 'Copper: "Doctor Copper" & Indian Grid Electrification',
    intro: 'Copper is famously nicknamed "Doctor Copper" because it is the only metal with a Ph.D. in economics — its price movements accurately diagnose the health of the entire global economy. In India, copper is the indispensable backbone of grid electrification, electric vehicles, and infrastructure build-outs.',
    analogy: 'Imagine copper as the human nervous system of the industrial world. Just as nerves carry electrical signals to every muscle in your body, copper cables carry electrical power to every fan, metro train, EV charger, and transformer in India. You cannot build a single skyscraper, bullet train, or solar farm without hundreds of tonnes of copper wire inside its walls.',
    deepDive: [
      'An electric vehicle requires roughly 80 to 85 kilograms of copper — nearly four times the 22 kilograms used in a conventional internal combustion engine car. Furthermore, offshore wind farms and solar installations require between 3 to 5 tonnes of copper per megawatt of capacity.',
      'India was historically a net exporter of refined copper. However, following the 2018 closure of Vedanta\'s 400,000-tonne Sterlite Copper smelter in Tuticorin, Tamil Nadu due to environmental protests, India became a net importer of refined copper, importing over $3 Billion worth annually.',
      'Major domestic beneficiaries of copper value-addition include wire and cable manufacturers like Polycab India, Havells, and KEI Industries, as well as integrated primary copper miners like Hindalco Industries (operating the Birla Copper smelter at Dahej, Gujarat).',
      'Wire and cable manufacturers operate on a cost-plus pricing model: they pass copper price changes directly to dealers and consumers within 15 to 30 days. When copper prices rise steadily, these companies generate inventory gains and volume growth as dealers stock up before further price hikes.',
      'Global copper mine supply faces severe structural constraints: declining ore grades in Chile, political disruptions in Panama (closure of the Cobre Panama mine), and lack of new major tier-1 discoveries.'
    ],
    formulaOrCalculation: 'MCX Landed Copper = [LME Cash ($/MT) ÷ 1000] × USD/INR × (1 + Customs Duty 2.5% + AIDC) + Smelting Premium + GST (18%)',
    historicalRange: {
      tenYearHigh: '₹1,220 / kg (Late 2026)',
      tenYearLow: '₹335 / kg (March 2020)',
      historicalMedian: '₹760 / kg'
    },
    goodBad: {
      good: 'Copper trading steadily in the ₹800 - ₹860 / kg range: Supports healthy operating margins for domestic smelters like Hindalco, maintains working capital predictability for Polycab and Havells, and incentivizes recycling.',
      bad: 'Copper crashing below ₹550 / kg: Reflects severe global manufacturing recession, compresses Hindalco Novelis conversion margins, and causes inventory write-downs.'
    },
    indianContext: 'The Power Grid Corporation of India and state electricity boards are executing a ₹9.1 Lakh Crore National Electricity Plan to integrate 500 GW of renewable energy by 2030, generating immense, structural demand for high-voltage copper transmission cables.',
    transmissionChannels: [
      {
        macroFactor: 'Structural Copper Supercycle',
        targetEquityOrIndex: 'Hindalco Industries Ltd',
        direction: 'tailwind',
        sensitivityMetric: 'Copper Smelter EBITDA: Dahej smelter generates ~₹1,800 Cr annual EBITDA on steady TC/RCs and cathode premiums',
        mechanism: 'As India\'s primary refined copper producer, Hindalco benefits from robust domestic cathode demand, commanding healthy domestic premiums over LME spot.',
        historicalPrecedent: 'Hindalco consolidated revenue and profits reached record levels during the 2021-2022 industrial commodities upcycle.'
      },
      {
        macroFactor: 'Steadily Rising Copper Prices',
        targetEquityOrIndex: 'Cable & Wire Leaders (Polycab India, KEI Industries)',
        direction: 'tailwind',
        sensitivityMetric: 'Cost-Plus Pricing: Re-pricing cycles take only 15-30 days; inventory holding gains expand quarterly margins',
        mechanism: 'Organized cable makers pass raw material spikes directly to commercial EPC contractors and retail distribution channels, expanding absolute gross profit per kilometre.',
        historicalPrecedent: 'Polycab delivered 35%+ earnings growth in FY23-FY24 alongside rising industrial copper price trends.'
      },
      {
        macroFactor: 'Extreme Copper Spikes (>₹900/kg)',
        targetEquityOrIndex: 'Electrical Consumer Durables (Havells, Voltas)',
        direction: 'headwind',
        sensitivityMetric: 'Motor & Compressor Input: Fans and AC compressors contain 2-4 kg of copper wire',
        mechanism: 'Sudden raw material price surges cannot be passed on immediately in consumer durables, causing temporary margin compression during seasonal inventory build-ups.',
        historicalPrecedent: 'Consumer appliance makers experienced 150-200 bps margin contraction during the rapid Q1 2022 raw material inflation phase.'
      }
    ],
    dailyUpdate: {
      tradingDate: 'Thursday, December 10, 2026',
      sessionVerdict: 'MCX Copper settled softer around ₹1,166–1,170.65/kg amid subdued domestic spot demand and a firm dollar.',
      marketImpactSummary: 'Copper cooled to ~₹1,168/kg on Dec 10 following stronger USD and global rate signals, though strong domestic electricity & manufacturing output (+14.3% YoY Oct IIP) preserves long-term grid demand.',
      sectorWinners: [
        { name: 'Consumer Durables & Appliances (Havells, Voltas)', rationale: 'Near-term copper pause eases compressor and motor coil input pressure.' }
      ],
      sectorLosers: [
        { name: 'Primary Metal Counters (Hindalco, Vedanta)', rationale: 'Softer LME/MCX base metal realizations weighed modestly on metal stocks on Dec 10.' }
      ],
      niftyTransmission: 'Metal index dragged alongside broader Nifty decline to 25,719.45 (-0.94%).'
    },
    weekendWrap: {
      weekEnding: 'Week of December 7–11, 2026',
      weeklyPerformance: 'Dec MCX Copper trading in ₹1,140–₹1,220/kg range',
      weeklyNarrative: 'Industrial metals consolidated under US Fed tightening cues, while India\'s November Manufacturing PMI hitting a 9-month high of 55.7 highlights resilient domestic industrial capex.',
      globalDrivers: [
        'HSBC India Manufacturing PMI accelerated to 55.7 in November 2026, a 9-month high.',
        'India\'s October IIP jumped +13.2% YoY, led by +14.3% manufacturing growth and +21.0% electricity output.',
        'Global base metals tracked USD strength and mixed Chinese industrial demand signals.'
      ],
      mondayOpeningWatchlist: 'Watch Polycab India, KEI Industries, and Hindalco alongside the ₹1,140–₹1,220/kg MCX copper range.',
      weeklyTakeaway: 'Wire and cable makers continue to serve as a clean proxy for Indian power grid upgrades and industrial electrification.'
    }
  },

  usd_inr: {
    slug: 'usd-inr',
    name: 'USD / INR',
    symbol: 'USDINR',
    exchange: 'FOREX',
    benchmarkUnit: 'Indian Rupees per US Dollar',
    livePriceDisplay: '₹92.71',
    liveChangeDisplay: '+₹0.08 (+0.09%)',
    isPositive: true,
    category: 'Currency',
    title: 'USD/INR: The Sovereign Foreign Exchange Anchor',
    intro: 'The US Dollar to Indian Rupee (USD/INR) exchange rate is the sovereign pricing benchmark for India\'s cross-border economy. Managed proactively by the Reserve Bank of India (RBI), it determines export realizations for IT and pharma against the domestic cost of imported oil and electronics.',
    analogy: 'Imagine a seesaw between an American dollar and an Indian rupee. When the dollar gets heavier (rises to ₹85), an Indian tech engineer in Bengaluru billing an American client in dollars gets more rupees in his bank account for the exact same code. But an Indian oil refiner buying Saudi crude has to pay far more rupees for the exact same barrel of diesel. The RBI acts like a referee standing in the middle, stopping the seesaw from swinging wildly.',
    deepDive: [
      'The Indian Rupee operates under a "managed float" currency framework. The RBI actively intervenes in the spot and forward foreign exchange markets to suppress excess volatility, backed by $699.39 Billion in foreign exchange reserves.',
      'India\'s large-cap IT services companies (TCS, Infosys, HCL Tech, Wipro) bill between 60% to 75% of their total contracts in US Dollars, while over 65% of their operating cost structure (software engineer salaries, domestic facilities) is denominated in Indian Rupees. As a general rule, every 1% depreciation in the Rupee against the Dollar expands IT operating margins by 25 to 30 basis points.',
      'Conversely, dollar strength creates imported inflation for crude oil, natural gas, edible oils, and electronics components. Furthermore, Indian corporations with unhedged External Commercial Borrowings (ECBs) face higher rupee debt-servicing burdens when the rupee weakens.',
      'Historically, the Rupee depreciates against the US Dollar at a secular average rate of roughly 2.5% to 3.5% annually, reflecting the structural inflation differential between India (CPI ~4-6%) and the United States (CPI ~2-3%).',
      'The Real Effective Exchange Rate (REER) measures the Rupee\'s value against a trade-weighted basket of 40 currencies adjusted for inflation differentials. A 40-currency REER above 100 indicates mild overvaluation.'
    ],
    formulaOrCalculation: 'USD/INR Exchange Rate = RBI Reference Rate determined by interbank market trading between Authorized Dealer Category-I banks',
    historicalRange: {
      tenYearHigh: '₹92.80 / USD (December 2026)',
      tenYearLow: '₹62.15 / USD (January 2015)',
      historicalMedian: '₹78.50 / USD'
    },
    goodBad: {
      good: 'Orderly, low-volatility Rupee glide path (depreciating ~2% annually): Preserves export competitiveness for IT and pharmaceuticals without causing inflation spikes or capital flight.',
      bad: 'Disorderly Rupee plunge (>5% in a quarter): Triggers severe FII outflows from domestic equities, spikes imported fuel inflation, and forces RBI liquidity tightening.'
    },
    indianContext: 'With RBI foreign exchange reserves at $699.39 Billion (week ended Nov 27, 2026, ~10 months of import cover) and policy repo hiked to 6.00% on Dec 4, the RBI continues actively managing exchange-rate volatility.',
    transmissionChannels: [
      {
        macroFactor: 'Controlled Rupee Depreciation (Toward ₹84.50)',
        targetEquityOrIndex: 'IT Services Exporters (TCS, Infosys, HCL Tech)',
        direction: 'tailwind',
        sensitivityMetric: 'Operating EBIT Margin: +25 to +30 bps margin expansion for every 1% USD/INR depreciation',
        mechanism: 'IT contracts are billed in USD, EUR, and GBP, while overhead and salary costs are primarily paid in INR. Dollar appreciation delivers instantaneous translation margin expansion.',
        historicalPrecedent: 'In FY19, when the Rupee depreciated from 65 to 74 against the USD, TCS and Infosys operating margins absorbed wage hikes without margin compression.'
      },
      {
        macroFactor: 'Controlled Rupee Depreciation (Toward ₹84.50)',
        targetEquityOrIndex: 'Generic Pharmaceuticals (Sun Pharma, Dr. Reddy\'s, Cipla)',
        direction: 'tailwind',
        sensitivityMetric: 'US Formulation Realizations: Boosts export gross margin by ~40 bps per 1% Rupee decline',
        mechanism: 'Indian pharma majors generate 30-40% of their revenues from US ANDA generic filings in dollars, while manufacturing active pharmaceutical ingredients (APIs) locally.',
        historicalPrecedent: 'Pharma exporters sustained gross margins above 70% during prolonged periods of rupee depreciation.'
      },
      {
        macroFactor: 'Sharp Dollar Spikes',
        targetEquityOrIndex: 'Imported Energy & Consumer Electronics',
        direction: 'headwind',
        sensitivityMetric: 'Import Cost: Spikes rupee cost of landed crude oil and electronics components',
        mechanism: 'Importers must surrender more rupees to purchase dollar-denominated imports, forcing price increases onto domestic consumers or compressing distributor margins.',
        historicalPrecedent: 'Electronics retailers experienced compressed festive gross margins during the rapid dollar rally of autumn 2022.'
      }
    ],
    dailyUpdate: {
      tradingDate: 'Thursday, December 10, 2026',
      sessionVerdict: 'USD/INR RBI reference rate published at ₹92.7148 (+₹0.08) amid US Fed rate tightening and $90 oil.',
      marketImpactSummary: 'The Rupee consolidated in the ₹92.66–₹92.77 band on December 10 following the US Federal Reserve\'s hawkish rate move, supported domestically by strong Dec 10 FII (+₹4,986 Cr) and DII (+₹3,944 Cr) equity inflows and $699.39B RBI forex reserves.',
      sectorWinners: [
        { name: 'IT Services Majors (TCS, Infosys, HCL Tech)', rationale: 'Stronger USD realizations support constant-currency export margins.' },
        { name: 'Export-Oriented Pharma', rationale: 'Favorable dollar translation on US generic and specialty shipments.' }
      ],
      sectorLosers: [
        { name: 'Oil Importers & Import-Intensive Sectors', rationale: 'Higher USD/INR magnifies landed rupee cost of ~$90/bbl crude and electronic components.' }
      ],
      niftyTransmission: 'Currency stability watch: RBI\'s Dec 4 +50 bps repo hike to 6.00% strengthens real rate differentials supporting the Rupee.'
    },
    weekendWrap: {
      weekEnding: 'Week of December 7–11, 2026',
      weeklyPerformance: 'Consolidating in ₹92.66–₹92.77 / USD band (RBI Ref: ₹92.7148)',
      weeklyNarrative: 'USD/INR held steady around ₹92.71 as record November FPI inflows (~₹1.56 Lakh Crore) and the RBI\'s December 4 rate hike (+50 bps to 6.00%) balanced Q2 FY27 Current Account Deficit ($19.2B, 2.0% of GDP) and Brent crude near $90/bbl.',
      globalDrivers: [
        'RBI forex reserves stood at $699.39 Billion (week ended Nov 27, 2026), covering ~10 months of imports.',
        'RBI hiked Policy Repo Rate by +50 bps to 6.00% on December 4 under calibrated tightening.',
        'FPIs pumped a record ₹1.56 Lakh Crore in November 2026 and remained net buyers on Dec 10 (+₹4,986 Cr).'
      ],
      mondayOpeningWatchlist: 'Watch USD/INR around ₹92.70 alongside Nifty IT (TCS, Infosys) and oil-sensitive importers.',
      weeklyTakeaway: 'The RBI\'s $699B reserve buffer and Dec 4 hike to 6.00% help contain disorderly currency volatility even as Brent stays near $90.'
    }
  }
};

type MacroCommodityEntry = {
  key: string;
  price: number;
  change: number;
  change_pct: string;
  prefix: string;
  unit: string;
  dailyHighlight?: string;
  weekendHighlight?: string;
};

type MacroSnapshotShape = {
  meta?: { fetched_at?: string };
  commodities?: Record<string, MacroCommodityEntry>;
};

const snapMacro = macroSnapshot as unknown as MacroSnapshotShape;
const fetchedAtDate = snapMacro.meta?.fetched_at?.split('·')?.[0]?.trim() || 'Latest Close';

// Hydrate headline prices, daily/weekly snapshots, and directional signs from nightly macro_snapshot.json
for (const key of Object.keys(COMMODITIES_DATABASE)) {
  const live = snapMacro.commodities?.[key];
  const target = COMMODITIES_DATABASE[key];
  if (!live || !target) continue;

  const isPos = Number(live.change_pct) >= 0;
  const cleanPct = String(live.change_pct).replace(/^[+-]/, '');
  const formattedPrice =
    live.prefix === '₹'
      ? live.key === 'usd_inr'
        ? `₹${live.price.toFixed(2)}`
        : `₹${Math.round(live.price).toLocaleString('en-IN')}`
      : `${live.prefix}${live.price.toFixed(2)}`;
  const absChg = Math.abs(live.change);
  const formattedChg =
    live.prefix === '₹'
      ? live.key === 'usd_inr'
        ? `${isPos ? '+' : '-'}₹${absChg.toFixed(2)}`
        : `${isPos ? '+' : '-'}₹${Math.round(absChg).toLocaleString('en-IN')}`
      : `${isPos ? '+' : '-'}${live.prefix}${absChg.toFixed(2)}`;

  target.livePriceDisplay = formattedPrice;
  target.liveChangeDisplay = `${formattedChg} (${isPos ? '+' : '-'}${cleanPct}%)`;
  target.isPositive = isPos;
  if (live.dailyHighlight) {
    target.dailyUpdate = {
      ...target.dailyUpdate,
      tradingDate: `Latest session (${fetchedAtDate})`,
      sessionVerdict: live.dailyHighlight,
    };
  }
  if (live.weekendHighlight) {
    target.weekendWrap = {
      ...target.weekendWrap,
      weekEnding: `Updated ${fetchedAtDate}`,
      weeklyPerformance: `${formattedPrice} / ${live.unit} (${isPos ? '+' : '-'}${cleanPct}%)`,
      weeklyNarrative: live.weekendHighlight,
    };
  }
}

// Helper function to resolve slug variants
export function getCommodityBySlug(slug: string): CommodityDefinition | null {
  const normalized = slug.toLowerCase().replace(/_/g, '-').trim();
  
  if (normalized === 'gold' || normalized === 'bullion') return COMMODITIES_DATABASE.gold;
  if (normalized === 'crude-oil' || normalized === 'crude' || normalized === 'oil' || normalized === 'brent') return COMMODITIES_DATABASE.crude_oil;
  if (normalized === 'silver') return COMMODITIES_DATABASE.silver;
  if (normalized === 'natural-gas' || normalized === 'natgas' || normalized === 'gas') return COMMODITIES_DATABASE.natural_gas;
  if (normalized === 'copper') return COMMODITIES_DATABASE.copper;
  if (normalized === 'usd-inr' || normalized === 'usdinr' || normalized === 'forex' || normalized === 'rupee') return COMMODITIES_DATABASE.usd_inr;

  return null;
}

// Determines if today is a weekend and delivers dynamic status
export function isWeekendNow(): boolean {
  if (typeof window === 'undefined') {
    const day = new Date().getDay();
    return day === 0 || day === 6; // Sunday or Saturday
  }
  const day = new Date().getDay();
  return day === 0 || day === 6;
}
