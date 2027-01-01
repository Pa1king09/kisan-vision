const mongoose = require('mongoose');

const harvestListingSchema = new mongoose.Schema({
  listingCode: { type: String, required: true, unique: true },
  farmerName: { type: String, required: true, trim: true },
  farmerPhone: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['Vegetable', 'Fruit', 'Leafy Greens', 'Spices'],
    default: 'Vegetable'
  },
  commodity: { type: String, required: true, trim: true },
  variety: { type: String, default: 'Fresh Local' },
  grade: {
    type: String,
    enum: ['Grade A - Fresh Sorted', 'Grade B - Standard Mixed', 'Organic Certified'],
    default: 'Grade A - Fresh Sorted'
  },
  quantityKg: { type: Number, required: true, min: 1 },
  minOrderKg: { type: Number, default: 20, min: 1 },
  askingPricePerKg: { type: Number, required: true, min: 1 },
  govtModalPricePerKg: { type: Number, default: 0 },
  harvestStatus: {
    type: String,
    enum: ['Ready Now', 'Ready in 1-2 Days', 'Ready in 3-5 Days'],
    default: 'Ready Now'
  },
  deliveryOption: {
    type: String,
    enum: ['Farm Pickup Only', 'Can Deliver Locally'],
    default: 'Farm Pickup Only'
  },
  deliveryRadiusKm: { type: Number, default: 0 },
  village: { type: String, default: '' },
  district: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Available', 'Sold Out'],
    default: 'Available'
  },
  enquiriesCount: { type: Number, default: 0 },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HarvestListing', harvestListingSchema);
