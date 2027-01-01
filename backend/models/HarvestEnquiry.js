const mongoose = require('mongoose');

const harvestEnquirySchema = new mongoose.Schema({
  enquiryCode: { type: String, required: true, unique: true },
  listingCode: { type: String, required: true },
  commodity: { type: String, required: true },
  buyerName: { type: String, required: true, trim: true },
  buyerPhone: { type: String, required: true, trim: true },
  shopName: { type: String, default: '' },
  buyerType: {
    type: String,
    enum: ['Retail Shop / Vendor', 'Wholesale Trader', 'Hotel / Mess', 'Direct Consumer'],
    default: 'Retail Shop / Vendor'
  },
  requestedKg: { type: Number, required: true, min: 1 },
  offeredPricePerKg: { type: Number, required: true, min: 1 },
  pickupDate: { type: String, default: 'Today / Tomorrow' },
  notes: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Sent', 'Confirmed', 'Completed'],
    default: 'Sent'
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HarvestEnquiry', harvestEnquirySchema);
