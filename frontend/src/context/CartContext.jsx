import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const { user } = useContext(AuthContext);
    const [cart, setCart] = useState({ items: [] });
    const [loading, setLoading] = useState(false);

    // Fetch cart from backend when user is logged in
    useEffect(() => {
        if (user) {
            fetchCart();
        } else {
            setCart({ items: [] });
        }
    }, [user]);

    const fetchCart = async () => {
        if (!user) return;

        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/cart', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCart(data);
        } catch (error) {
            console.error('Error fetching cart:', error);
        }
    };

    const addToCart = async (productId, quantity = 1) => {
        if (!user) {
            throw new Error('Please login to add items to cart');
        }

        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const { data } = await axios.post(
                'http://localhost:5000/api/cart',
                { productId, quantity },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setCart(data);
            return data;
        } catch (error) {
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateQuantity = async (productId, quantity) => {
        if (!user) return;

        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const { data } = await axios.put(
                `http://localhost:5000/api/cart/${productId}`,
                { quantity },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setCart(data);
        } catch (error) {
            console.error('Error updating quantity:', error);
        } finally {
            setLoading(false);
        }
    };

    const removeItem = async (productId) => {
        if (!user) return;

        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const { data } = await axios.delete(
                `http://localhost:5000/api/cart/${productId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setCart(data);
        } catch (error) {
            console.error('Error removing item:', error);
        } finally {
            setLoading(false);
        }
    };

    const clearCart = async () => {
        if (!user) return;

        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const { data } = await axios.delete('http://localhost:5000/api/cart', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCart(data);
        } catch (error) {
            console.error('Error clearing cart:', error);
        } finally {
            setLoading(false);
        }
    };

    const getCartCount = () => {
        return cart.items.reduce((total, item) => total + item.quantity, 0);
    };

    const getCartTotal = () => {
        return cart.items.reduce((total, item) => {
            return total + (item.product?.price || 0) * item.quantity;
        }, 0);
    };

    return (
        <CartContext.Provider value={{
            cart,
            loading,
            addToCart,
            updateQuantity,
            removeItem,
            clearCart,
            getCartCount,
            getCartTotal,
            fetchCart
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
