const Product = require('../models/Product');

// @desc    Get all unique brands from products
// @route   GET /api/brands
exports.getBrands = async (req, res) => {
    try {
        const brands = await Product.distinct('brand');
        // Filter out null/undefined values
        const validBrands = brands.filter(brand => brand && brand.trim() !== '');
        res.json(validBrands.sort());
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
