import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const CategoryNav = () => {
    const [categories, setCategories] = useState([]);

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

    return (
        <div style={{
            background: 'var(--white)',
            borderBottom: '2px solid var(--border)',
            padding: '10px 0'
        }}>
            <div className="container">
                <div style={{
                    display: 'flex',
                    gap: '25px',
                    flexWrap: 'wrap',
                    paddingBottom: '5px'
                }}>
                    {categories.map((cat) => (
                        <Link
                            key={cat._id}
                            to={`/category/${cat._id}`}
                            style={{
                                color: 'var(--text-main)',
                                fontSize: '14px',
                                fontWeight: '500',
                                transition: '0.3s',
                                textDecoration: 'none'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-main)'}
                        >
                            {cat.name}
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CategoryNav;
