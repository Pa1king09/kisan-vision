const mongoose = require('mongoose');

const herbListingSchema = new mongoose.Schema({
  listingCode: { type: String, required: true, unique: true },
  plantId: { type: String, required: true },
  plantName: { type: String, required: true, trim: true },
  botanicalName: { type: String, default: '' },
  plantPart: { type: String, required: true, trim: true },
  condition: {
    type: String,
    enum: ['Shade-Dried', 'Sun-Dried', 'Fresh Harvested', 'Powdered'],
    default: 'Shade-Dried'
  },
  sourceType: {
    type: String,
    enum: ['Farm Cultivated', 'Village Bund / Homestead', 'Wild Sustainable (Non-Forest)'],
    default: 'Farm Cultivated'
  },
  quantityKg: { type: Number, required: true, min: 1 },
  askingPricePerKg: { type: Number, required: true, min: 1 },
  sampleAvailable: { type: Boolean, default: true },
  farmerName: { type: String, required: true, trim: true },
  farmerPhone: { type: String, required: true, trim: true },
  village: { type: String, default: '' },
  district: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  notes: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Available', 'Sold Out'],
    default: 'Available'
  },
  offersCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HerbListing', herbListingSchema);
