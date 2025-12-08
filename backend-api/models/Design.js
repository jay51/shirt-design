// models/Design.js
const mongoose = require('mongoose');

const designElementSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['text', 'image', 'shape'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 }
  },
  size: {
    width: { type: Number, default: 100 },
    height: { type: Number, default: 100 }
  },
  rotation: {
    type: Number,
    default: 0
  },
  style: {
    color: { type: String, default: '#000000' },
    fontSize: { type: Number, default: 16 },
    fontFamily: { type: String, default: 'Arial' },
    fontWeight: { type: String, default: 'normal' },
    textAlign: { type: String, default: 'left' },
    opacity: { type: Number, default: 1, min: 0, max: 1 }
  },
  zIndex: {
    type: Number,
    default: 1
  }
});

const designSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  shirtStyle: {
    type: String,
    enum: ['shirt', 'hoodie', 'tank', 'long-sleeve'],
    default: 't-shirt'
  },
  shirtColor: {
    type: String,
    default: '#FFFFFF'
  },
  shirtSize: {
    type: String,
    enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    default: 'M'
  },
  designArea: {
    type: String,
    enum: ['front', 'back', 'both'],
    default: 'front'
  },
  elements: {
    front: [designElementSchema],
    back: [designElementSchema]
  },
  canvas: {
    width: { type: Number, default: 400 },
    height: { type: Number, default: 500 },
    backgroundColor: { type: String, default: 'transparent' }
  },
  previewImage: {
    type: String, // Base64 image or file path
    default: null
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['draft', 'completed', 'ordered', 'cancelled'],
    default: 'draft'
  },
  pricing: {
    basePrice: { type: Number, default: 19.99 },
    designComplexity: { type: Number, default: 0 },
    totalPrice: { type: Number, default: 19.99 }
  },
  orderInfo: {
    quantity: { type: Number, default: 1 },
    customerEmail: String,
    customerName: String,
    shippingAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'United States' },
      customerPhone: String,
    },
    orderDate: Date,
    estimatedDelivery: Date
  }
}, {
  timestamps: true
});

// Index for faster queries
designSchema.index({ user: 1, createdAt: -1 });
designSchema.index({ status: 1 });
designSchema.index({ isPublic: 1 });

// Calculate design complexity and pricing
designSchema.methods.calculatePricing = function() {
  const frontElements = this.elements.front.length;
  const backElements = this.elements.back.length;
  const totalElements = frontElements + backElements;
  
  // Base complexity calculation
  let complexity = 0;
  complexity += Math.min(totalElements * 2, 10); // Max 10 for element count
  
  // Add complexity for images
  const imageElements = [...this.elements.front, ...this.elements.back]
    .filter(el => el.type === 'image').length;
  complexity += imageElements * 3;
  
  this.pricing.designComplexity = complexity;
  this.pricing.totalPrice = this.pricing.basePrice + (complexity * 0.5);
  
  return this.pricing.totalPrice;
};

module.exports = mongoose.model('Design', designSchema);