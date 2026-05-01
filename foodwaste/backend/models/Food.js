const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  foodName: {
    type: String,
    required: [true, 'Food name is required'],
    trim: true,
    maxlength: [100, 'Food name too long']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [300, 'Description too long']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1']
  },
  quantityUnit: {
    type: String,
    enum: ['kg', 'plates', 'boxes', 'litres', 'pieces'],
    default: 'kg'
  },
  foodType: {
    type: String,
    enum: ['veg', 'non-veg', 'both'],
    required: true
  },
  expiryTime: {
    type: Date,
    required: [true, 'Expiry time is required']
  },
  location: {
    address: { type: String, required: true },
    coordinates: { type: [Number], default: [0, 0] } // [longitude, latitude]
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'claimed', 'completed', 'expired'],
    default: 'available'
  },
  image: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// Auto-mark as expired if expiryTime has passed
foodSchema.index({ expiryTime: 1 }, { expireAfterSeconds: 0 });
foodSchema.index({ 'location.coordinates': '2dsphere' });

module.exports = mongoose.model('Food', foodSchema);
