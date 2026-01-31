import React from 'react';
import { Link } from 'react-router-dom';
const Footer = () => {
    return (
        <footer style={{ background: '#f1f2f6', padding: '40px 0', marginTop: '50px' }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '30px', flexWrap: 'wrap' }}>
                <div>
                    <h3>DucKid</h3>
                    <p>Hệ thống siêu thị Mẹ và Bé hàng đầu Việt Nam.</p>
                    <p>Địa chỉ: Nhà 11A, Ngõ 95 Chùa Bộc,</p>
                    <p>Quận Đống Đa, Thành phố Hà Nội</p>
                </div>
                <div>
                    <h4>Hỗ trợ khách hàng</h4>
                    <p>Hotline: 0866 099 402</p>
                    <p>Email: minhduc0011ace@gmail.com</p>
                </div>
                <div>
                    <h4>Về DucKid</h4>
                    <Link to="/about"><p>Giới thiệu</p></Link>
                    <Link to="/recruitment"><p>Tuyển dụng</p></Link>
                </div>
                <div>
                    <h4>Kết nối</h4>
                    <Link to=""><p>Facebook</p></Link>
                    <Link to=""><p>Zalo</p></Link>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
