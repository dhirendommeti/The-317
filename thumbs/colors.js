const STORY_COLORS = {
  "transdigm-prince-izant-2026": "#a8401f",
  "first-financial-finward-2026": "#2457b8",
  "churchs-chicken-golub-2026": "#a82a5a",
  "claros-technologies-pfas-2026": "#3b7320",
  "lafayette-instrument-avisoft-2026": "#0f6e70",
  "booz-allen-ultra-mission-solutions-june-2026": "#46536a",
  "unity-partners-meaden-moore-2026": "#2f6b3c",
  "kanawha-scales-strack-2026": "#a8401f",
  "argosy-kl-freight-2026": "#7a4b2a",
  "kroger-giant-eagle-2026": "#a82a5a",
  "gareth-bale-juggernaut-capital-2026": "#842c8a",
  "supersizing-ma-ai-2026": "#5b3db0",
  "blue-owl-cavaliers-june-2026": "#842c8a",
  "brewer-science-heraeus-epurio-june-2026": "#5b3db0",
  "brightstar-capital-erdman-june-2026": "#2f6b3c",
  "worldcup-dynamic-pricing-2026": "#842c8a",
  "fed-warsh-rate-hold-june-2026": "#1a2640",
  "indiana-employment-dynamics-q3-2025": "#1a2640",
  "first-financial-first-illinois-2026": "#2457b8",
  "hbt-tri-county-illinois-2026": "#2457b8",
  "resultant-liberty-advisor-2026": "#2f6b3c",
  "asa-safety-indiana-safety-2026": "#a8401f",
  "pontiac-bancorp-ottawa-bancorp-2026": "#2457b8",
  "byline-bancorp-illinois-state-bancorp-2026": "#2457b8",
  "rensa-filtration-aea-investors-aurora-2026": "#a8401f",
  "state-group-melkay-evansville-2026": "#a8401f",
  "first-capital-first-bancorp-indiana-2026": "#2457b8",
  "andersons-harvestone-2026": "#855600",
  "civista-farmers-financial-milton-2026": "#2457b8",
  "dxp-mds-michigan-2026": "#a8401f"
};
const INDUSTRY_COLORS = {
  "Banking": "#2457b8",
  "Industrials": "#a8401f",
  "Energy": "#855600",
  "Healthcare": "#0f6e70",
  "Life Sciences": "#0f6e70",
  "Technology": "#5b3db0",
  "Consumer": "#a82a5a",
  "Professional Services": "#2f6b3c",
  "Logistics": "#7a4b2a",
  "Real Estate": "#66591c",
  "Defense": "#46536a",
  "Environmental": "#3b7320",
  "Sports": "#842c8a",
  "Markets": "#1a2640",
  "Insurance": "#1d6a94",
  "Agriculture": "#6a7310",
  "Environmental Tech": "#3b7320",
  "Defense Tech": "#46536a",
  "Sports & Media": "#842c8a",
  "Retail": "#a82a5a"
};
const STORY_DEALS = {
  "transdigm-prince-izant-2026": {
    "sector": "Industrials",
    "top": "TransDigm",
    "verb": "buys",
    "bottom": "Prince & Izant",
    "price": "$1B+"
  },
  "first-financial-finward-2026": {
    "sector": "Banking",
    "top": "First Financial",
    "verb": "buys",
    "bottom": "Finward",
    "price": "$208M"
  },
  "churchs-chicken-golub-2026": {
    "sector": "Consumer",
    "top": "Golub Capital",
    "verb": "backs",
    "bottom": "Church's Chicken",
    "price": ""
  },
  "claros-technologies-pfas-2026": {
    "sector": "Environmental",
    "top": "Claros",
    "verb": "raises",
    "bottom": "$55M for PFAS",
    "price": "Series B"
  },
  "lafayette-instrument-avisoft-2026": {
    "sector": "Life Sciences",
    "top": "Lafayette",
    "verb": "buys",
    "bottom": "Avisoft",
    "price": ""
  },
  "booz-allen-ultra-mission-solutions-june-2026": {
    "sector": "Defense",
    "top": "Booz Allen",
    "verb": "buys",
    "bottom": "Ultra Mission",
    "price": "$720M"
  },
  "unity-partners-meaden-moore-2026": {
    "sector": "Professional Services",
    "top": "Unity Partners",
    "verb": "backs",
    "bottom": "Meaden & Moore",
    "price": ""
  },
  "kanawha-scales-strack-2026": {
    "sector": "Industrials",
    "top": "Kanawha Scales",
    "verb": "buys",
    "bottom": "Strack",
    "price": ""
  },
  "argosy-kl-freight-2026": {
    "sector": "Logistics",
    "top": "Argosy",
    "verb": "backs",
    "bottom": "K&L Freight",
    "price": ""
  },
  "kroger-giant-eagle-2026": {
    "sector": "Consumer",
    "top": "Kroger",
    "verb": "buys",
    "bottom": "Giant Eagle",
    "price": "$1.65B"
  },
  "gareth-bale-juggernaut-capital-2026": {
    "sector": "Sports",
    "top": "Gareth Bale",
    "verb": "looks at",
    "bottom": "Club ownership",
    "price": ""
  },
  "supersizing-ma-ai-2026": {
    "sector": "Technology",
    "top": "Dealmaking",
    "verb": "meets",
    "bottom": "AI",
    "price": ""
  },
  "blue-owl-cavaliers-june-2026": {
    "sector": "Sports",
    "top": "Blue Owl",
    "verb": "buys into",
    "bottom": "The Cavaliers",
    "price": ""
  },
  "brewer-science-heraeus-epurio-june-2026": {
    "sector": "Technology",
    "top": "Brewer Science",
    "verb": "buys",
    "bottom": "Heraeus Epurio",
    "price": ""
  },
  "brightstar-capital-erdman-june-2026": {
    "sector": "Professional Services",
    "top": "Brightstar",
    "verb": "buys",
    "bottom": "Erdman",
    "price": ""
  },
  "worldcup-dynamic-pricing-2026": {
    "sector": "Sports",
    "top": "The World Cup",
    "verb": "and its",
    "bottom": "$13B fan tax",
    "price": ""
  },
  "fed-warsh-rate-hold-june-2026": {
    "sector": "Markets",
    "top": "The Fed",
    "verb": "holds",
    "bottom": "Rates steady",
    "price": ""
  },
  "indiana-employment-dynamics-q3-2025": {
    "sector": "Markets",
    "top": "Indiana jobs",
    "verb": "",
    "bottom": "Nearly flat",
    "price": "Q3 2025"
  },
  "first-financial-first-illinois-2026": {
    "sector": "Banking",
    "top": "First Financial",
    "verb": "buys",
    "bottom": "First Illinois",
    "price": "$111.3M"
  },
  "hbt-tri-county-illinois-2026": {
    "sector": "Banking",
    "top": "HBT Financial",
    "verb": "buys",
    "bottom": "Tri-County",
    "price": "$204.6M"
  },
  "resultant-liberty-advisor-2026": {
    "sector": "Professional Services",
    "top": "Resultant",
    "verb": "buys",
    "bottom": "Liberty Advisor",
    "price": ""
  },
  "asa-safety-indiana-safety-2026": {
    "sector": "Industrials",
    "top": "ASA Safety",
    "verb": "buys",
    "bottom": "Indiana Safety",
    "price": ""
  },
  "pontiac-bancorp-ottawa-bancorp-2026": {
    "sector": "Banking",
    "top": "Pontiac",
    "verb": "buys",
    "bottom": "Ottawa Bancorp",
    "price": "$45.5M"
  },
  "byline-bancorp-illinois-state-bancorp-2026": {
    "sector": "Banking",
    "top": "Byline",
    "verb": "buys",
    "bottom": "Illinois State",
    "price": "$87.9M"
  },
  "rensa-filtration-aea-investors-aurora-2026": {
    "sector": "Industrials",
    "top": "AEA and BCI",
    "verb": "buy",
    "bottom": "Rensa Filtration",
    "price": ""
  },
  "state-group-melkay-evansville-2026": {
    "sector": "Industrials",
    "top": "The State Group",
    "verb": "buys",
    "bottom": "MelKay Electric",
    "price": ""
  },
  "first-capital-first-bancorp-indiana-2026": {
    "sector": "Banking",
    "top": "First Capital",
    "verb": "buys",
    "bottom": "First Bancorp",
    "price": "$33.2M"
  },
  "andersons-harvestone-2026": {
    "sector": "Energy",
    "top": "Andersons",
    "verb": "buys",
    "bottom": "Harvestone",
    "price": "$915M"
  },
  "civista-farmers-financial-milton-2026": {
    "sector": "Banking",
    "top": "Civista",
    "verb": "buys",
    "bottom": "Farmers Financial",
    "price": "$33.75M"
  },
  "dxp-mds-michigan-2026": {
    "sector": "Industrials",
    "top": "DXP",
    "verb": "buys",
    "bottom": "MDS of Michigan",
    "price": ""
  }
};
