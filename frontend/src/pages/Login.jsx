import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const userData = await login(formData.email, formData.password);

            // Check if there's a return URL (from trying to add to cart)
            const returnUrl = localStorage.getItem('returnUrl');

            if (returnUrl) {
                localStorage.removeItem('returnUrl');
                navigate(returnUrl);
            } else {
                // Default redirect based on role
                if (userData.role === 'admin') {
                    navigate('/admin');
                } else {
                    navigate('/');
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại email và mật khẩu.');
            setLoading(false);
        }
    };

    return (
        <div className="container animate" style={{ maxWidth: '400px', marginTop: '100px' }}>
            <div style={{ background: 'var(--white)', padding: '30px', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Đăng nhập</h2>

                {error && (
                    <div style={{
                        background: '#fee',
                        color: '#c00',
                        padding: '10px',
                        borderRadius: 'var(--radius)',
                        marginBottom: '15px',
                        fontSize: '14px'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ display: 'block', marginBottom: '5px' }}>Email</label>
                        <input
                            type="email"
                            required
                            value={formData.email}
                            style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ display: 'block', marginBottom: '5px' }}>Mật khẩu</label>
                        <input
                            type="password"
                            required
                            value={formData.password}
                            style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '12px' }}
                        disabled={loading}
                    >
                        {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                    </button>
                </form>
                <p style={{ marginTop: '15px', textAlign: 'center', fontSize: '14px' }}>
                    Chưa có tài khoản? <Link to="/register" style={{ color: 'var(--secondary)' }}>Đăng ký ngay</Link>
                </p>

            </div>
        </div>
    );
};

export default Login;
