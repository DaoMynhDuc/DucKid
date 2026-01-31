import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await register(formData.name, formData.email, formData.password, formData.phone);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.');
            setLoading(false);
        }
    };

    return (
        <div className="container animate" style={{ maxWidth: '400px', marginTop: '80px' }}>
            <div style={{ background: 'var(--white)', padding: '30px', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Đăng ký tài khoản</h2>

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
                        <label style={{ display: 'block', marginBottom: '5px' }}>Họ và tên</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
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
                        <label style={{ display: 'block', marginBottom: '5px' }}>Số điện thoại</label>
                        <input
                            type="tel"
                            required
                            value={formData.phone}
                            style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            pattern="[0-9]{10}"
                            title="Số điện thoại phải có 10 chữ số"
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
                        {loading ? 'Đang đăng ký...' : 'Đăng ký'}
                    </button>
                </form>
                <p style={{ marginTop: '15px', textAlign: 'center', fontSize: '14px' }}>
                    Đã có tài khoản? <Link to="/login" style={{ color: 'var(--secondary)' }}>Đăng nhập</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
