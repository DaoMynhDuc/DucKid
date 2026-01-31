import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShoppingBag, ChevronDown, ChevronUp, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductList = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const [products, setProducts] = useState([]);
    const [allCategories, setAllCategories] = useState([]);
    const [allBrands, setAllBrands] = useState([]);
    const [brandCounts, setBrandCounts] = useState({});

    // Filter states
    const [selectedCategory, setSelectedCategory] = useState(id || '');
    const [selectedBrands, setSelectedBrands] = useState([]);
    const [priceRange, setPriceRange] = useState({ min: 0, max: 10000000 });

    // UI states
    const [loading, setLoading] = useState(true);
    const [priceExpanded, setPriceExpanded] = useState(true);
    const [brandExpanded, setBrandExpanded] = useState(true);
    const [addingToCart, setAddingToCart] = useState(null);

    useEffect(() => {
        fetchFilters();
    }, []);

    useEffect(() => {
        setSelectedCategory(id || '');
    }, [id]);

    useEffect(() => {
        fetchProducts();
    }, [selectedCategory, selectedBrands, priceRange]);

    const fetchFilters = async () => {
        try {
            const [categoriesRes, brandsRes, productsRes] = await Promise.all([
                axios.get('http://localhost:5000/api/categories'),
                axios.get('http://localhost:5000/api/brands'),
                axios.get('http://localhost:5000/api/products')
            ]);
            setAllCategories(categoriesRes.data);
            setAllBrands(brandsRes.data);

            // Count products per brand and per brand+category
            const counts = {};
            productsRes.data.forEach(product => {
                if (product.brand) {
                    // Global count
                    counts[product.brand] = (counts[product.brand] || 0) + 1;

                    // Per-category count
                    const catId = product.category._id || product.category;
                    const key = `${product.brand}_${catId}`;
                    counts[key] = (counts[key] || 0) + 1;
                }
            });
            setBrandCounts(counts);
        } catch (error) {
            console.error('Error fetching filters:', error);
        }
    };

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:5000/api/products');

            // Apply filters client-side
            let filtered = response.data;

            if (selectedCategory) {
                filtered = filtered.filter(p => {
                    const catId = p.category._id || p.category;
                    return catId === selectedCategory;
                });
            }

            if (selectedBrands.length > 0) {
                filtered = filtered.filter(p => selectedBrands.includes(p.brand));
            }

            filtered = filtered.filter(p =>
                p.price >= priceRange.min && p.price <= priceRange.max
            );

            setProducts(filtered);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching products:', error);
            setLoading(false);
        }
    };

    const toggleBrand = (brand) => {
        setSelectedBrands(prev =>
            prev.includes(brand)
                ? prev.filter(b => b !== brand)
                : [...prev, brand]
        );
    };

    const clearFilters = () => {
        setSelectedBrands([]);
        setPriceRange({ min: 0, max: 10000000 });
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

    const currentCategory = allCategories.find(cat => cat._id === selectedCategory);
    const hasActiveFilters = selectedBrands.length > 0 ||
        priceRange.min > 0 || priceRange.max < 10000000;

    if (loading) {
        return (
            <div className="container" style={{ marginTop: '40px', textAlign: 'center' }}>
                <p>Đang tải sản phẩm...</p>
            </div>
        );
    }

    return (
        <div className="container animate" style={{ marginTop: '40px', marginBottom: '60px' }}>
            {/* Breadcrumb */}
            <div style={{ marginBottom: '20px', fontSize: '14px', color: 'var(--text-muted)' }}>
                <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Trang Chủ</Link>
                {currentCategory && (
                    <>
                        <span style={{ margin: '0 8px' }}>›</span>
                        <span style={{ color: 'var(--text-main)' }}>{currentCategory.name}</span>
                    </>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '30px' }}>
                {/* Sidebar Filter */}
                <div>
                    {/* Price Range Filter */}
                    <div style={{
                        background: 'var(--white)',
                        borderRadius: 'var(--radius)',
                        marginBottom: '15px',
                        overflow: 'hidden'
                    }}>
                        <button
                            onClick={() => setPriceExpanded(!priceExpanded)}
                            style={{
                                width: '100%',
                                padding: '15px',
                                background: '#f8f9fa',
                                border: 'none',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '15px'
                            }}
                        >
                            Khoảng giá
                            {priceExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                        {priceExpanded && (
                            <div style={{ padding: '15px' }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginBottom: '15px',
                                    fontSize: '14px',
                                    color: 'var(--text-main)'
                                }}>
                                    <span>{priceRange.min.toLocaleString('vi-VN')}₫</span>
                                    <span>{priceRange.max.toLocaleString('vi-VN')}₫</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="10000000"
                                    step="100000"
                                    value={priceRange.max}
                                    onChange={(e) => setPriceRange(prev => ({ ...prev, max: Number(e.target.value) }))}
                                    style={{
                                        width: '100%',
                                        cursor: 'pointer',
                                        accentColor: 'var(--primary)'
                                    }}
                                />
                            </div>
                        )}
                    </div>

                    {/* Brand Filter */}
                    <div style={{
                        background: 'var(--white)',
                        borderRadius: 'var(--radius)',
                        marginBottom: '15px',
                        overflow: 'hidden'
                    }}>
                        <button
                            onClick={() => setBrandExpanded(!brandExpanded)}
                            style={{
                                width: '100%',
                                padding: '15px',
                                background: '#f8f9fa',
                                border: 'none',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '15px'
                            }}
                        >
                            Thương hiệu
                            {brandExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                        {brandExpanded && (
                            <div style={{ padding: '10px 15px', maxHeight: '300px', overflowY: 'auto' }}>
                                {allBrands
                                    .filter(brand => {
                                        // If category is selected, only show brands from that category
                                        if (selectedCategory) {
                                            const key = `${brand}_${selectedCategory}`;
                                            return (brandCounts[key] || 0) > 0;
                                        }
                                        // Otherwise show all brands
                                        return (brandCounts[brand] || 0) > 0;
                                    })
                                    .map(brand => (
                                        <label
                                            key={brand}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                padding: '8px 0',
                                                cursor: 'pointer',
                                                fontSize: '14px',
                                                gap: '10px'
                                            }}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedBrands.includes(brand)}
                                                onChange={() => toggleBrand(brand)}
                                                style={{ cursor: 'pointer' }}
                                            />
                                            <span style={{ flex: 1 }}>{brand}</span>
                                            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                                                ({selectedCategory ? (brandCounts[`${brand}_${selectedCategory}`] || 0) : (brandCounts[brand] || 0)})
                                            </span>
                                        </label>
                                    ))}
                            </div>
                        )}
                    </div>

                    {/* Clear Filters */}
                    {hasActiveFilters && (
                        <button
                            onClick={clearFilters}
                            style={{
                                width: '100%',
                                padding: '12px',
                                background: '#f8f9fa',
                                border: '1px solid #dfe6e9',
                                borderRadius: 'var(--radius)',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '500',
                                color: 'var(--text-main)'
                            }}
                        >
                            Xóa tất cả bộ lọc
                        </button>
                    )}
                </div>

                {/* Product Grid */}
                <div>
                    <div style={{ marginBottom: '20px' }}>
                        <h1 style={{ fontSize: '28px', marginBottom: '5px' }}>
                            {currentCategory?.name || 'Tất cả sản phẩm'}
                        </h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                            {products.length} sản phẩm
                        </p>
                    </div>

                    {products.length === 0 ? (
                        <div style={{
                            background: 'var(--white)',
                            padding: '60px 20px',
                            borderRadius: 'var(--radius)',
                            textAlign: 'center'
                        }}>
                            <ShoppingBag size={64} style={{ color: '#dfe6e9', margin: '0 auto 20px' }} />
                            <h3 style={{ marginBottom: '10px' }}>Không tìm thấy sản phẩm</h3>
                            <p style={{ color: 'var(--text-muted)' }}>
                                {hasActiveFilters ? 'Thử thay đổi bộ lọc để xem nhiều sản phẩm hơn.' : 'Danh mục này hiện chưa có sản phẩm nào.'}
                            </p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
                            {products.map((product) => (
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
                                                fontSize: '11px',
                                                display: 'inline-block',
                                                marginBottom: '5px',
                                                width: 'fit-content'
                                            }}>-{Math.round((1 - product.price / product.originalPrice) * 100)}%</span>
                                        )}
                                        <h4 style={{
                                            fontSize: '14px',
                                            marginBottom: '5px',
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
                                        {product.brand && (
                                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                                                {product.brand}
                                            </p>
                                        )}
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginTop: 'auto', paddingBottom: '35px' }}>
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
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductList;
