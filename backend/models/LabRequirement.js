const mongoose = require('mongoose');

const labRequirementSchema = new mongoose.Schema({
  reqCode: { type: String, required: true, unique: true },
  organizationName: { type: String, required: true, trim: true },
  organizationType: {
    type: String,
    enum: ['Ayurvedic Pharmacy', 'Herbal Extract Lab', 'Research Institute / Scientist', 'Export Buyer'],
    default: 'Herbal Extract Lab'
  },
  contactPerson: { type: String, required: true, trim: true },
  contactPhone: { type: String, required: true, trim: true },
  plantId: { type: String, default: '' },
  plantName: { type: String, required: true, trim: true },
  requiredPart: { type: String, required: true, trim: true },
  condition: {
    type: String,
    enum: ['Shade-Dried', 'Fresh', 'Any Clean Dry'],
    default: 'Shade-Dried'
  },
  activeCompoundSpec: { type: String, default: 'Standard Pharmacopoeia Grade' },
  requiredQtyKg: { type: Number, required: true, min: 1 },
  offeredPricePerKg: { type: Number, required: true, min: 1 },
  sampleRequiredGrams: { type: Number, default: 500 },
  cityState: { type: String, required: true, trim: true },
  notes: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Open', 'Fulfilled'],
    default: 'Open'
  },
  responsesCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LabRequirement', labRequirementSchema);
