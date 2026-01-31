import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Eye, CheckCircle, XCircle } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

const OrderManagement = () => {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/orders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOrders(res.data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        }
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/orders/${orderId}/status`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert('Cập nhật trạng thái thành công!');
            fetchOrders();
        } catch (error) {
            console.error('Update status error:', error);
            const message = error.response?.data?.message || 'Lỗi khi cập nhật trạng thái';
            alert(`Lỗi: ${message}`);
            if (error.response?.status === 401) {
                alert('Phiên đăng nhập hết hạn hoặc không có quyền. Vui lòng đăng nhập lại.');
                // Optionally redirect to login
                // window.location.href = '/login'; 
            }
        }
    };

    const statusColors = {
        pending: '#f39c12',
        processing: '#3498db',
        shipped: '#9b59b6',
        delivered: '#2ecc71',
        cancelled: '#e74c3c'
    };

    const statusLabels = {
        pending: 'Chờ xử lý',
        processing: 'Đang xử lý',
        shipped: 'Đang giao',
        delivered: 'Đã giao',
        cancelled: 'Đã hủy'
    };

    return (
        <AdminLayout>
            <div className="animate">
                <h1 style={{ marginBottom: '30px' }}>Quản lý đơn hàng</h1>

                <div style={{ background: 'var(--white)', padding: '25px', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--border)' }}>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Mã đơn</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Khách hàng</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Tổng tiền</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Trạng thái</th>
                                <th style={{ padding: '12px', textAlign: 'center' }}>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr key={order._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '12px' }}>#{order._id.slice(-6)}</td>
                                    <td style={{ padding: '12px' }}>{order.user?.name || order.user?.email || 'N/A'}</td>
                                    <td style={{ padding: '12px' }}>{order.totalAmount?.toLocaleString('vi-VN') || '0'}₫</td>
                                    <td style={{ padding: '12px' }}>
                                        <span style={{
                                            background: statusColors[order.status],
                                            color: 'white',
                                            padding: '5px 12px',
                                            borderRadius: '20px',
                                            fontSize: '12px',
                                            fontWeight: '600',
                                            display: 'inline-block'
                                        }}>
                                            {statusLabels[order.status]}
                                        </span>
                                    </td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>
                                        <select
                                            value={order.status}
                                            onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                                            style={{
                                                padding: '5px 10px',
                                                borderRadius: 'var(--radius)',
                                                border: '1px solid var(--border)',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <option value="pending">Chờ xử lý</option>
                                            <option value="processing">Đang xử lý</option>
                                            <option value="shipped">Đang giao</option>
                                            <option value="delivered">Đã giao</option>
                                            <option value="cancelled">Đã hủy</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {orders.length === 0 && (
                        <p style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                            Chưa có đơn hàng nào
                        </p>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
};

export default OrderManagement;
