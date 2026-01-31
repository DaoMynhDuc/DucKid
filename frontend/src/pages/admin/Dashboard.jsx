import React, { useState, useEffect } from 'react';
import { Package, Users, ShoppingCart, DollarSign } from 'lucide-react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        totalCustomers: 0
    });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const productsRes = await axios.get('http://localhost:5000/api/products');
            const ordersRes = await axios.get('http://localhost:5000/api/orders', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            const usersRes = await axios.get('http://localhost:5000/api/auth/users', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });

            setStats({
                totalProducts: productsRes.data.length,
                totalOrders: ordersRes.data.length,
                totalRevenue: ordersRes.data.reduce((sum, order) => sum + (order.totalAmount || 0), 0),
                totalCustomers: usersRes.data.length
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const statCards = [
        { label: 'Tổng sản phẩm', value: stats.totalProducts, icon: Package, color: 'var(--primary)' },
        { label: 'Đơn hàng', value: stats.totalOrders, icon: ShoppingCart, color: '#f39c12' },
        { label: 'Doanh thu', value: `${stats.totalRevenue.toLocaleString('vi-VN')}₫`, icon: DollarSign, color: '#27ae60' },
        { label: 'Khách hàng', value: stats.totalCustomers, icon: Users, color: '#3498db' }
    ];

    return (
        <AdminLayout>
            <div className="animate">
                <h1 style={{ marginBottom: '30px' }}>Tổng quan</h1>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
                    {statCards.map((stat, index) => (
                        <div key={index} style={{
                            background: 'var(--white)',
                            padding: '25px',
                            borderRadius: 'var(--radius)',
                            boxShadow: 'var(--shadow-md)',
                            borderLeft: `4px solid ${stat.color}`
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '8px' }}>{stat.label}</p>
                                    <h2 style={{ fontSize: '28px', color: 'var(--text-main)' }}>{stat.value}</h2>
                                </div>
                                <stat.icon size={40} style={{ color: stat.color, opacity: 0.8 }} />
                            </div>
                        </div>
                    ))}
                </div>

                <div style={{ background: 'var(--white)', padding: '25px', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)' }}>
                    <h3 style={{ marginBottom: '15px' }}>Chức năng quản lý</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
                        <a href="/admin/products" className="btn btn-primary">Quản lý sản phẩm</a>
                        <a href="/admin/categories" className="btn btn-primary">Quản lý danh mục</a>
                        <a href="/admin/orders" className="btn btn-primary">Quản lý đơn hàng</a>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default Dashboard;
