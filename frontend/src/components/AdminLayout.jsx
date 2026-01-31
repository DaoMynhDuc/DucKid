import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, FolderTree, ShoppingCart, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminLayout = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        { path: '/admin', icon: LayoutDashboard, label: 'Tổng quan' },
        { path: '/admin/products', icon: Package, label: 'Sản phẩm' },
        { path: '/admin/categories', icon: FolderTree, label: 'Danh mục' },
        { path: '/admin/orders', icon: ShoppingCart, label: 'Đơn hàng' }
    ];

    const isActive = (path) => {
        if (path === '/admin') {
            return location.pathname === '/admin';
        }
        return location.pathname.startsWith(path);
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--background)' }}>
            {/* Sidebar */}
            <div style={{
                width: '250px',
                background: 'var(--white)',
                borderRight: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column'
            }}>
                {/* Logo */}
                <div style={{ padding: '20px', borderBottom: '1px solid var(--border)' }}>
                    <h2 style={{ color: 'var(--primary)', marginBottom: '5px' }}>DucKid Admin</h2>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Quản trị hệ thống</p>
                </div>

                {/* Navigation */}
                <nav style={{ flex: 1, padding: '20px 0' }}>
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path);
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '12px 20px',
                                    color: active ? 'var(--primary)' : 'var(--text-main)',
                                    background: active ? 'rgba(227, 0, 22, 0.1)' : 'transparent',
                                    borderLeft: active ? '3px solid var(--primary)' : '3px solid transparent',
                                    textDecoration: 'none',
                                    transition: '0.3s'
                                }}
                                onMouseEnter={(e) => {
                                    if (!active) {
                                        e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!active) {
                                        e.currentTarget.style.background = 'transparent';
                                    }
                                }}
                            >
                                <Icon size={20} style={{ marginRight: '12px' }} />
                                <span style={{ fontWeight: active ? '600' : '400' }}>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Info & Logout */}
                <div style={{ borderTop: '1px solid var(--border)', padding: '15px 20px' }}>
                    <p style={{ fontSize: '14px', marginBottom: '5px', fontWeight: '600' }}>{user?.name}</p>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>{user?.email}</p>
                    <button
                        onClick={handleLogout}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            width: '100%',
                            padding: '8px 12px',
                            background: '#e74c3c',
                            color: 'white',
                            border: 'none',
                            borderRadius: 'var(--radius)',
                            cursor: 'pointer',
                            fontSize: '14px'
                        }}
                    >
                        <LogOut size={16} style={{ marginRight: '8px' }} />
                        Đăng xuất
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1, overflow: 'auto' }}>
                <div style={{ padding: '30px', maxWidth: '1400px' }}>
                    {children}
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
