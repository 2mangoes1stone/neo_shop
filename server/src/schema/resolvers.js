import { ShoppingList } from '../models/ShoppingList.js';
import { searchWoolworths } from '../services/woolworths.js';
import { searchColes } from '../services/coles.js';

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

      // Fetch prices for all items from both stores in parallel
      const results = await Promise.all(
        list.items.map(async (item) => {
          const [woolworthsResult, colesResult] = await Promise.all([
            searchWoolworths(item.name),
            searchColes(item.name),
          ]);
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
