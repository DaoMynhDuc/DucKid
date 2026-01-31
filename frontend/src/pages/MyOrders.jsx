import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Package, Truck, CheckCircle, Clock, XCircle, ChevronRight, Calculator } from 'lucide-react';
import { formatCurrency } from '../utils/format';

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                };
                const { data } = await axios.get('http://localhost:5000/api/orders/myorders', config);
                setOrders(data);
            } catch (err) {
                setError(err.response?.data?.message || 'Không thể tải danh sách đơn hàng');
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'processing': return 'bg-blue-100 text-blue-800';
            case 'shipped': return 'bg-indigo-100 text-indigo-800';
            case 'delivered': return 'bg-green-100 text-green-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'pending': return 'Chờ xử lý';
            case 'processing': return 'Đang xử lý';
            case 'shipped': return 'Đang giao hàng';
            case 'delivered': return 'Đã giao hàng';
            case 'cancelled': return 'Đã hủy';
            default: return status;
        }
    };

    if (loading) {
        return (
            <div className="container animate" style={{ marginTop: '50px', textAlign: 'center' }}>
                <p>Đang tải đơn hàng...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container animate" style={{ marginTop: '50px', textAlign: 'center', color: 'red' }}>
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className="container animate" style={{ marginTop: '40px', marginBottom: '60px' }}>
            <h2 style={{ marginBottom: '30px' }}>Đơn hàng của tôi</h2>

            {orders.length === 0 ? (
                <div style={{
                    background: 'white',
                    padding: '60px',
                    borderRadius: 'var(--radius)',
                    textAlign: 'center',
                    boxShadow: 'var(--shadow-sm)'
                }}>
                    <Package size={64} style={{ color: '#dfe6e9', margin: '0 auto 20px' }} />
                    <p style={{ fontSize: '18px', marginBottom: '10px' }}>Bạn chưa có đơn hàng nào</p>
                    <Link to="/">
                        <button className="btn btn-primary" style={{ marginTop: '15px' }}>
                            Mua sắm ngay
                        </button>
                    </Link>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {orders.map((order) => (
                        <div key={order._id} style={{
                            background: 'white',
                            borderRadius: 'var(--radius)',
                            boxShadow: 'var(--shadow-sm)',
                            overflow: 'hidden',
                            border: '1px solid var(--border)'
                        }}>
                            {/* Order Header */}
                            <div style={{
                                padding: '15px 20px',
                                background: '#f8f9fa',
                                borderBottom: '1px solid var(--border)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '10px'
                            }}>
                                <div>
                                    <p style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                                        Mã đơn hàng: #{order._id.substring(order._id.length - 6).toUpperCase()}
                                    </p>
                                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                        Đặt ngày: {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                                    </p>
                                </div>
                                <span style={{
                                    padding: '5px 12px',
                                    borderRadius: '20px',
                                    fontWeight: '600',
                                    fontSize: '13px',
                                    ...(() => {
                                        switch (order.status) {
                                            case 'pending': return { background: '#fff3cd', color: '#856404' };
                                            case 'processing': return { background: '#cce5ff', color: '#004085' };
                                            case 'shipped': return { background: '#d1ecf1', color: '#0c5460' };
                                            case 'delivered': return { background: '#d4edda', color: '#155724' };
                                            case 'cancelled': return { background: '#f8d7da', color: '#721c24' };
                                            default: return { background: '#e2e3e5', color: '#383d41' };
                                        }
                                    })()
                                }}>
                                    {getStatusText(order.status)}
                                </span>
                            </div>

                            {/* Order Items */}
                            <div style={{ padding: '20px' }}>
                                {order.items.map((item) => (
                                    <div key={item._id} style={{
                                        display: 'flex',
                                        gap: '15px',
                                        marginBottom: '15px',
                                        paddingBottom: '15px',
                                        borderBottom: '1px solid #f1f1f1'
                                    }}>
                                        <div style={{
                                            width: '80px',
                                            height: '80px',
                                            background: '#f8f9fa',
                                            borderRadius: 'var(--radius)',
                                            backgroundImage: item.product?.images?.[0] || item.product?.imageUrl
                                                ? `url(http://localhost:5000${item.product?.images?.[0] || item.product?.imageUrl})`
                                                : 'none',
                                            backgroundSize: 'cover',
                                            backgroundPosition: 'center',
                                            flexShrink: 0
                                        }} />
                                        <div style={{ flex: 1 }}>
                                            <h4 style={{ fontSize: '16px', marginBottom: '5px' }}>{item.product?.name || 'Sản phẩm đã bị xóa'}</h4>
                                            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                                                {formatCurrency(item.price)} x {item.quantity}
                                            </p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ fontWeight: 'bold', color: 'var(--primary)' }}>
                                                {formatCurrency(item.price * item.quantity)}
                                            </p>
                                        </div>
                                    </div>
                                ))}

                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                    alignItems: 'center',
                                    marginTop: '10px',
                                    gap: '10px'
                                }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Tổng tiền:</span>
                                    <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--primary)' }}>
                                        {formatCurrency(order.totalAmount)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyOrders;
