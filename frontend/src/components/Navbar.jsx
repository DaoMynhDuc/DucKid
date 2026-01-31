import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search, LogOut, Package, Settings } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { getCartCount } = useCart();
    const navigate = useNavigate();
    const [showUserMenu, setShowUserMenu] = useState(false);
    const cartCount = getCartCount();

    const handleLogout = () => {
        logout();
        setShowUserMenu(false);
        navigate('/');
    };

    return (
        <nav style={{ background: 'var(--white)', boxShadow: 'var(--shadow-sm)', padding: '15px 0' }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '24px', fontWeight: 'bold', color: 'var(--primary)' }}>
                    <img src="/assets/logos/logo.jpg" alt="DucKid Logo" style={{ height: '60px', width: 'auto' }} />
                </Link>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="text"
                            placeholder="Ba mẹ cần tìm gì..."
                            style={{ padding: '8px 15px', paddingRight: '35px', borderRadius: '20px', border: '1px solid var(--border)' }}
                        />
                        <Search size={18} style={{ position: 'absolute', right: '10px', top: '10px', color: 'var(--text-muted)' }} />
                    </div>
                    <Link to="/cart" style={{ position: 'relative' }}>
                        <ShoppingCart size={24} />
                        {cartCount > 0 && (
                            <span style={{
                                position: 'absolute',
                                top: '-8px',
                                right: '-8px',
                                background: 'var(--primary)',
                                color: 'white',
                                borderRadius: '50%',
                                width: '20px',
                                height: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '11px',
                                fontWeight: 'bold'
                            }}>
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    {/* User Menu */}
                    <div style={{ position: 'relative' }}>
                        {user ? (
                            <>
                                <button
                                    onClick={() => setShowUserMenu(!showUserMenu)}
                                    style={{
                                        background: 'var(--primary)',
                                        color: 'white',
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 'bold',
                                        fontSize: '16px',
                                        border: '2px solid var(--primary)',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {user.name?.charAt(0).toUpperCase() || 'U'}
                                </button>

                                {showUserMenu && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '50px',
                                        right: '0',
                                        background: 'var(--white)',
                                        boxShadow: 'var(--shadow-md)',
                                        borderRadius: 'var(--radius)',
                                        minWidth: '200px',
                                        padding: '10px 0',
                                        zIndex: 1000
                                    }}>
                                        <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--border)' }}>
                                            <p style={{ fontWeight: '600', marginBottom: '5px' }}>{user.name}</p>
                                            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{user.email}</p>
                                        </div>

                                        {user.role === 'admin' && (
                                            <Link
                                                to="/admin"
                                                onClick={() => setShowUserMenu(false)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '10px',
                                                    padding: '12px 20px',
                                                    borderBottom: '1px solid var(--border)',
                                                    transition: '0.3s'
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.background = '#f8f9fa'}
                                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <Settings size={18} />
                                                <span>Quản trị</span>
                                            </Link>
                                        )}

                                        <Link
                                            to="/orders"
                                            onClick={() => setShowUserMenu(false)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                padding: '12px 20px',
                                                borderBottom: '1px solid var(--border)',
                                                transition: '0.3s'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = '#f8f9fa'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <Package size={18} />
                                            <span>Đơn hàng của tôi</span>
                                        </Link>

                                        <button
                                            onClick={handleLogout}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                padding: '12px 20px',
                                                width: '100%',
                                                background: 'transparent',
                                                border: 'none',
                                                cursor: 'pointer',
                                                color: 'var(--primary)',
                                                fontWeight: '600',
                                                transition: '0.3s'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = '#f8f9fa'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <LogOut size={18} />
                                            <span>Đăng xuất</span>
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <Link to="/login">
                                <User size={24} />
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* Backdrop to close menu when clicking outside */}
            {showUserMenu && (
                <div
                    onClick={() => setShowUserMenu(false)}
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 999
                    }}
                />
            )}
        </nav>
    );
};

export default Navbar;
