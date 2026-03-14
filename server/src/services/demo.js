/**
 * Demo mode price data — realistic Australian grocery prices.
 *
 * Used when DEMO_MODE=true in .env, or as a fallback when real API calls fail.
 * Base prices are approximate 2024-25 averages. A small per-query deterministic
 * offset gives each store a believably different price for the same item.
 */

// Common grocery items with realistic AUD prices (unit price)
const PRICE_DB = {
  default: 4.50,

  // Dairy
  milk:       3.50,  'full cream milk': 3.50, 'skim milk': 3.20,
  butter:     5.00,  cream: 3.80,
  cheese:     8.00,  'cheddar cheese': 7.50, 'cream cheese': 4.50,
  yoghurt:    4.50,  'greek yoghurt': 5.50,

  // Bread & bakery
  bread:      4.00,  'white bread': 3.50, 'wholegrain bread': 4.50,
  'sourdough bread': 6.50, rolls: 3.50,

  // Meat
  chicken:    12.00, 'chicken breast': 14.00, 'chicken thigh': 10.00,
  beef:       18.00, 'beef mince': 12.00, 'steak': 22.00,
  pork:       14.00, 'pork chops': 12.00, bacon: 8.00,
  lamb:       20.00, 'lamb chops': 18.00,
  salmon:     16.00, tuna: 3.00,

  // Fruit & veg
  apple:      0.80,  apples: 4.50, banana: 0.60, bananas: 3.50,
  orange:     0.80,  oranges: 4.00, strawberries: 5.00,
  tomato:     0.90,  tomatoes: 4.50, lettuce: 3.00,
  carrot:     0.50,  carrots: 2.00, onion: 0.60, onions: 2.50,
  potato:     0.50,  potatoes: 4.00, 'sweet potato': 0.80,
  broccoli:   3.50,  spinach: 3.00, cucumber: 2.00,

  // Pantry
  eggs:       6.50,  'free range eggs': 8.00,
  rice:       3.00,  pasta: 2.50, noodles: 2.00,
  flour:      2.50,  sugar: 2.00, salt: 1.50,
  oil:        5.00,  'olive oil': 8.00, 'canola oil': 4.00,
  coffee:     12.00, 'instant coffee': 8.00, tea: 5.00,
  cereal:     5.50,  oats: 4.00,

  // Drinks
  juice:      5.00,  'orange juice': 5.50, water: 1.00,
  'sparkling water': 2.00, 'soft drink': 4.50, beer: 22.00,
  wine:       15.00,

  // Snacks
  chips:      4.50,  crackers: 3.50, biscuits: 4.00,
  chocolate:  5.00,  'muesli bar': 4.50,

  // Household
  'toilet paper': 9.00, 'paper towel': 6.00,
  'dish soap': 3.50, 'laundry detergent': 12.00,
  shampoo: 8.00, conditioner: 8.00, toothpaste: 5.00,
};

/**
 * Simple deterministic hash to produce a consistent ±offset for a given string.
 * This makes Woolworths cheaper for some items and Coles cheaper for others.
 */
function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) & 0xffffffff;
  return h;
}

function lookupBasePrice(query) {
  const q = query.toLowerCase().trim();
  // Try exact match first, then partial
  if (PRICE_DB[q]) return PRICE_DB[q];
  for (const [key, price] of Object.entries(PRICE_DB)) {
    if (q.includes(key) || key.includes(q)) return price;
  }
  return PRICE_DB.default;
}

/**
 * Return a demo price for a query, with a deterministic store-specific offset.
 * @param {string} query
 * @param {'woolworths'|'coles'} store
 */
export function getDemoPrice(query, store) {
  const base  = lookupBasePrice(query);
  const h     = hash(query.toLowerCase());
  // Offset between -12% and +12%, opposite for each store
  const pct   = ((h % 24) - 12) / 100;
  const price = store === 'woolworths'
    ? base * (1 + pct)
    : base * (1 - pct);
  return { price: Math.round(price * 100) / 100, available: true };
}
