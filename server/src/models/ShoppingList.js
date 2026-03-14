import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  unit: { type: String, default: null },
});

const shoppingListSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    items: [itemSchema],
  },
  { timestamps: true }
);

export const ShoppingList = mongoose.model('ShoppingList', shoppingListSchema);
