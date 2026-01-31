import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import axios from 'axios';

const CheckoutModal = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const { cart, getCartTotal, clearCart } = useCart();
    const [formData, setFormData] = useState({
        fullName: '',
        address: '',
        phone: '',
        paymentMethod: 'COD'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const orderItems = cart.items.map(item => ({
                product: item.product._id,
                quantity: item.quantity,
                price: item.product.price
            }));

            const orderData = {
                orderItems,
                fullName: formData.fullName,
                shippingAddress: formData.address,
                phone: formData.phone,
                paymentMethod: formData.paymentMethod,
                totalAmount: getCartTotal()
            };

            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/orders', orderData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            await clearCart();
            onClose();
            navigate('/order-success');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        }}>
            {/* Backdrop */}
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)'
                }}
                onClick={onClose}
            ></div>

            {/* Modal */}
            <div style={{
                position: 'relative',
                background: 'white',
                width: '100%',
                maxWidth: '500px',
                margin: '20px',
                borderRadius: '8px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                padding: '24px',
                maxHeight: '90vh',
                overflowY: 'auto'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#111827' }}>
                        Thông tin đặt hàng
                    </h3>
                </div>

                {error && (
                    <div style={{
                        marginBottom: '16px',
                        padding: '12px',
                        backgroundColor: '#fee2e2',
                        color: '#b91c1c',
                        borderRadius: '6px',
                        fontSize: '14px'
                    }}>
                        {error}
                    </div>
                )}

                <form id="checkout-form" onSubmit={handleSubmit}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#374151' }}>
                                Họ và tên
                            </label>
                            <input
                                type="text"
                                name="fullName"
                                required
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '6px',
                                    fontSize: '14px'
                                }}
                                value={formData.fullName}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#374151' }}>
                                Địa chỉ nhận hàng
                            </label>
                            <input
                                type="text"
                                name="address"
                                required
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '6px',
                                    fontSize: '14px'
                                }}
                                value={formData.address}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#374151' }}>
                                Số điện thoại
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                required
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '6px',
                                    fontSize: '14px'
                                }}
                                value={formData.phone}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#374151' }}>
                                Phương thức thanh toán
                            </label>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <input
                                        id="cod"
                                        name="paymentMethod"
                                        type="radio"
                                        value="COD"
                                        checked={formData.paymentMethod === 'COD'}
                                        onChange={handleChange}
                                        style={{ width: '16px', height: '16px', marginRight: '10px' }}
                                    />
                                    <label htmlFor="cod" style={{ fontSize: '14px', color: '#374151' }}>
                                        Thanh toán khi nhận hàng (COD)
                                    </label>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <input
                                        id="banking"
                                        name="paymentMethod"
                                        type="radio"
                                        value="Banking"
                                        checked={formData.paymentMethod === 'Banking'}
                                        onChange={handleChange}
                                        style={{ width: '16px', height: '16px', marginRight: '10px' }}
                                    />
                                    <label htmlFor="banking" style={{ fontSize: '14px', color: '#374151' }}>
                                        Chuyển khoản ngân hàng
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: '24px', borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: '500', color: '#111827' }}>
                                <p>Tổng tiền thanh toán</p>
                                <p>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(getCartTotal())}</p>
                            </div>
                        </div>
                    </div>
                </form>

                <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            padding: '8px 16px',
                            background: 'white',
                            border: '1px solid #d1d5db',
                            borderRadius: '6px',
                            fontSize: '14px',
                            fontWeight: '600',
                            color: '#374151',
                            cursor: 'pointer'
                        }}
                    >
                        Hủy bỏ
                    </button>
                    <button
                        type="submit"
                        form="checkout-form"
                        disabled={loading}
                        style={{
                            padding: '8px 16px',
                            background: loading ? '#9ca3af' : '#4f46e5',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '14px',
                            fontWeight: '600',
                            color: 'white',
                            cursor: loading ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {loading ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CheckoutModal;
