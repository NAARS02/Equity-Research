// Curated NSE / BSE stock index used for autocomplete.
//
// Yahoo Finance's `/v1/finance/search` endpoint returns mutual funds, ETFs and
// US ADRs ahead of the actual Indian listing for queries like "kotak", "icici",
// "axis" — making it useless as the primary search source. We maintain a
// hand-picked index of ~280 of the most-traded NSE companies (Nifty 500 core +
// popular new-age/midcap names). Yahoo is used only as a fallback for symbols
// not in the index. Sector tags align with the keys in `lib/insights.ts`
// (`SECTOR_NARRATIVES`) so AI-assisted commentary works for the whole index.

export interface IndexEntry {
  symbol: string;   // NSE-suffixed (.NS)
  name: string;     // Display name
  sector: string;   // Aligned with insights.ts sector keys
}

export const NSE_INDEX: IndexEntry[] = [
  // --- Nifty 50 -----------------------------------------------------------
  { symbol: "ADANIENT.NS", name: "Adani Enterprises", sector: "Energy" },
  { symbol: "ADANIPORTS.NS", name: "Adani Ports & SEZ", sector: "Industrials" },
  { symbol: "APOLLOHOSP.NS", name: "Apollo Hospitals Enterprise", sector: "Healthcare" },
  { symbol: "ASIANPAINT.NS", name: "Asian Paints", sector: "Consumer Cyclical" },
  { symbol: "AXISBANK.NS", name: "Axis Bank", sector: "Financial Services" },
  { symbol: "BAJAJ-AUTO.NS", name: "Bajaj Auto", sector: "Consumer Cyclical" },
  { symbol: "BAJFINANCE.NS", name: "Bajaj Finance", sector: "Financial Services" },
  { symbol: "BAJAJFINSV.NS", name: "Bajaj Finserv", sector: "Financial Services" },
  { symbol: "BPCL.NS", name: "Bharat Petroleum Corporation", sector: "Energy" },
  { symbol: "BHARTIARTL.NS", name: "Bharti Airtel", sector: "Communication Services" },
  { symbol: "BRITANNIA.NS", name: "Britannia Industries", sector: "Consumer Defensive" },
  { symbol: "CIPLA.NS", name: "Cipla", sector: "Healthcare" },
  { symbol: "COALINDIA.NS", name: "Coal India", sector: "Energy" },
  { symbol: "DIVISLAB.NS", name: "Divi's Laboratories", sector: "Healthcare" },
  { symbol: "DRREDDY.NS", name: "Dr. Reddy's Laboratories", sector: "Healthcare" },
  { symbol: "EICHERMOT.NS", name: "Eicher Motors", sector: "Consumer Cyclical" },
  { symbol: "GRASIM.NS", name: "Grasim Industries", sector: "Basic Materials" },
  { symbol: "HCLTECH.NS", name: "HCL Technologies", sector: "Technology" },
  { symbol: "HDFCBANK.NS", name: "HDFC Bank", sector: "Financial Services" },
  { symbol: "HDFCLIFE.NS", name: "HDFC Life Insurance", sector: "Financial Services" },
  { symbol: "HEROMOTOCO.NS", name: "Hero MotoCorp", sector: "Consumer Cyclical" },
  { symbol: "HINDALCO.NS", name: "Hindalco Industries", sector: "Basic Materials" },
  { symbol: "HINDUNILVR.NS", name: "Hindustan Unilever", sector: "Consumer Defensive" },
  { symbol: "ICICIBANK.NS", name: "ICICI Bank", sector: "Financial Services" },
  { symbol: "INDUSINDBK.NS", name: "IndusInd Bank", sector: "Financial Services" },
  { symbol: "INFY.NS", name: "Infosys", sector: "Technology" },
  { symbol: "ITC.NS", name: "ITC Limited", sector: "Consumer Defensive" },
  { symbol: "JSWSTEEL.NS", name: "JSW Steel", sector: "Basic Materials" },
  { symbol: "KOTAKBANK.NS", name: "Kotak Mahindra Bank", sector: "Financial Services" },
  { symbol: "LT.NS", name: "Larsen & Toubro", sector: "Industrials" },
  { symbol: "M&M.NS", name: "Mahindra & Mahindra", sector: "Consumer Cyclical" },
  { symbol: "MARUTI.NS", name: "Maruti Suzuki India", sector: "Consumer Cyclical" },
  { symbol: "NESTLEIND.NS", name: "Nestle India", sector: "Consumer Defensive" },
  { symbol: "NTPC.NS", name: "NTPC", sector: "Utilities" },
  { symbol: "ONGC.NS", name: "Oil & Natural Gas Corporation", sector: "Energy" },
  { symbol: "POWERGRID.NS", name: "Power Grid Corporation of India", sector: "Utilities" },
  { symbol: "RELIANCE.NS", name: "Reliance Industries", sector: "Energy" },
  { symbol: "SBILIFE.NS", name: "SBI Life Insurance", sector: "Financial Services" },
  { symbol: "SBIN.NS", name: "State Bank of India", sector: "Financial Services" },
  { symbol: "SHRIRAMFIN.NS", name: "Shriram Finance", sector: "Financial Services" },
  { symbol: "SUNPHARMA.NS", name: "Sun Pharmaceutical Industries", sector: "Healthcare" },
  { symbol: "TATACONSUM.NS", name: "Tata Consumer Products", sector: "Consumer Defensive" },
  { symbol: "TATAMOTORS.NS", name: "Tata Motors", sector: "Consumer Cyclical" },
  { symbol: "TATASTEEL.NS", name: "Tata Steel", sector: "Basic Materials" },
  { symbol: "TCS.NS", name: "Tata Consultancy Services", sector: "Technology" },
  { symbol: "TECHM.NS", name: "Tech Mahindra", sector: "Technology" },
  { symbol: "TITAN.NS", name: "Titan Company", sector: "Consumer Cyclical" },
  { symbol: "ULTRACEMCO.NS", name: "UltraTech Cement", sector: "Basic Materials" },
  { symbol: "UPL.NS", name: "UPL Limited", sector: "Basic Materials" },
  { symbol: "WIPRO.NS", name: "Wipro", sector: "Technology" },

  // --- Nifty Next 50 ------------------------------------------------------
  { symbol: "ABB.NS", name: "ABB India", sector: "Industrials" },
  { symbol: "ADANIGREEN.NS", name: "Adani Green Energy", sector: "Utilities" },
  { symbol: "ADANIPOWER.NS", name: "Adani Power", sector: "Utilities" },
  { symbol: "AMBUJACEM.NS", name: "Ambuja Cements", sector: "Basic Materials" },
  { symbol: "BAJAJHLDNG.NS", name: "Bajaj Holdings & Investment", sector: "Financial Services" },
  { symbol: "BANKBARODA.NS", name: "Bank of Baroda", sector: "Financial Services" },
  { symbol: "BERGEPAINT.NS", name: "Berger Paints India", sector: "Consumer Cyclical" },
  { symbol: "BOSCHLTD.NS", name: "Bosch Limited", sector: "Consumer Cyclical" },
  { symbol: "CANBK.NS", name: "Canara Bank", sector: "Financial Services" },
  { symbol: "CHOLAFIN.NS", name: "Cholamandalam Investment & Finance", sector: "Financial Services" },
  { symbol: "COLPAL.NS", name: "Colgate-Palmolive (India)", sector: "Consumer Defensive" },
  { symbol: "DABUR.NS", name: "Dabur India", sector: "Consumer Defensive" },
  { symbol: "DLF.NS", name: "DLF Limited", sector: "Real Estate" },
  { symbol: "DMART.NS", name: "Avenue Supermarts (DMart)", sector: "Consumer Defensive" },
  { symbol: "GAIL.NS", name: "GAIL (India)", sector: "Energy" },
  { symbol: "GODREJCP.NS", name: "Godrej Consumer Products", sector: "Consumer Defensive" },
  { symbol: "HAVELLS.NS", name: "Havells India", sector: "Industrials" },
  { symbol: "HINDPETRO.NS", name: "Hindustan Petroleum", sector: "Energy" },
  { symbol: "ICICIGI.NS", name: "ICICI Lombard General Insurance", sector: "Financial Services" },
  { symbol: "ICICIPRULI.NS", name: "ICICI Prudential Life Insurance", sector: "Financial Services" },
  { symbol: "IOC.NS", name: "Indian Oil Corporation", sector: "Energy" },
  { symbol: "INDIGO.NS", name: "InterGlobe Aviation (IndiGo)", sector: "Industrials" },
  { symbol: "IRCTC.NS", name: "Indian Railway Catering & Tourism", sector: "Consumer Cyclical" },
  { symbol: "JINDALSTEL.NS", name: "Jindal Steel & Power", sector: "Basic Materials" },
  { symbol: "JUBLFOOD.NS", name: "Jubilant FoodWorks", sector: "Consumer Cyclical" },
  { symbol: "LICI.NS", name: "Life Insurance Corporation of India", sector: "Financial Services" },
  { symbol: "LICHSGFIN.NS", name: "LIC Housing Finance", sector: "Financial Services" },
  { symbol: "MARICO.NS", name: "Marico", sector: "Consumer Defensive" },
  { symbol: "MOTHERSON.NS", name: "Samvardhana Motherson International", sector: "Consumer Cyclical" },
  { symbol: "MPHASIS.NS", name: "Mphasis", sector: "Technology" },
  { symbol: "NAUKRI.NS", name: "Info Edge (India)", sector: "Communication Services" },
  { symbol: "NMDC.NS", name: "NMDC", sector: "Basic Materials" },
  { symbol: "OFSS.NS", name: "Oracle Financial Services Software", sector: "Technology" },
  { symbol: "PAGEIND.NS", name: "Page Industries", sector: "Consumer Cyclical" },
  { symbol: "PEL.NS", name: "Piramal Enterprises", sector: "Financial Services" },
  { symbol: "PIDILITIND.NS", name: "Pidilite Industries", sector: "Basic Materials" },
  { symbol: "PIIND.NS", name: "PI Industries", sector: "Basic Materials" },
  { symbol: "PNB.NS", name: "Punjab National Bank", sector: "Financial Services" },
  { symbol: "RECLTD.NS", name: "REC Limited", sector: "Financial Services" },
  { symbol: "SAIL.NS", name: "Steel Authority of India", sector: "Basic Materials" },
  { symbol: "SHREECEM.NS", name: "Shree Cement", sector: "Basic Materials" },
  { symbol: "SIEMENS.NS", name: "Siemens India", sector: "Industrials" },
  { symbol: "SRF.NS", name: "SRF Limited", sector: "Basic Materials" },
  { symbol: "TATAPOWER.NS", name: "Tata Power Company", sector: "Utilities" },
  { symbol: "TORNTPHARM.NS", name: "Torrent Pharmaceuticals", sector: "Healthcare" },
  { symbol: "TVSMOTOR.NS", name: "TVS Motor Company", sector: "Consumer Cyclical" },
  { symbol: "UNITDSPR.NS", name: "United Spirits", sector: "Consumer Defensive" },
  { symbol: "VBL.NS", name: "Varun Beverages", sector: "Consumer Defensive" },
  { symbol: "VEDL.NS", name: "Vedanta Limited", sector: "Basic Materials" },
  { symbol: "ZYDUSLIFE.NS", name: "Zydus Lifesciences", sector: "Healthcare" },

  // --- New-age tech / popular ---------------------------------------------
  { symbol: "ZOMATO.NS", name: "Zomato", sector: "Consumer Cyclical" },
  { symbol: "NYKAA.NS", name: "FSN E-Commerce Ventures (Nykaa)", sector: "Consumer Cyclical" },
  { symbol: "PAYTM.NS", name: "One 97 Communications (Paytm)", sector: "Financial Services" },
  { symbol: "POLICYBZR.NS", name: "PB Fintech (Policybazaar)", sector: "Financial Services" },
  { symbol: "DELHIVERY.NS", name: "Delhivery", sector: "Industrials" },
  { symbol: "MAPMYINDIA.NS", name: "C.E. Info Systems (MapmyIndia)", sector: "Technology" },
  { symbol: "JIOFIN.NS", name: "Jio Financial Services", sector: "Financial Services" },

  // --- Banks / NBFCs / insurance -----------------------------------------
  { symbol: "AUBANK.NS", name: "AU Small Finance Bank", sector: "Financial Services" },
  { symbol: "BANDHANBNK.NS", name: "Bandhan Bank", sector: "Financial Services" },
  { symbol: "FEDERALBNK.NS", name: "Federal Bank", sector: "Financial Services" },
  { symbol: "IDFCFIRSTB.NS", name: "IDFC First Bank", sector: "Financial Services" },
  { symbol: "INDIANB.NS", name: "Indian Bank", sector: "Financial Services" },
  { symbol: "RBLBANK.NS", name: "RBL Bank", sector: "Financial Services" },
  { symbol: "YESBANK.NS", name: "Yes Bank", sector: "Financial Services" },
  { symbol: "MUTHOOTFIN.NS", name: "Muthoot Finance", sector: "Financial Services" },
  { symbol: "MANAPPURAM.NS", name: "Manappuram Finance", sector: "Financial Services" },
  { symbol: "L&TFH.NS", name: "L&T Finance Holdings", sector: "Financial Services" },
  { symbol: "MFSL.NS", name: "Max Financial Services", sector: "Financial Services" },
  { symbol: "IDFC.NS", name: "IDFC Limited", sector: "Financial Services" },
  { symbol: "IIFL.NS", name: "IIFL Finance", sector: "Financial Services" },
  { symbol: "BAJAJHIND.NS", name: "Bajaj Hindusthan Sugar", sector: "Consumer Defensive" },
  { symbol: "POONAWALLA.NS", name: "Poonawalla Fincorp", sector: "Financial Services" },

  // --- Adani group --------------------------------------------------------
  { symbol: "ADANITRANS.NS", name: "Adani Energy Solutions", sector: "Utilities" },
  { symbol: "ATGL.NS", name: "Adani Total Gas", sector: "Energy" },
  { symbol: "AWL.NS", name: "Adani Wilmar (AWL Agri Business)", sector: "Consumer Defensive" },

  // --- Tata group --------------------------------------------------------
  { symbol: "TATACHEM.NS", name: "Tata Chemicals", sector: "Basic Materials" },
  { symbol: "TATATECH.NS", name: "Tata Technologies", sector: "Technology" },
  { symbol: "TATACOMM.NS", name: "Tata Communications", sector: "Communication Services" },
  { symbol: "TRENT.NS", name: "Trent Limited", sector: "Consumer Cyclical" },
  { symbol: "INDHOTEL.NS", name: "Indian Hotels Company", sector: "Consumer Cyclical" },
  { symbol: "VOLTAS.NS", name: "Voltas", sector: "Consumer Cyclical" },
  { symbol: "TATAINVEST.NS", name: "Tata Investment Corporation", sector: "Financial Services" },
  { symbol: "TATAELXSI.NS", name: "Tata Elxsi", sector: "Technology" },

  // --- Pharma -------------------------------------------------------------
  { symbol: "AUROPHARMA.NS", name: "Aurobindo Pharma", sector: "Healthcare" },
  { symbol: "ABBOTINDIA.NS", name: "Abbott India", sector: "Healthcare" },
  { symbol: "ALKEM.NS", name: "Alkem Laboratories", sector: "Healthcare" },
  { symbol: "BIOCON.NS", name: "Biocon", sector: "Healthcare" },
  { symbol: "GLAND.NS", name: "Gland Pharma", sector: "Healthcare" },
  { symbol: "GLENMARK.NS", name: "Glenmark Pharmaceuticals", sector: "Healthcare" },
  { symbol: "GRANULES.NS", name: "Granules India", sector: "Healthcare" },
  { symbol: "IPCALAB.NS", name: "IPCA Laboratories", sector: "Healthcare" },
  { symbol: "LAURUSLABS.NS", name: "Laurus Labs", sector: "Healthcare" },
  { symbol: "LUPIN.NS", name: "Lupin", sector: "Healthcare" },
  { symbol: "NATCOPHARM.NS", name: "Natco Pharma", sector: "Healthcare" },
  { symbol: "PFIZER.NS", name: "Pfizer India", sector: "Healthcare" },
  { symbol: "SANOFI.NS", name: "Sanofi India", sector: "Healthcare" },
  { symbol: "SYNGENE.NS", name: "Syngene International", sector: "Healthcare" },
  { symbol: "FORTIS.NS", name: "Fortis Healthcare", sector: "Healthcare" },
  { symbol: "MAXHEALTH.NS", name: "Max Healthcare Institute", sector: "Healthcare" },
  { symbol: "METROPOLIS.NS", name: "Metropolis Healthcare", sector: "Healthcare" },
  { symbol: "DRLAL.NS", name: "Dr. Lal PathLabs", sector: "Healthcare" },

  // --- IT / Technology ----------------------------------------------------
  { symbol: "PERSISTENT.NS", name: "Persistent Systems", sector: "Technology" },
  { symbol: "COFORGE.NS", name: "Coforge", sector: "Technology" },
  { symbol: "LTIM.NS", name: "LTIMindtree", sector: "Technology" },
  { symbol: "LTTS.NS", name: "L&T Technology Services", sector: "Technology" },
  { symbol: "KPITTECH.NS", name: "KPIT Technologies", sector: "Technology" },
  { symbol: "TANLA.NS", name: "Tanla Platforms", sector: "Communication Services" },
  { symbol: "SONATSOFTW.NS", name: "Sonata Software", sector: "Technology" },
  { symbol: "BSOFT.NS", name: "BirlaSoft", sector: "Technology" },
  { symbol: "INTELLECT.NS", name: "Intellect Design Arena", sector: "Technology" },
  { symbol: "HAPPSTMNDS.NS", name: "Happiest Minds Technologies", sector: "Technology" },
  { symbol: "ZENSARTECH.NS", name: "Zensar Technologies", sector: "Technology" },

  // --- Auto / Auto Anc ----------------------------------------------------
  { symbol: "ASHOKLEY.NS", name: "Ashok Leyland", sector: "Consumer Cyclical" },
  { symbol: "BHARATFORG.NS", name: "Bharat Forge", sector: "Consumer Cyclical" },
  { symbol: "BALKRISIND.NS", name: "Balkrishna Industries", sector: "Consumer Cyclical" },
  { symbol: "EXIDEIND.NS", name: "Exide Industries", sector: "Consumer Cyclical" },
  { symbol: "MRF.NS", name: "MRF Limited", sector: "Consumer Cyclical" },
  { symbol: "APOLLOTYRE.NS", name: "Apollo Tyres", sector: "Consumer Cyclical" },
  { symbol: "CEATLTD.NS", name: "CEAT Limited", sector: "Consumer Cyclical" },
  { symbol: "AMARAJABAT.NS", name: "Amara Raja Energy & Mobility", sector: "Consumer Cyclical" },
  { symbol: "MARUTI.NS", name: "Maruti Suzuki India", sector: "Consumer Cyclical" },
  { symbol: "TIINDIA.NS", name: "Tube Investments of India", sector: "Industrials" },
  { symbol: "ENDURANCE.NS", name: "Endurance Technologies", sector: "Consumer Cyclical" },
  { symbol: "SUNDRMFAST.NS", name: "Sundram Fasteners", sector: "Consumer Cyclical" },
  { symbol: "BAJAJELEC.NS", name: "Bajaj Electricals", sector: "Industrials" },

  // --- Consumer / FMCG ---------------------------------------------------
  { symbol: "ABFRL.NS", name: "Aditya Birla Fashion & Retail", sector: "Consumer Cyclical" },
  { symbol: "BATAINDIA.NS", name: "Bata India", sector: "Consumer Cyclical" },
  { symbol: "GODREJIND.NS", name: "Godrej Industries", sector: "Basic Materials" },
  { symbol: "JYOTHYLAB.NS", name: "Jyothy Labs", sector: "Consumer Defensive" },
  { symbol: "RADICO.NS", name: "Radico Khaitan", sector: "Consumer Defensive" },
  { symbol: "RELAXO.NS", name: "Relaxo Footwears", sector: "Consumer Cyclical" },
  { symbol: "WHIRLPOOL.NS", name: "Whirlpool of India", sector: "Consumer Cyclical" },
  { symbol: "WESTLIFE.NS", name: "Westlife Foodworld", sector: "Consumer Cyclical" },
  { symbol: "DEVYANI.NS", name: "Devyani International", sector: "Consumer Cyclical" },
  { symbol: "SAPPHIRE.NS", name: "Sapphire Foods India", sector: "Consumer Cyclical" },
  { symbol: "VARROC.NS", name: "Varroc Engineering", sector: "Consumer Cyclical" },
  { symbol: "EMAMILTD.NS", name: "Emami Limited", sector: "Consumer Defensive" },
  { symbol: "GILLETTE.NS", name: "Gillette India", sector: "Consumer Defensive" },
  { symbol: "PGHH.NS", name: "Procter & Gamble Hygiene & Health Care", sector: "Consumer Defensive" },
  { symbol: "HONAUT.NS", name: "Honeywell Automation India", sector: "Industrials" },
  { symbol: "BLUESTARCO.NS", name: "Blue Star", sector: "Consumer Cyclical" },
  { symbol: "DIXON.NS", name: "Dixon Technologies", sector: "Technology" },
  { symbol: "AMBER.NS", name: "Amber Enterprises India", sector: "Consumer Cyclical" },
  { symbol: "VGUARD.NS", name: "V-Guard Industries", sector: "Industrials" },
  { symbol: "CROMPTON.NS", name: "Crompton Greaves Consumer Electricals", sector: "Consumer Cyclical" },

  // --- Capital goods / industrials --------------------------------------
  { symbol: "BHEL.NS", name: "Bharat Heavy Electricals", sector: "Industrials" },
  { symbol: "CUMMINSIND.NS", name: "Cummins India", sector: "Industrials" },
  { symbol: "KEC.NS", name: "KEC International", sector: "Industrials" },
  { symbol: "KIRLOSENG.NS", name: "Kirloskar Oil Engines", sector: "Industrials" },
  { symbol: "NCC.NS", name: "NCC Limited", sector: "Industrials" },
  { symbol: "RVNL.NS", name: "Rail Vikas Nigam", sector: "Industrials" },
  { symbol: "IRCON.NS", name: "Ircon International", sector: "Industrials" },
  { symbol: "IRFC.NS", name: "Indian Railway Finance Corporation", sector: "Financial Services" },
  { symbol: "SUZLON.NS", name: "Suzlon Energy", sector: "Industrials" },
  { symbol: "THERMAX.NS", name: "Thermax Limited", sector: "Industrials" },
  { symbol: "ABBOTINDIA.NS", name: "Abbott India", sector: "Healthcare" },
  { symbol: "BEL.NS", name: "Bharat Electronics", sector: "Industrials" },
  { symbol: "HAL.NS", name: "Hindustan Aeronautics", sector: "Industrials" },
  { symbol: "MAZDOCK.NS", name: "Mazagon Dock Shipbuilders", sector: "Industrials" },
  { symbol: "GRSE.NS", name: "Garden Reach Shipbuilders & Engineers", sector: "Industrials" },
  { symbol: "COCHINSHIP.NS", name: "Cochin Shipyard", sector: "Industrials" },
  { symbol: "BEML.NS", name: "BEML Limited", sector: "Industrials" },
  { symbol: "TIMKEN.NS", name: "Timken India", sector: "Industrials" },
  { symbol: "SCHAEFFLER.NS", name: "Schaeffler India", sector: "Industrials" },
  { symbol: "GMDCLTD.NS", name: "Gujarat Mineral Development Corporation", sector: "Basic Materials" },

  // --- Metals ------------------------------------------------------------
  { symbol: "HINDCOPPER.NS", name: "Hindustan Copper", sector: "Basic Materials" },
  { symbol: "NALCO.NS", name: "National Aluminium Company", sector: "Basic Materials" },
  { symbol: "RATNAMANI.NS", name: "Ratnamani Metals & Tubes", sector: "Basic Materials" },
  { symbol: "WELCORP.NS", name: "Welspun Corp", sector: "Basic Materials" },
  { symbol: "JINDALSAW.NS", name: "Jindal Saw", sector: "Basic Materials" },
  { symbol: "HINDZINC.NS", name: "Hindustan Zinc", sector: "Basic Materials" },
  { symbol: "GMDCLTD.NS", name: "Gujarat Mineral Development Corporation", sector: "Basic Materials" },
  { symbol: "KIOCL.NS", name: "KIOCL Limited", sector: "Basic Materials" },

  // --- Energy / Oil & Gas ------------------------------------------------
  { symbol: "PETRONET.NS", name: "Petronet LNG", sector: "Energy" },
  { symbol: "OIL.NS", name: "Oil India", sector: "Energy" },
  { symbol: "MGL.NS", name: "Mahanagar Gas", sector: "Utilities" },
  { symbol: "IGL.NS", name: "Indraprastha Gas", sector: "Utilities" },
  { symbol: "GUJGASLTD.NS", name: "Gujarat Gas", sector: "Utilities" },
  { symbol: "AEGISCHEM.NS", name: "Aegis Logistics", sector: "Energy" },

  // --- Cement / Construction ---------------------------------------------
  { symbol: "ACC.NS", name: "ACC Limited", sector: "Basic Materials" },
  { symbol: "DALBHARAT.NS", name: "Dalmia Bharat", sector: "Basic Materials" },
  { symbol: "RAMCOCEM.NS", name: "The Ramco Cements", sector: "Basic Materials" },
  { symbol: "JKCEMENT.NS", name: "JK Cement", sector: "Basic Materials" },
  { symbol: "HEIDELBERG.NS", name: "HeidelbergCement India", sector: "Basic Materials" },
  { symbol: "BIRLACORPN.NS", name: "Birla Corporation", sector: "Basic Materials" },
  { symbol: "INDIACEM.NS", name: "The India Cements", sector: "Basic Materials" },

  // --- Real estate -------------------------------------------------------
  { symbol: "GODREJPROP.NS", name: "Godrej Properties", sector: "Real Estate" },
  { symbol: "OBEROIRLTY.NS", name: "Oberoi Realty", sector: "Real Estate" },
  { symbol: "PRESTIGE.NS", name: "Prestige Estates Projects", sector: "Real Estate" },
  { symbol: "BRIGADE.NS", name: "Brigade Enterprises", sector: "Real Estate" },
  { symbol: "PHOENIXLTD.NS", name: "Phoenix Mills", sector: "Real Estate" },
  { symbol: "SOBHA.NS", name: "Sobha Limited", sector: "Real Estate" },
  { symbol: "MACROTECH.NS", name: "Macrotech Developers (Lodha)", sector: "Real Estate" },
  { symbol: "DLF.NS", name: "DLF Limited", sector: "Real Estate" },

  // --- Telecom / Media ---------------------------------------------------
  { symbol: "IDEA.NS", name: "Vodafone Idea", sector: "Communication Services" },
  { symbol: "TATAPLAY.NS", name: "Tata Play", sector: "Communication Services" },
  { symbol: "ZEEL.NS", name: "Zee Entertainment Enterprises", sector: "Communication Services" },
  { symbol: "SAREGAMA.NS", name: "Saregama India", sector: "Communication Services" },
  { symbol: "PVRINOX.NS", name: "PVR INOX", sector: "Communication Services" },
  { symbol: "SUNTV.NS", name: "Sun TV Network", sector: "Communication Services" },
  { symbol: "DISHTV.NS", name: "Dish TV India", sector: "Communication Services" },
  { symbol: "NETWORK18.NS", name: "Network18 Media & Investments", sector: "Communication Services" },

  // --- Power / Utilities -------------------------------------------------
  { symbol: "TORNTPOWER.NS", name: "Torrent Power", sector: "Utilities" },
  { symbol: "JSWENERGY.NS", name: "JSW Energy", sector: "Utilities" },
  { symbol: "NHPC.NS", name: "NHPC Limited", sector: "Utilities" },
  { symbol: "SJVN.NS", name: "SJVN Limited", sector: "Utilities" },
  { symbol: "RPOWER.NS", name: "Reliance Power", sector: "Utilities" },
  { symbol: "CESC.NS", name: "CESC Limited", sector: "Utilities" },
  { symbol: "PFC.NS", name: "Power Finance Corporation", sector: "Financial Services" },
  { symbol: "IEX.NS", name: "Indian Energy Exchange", sector: "Financial Services" },

  // --- Specialty chemicals -----------------------------------------------
  { symbol: "AARTIIND.NS", name: "Aarti Industries", sector: "Basic Materials" },
  { symbol: "ATUL.NS", name: "Atul Limited", sector: "Basic Materials" },
  { symbol: "DEEPAKNTR.NS", name: "Deepak Nitrite", sector: "Basic Materials" },
  { symbol: "FINEORG.NS", name: "Fine Organic Industries", sector: "Basic Materials" },
  { symbol: "GHCL.NS", name: "GHCL Limited", sector: "Basic Materials" },
  { symbol: "GUJALKALI.NS", name: "Gujarat Alkalies & Chemicals", sector: "Basic Materials" },
  { symbol: "NAVINFLUOR.NS", name: "Navin Fluorine International", sector: "Basic Materials" },
  { symbol: "TATACHEM.NS", name: "Tata Chemicals", sector: "Basic Materials" },
  { symbol: "VINATIORGA.NS", name: "Vinati Organics", sector: "Basic Materials" },
  { symbol: "CLEAN.NS", name: "Clean Science & Technology", sector: "Basic Materials" },
  { symbol: "ALKYLAMINE.NS", name: "Alkyl Amines Chemicals", sector: "Basic Materials" },

  // --- Misc / popular ----------------------------------------------------
  { symbol: "DEEPAKFERT.NS", name: "Deepak Fertilisers & Petrochemicals", sector: "Basic Materials" },
  { symbol: "CHAMBLFERT.NS", name: "Chambal Fertilisers & Chemicals", sector: "Basic Materials" },
  { symbol: "COROMANDEL.NS", name: "Coromandel International", sector: "Basic Materials" },
  { symbol: "GNFC.NS", name: "Gujarat Narmada Valley Fertilizers", sector: "Basic Materials" },
  { symbol: "MOIL.NS", name: "MOIL Limited", sector: "Basic Materials" },
  { symbol: "MAHSEAMLES.NS", name: "Maharashtra Seamless", sector: "Basic Materials" },
  { symbol: "HONASA.NS", name: "Honasa Consumer (Mamaearth)", sector: "Consumer Defensive" },
  { symbol: "MCX.NS", name: "Multi Commodity Exchange of India", sector: "Financial Services" },
  { symbol: "BSE.NS", name: "BSE Limited", sector: "Financial Services" },
  { symbol: "CDSL.NS", name: "Central Depository Services (India)", sector: "Financial Services" },
  { symbol: "ANGELONE.NS", name: "Angel One", sector: "Financial Services" },
  { symbol: "NUVAMA.NS", name: "Nuvama Wealth Management", sector: "Financial Services" },
  { symbol: "KFINTECH.NS", name: "KFin Technologies", sector: "Financial Services" },
  { symbol: "CAMS.NS", name: "Computer Age Management Services", sector: "Financial Services" },
  { symbol: "ESCORTS.NS", name: "Escorts Kubota", sector: "Industrials" },
  { symbol: "VEDANT.NS", name: "Vedant Fashions (Manyavar)", sector: "Consumer Cyclical" },
  { symbol: "RAINBOW.NS", name: "Rainbow Children's Medicare", sector: "Healthcare" },
  { symbol: "GLOBUSSPR.NS", name: "Globus Spirits", sector: "Consumer Defensive" },
  { symbol: "RAYMOND.NS", name: "Raymond Limited", sector: "Consumer Cyclical" },
  { symbol: "VTL.NS", name: "Vardhman Textiles", sector: "Consumer Cyclical" },
  { symbol: "TRIDENT.NS", name: "Trident Limited", sector: "Consumer Cyclical" },
  { symbol: "CONCOR.NS", name: "Container Corporation of India", sector: "Industrials" },
  { symbol: "GMRINFRA.NS", name: "GMR Airports Infrastructure", sector: "Industrials" },
  { symbol: "ADANIONE.NS", name: "Adani Airport Holdings", sector: "Industrials" },
  { symbol: "JKPAPER.NS", name: "JK Paper", sector: "Basic Materials" },
  { symbol: "WSTCSTPAPR.NS", name: "West Coast Paper Mills", sector: "Basic Materials" },
  { symbol: "POLYCAB.NS", name: "Polycab India", sector: "Industrials" },
  { symbol: "KEI.NS", name: "KEI Industries", sector: "Industrials" },
  { symbol: "FINOLEXIND.NS", name: "Finolex Industries", sector: "Industrials" },
  { symbol: "ASTRAL.NS", name: "Astral Limited", sector: "Industrials" },
];

