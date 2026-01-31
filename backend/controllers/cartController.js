const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Get user's cart
// @route   GET /api/cart
const getCart = async (req, res) => {
    try {
        console.log('[CART] GET cart request');
        console.log('[CART] req.user:', req.user);

        if (!req.user || !req.user._id) {
            console.error('[CART] User not authenticated');
            return res.status(401).json({ message: 'Not authenticated' });
        }

        console.log('[CART] Finding cart for user:', req.user._id);
        let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

        if (!cart) {
            console.log('[CART] No cart found, creating new one');
            cart = await Cart.create({ user: req.user._id, items: [] });
        }

        console.log('[CART] Returning cart with', cart.items.length, 'items');
        res.json(cart);
    } catch (error) {
        console.error('[CART] GET Error:', error.message);
        console.error('[CART] Error stack:', error.stack);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add item to cart
// @route   POST /api/cart
const addToCart = async (req, res) => {
    try {
        console.log('[ADD_CART] Starting addToCart...');
        console.log('[ADD_CART] Request body:', req.body);

        if (!req.user || !req.user._id) {
            console.error('[ADD_CART] User missing from request');
            return res.status(401).json({ message: 'Authentication required' });
        }

        console.log('[ADD_CART] User ID:', req.user._id);

        const { productId, quantity: rawQuantity = 1 } = req.body;
        const quantity = parseInt(rawQuantity) || 1; // Ensure quantity is a number

        console.log('[ADD_CART] Product ID:', productId);
        console.log('[ADD_CART] Quantity (parsed):', quantity, 'Type:', typeof quantity);

        console.log('[ADD_CART] Looking for product:', productId);
        // Verify product exists
        const product = await Product.findById(productId);
        if (!product) {
            console.log('[ADD_CART] Product not found');
            return res.status(404).json({ message: 'Product not found' });
        }
        console.log('[ADD_CART] Product found:', product.name);

        // Check stock
        if (product.stock < quantity) {
            console.log('[ADD_CART] Not enough stock');
            return res.status(400).json({ message: 'Not enough stock' });
        }

        console.log('[ADD_CART] Finding cart for user...');
        let cart = await Cart.findOne({ user: req.user._id });
        console.log('[ADD_CART] Cart exists:', cart ? 'Yes' : 'No');

        if (!cart) {
            console.log('[ADD_CART] Creating new cart...');
            cart = await Cart.create({
                user: req.user._id,
                items: [{ product: productId, quantity }]
            });
            console.log('[ADD_CART] New cart created');
        } else {
            console.log('[ADD_CART] Updating existing cart...');
            // Check if item already exists
            const itemIndex = cart.items.findIndex(
                item => item.product.toString() === productId
            );

            if (itemIndex > -1) {
                console.log('[ADD_CART] Item exists, updating quantity');
                // Update quantity
                cart.items[itemIndex].quantity += quantity;
            } else {
                console.log('[ADD_CART] Adding new item to cart');
                // Add new item
                cart.items.push({ product: productId, quantity });
            }

            console.log('[ADD_CART] Saving cart...');
            await cart.save();
            console.log('[ADD_CART] Cart saved');
        }

        console.log('[ADD_CART] Populating product details...');
        cart = await cart.populate('items.product');
        console.log('[ADD_CART] Sending response');
        res.json(cart);
    } catch (error) {
        console.error('[ADD_CART] ERROR name:', error.name);
        console.error('[ADD_CART] ERROR message:', error.message);
        console.error('[ADD_CART] ERROR stack:', error.stack);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:productId
const updateCartItem = async (req, res) => {
    try {
        const { productId } = req.params;
        const { quantity } = req.body;

        if (quantity < 1) {
            return res.status(400).json({ message: 'Quantity must be at least 1' });
        }

        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const itemIndex = cart.items.findIndex(
            item => item.product.toString() === productId
        );

        if (itemIndex === -1) {
            return res.status(404).json({ message: 'Item not in cart' });
        }

        // Check stock
        const product = await Product.findById(productId);
        if (product.stock < quantity) {
            return res.status(400).json({ message: 'Not enough stock' });
        }

        cart.items[itemIndex].quantity = quantity;
        await cart.save();

        const updatedCart = await cart.populate('items.product');
        res.json(updatedCart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
const removeFromCart = async (req, res) => {
    try {
        const { productId } = req.params;

        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        cart.items = cart.items.filter(
            item => item.product.toString() !== productId
        );

        await cart.save();

        const updatedCart = await cart.populate('items.product');
        res.json(updatedCart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Clear cart
// @route   DELETE /api/cart
const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        cart.items = [];
        await cart.save();

        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart
};
