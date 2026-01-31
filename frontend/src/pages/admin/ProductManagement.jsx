import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Upload, X, Edit, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [selectedImages, setSelectedImages] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        originalPrice: '',
        category: '',
        brand: '',
        stock: '',
        isFeatured: false
    });

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/products');
            setProducts(res.data);
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/categories');
            setCategories(res.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleImageSelect = (e) => {
        const files = Array.from(e.target.files);
        setSelectedImages(prev => [...prev, ...files]);
    };

    const removeSelectedImage = (index) => {
        setSelectedImages(prev => prev.filter((_, i) => i !== index));
    };

    const removeExistingImage = (index) => {
        setExistingImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            let imageUrls = [...existingImages];

            // Upload new images if any
            if (selectedImages.length > 0) {
                const uploadFormData = new FormData();
                selectedImages.forEach(file => {
                    uploadFormData.append('images', file);
                });

                const uploadRes = await axios.post('http://localhost:5000/api/upload/multiple', uploadFormData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });

                imageUrls = [...imageUrls, ...uploadRes.data.images];
            }

            const productData = {
                ...formData,
                images: imageUrls,
                price: parseFloat(formData.price),
                originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
                stock: parseInt(formData.stock)
            };

            if (editingProduct) {
                await axios.put(`http://localhost:5000/api/products/${editingProduct._id}`, productData, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                alert('Cập nhật sản phẩm thành công!');
            } else {
                await axios.post('http://localhost:5000/api/products', productData, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                alert('Thêm sản phẩm thành công!');
            }

            resetForm();
            fetchProducts();
        } catch (error) {
            console.error('Error saving product:', error);
            alert('Lỗi: ' + (error.response?.data?.message || 'Không thể lưu sản phẩm'));
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            description: product.description || '',
            price: product.price,
            originalPrice: product.originalPrice || '',
            category: product.category._id,
            brand: product.brand || '',
            stock: product.stock,
            isFeatured: product.isFeatured
        });
        setExistingImages(product.images || []);
        setSelectedImages([]);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
            try {
                await axios.delete(`http://localhost:5000/api/products/${id}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                alert('Xóa sản phẩm thành công!');
                fetchProducts();
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('Không thể xóa sản phẩm');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            price: '',
            originalPrice: '',
            category: '',
            brand: '',
            stock: '',
            isFeatured: false
        });
        setSelectedImages([]);
        setExistingImages([]);
        setEditingProduct(null);
        setShowForm(false);
    };

    return (
        <AdminLayout>
            <div className="animate">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h1>Quản lý sản phẩm</h1>
                    <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Đóng form' : 'Thêm sản phẩm mới'}
                    </button>
                </div>

                {showForm && (
                    <div style={{ background: 'var(--white)', padding: '25px', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)', marginBottom: '30px' }}>
                        <h3 style={{ marginBottom: '20px' }}>{editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div>
                                    <label className="form-label">Tên sản phẩm *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Danh mục *</label>
                                    <select
                                        className="form-input"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        required
                                    >
                                        <option value="">Chọn danh mục</option>
                                        {categories.map(cat => (
                                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="form-label">Nhãn hàng</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Ví dụ: Aptamil, Meiji, Nestlé..."
                                        value={formData.brand}
                                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Giá (VND) *</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Giá gốc (VND)</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={formData.originalPrice}
                                        onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Kho *</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Sản phẩm nổi bật</label>
                                    <input
                                        type="checkbox"
                                        checked={formData.isFeatured}
                                        onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                        style={{ width: '20px', height: '20px', marginTop: '10px' }}
                                    />
                                </div>
                            </div>
                            <div style={{ marginTop: '20px' }}>
                                <label className="form-label">Mô tả</label>
                                <textarea
                                    className="form-input"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows="4"
                                />
                            </div>

                            {/* Image Upload Section */}
                            <div style={{ marginTop: '20px' }}>
                                <label className="form-label">Hình ảnh sản phẩm</label>

                                {/* Existing Images */}
                                {existingImages.length > 0 && (
                                    <div style={{ marginBottom: '15px' }}>
                                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '10px' }}>Ảnh hiện có:</p>
                                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                            {existingImages.map((img, index) => (
                                                <div key={index} style={{ position: 'relative' }}>
                                                    <img
                                                        src={`http://localhost:5000${img}`}
                                                        alt={`Existing ${index}`}
                                                        style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: 'var(--radius)', border: '2px solid var(--border)' }}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeExistingImage(index)}
                                                        style={{
                                                            position: 'absolute',
                                                            top: '-8px',
                                                            right: '-8px',
                                                            background: 'var(--danger)',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '50%',
                                                            width: '24px',
                                                            height: '24px',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center'
                                                        }}
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Image Upload */}
                                <div
                                    style={{
                                        border: '2px dashed var(--border)',
                                        borderRadius: 'var(--radius)',
                                        padding: '20px',
                                        textAlign: 'center',
                                        cursor: 'pointer',
                                        marginBottom: '15px'
                                    }}
                                    onClick={() => document.getElementById('imageInput').click()}
                                >
                                    <Upload size={32} style={{ color: 'var(--primary)', margin: '0 auto 10px' }} />
                                    <p>Bấm để chọn ảnh hoặc kéo thả ảnh vào đây</p>
                                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '5px' }}>
                                        Bạn có thể chọn nhiều ảnh cùng lúc
                                    </p>
                                </div>
                                <input
                                    id="imageInput"
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleImageSelect}
                                    style={{ display: 'none' }}
                                />

                                {/* Selected Images Preview */}
                                {selectedImages.length > 0 && (
                                    <div style={{ marginTop: '15px' }}>
                                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                                            Ảnh đã chọn ({selectedImages.length}):
                                        </p>
                                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                            {selectedImages.map((file, index) => (
                                                <div key={index} style={{ position: 'relative' }}>
                                                    <img
                                                        src={URL.createObjectURL(file)}
                                                        alt={`Preview ${index}`}
                                                        style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: 'var(--radius)', border: '2px solid var(--primary)' }}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSelectedImage(index)}
                                                        style={{
                                                            position: 'absolute',
                                                            top: '-8px',
                                                            right: '-8px',
                                                            background: 'var(--danger)',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '50%',
                                                            width: '24px',
                                                            height: '24px',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center'
                                                        }}
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                                <button type="submit" className="btn btn-primary">
                                    {editingProduct ? 'Cập nhật' : 'Thêm sản phẩm'}
                                </button>
                                <button type="button" className="btn" onClick={resetForm}>Hủy</button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Products Table */}
                <div style={{ background: 'var(--white)', padding: '25px', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--border)' }}>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Ảnh</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Tên sản phẩm</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Danh mục</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Nhãn hàng</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Giá</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Kho</th>
                                <th style={{ padding: '12px', textAlign: 'center' }}>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '12px' }}>
                                        {(product.images && product.images[0]) || product.imageUrl ? (
                                            <img
                                                src={`http://localhost:5000${product.images?.[0] || product.imageUrl}`}
                                                alt={product.name}
                                                style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: 'var(--radius)' }}
                                            />
                                        ) : (
                                            <div style={{ width: '50px', height: '50px', background: '#f8f9fa', borderRadius: 'var(--radius)' }}></div>
                                        )}
                                    </td>
                                    <td style={{ padding: '12px' }}>{product.name}</td>
                                    <td style={{ padding: '12px' }}>{product.category.name}</td>
                                    <td style={{ padding: '12px' }}>{product.brand || '-'}</td>
                                    <td style={{ padding: '12px' }}>{product.price.toLocaleString('vi-VN')}₫</td>
                                    <td style={{ padding: '12px' }}>{product.stock}</td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>
                                        <button
                                            onClick={() => handleEdit(product)}
                                            style={{ marginRight: '10px', padding: '8px', border: 'none', background: 'var(--primary)', color: 'white', borderRadius: 'var(--radius)', cursor: 'pointer' }}
                                        >
                                            <Edit size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(product._id)}
                                            style={{ padding: '8px', border: 'none', background: 'var(--danger)', color: 'white', borderRadius: 'var(--radius)', cursor: 'pointer' }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
};

export default ProductManagement;
