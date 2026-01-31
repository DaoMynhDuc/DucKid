const express = require('express');
const categoryController = require('../controllers/categoryController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

// Get all categories
router.get('/', categoryController.getAllCategories);

// Get single category by ID
router.get('/:id', categoryController.getCategoryById);

// Create category (admin only)
router.post('/', protect, admin, categoryController.createCategory);

// Update category (admin only)
router.put('/:id', protect, admin, categoryController.updateCategory);

// Delete category (admin only)
router.delete('/:id', protect, admin, categoryController.deleteCategory);

module.exports = router;
