import mongoose from 'mongoose';

const storePriceSchema = new mongoose.Schema({
  price:     { type: Number, default: null },
  available: { type: Boolean, default: false },
}, { _id: false });

const priceCacheSchema = new mongoose.Schema({
  // Normalised item name used as the lookup key (lowercase, trimmed)
  normalizedName: { type: String, required: true, unique: true, index: true },
  // Original casing kept for display
  displayName: { type: String, required: true },

  woolworths: storePriceSchema,
  coles:      storePriceSchema,

  lastUpdated: { type: Date, default: Date.now },
});

// Allow querying for stale records easily
priceCacheSchema.index({ lastUpdated: 1 });

export const PriceCache = mongoose.model('PriceCache', priceCacheSchema);
