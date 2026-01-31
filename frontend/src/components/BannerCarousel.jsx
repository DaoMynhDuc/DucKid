import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const BannerCarousel = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [categories, setCategories] = useState({});

    // Fetch categories to get IDs
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/categories');
                const data = await res.json();
                const categoryMap = {};
                data.forEach(cat => {
                    categoryMap[cat.slug] = cat._id;
                });
                setCategories(categoryMap);
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };
        fetchCategories();
    }, []);

    const banners = [
        { id: 1, image: '/assets/banners/banner1.jpg', alt: 'DucKid', link: null },
        { id: 2, image: '/assets/banners/banner2.jpg', alt: 'Sữa bột cho bé giảm đến 20%', categorySlug: 'milk' },
        { id: 3, image: '/assets/banners/banner3.jpg', alt: 'Tã bỉm cho bé giảm đến 30%', categorySlug: 'diapers' },
    ];

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % banners.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
    };

    // Auto-play carousel
    useEffect(() => {
        const timer = setInterval(nextSlide, 5000); // Change slide every 5 seconds
        return () => clearInterval(timer);
    }, []);

    return (
        <div style={{ position: 'relative', width: '100%', overflow: 'hidden', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)', maxHeight: '400px' }}>
            {/* Slides */}
            <div style={{ display: 'flex', transition: 'transform 0.5s ease-in-out', transform: `translateX(-${currentSlide * 100}%)` }}>
                {banners.map((banner) => {
                    const BannerContent = (
                        <img
                            src={banner.image}
                            alt={banner.alt}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                    );

                    return (
                        <div key={banner.id} style={{ minWidth: '100%', position: 'relative', height: '400px' }}>
                            {banner.categorySlug && categories[banner.categorySlug] ? (
                                <Link to={`/category/${categories[banner.categorySlug]}`} style={{ display: 'block', cursor: 'pointer' }}>
                                    {BannerContent}
                                </Link>
                            ) : (
                                BannerContent
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Navigation Arrows */}
            <button
                onClick={prevSlide}
                style={{
                    position: 'absolute',
                    left: '20px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'rgba(255, 255, 255, 0.8)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    transition: '0.3s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 1)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)'}
            >
                <ChevronLeft size={24} color="#333" />
            </button>

            <button
                onClick={nextSlide}
                style={{
                    position: 'absolute',
                    right: '20px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'rgba(255, 255, 255, 0.8)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    transition: '0.3s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 1)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)'}
            >
                <ChevronRight size={24} color="#333" />
            </button>

            {/* Dots Indicator */}
            <div style={{ position: 'absolute', bottom: '15px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px' }}>
                {banners.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentSlide(index)}
                        style={{
                            width: currentSlide === index ? '24px' : '8px',
                            height: '8px',
                            borderRadius: '4px',
                            border: 'none',
                            background: currentSlide === index ? 'var(--primary)' : 'rgba(255, 255, 255, 0.6)',
                            cursor: 'pointer',
                            transition: '0.3s'
                        }}
                    />
                ))}
            </div>
        </div>
    );
};

export default BannerCarousel;
