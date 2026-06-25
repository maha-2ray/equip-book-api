"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const connectDB = async () => {
    try {
        const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/equipment-booking';
        await mongoose_1.default.connect(uri);
        console.log(`MongoDB connected: ${mongoose_1.default.connection.host}`);
        // Seed data if collections are empty
        await seedDatabase();
    }
    catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
};
async function seedDatabase() {
    const Item = (await Promise.resolve().then(() => __importStar(require('../models/Item')))).default;
    const User = (await Promise.resolve().then(() => __importStar(require('../models/User')))).default;
    const Booking = (await Promise.resolve().then(() => __importStar(require('../models/Booking')))).default;
    const itemCount = await Item.countDocuments();
    const userCount = await User.countDocuments();
    if (itemCount === 0) {
        await Item.insertMany([
            {
                name: 'MacBook Pro 16"',
                description: 'Apple MacBook Pro 16-inch with M2 Pro chip, 16GB RAM, 512GB SSD.',
                category: 'laptop',
                imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop',
                totalQuantity: 5,
                availableQuantity: 3,
                specs: { CPU: 'M2 Pro', RAM: '16GB', Storage: '512GB SSD', Display: '16" Retina' },
            },
            {
                name: 'Canon EOS R5',
                description: 'Professional mirrorless camera with 45MP sensor and 8K video.',
                category: 'camera',
                imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=300&fit=crop',
                totalQuantity: 3,
                availableQuantity: 2,
                specs: { Sensor: '45MP Full-Frame', Video: '8K 30fps', IBIS: '8 stops', AF: 'Dual Pixel CMOS AF II' },
            },
            {
                name: 'Conference Room A',
                description: 'Large conference room seating up to 20 people with AV equipment.',
                category: 'room',
                imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&h=300&fit=crop',
                totalQuantity: 1,
                availableQuantity: 1,
                specs: { Capacity: '20 people', AV: 'Projector + Sound', Whiteboard: 'Yes', Video: 'Zoom Room' },
            },
            {
                name: 'Sony A7 IV',
                description: 'Full-frame mirrorless camera excellent for photo and video work.',
                category: 'camera',
                imageUrl: 'https://images.unsplash.com/photo-1606986628253-49b7b8e5e091?w=400&h=300&fit=crop',
                totalQuantity: 4,
                availableQuantity: 4,
                specs: { Sensor: '33MP Full-Frame', Video: '4K 60fps', IBIS: '5-axis', AF: 'Real-time Eye AF' },
            },
            {
                name: 'Dell XPS 15',
                description: 'Windows laptop with Intel i7, 32GB RAM, perfect for development work.',
                category: 'laptop',
                imageUrl: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&h=300&fit=crop',
                totalQuantity: 6,
                availableQuantity: 4,
                specs: { CPU: 'Intel i7-13700H', RAM: '32GB', Storage: '1TB SSD', Display: '15.6" OLED' },
            },
            {
                name: 'Focus Room B',
                description: 'Small meeting room for 6 people, ideal for brainstorming sessions.',
                category: 'room',
                imageUrl: 'https://images.unsplash.com/photo-1497215842964-222b430dc094?w=400&h=300&fit=crop',
                totalQuantity: 1,
                availableQuantity: 1,
                specs: { Capacity: '6 people', Display: '55" Smart TV', Whiteboard: 'Yes', Coffee: 'Yes' },
            },
            {
                name: 'DJI Mavic 3 Pro',
                description: 'Professional drone with Hasselblad camera and tri-camera system.',
                category: 'camera',
                imageUrl: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&h=300&fit=crop',
                totalQuantity: 2,
                availableQuantity: 2,
                specs: { Camera: 'Hasselblad + Dual', Flight: '43 min', Range: '15km', Obstacle: 'Omnidirectional' },
            },
            {
                name: 'iPad Pro 12.9"',
                description: 'Apple iPad Pro with M2 chip, great for design and presentations.',
                category: 'other',
                imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop',
                totalQuantity: 4,
                availableQuantity: 3,
                specs: { Chip: 'M2', RAM: '8GB', Storage: '256GB', Display: '12.9" Liquid Retina XDR' },
            },
        ]);
        console.log('Seeded items');
    }
    if (userCount === 0) {
        await User.insertMany([
            { name: 'Admin User', email: 'admin@equipment.io', role: 'admin' },
            { name: 'John Doe', email: 'john@equipment.io', role: 'user' },
            { name: 'Jane Smith', email: 'jane@equipment.io', role: 'user' },
            { name: 'Bob Wilson', email: 'bob@equipment.io', role: 'user' },
        ]);
        console.log('Seeded users');
    }
    // Seed some bookings if empty
    const bookingCount = await Booking.countDocuments();
    if (bookingCount === 0) {
        const items = await Item.find();
        const users = await User.find();
        if (items.length > 0 && users.length > 0) {
            const now = new Date();
            await Booking.insertMany([
                {
                    itemId: items[0]._id,
                    userId: users[1]._id.toString(),
                    userName: users[1].name,
                    quantity: 1,
                    startDate: new Date(now.getTime() + 2 * 86400000),
                    endDate: new Date(now.getTime() + 5 * 86400000),
                    status: 'approved',
                    purpose: 'Software development sprint',
                },
                {
                    itemId: items[1]._id,
                    userId: users[2]._id.toString(),
                    userName: users[2].name,
                    quantity: 1,
                    startDate: new Date(now.getTime() + 1 * 86400000),
                    endDate: new Date(now.getTime() + 3 * 86400000),
                    status: 'pending',
                    purpose: 'Product photoshoot',
                },
                {
                    itemId: items[2]._id,
                    userId: users[3]._id.toString(),
                    userName: users[3].name,
                    quantity: 1,
                    startDate: new Date(now.getTime() + 4 * 86400000),
                    endDate: new Date(now.getTime() + 4 * 86400000),
                    status: 'approved',
                    purpose: 'Team standup meeting',
                },
            ]);
            console.log('Seeded bookings');
        }
    }
}
exports.default = connectDB;
//# sourceMappingURL=db.js.map