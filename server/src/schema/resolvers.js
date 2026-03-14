import { ShoppingList } from '../models/ShoppingList.js';
import { PriceCache } from '../models/PriceCache.js';
import { searchWoolworths } from '../services/woolworths.js';
import { searchColes } from '../services/coles.js';
import { getDemoPrice } from '../services/demo.js';

const CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function normalize(name) {
  return name.toLowerCase().trim();
}

async function getPriceForItem(itemName) {
  // 1. Check warehouse cache (within 7 days)
  const cacheEntry = await PriceCache.findOne({
    normalizedName: normalize(itemName),
    lastUpdated: { $gt: new Date(Date.now() - CACHE_MAX_AGE_MS) },
  });

  if (cacheEntry) {
    return {
      woolworthsResult: { price: cacheEntry.woolworths.price, available: cacheEntry.woolworths.available },
      colesResult:      { price: cacheEntry.coles.price,      available: cacheEntry.coles.available },
      fromCache: true,
    };
  }

  // 2. Fall back to demo mode or live API (read at call-time — dotenv is guaranteed to have run)
  if (process.env.DEMO_MODE === 'true') {
    return {
      woolworthsResult: getDemoPrice(itemName, 'woolworths'),
      colesResult:      getDemoPrice(itemName, 'coles'),
      fromCache: false,
    };
  }

  const [woolworthsResult, colesResult] = await Promise.all([
    searchWoolworths(itemName),
    searchColes(itemName),
  ]);
  return { woolworthsResult, colesResult, fromCache: false };
}

export const resolvers = {
  Query: {
    shoppingLists: async () => ShoppingList.find().sort({ createdAt: -1 }).exec(),
    shoppingList: async (_, { id }) => ShoppingList.findById(id).exec(),
  },

  Mutation: {
    createShoppingList: async (_, { name }) => {
      const list = new ShoppingList({ name, items: [] });
      return list.save();
    },

    addItem: async (_, { listId, item }) => {
      const list = await ShoppingList.findById(listId);
      if (!list) throw new Error('Shopping list not found');
      list.items.push(item);
      return list.save();
    },

    removeItem: async (_, { listId, itemId }) => {
      const list = await ShoppingList.findById(listId);
      if (!list) throw new Error('Shopping list not found');
      list.items = list.items.filter((i) => i._id.toString() !== itemId);
      return list.save();
    },

    deleteShoppingList: async (_, { id }) => {
      await ShoppingList.findByIdAndDelete(id);
      return true;
    },

    comparePrices: async (_, { listId }) => {
      const list = await ShoppingList.findById(listId);
      if (!list) throw new Error('Shopping list not found');
      if (!list.items.length) throw new Error('Shopping list is empty');

      // Fetch prices — cache-first, then demo/live fallback
      const results = await Promise.all(
        list.items.map(async (item) => {
          const { woolworthsResult, colesResult, fromCache } = await getPriceForItem(item.name);
          if (fromCache) console.log(`[Prices] "${item.name}" → served from cache`);
          return { item, woolworthsResult, colesResult };
        })
      );

      const woolworthsItems = results.map(({ item, woolworthsResult }) => ({
        name: item.name,
        searchedAs: item.name,
        price: woolworthsResult.price !== null
          ? woolworthsResult.price * item.quantity
          : null,
        available: woolworthsResult.available,
      }));

      const colesItems = results.map(({ item, colesResult }) => ({
        name: item.name,
        searchedAs: item.name,
        price: colesResult.price !== null
          ? colesResult.price * item.quantity
          : null,
        available: colesResult.available,
      }));

      const woolworthsTotal = woolworthsItems.reduce(
        (sum, i) => sum + (i.price ?? 0), 0
      );
      const colesTotal = colesItems.reduce(
        (sum, i) => sum + (i.price ?? 0), 0
      );

      const cheaperStore = woolworthsTotal <= colesTotal ? 'Woolworths' : 'Coles';
      const savings = Math.abs(woolworthsTotal - colesTotal);

      return {
        woolworths: { store: 'Woolworths', totalPrice: woolworthsTotal, items: woolworthsItems },
        coles: { store: 'Coles', totalPrice: colesTotal, items: colesItems },
        cheaperStore,
        savings: Math.round(savings * 100) / 100,
      };
    },
  },

  ShoppingList: {
    id: (list) => list._id.toString(),
    createdAt: (list) => list.createdAt.toISOString(),
    items: (list) =>
      list.items.map((item) => ({ ...item.toObject(), id: item._id.toString() })),
  },
};