// Build a normalized search index once at module load.
// We index by lowercased name + symbol-without-suffix for fast matching.

interface IndexedEntry extends IndexEntry {
  nameLower: string;
  baseSymbolLower: string;
}

const INDEXED: IndexedEntry[] = NSE_INDEX.map((e) => ({
  ...e,
  nameLower: e.name.toLowerCase(),
  baseSymbolLower: e.symbol.replace(/\.(NS|BO)$/i, "").toLowerCase(),
}));

export function searchLocalIndex(query: string, limit = 8): IndexEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  // Score each entry. Higher = better match. Skip non-matches.
  const scored: { entry: IndexedEntry; score: number }[] = [];
  for (const e of INDEXED) {
    let score = 0;
    if (e.baseSymbolLower === q) score += 1000;
    else if (e.baseSymbolLower.startsWith(q)) score += 600;
    else if (e.baseSymbolLower.includes(q)) score += 200;

    if (e.nameLower === q) score += 800;
    else if (e.nameLower.startsWith(q)) score += 500;
    else {
      // Word-start bonus: matches the start of any word in the name
      const words = e.nameLower.split(/[\s&-]+/);
      if (words.some((w) => w.startsWith(q))) score += 300;
      else if (e.nameLower.includes(q)) score += 100;
    }
    if (score > 0) scored.push({ entry: e, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ entry }) => ({
    symbol: entry.symbol,
    name: entry.name,
    sector: entry.sector,
  }));
}
