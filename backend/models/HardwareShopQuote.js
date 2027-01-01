const mongoose = require('mongoose');

const hardwareShopQuoteSchema = new mongoose.Schema({
  quoteCode: { type: String, required: true, unique: true },
  shopName: { type: String, required: true, trim: true },
  ownerName: { type: String, default: '' },
  shopPhone: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  itemId: { type: String, required: true },
  itemName: { type: String, required: true },
  brand: { type: String, required: true, trim: true },
  specNote: { type: String, default: '' },
  sellingPrice: { type: Number, required: true, min: 1 },
  priceUnit: { type: String, default: 'per unit' },
  inStock: { type: Boolean, default: true },
  homeDelivery: { type: Boolean, default: false },
  gstBillAvailable: { type: Boolean, default: true },
  town: { type: String, default: '' },
  district: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HardwareShopQuote', hardwareShopQuoteSchema);
