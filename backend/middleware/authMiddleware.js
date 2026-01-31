const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    console.log('[AUTH] Headers:', req.headers.authorization ? 'Token present' : 'No token');

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            console.log('[AUTH] Verifying token...');
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log('[AUTH] Token valid, user ID:', decoded.id);
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                console.log('[AUTH] User ID from token not found in database');
                return res.status(401).json({ message: 'User no longer exists' });
            }

            console.log('[AUTH] User authenticated:', req.user.email);
            next();
        } catch (error) {
            console.log('[AUTH] JWT Verification Error:', error.message);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    } else {
        console.log('[AUTH] No authorization header');
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(401).json({ message: 'Not authorized as an admin' });
    }
};

module.exports = { protect, admin };
