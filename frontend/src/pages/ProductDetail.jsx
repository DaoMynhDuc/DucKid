import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShoppingCart, Heart, Share2, Star } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const { addToCart: addToCartAPI } = useCart();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/products/${id}`);
            setProduct(res.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching product:', error);
            setLoading(false);
        }
    };

    const handleAddToCart = async () => {
        // Check if user is logged in
        if (!user) {
            localStorage.setItem('returnUrl', `/product/${id}`);
            alert('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!');
            navigate('/login');
            return;
        }

        try {
            await addToCartAPI(product._id, quantity);
            alert('Đã thêm vào giỏ hàng!');
        } catch (error) {
            alert(error.response?.data?.message || 'Không thể thêm vào giỏ hàng');
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ marginTop: '40px', textAlign: 'center' }}>
                <p>Đang tải sản phẩm...</p>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container" style={{ marginTop: '40px', textAlign: 'center' }}>
                <p>Không tìm thấy sản phẩm</p>
                <button className="btn btn-primary" onClick={() => navigate('/')}>
                    Quay về trang chủ
                </button>
            </div>
        );
    }

    const images = product.images && product.images.length > 0
        ? product.images
        : product.imageUrl
            ? [product.imageUrl]
            : [];

    return (
        <div className="container animate" style={{ marginTop: '40px', marginBottom: '60px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
                {/* Product Images */}
                <div>
                    {/* Main Image */}
                    <div style={{
                        background: '#f8f9fa',
                        borderRadius: 'var(--radius)',
                        padding: '20px',
                        marginBottom: '15px',
                        height: '500px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        {images.length > 0 ? (
                            <img
                                src={`http://localhost:5000${images[selectedImage]}`}
                                alt={product.name}
                                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                            />
                        ) : (
                            <ShoppingCart size={120} style={{ color: '#dfe6e9' }} />
                        )}
                    </div>

                    {/* Thumbnail Images */}
                    {images.length > 1 && (
                        <div style={{ display: 'flex', gap: '10px' }}>
                            {images.map((img, index) => (
                                <div
                                    key={index}
                                    onClick={() => setSelectedImage(index)}
                                    style={{
                                        width: '80px',
                                        height: '80px',
                                        background: '#f8f9fa',
                                        borderRadius: 'var(--radius)',
                                        cursor: 'pointer',
                                        border: selectedImage === index ? '2px solid var(--primary)' : '2px solid transparent',
                                        padding: '5px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <img
                                        src={`http://localhost:5000${img}`}
                                        alt={`${product.name} ${index + 1}`}
                                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Product Info */}
                <div>
                    <h1 style={{ fontSize: '32px', marginBottom: '10px' }}>{product.name}</h1>

                    {/* Rating */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px' }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} size={18} fill="#ffd700" color="#ffd700" />
                        ))}
                        <span style={{ marginLeft: '10px', color: 'var(--text-muted)' }}>(48 đánh giá)</span>
                    </div>

                    {/* Price */}
                    <div style={{ marginBottom: '25px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <span style={{ fontSize: '36px', fontWeight: 'bold', color: 'var(--primary)' }}>
                                {product.price.toLocaleString('vi-VN')}₫
                            </span>
                            {product.originalPrice && product.originalPrice > product.price && (
                                <>
                                    <span style={{ fontSize: '20px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                                        {product.originalPrice.toLocaleString('vi-VN')}₫
                                    </span>
                                    <span style={{
                                        background: 'var(--primary)',
                                        color: 'white',
                                        padding: '5px 10px',
                                        borderRadius: '4px',
                                        fontSize: '14px',
                                        fontWeight: 'bold'
                                    }}>
                                        -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                                    </span>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Description */}
                    <div style={{
                        background: '#f8f9fa',
                        padding: '20px',
                        borderRadius: 'var(--radius)',
                        marginBottom: '25px'
                    }}>
                        <h3 style={{ marginBottom: '10px' }}>Mô tả sản phẩm</h3>
                        <p style={{ lineHeight: '1.6', color: 'var(--text-main)' }}>
                            {product.description || 'Chưa có mô tả cho sản phẩm này.'}
                        </p>
                    </div>

                    {/* Stock Status */}
                    <div style={{ marginBottom: '20px' }}>
                        <p style={{ fontSize: '16px' }}>
                            Tình trạng:
                            <span style={{
                                marginLeft: '10px',
                                color: product.stock > 0 ? '#27ae60' : '#e74c3c',
                                fontWeight: 'bold'
                            }}>
                                {product.stock > 0 ? `Còn hàng (${product.stock} sản phẩm)` : 'Hết hàng'}
                            </span>
                        </p>
                    </div>

                    {/* Quantity Selector */}
                    <div style={{ marginBottom: '25px' }}>
                        <p style={{ marginBottom: '10px', fontWeight: '600' }}>Số lượng:</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <button
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                style={{
                                    width: '40px',
                                    height: '40px',
                                    border: '1px solid var(--border)',
                                    background: 'white',
                                    borderRadius: 'var(--radius)',
                                    cursor: 'pointer',
                                    fontSize: '20px'
                                }}
                            >-</button>
                            <input
                                type="number"
                                value={quantity}
                                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                style={{
                                    width: '80px',
                                    height: '40px',
                                    textAlign: 'center',
                                    border: '1px solid var(--border)',
                                    borderRadius: 'var(--radius)',
                                    fontSize: '16px'
                                }}
                            />
                            <button
                                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                style={{
                                    width: '40px',
                                    height: '40px',
                                    border: '1px solid var(--border)',
                                    background: 'white',
                                    borderRadius: 'var(--radius)',
                                    cursor: 'pointer',
                                    fontSize: '20px'
                                }}
                            >+</button>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
                        <button
                            onClick={handleAddToCart}
                            disabled={product.stock === 0}
                            className="btn btn-primary"
                            style={{
                                flex: 1,
                                padding: '15px',
                                fontSize: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px'
                            }}
                        >
                            <ShoppingCart size={20} />
                            Thêm vào giỏ hàng
                        </button>
                        <button
                            className="btn"
                            style={{
                                width: '50px',
                                padding: '15px',
                                background: 'white',
                                border: '1px solid var(--border)'
                            }}
                        >
                            <Heart size={20} />
                        </button>
                        <button
                            className="btn"
                            style={{
                                width: '50px',
                                padding: '15px',
                                background: 'white',
                                border: '1px solid var(--border)'
                            }}
                        >
                            <Share2 size={20} />
                        </button>
                    </div>

                    {/* Specs */}
                    {product.specs && product.specs.length > 0 && (
                        <div style={{
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius)',
                            padding: '20px',
                            marginTop: '20px'
                        }}>
                            <h3 style={{ marginBottom: '15px' }}>Thông số kỹ thuật</h3>
                            {product.specs.map((spec, index) => (
                                <div
                                    key={index}
                                    style={{
                                        display: 'flex',
                                        padding: '10px 0',
                                        borderBottom: index < product.specs.length - 1 ? '1px solid var(--border)' : 'none'
                                    }}
                                >
                                    <span style={{ flex: 1, fontWeight: '600' }}>{spec.key}:</span>
                                    <span style={{ flex: 2, color: 'var(--text-main)' }}>{spec.value}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
