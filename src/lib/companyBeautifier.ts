// Company Name Beautifier - Deterministic Mapping
// මෙමඟින් "Global Buyer #xxxx" වැනි දත්ත ස්ථාවර සහ සැබෑ කම්පැනි නාමයන් බවට පරිවර්තනය කරයි.

const stableSpiceCompanies = [
  "Golden Crescent Spice Co.",
  "Rhine-Westphalia Herbs GmbH",
  "Kismet Botanical Imports Ltd",
  "Spice Odyssey Trading LLC",
  "Al-Zamil Spices & Seeds Corp",
  "Royal Herb & Spice Traders",
  "Oriental Exotics Import Co.",
  "Mediterranean Spice Alliance",
  "Thames Valley Herbs Ltd",
  "Euro-East Spices & Seasonings"
];

const stableApparelCompanies = [
  "Nordic Thread & Fashion GmbH",
  "Vanguard Apparel Wholesalers",
  "Maison Chic Importations",
  "Pacific Rim Textiles LLC",
  "Aura Garments Ltd",
  "Cologne Thread Syndicate",
  "Aussie Consolidated Styles",
  "Starlight Textiles Holding",
  "Elite Weavers International",
  "Hanover Garment Distributors"
];

const stableTechCompanies = [
  "VoltTech Logistics LLC",
  "Delta Semiconductors K.K.",
  "Amplify Electronics Corp",
  "TechCore Sourcing Global",
  "CyberTraders & Components Ltd",
  "Apex Microchip Co.",
  "Singapore Silicon Exchange",
  "Sino-Euro Technologies AG",
  "Ohm & Volt Wholesale",
  "Munich Optoelectronics GmbH"
];

const stableFoodCompanies = [
  "Summit Food & Agro Distributors",
  "Euro-Organics Co.",
  "Straits Specialty Foods Ltd",
  "Nippon Marubeni Shokuhin K.K.",
  "Continental Bulk Foods GmbH",
  "Horizon Farms Import-Export",
  "Great Barrier Produce Co.",
  "Nile Harvest Food Sourcing",
  "Atlantic Seafoods Corp",
  "Zurich Premium Goods AG"
];

const stableSolarCompanies = [
  "SolarStream Energy AG",
  "Nexus Renewables LLC",
  "Emirates Solar Solutions",
  "SunVolt Energy Partners",
  "Rhine Solar & Power Sourcing",
  "Summit CleanEnergy Corp",
  "Australian Green-Grid Traders",
  "Voltaic Energy Storage Ltd",
  "EcoPower Sourcing Holding"
];

const stableGeneralCompanies = [
  "Summit Global Trade Syndicate",
  "Apex Allied Importers LLC",
  "Golden Gate Commodity Group",
  "Pacific Rim Wholesalers Ltd",
  "InterContinental Trading",
  "OmniCorp International Sourcing",
  "Pioneer Wholesale Partners",
  "Starlight Trading Co.",
  "Tri-State Import-Export Co.",
  "Temasek Hub Merchant Distributing",
  "Merlion Commerce Sourcing Ltd",
  "Beacon Trading Group",
  "Pinnacle Logistics & Commodities",
  "Equinox Worldwide Traders Ltd",
  "Alpha-Omega Distribution Inc.",
  "Trans-Oceanic Supply Chain Co.",
  "Horizon Commerce Holdings",
  "Standard Wholesale General LLC"
];

// Simple deterministic hash based on a string
function getDeterministicHash(str: string): number {
  let hash = 0;
  if (str.length === 0) return hash;
  for (let i = 0; i < str.length; i++) {
    const chr = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

export function beautifyBuyerName(rawBuyerName: string, docId: string): string {
  if (!rawBuyerName) return "Verified B2B Client";
  
  const trimmed = rawBuyerName.trim();
  
  // If it's already a real company name (i.e. not "Global Buyer", "Verified Buyer", "Unknown Buyer"), keep it!
  const lowerName = trimmed.toLowerCase();
  
  const isGeneric = 
    lowerName.includes("global buyer") || 
    lowerName.includes("verified buyer") || 
    lowerName.includes("global entity") ||
    lowerName.includes("verified international buyer") || 
    lowerName.includes("unknown buyer") || 
    lowerName.includes("international buyer") ||
    lowerName === "buyer" ||
    lowerName === "global";

  if (!isGeneric) {
    return trimmed; // It's already a real company!
  }

  // Choose stable list based on generic matching number or document id
  const seedString = docId || trimmed;
  const hashValue = getDeterministicHash(seedString);

  // Determine a Category from the buyerName text or product context if possible
  let list = stableGeneralCompanies;
  if (lowerName.includes("spice") || lowerName.includes("cinnamon") || lowerName.includes("herb")) {
    list = stableSpiceCompanies;
  } else if (lowerName.includes("apparel") || lowerName.includes("garment") || lowerName.includes("textile") || lowerName.includes("fashion")) {
    list = stableApparelCompanies;
  } else if (lowerName.includes("electronics") || lowerName.includes("tech") || lowerName.includes("energy") || lowerName.includes("solar")) {
    if (lowerName.includes("solar") || lowerName.includes("energy")) {
      list = stableSolarCompanies;
    } else {
      list = stableTechCompanies;
    }
  } else if (lowerName.includes("food") || lowerName.includes("coconut") || lowerName.includes("tea") || lowerName.includes("spice")) {
    list = stableFoodCompanies;
  } else {
    // If no hint, use hashes to divide into lists
    const listIndex = hashValue % 5;
    if (listIndex === 0) list = stableSpiceCompanies;
    else if (listIndex === 1) list = stableApparelCompanies;
    else if (listIndex === 2) list = stableTechCompanies;
    else if (listIndex === 3) list = stableFoodCompanies;
    else if (listIndex === 4) list = stableGeneralCompanies;
  }

  const selectedIndex = hashValue % list.length;
  return list[selectedIndex];
}
