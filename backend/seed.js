const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Category = require('./models/Category');

const MONGODB_URI = process.env.MONGODB_URI;

const seedAdmin = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('MongoDB Connected');

        // Check if admin exists
        const adminExists = await User.findOne({ email: 'admin@duckid.com' });
        if (adminExists) {
            console.log('Admin user already exists!');
            console.log('Email: admin@duckid.com');
            console.log('Password: admin123');
            process.exit(0);
        }

        // Create admin user
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        const admin = await User.create({
            name: 'Admin DucKid',
            email: 'admin@duckid.com',
            password: hashedPassword,
            role: 'admin'
        });

        console.log('✅ Admin user created successfully!');
        console.log('===================================');
        console.log('Email: admin@duckid.com');
        console.log('Password: admin123');
        console.log('===================================');

        // Create some sample categories
        const categories = [
            { name: 'Sữa cho bé', slug: 'milk' },
            { name: 'Bỉm tã & vệ sinh', slug: 'diapers' },
            { name: 'Bình sữa & phụ kiện', slug: 'bottles' }
        ];

        for (const cat of categories) {
            const exists = await Category.findOne({ slug: cat.slug });
            if (!exists) {
                await Category.create(cat);
                console.log(`✅ Created category: ${cat.name}`);
            }
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

seedAdmin();
