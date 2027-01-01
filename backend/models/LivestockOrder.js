const mongoose = require('mongoose');

const livestockOrderSchema = new mongoose.Schema({
  orderCode: {
    type: String,
    required: true,
    unique: true
  },
  orderType: {
    type: String,
    enum: ['otc_order', 'vet_consult_request'],
    default: 'otc_order'
  },
  farmerName: {
    type: String,
    required: true,
    trim: true
  },
  farmerPhone: {
    type: String,
    required: true,
    trim: true
  },
  village: {
    type: String,
    default: ''
  },
  district: {
    type: String,
    default: ''
  },
  animalType: {
    type: String,
    required: true
  },
  animalWeightKg: {
    type: Number,
    default: 0
  },
  symptomsSummary: {
    type: String,
    default: ''
  },
  items: [
    {
      productId: String,
      name: String,
      unit: String,
      quantity: { type: Number, default: 1 },
      unitPrice: { type: Number, default: 0 },
      lineTotal: { type: Number, default: 0 }
    }
  ],
  totalAmount: {
    type: Number,
    default: 0
  },
  paymentMethod: {
    type: String,
    enum: ['Cash on Delivery', 'UPI on Delivery', 'Free Vet Callback'],
    default: 'Cash on Delivery'
  },
  status: {
    type: String,
    enum: ['Confirmed', 'Vet Callback Scheduled', 'Dispatched', 'Completed'],
    default: 'Confirmed'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('LivestockOrder', livestockOrderSchema);
