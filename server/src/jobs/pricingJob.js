import cron from 'node-cron';
import { ShoppingList } from '../models/ShoppingList.js';
import { PriceCache } from '../models/PriceCache.js';
import { searchWoolworths } from '../services/woolworths.js';
import { searchColes } from '../services/coles.js';
import { getDemoPrice } from '../services/demo.js';

// How many items to fetch concurrently (be polite to store servers)
const CONCURRENCY = 3;

function normalize(name) {
  return name.toLowerCase().trim();
}

async function fetchPrice(itemName) {
  // Read at call-time so dotenv is guaranteed to have run
  if (process.env.DEMO_MODE === 'true') {
    return {
      woolworths: getDemoPrice(itemName, 'woolworths'),
      coles:      getDemoPrice(itemName, 'coles'),
    };
  }
  const [woolworths, coles] = await Promise.all([
    searchWoolworths(itemName),
    searchColes(itemName),
  ]);
  return { woolworths, coles };
}

async function processBatch(items) {
  await Promise.all(
    items.map(async (name) => {
      try {
        const { woolworths, coles } = await fetchPrice(name);
        await PriceCache.findOneAndUpdate(
          { normalizedName: normalize(name) },
          {
            normalizedName: normalize(name),
            displayName:    name,
            woolworths,
            coles,
            lastUpdated:    new Date(),
          },
          { upsert: true, new: true }
        );
      } catch (err) {
        console.error(`[PricingJob] Failed to fetch "${name}":`, err.message);
      }
    })
  );
}

export async function runPricingJob() {
  const startedAt = new Date();
  console.log(`[PricingJob] Starting price refresh — ${startedAt.toISOString()}`);

  // Collect all unique item names across every shopping list
  const lists = await ShoppingList.find({}, 'items.name').lean();
  const allNames = lists.flatMap((l) => l.items.map((i) => i.name));
  const uniqueNames = [...new Map(allNames.map((n) => [normalize(n), n])).values()];

  if (!uniqueNames.length) {
    console.log('[PricingJob] No items found across any list — nothing to fetch.');
    return;
  }

  console.log(`[PricingJob] Fetching prices for ${uniqueNames.length} unique item(s)…`);

  // Process in batches to avoid hammering the APIs
  for (let i = 0; i < uniqueNames.length; i += CONCURRENCY) {
    await processBatch(uniqueNames.slice(i, i + CONCURRENCY));
  }

  const duration = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`[PricingJob] Done in ${duration}s — ${uniqueNames.length} item(s) cached.`);
}

/**
 * Schedule the pricing job to run every Monday at 3 AM (Sydney time),
 * and execute once immediately on startup.
 */
export function startPricingJob() {
  // Run immediately on startup
  runPricingJob().catch((err) => console.error('[PricingJob] Startup run failed:', err));

  // Then every Monday at 03:00
  cron.schedule('0 3 * * 1', () => {
    runPricingJob().catch((err) => console.error('[PricingJob] Scheduled run failed:', err));
  }, { timezone: 'Australia/Sydney' });

  console.log('[PricingJob] Scheduled — runs every Monday at 03:00 AEDT');
}
