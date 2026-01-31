import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Edit, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

const CategoryManagement = () => {
    const [categories, setCategories] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: ''
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/categories');
            setCategories(res.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            if (editingCategory) {
                await axios.put(`http://localhost:5000/api/categories/${editingCategory._id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert('Cập nhật danh mục thành công!');
            } else {
                await axios.post('http://localhost:5000/api/categories', formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert('Thêm danh mục thành công!');
            }
            resetForm();
            fetchCategories();
        } catch (error) {
            alert('Lỗi: ' + (error.response?.data?.message || 'Không thể lưu danh mục'));
        }
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            slug: category.slug,
            description: category.description || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Bạn có chắc muốn xóa danh mục này?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`http://localhost:5000/api/categories/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert('Xóa danh mục thành công!');
                fetchCategories();
            } catch (error) {
                alert('Không thể xóa danh mục');
            }
        }
    };

    const resetForm = () => {
        setFormData({ name: '', slug: '', description: '' });
        setEditingCategory(null);
        setShowForm(false);
    };

    return (
        <AdminLayout>
            <div className="animate">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h1>Quản lý danh mục</h1>
                    <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Đóng form' : 'Thêm danh mục mới'}
                    </button>
                </div>

                {showForm && (
                    <div style={{ background: 'var(--white)', padding: '25px', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)', marginBottom: '30px' }}>
                        <h3 style={{ marginBottom: '20px' }}>{editingCategory ? 'Sửa danh mục' : 'Thêm danh mục mới'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div>
                                    <label className="form-label">Tên danh mục *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Slug (URL) *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.slug}
                                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                        placeholder="vd: sua-cho-be"
                                        required
                                    />
                                </div>
                            </div>
                            <div style={{ marginTop: '20px' }}>
                                <label className="form-label">Mô tả</label>
                                <textarea
                                    className="form-input"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows="3"
                                />
                            </div>
                            <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                                <button type="submit" className="btn btn-primary">
                                    {editingCategory ? 'Cập nhật' : 'Thêm danh mục'}
                                </button>
                                <button type="button" className="btn" onClick={resetForm}>Hủy</button>
                            </div>
                        </form>
                    </div>
                )}

                <div style={{ background: 'var(--white)', padding: '25px', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--border)' }}>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Tên danh mục</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Slug</th>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Mô tả</th>
                                <th style={{ padding: '12px', textAlign: 'center' }}>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map((category) => (
                                <tr key={category._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '12px' }}>{category.name}</td>
                                    <td style={{ padding: '12px' }}>{category.slug}</td>
                                    <td style={{ padding: '12px' }}>{category.description || '-'}</td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>
                                        <button
                                            onClick={() => handleEdit(category)}
                                            style={{ marginRight: '10px', padding: '8px', border: 'none', background: 'var(--primary)', color: 'white', borderRadius: 'var(--radius)', cursor: 'pointer' }}
                                        >
                                            <Edit size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(category._id)}
                                            style={{ padding: '8px', border: 'none', background: 'var(--danger)', color: 'white', borderRadius: 'var(--radius)', cursor: 'pointer' }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {categories.length === 0 && (
                        <p style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                            Chưa có danh mục nào
                        </p>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
};

export default CategoryManagement;
