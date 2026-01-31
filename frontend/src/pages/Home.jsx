import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShoppingBag, ShoppingCart } from 'lucide-react';
import BannerCarousel from '../components/BannerCarousel';
import { useCart } from '../context/CartContext';

const Home = () => {
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const [categories, setCategories] = useState([]);
    const [productsByCategory, setProductsByCategory] = useState({});
    const [loading, setLoading] = useState(true);
    const [addingToCart, setAddingToCart] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Fetch categories
            const categoriesRes = await axios.get('http://localhost:5000/api/categories');
            setCategories(categoriesRes.data);

            // Fetch products
            const productsRes = await axios.get('http://localhost:5000/api/products');
            const products = productsRes.data;

            // Group products by category
            const grouped = {};
            products.forEach(product => {
                const catId = product.category._id || product.category;
                if (!grouped[catId]) {
                    grouped[catId] = [];
                }
                grouped[catId].push(product);
            });

            setProductsByCategory(grouped);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data:', error);
            setLoading(false);
        }
    };

    const handleAddToCart = async (product) => {
        try {
            setAddingToCart(product._id);
            await addToCart(product._id, 1);
            // Show success notification
            alert(`Đã thêm "${product.name}" vào giỏ hàng!`);
        } catch (error) {
            if (error.message === 'Please login to add items to cart') {
                if (confirm('Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng. Đăng nhập ngay?')) {
                    navigate('/login');
                }
            } else {
                alert('Có lỗi xảy ra khi thêm vào giỏ hàng');
            }
        } finally {
            setAddingToCart(null);
        }
    };

    return (
        <div className="animate">
            {/* Banner Carousel */}
            <div className="container" style={{ marginTop: '20px' }}>
                <BannerCarousel />
            </div>

            {/* Dynamic Product Sections by Category */}
            {loading ? (
                <div className="container" style={{ marginTop: '50px', textAlign: 'center' }}>
                    <p>Đang tải sản phẩm...</p>
                </div>
            ) : (
                categories.map((category) => {
                    const products = productsByCategory[category._id] || [];

                    // Only show category section if it has products
                    if (products.length === 0) return null;

                    return (
                        <div key={category._id} className="container" style={{ marginTop: '50px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h2>{category.name}</h2>
                                <Link to={`/category/${category._id}`} style={{ color: 'var(--secondary)', fontWeight: '600' }}>Xem tất cả →</Link>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '20px' }}>
                                {products.slice(0, 5).map((product) => (
                                    <div key={product._id} style={{
                                        background: 'var(--white)',
                                        padding: '15px',
                                        borderRadius: 'var(--radius)',
                                        boxShadow: 'var(--shadow-sm)',
                                        transition: '0.3s',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        position: 'relative',
                                        height: '100%'
                                    }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.transform = 'translateY(-5px)';
                                            e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                                        }}
                                    >
                                        <Link to={`/product/${product._id}`} style={{ textDecoration: 'none', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <div style={{
                                                width: '100%',
                                                height: '180px',
                                                background: (product.images && product.images[0]) || product.imageUrl ? 'transparent' : '#f8f9fa',
                                                backgroundImage: (product.images && product.images[0]) || product.imageUrl ? `url(http://localhost:5000${product.images?.[0] || product.imageUrl})` : 'none',
                                                backgroundSize: 'cover',
                                                backgroundPosition: 'center',
                                                borderRadius: 'var(--radius)',
                                                marginBottom: '10px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}>
                                                {!product.images && !product.imageUrl && <ShoppingBag size={48} style={{ color: '#dfe6e9' }} />}
                                            </div>
                                            {product.originalPrice && product.originalPrice > product.price && (
                                                <span style={{
                                                    background: 'var(--primary)',
                                                    color: 'white',
                                                    padding: '3px 8px',
                                                    borderRadius: '4px',
                                                    fontSize: '12px',
                                                    display: 'inline-block',
                                                    marginBottom: '5px',
                                                    width: 'fit-content'
                                                }}>-{Math.round((1 - product.price / product.originalPrice) * 100)}%</span>
                                            )}
                                            <h4 style={{
                                                fontSize: '14px',
                                                marginBottom: '8px',
                                                color: 'var(--text-main)',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                minHeight: '40px'
                                            }}>
                                                {product.name}
                                            </h4>
                                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: 'auto', paddingBottom: '35px' }}>
                                                <span style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '16px' }}>
                                                    {product.price.toLocaleString('vi-VN')}₫
                                                </span>
                                                {product.originalPrice && product.originalPrice > product.price && (
                                                    <span style={{ color: 'var(--text-muted)', fontSize: '12px', textDecoration: 'line-through' }}>
                                                        {product.originalPrice.toLocaleString('vi-VN')}₫
                                                    </span>
                                                )}
                                            </div>
                                        </Link>

                                        {/* Add to Cart Button */}
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleAddToCart(product);
                                            }}
                                            style={{
                                                position: 'absolute',
                                                bottom: '15px',
                                                right: '15px',
                                                background: 'var(--primary)',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '50%',
                                                width: '36px',
                                                height: '36px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                                transition: 'all 0.3s',
                                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                                zIndex: 10,
                                                opacity: addingToCart === product._id ? 0.5 : 1
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.transform = 'scale(1.1)';
                                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.25)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = 'scale(1)';
                                                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
                                            }}
                                            title="Thêm vào giỏ hàng"
                                        >
                                            {addingToCart === product._id ? '...' : <ShoppingCart size={18} />}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })
            )}

            {!loading && categories.length === 0 && (
                <div className="container" style={{ marginTop: '50px', marginBottom: '50px', textAlign: 'center' }}>
                    <p>Chưa có danh mục hoặc sản phẩm nào. Vui lòng thêm dữ liệu từ trang quản trị.</p>
                </div>
            )}
        </div>
    );
};

export default Home;
