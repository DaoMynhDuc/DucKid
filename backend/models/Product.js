const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    brand: { type: String },
    imageUrl: { type: String },
    images: [{ type: String }], // Array of image URLs
    stock: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    specs: [{
        key: String,
        value: String
    }]
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
