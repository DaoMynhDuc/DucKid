import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/format';
import CheckoutModal from './CheckoutModal';

const Cart = () => {
    const { cart, updateQuantity, removeItem, clearCart, getCartTotal, loading } = useCart();
    const navigate = useNavigate();
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

    if (loading) {
        return (
            <div className="container animate" style={{ marginTop: '50px', textAlign: 'center' }}>
                <p>Đang tải giỏ hàng...</p>
            </div>
        );
    }

    if (!cart.items || cart.items.length === 0) {
        return (
            <div className="container animate" style={{ marginTop: '50px' }}>
                <h2 style={{ marginBottom: '30px' }}>Giỏ hàng của bạn</h2>
                <div style={{
                    background: 'white',
                    padding: '60px',
                    borderRadius: 'var(--radius)',
                    textAlign: 'center'
                }}>
                    <ShoppingBag size={64} style={{ color: '#dfe6e9', margin: '0 auto 20px' }} />
                    <p style={{ fontSize: '18px', marginBottom: '10px' }}>Giỏ hàng của bạn đang trống</p>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>
                        Hãy thêm sản phẩm yêu thích vào giỏ hàng nhé!
                    </p>
                    <Link to="/">
                        <button className="btn btn-primary">
                            Tiếp tục mua sắm
                        </button>
                    </Link>
                </div>
            </div>
        );
    }

    const totalPrice = getCartTotal();

    return (
        <div className="container animate" style={{ marginTop: '50px', marginBottom: '60px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2>Giỏ hàng của bạn ({cart.items.length} sản phẩm)</h2>
                <button
                    onClick={clearCart}
                    style={{
                        background: 'transparent',
                        border: '1px solid var(--border)',
                        padding: '10px 20px',
                        borderRadius: 'var(--radius)',
                        cursor: 'pointer',
                        color: 'var(--primary)',
                        fontWeight: '600'
                    }}
                >
                    Xóa tất cả
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                {/* Cart Items */}
                <div>
                    {cart.items.map((item) => (
                        <div
                            key={item.product._id}
                            style={{
                                background: 'white',
                                padding: '20px',
                                borderRadius: 'var(--radius)',
                                marginBottom: '15px',
                                display: 'flex',
                                gap: '20px'
                            }}
                        >
                            {/* Product Image */}
                            <Link to={`/ product / ${item.product._id} `}>
                                <div style={{
                                    width: '120px',
                                    height: '120px',
                                    background: '#f8f9fa',
                                    borderRadius: 'var(--radius)',
                                    backgroundImage: item.product.images?.[0] || item.product.imageUrl
                                        ? `url(http://localhost:5000${item.product.images?.[0] || item.product.imageUrl})`
                                        : 'none',
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    flexShrink: 0
                                }} />
                            </Link >

                            {/* Product Info */}
                            < div style={{ flex: 1 }}>
                                <Link to={`/product/${item.product._id}`}>
                                    <h4 style={{ marginBottom: '10px', color: 'var(--text-main)' }}>
                                        {item.product.name}
                                    </h4>
                                </Link>
                                <p style={{ color: 'var(--primary)', fontSize: '18px', fontWeight: 'bold' }}>
                                    {item.product.price.toLocaleString('vi-VN')}₫
                                </p>

                                {/* Quantity Controls */}
                                < div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    marginTop: '15px'
                                }}>
                                    <button
                                        onClick={() => updateQuantity(item.product._id, Math.max(1, item.quantity - 1))}
                                        style={{
                                            width: '35px',
                                            height: '35px',
                                            border: '1px solid var(--border)',
                                            background: 'white',
                                            borderRadius: 'var(--radius)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        <Minus size={16} />
                                    </button>
                                    <span style={{
                                        minWidth: '40px',
                                        textAlign: 'center',
                                        fontWeight: '600'
                                    }}>
                                        {item.quantity}
                                    </span>
                                    <button
                                        onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                                        style={{
                                            width: '35px',
                                            height: '35px',
                                            border: '1px solid var(--border)',
                                            background: 'white',
                                            borderRadius: 'var(--radius)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div >
                            </div >

                            {/* Price and Remove */}
                            < div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-end',
                                justifyContent: 'space-between'
                            }}>
                                <p style={{
                                    fontSize: '20px',
                                    fontWeight: 'bold',
                                    color: 'var(--primary)'
                                }}>
                                    {(item.product.price * item.quantity).toLocaleString('vi-VN')}₫
                                </p>
                                <button
                                    onClick={() => removeItem(item.product._id)}
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        color: '#e74c3c',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        padding: '8px'
                                    }}
                                >
                                    <Trash2 size={18} />
                                    <span>Xóa</span>
                                </button>
                            </div >
                        </div >
                    ))}
                </div >

                {/* Order Summary */}
                < div >
                    <div style={{
                        background: 'white',
                        padding: '25px',
                        borderRadius: 'var(--radius)',
                        position: 'sticky',
                        top: '100px'
                    }}>
                        <h3 style={{ marginBottom: '20px' }}>Thông tin đơn hàng</h3>

                        <div style={{
                            borderTop: '1px solid var(--border)',
                            paddingTop: '15px',
                            marginBottom: '15px'
                        }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                marginBottom: '10px'
                            }}>
                                <span>Tạm tính:</span>
                                <span>{totalPrice.toLocaleString('vi-VN')}₫</span>
                            </div>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                marginBottom: '10px',
                                color: 'var(--text-muted)',
                                fontSize: '14px'
                            }}>
                                <span>Phí vận chuyển:</span>
                                <span>Miễn phí</span>
                            </div>
                        </div>

                        <div style={{
                            borderTop: '2px solid var(--border)',
                            paddingTop: '15px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '20px',
                            fontWeight: 'bold',
                            marginBottom: '20px'
                        }}>
                            <span>Tổng cộng:</span>
                            <span style={{ color: 'var(--primary)' }}>
                                {totalPrice.toLocaleString('vi-VN')}₫
                            </span>
                        </div>

                        <button
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '15px' }}
                            onClick={() => setIsCheckoutOpen(true)}
                        >
                            Tiến hành đặt hàng
                        </button>

                        <Link to="/">
                            <button
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    marginTop: '10px',
                                    background: 'transparent',
                                    border: '1px solid var(--border)',
                                    borderRadius: 'var(--radius)',
                                    cursor: 'pointer',
                                    fontWeight: '600'
                                }}
                            >
                                Tiếp tục mua sắm
                            </button>
                        </Link>
                    </div>
                </div >
            </div >
            <CheckoutModal
                isOpen={isCheckoutOpen}
                onClose={() => setIsCheckoutOpen(false)}
            />
        </div>
    );
};

export default Cart;
