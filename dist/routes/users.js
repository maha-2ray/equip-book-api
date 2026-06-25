"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const crypto_1 = __importDefault(require("crypto"));
const User_1 = __importDefault(require("../models/User"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const hashPassword = (password, salt = crypto_1.default.randomBytes(16).toString('hex')) => {
    const hash = crypto_1.default.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
    return `${salt}:${hash}`;
};
const verifyPassword = (password, storedHash) => {
    const [salt, originalHash] = storedHash.split(':');
    if (!salt || !originalHash)
        return false;
    const candidateHash = hashPassword(password, salt).split(':')[1];
    return crypto_1.default.timingSafeEqual(Buffer.from(originalHash, 'hex'), Buffer.from(candidateHash, 'hex'));
};
const sanitizeUser = (user) => {
    const plain = user.toObject ? user.toObject() : user;
    delete plain.passwordHash;
    delete plain.__v;
    return plain;
};
// POST /api/users/register - Create an account
router.post('/register', async (req, res) => {
    try {
        const name = String(req.body.name || '').trim();
        const email = String(req.body.email || '').trim().toLowerCase();
        const password = String(req.body.password || '');
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required' });
        }
        if (password.length < 8) {
            return res.status(400).json({ message: 'Password must be at least 8 characters' });
        }
        const existingUser = await User_1.default.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: 'An account with that email already exists' });
        }
        const user = await User_1.default.create({
            name,
            email,
            passwordHash: hashPassword(password),
            role: 'user',
        });
        res.status(201).json(sanitizeUser(user));
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// POST /api/users/login - Sign in with email/password
router.post('/login', async (req, res) => {
    try {
        const email = String(req.body.email || '').trim().toLowerCase();
        const password = String(req.body.password || '');
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }
        const user = await User_1.default.findOne({ email }).select('+passwordHash');
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        // Seeded demo users from older local databases may not have a password yet.
        if (!user.passwordHash && email.endsWith('@equipment.io') && password === 'password123') {
            user.passwordHash = hashPassword(password);
            await user.save();
        }
        if (!user.passwordHash || !verifyPassword(password, user.passwordHash)) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        res.json(sanitizeUser(user));
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// GET /api/users - List all users (for login simulation)
router.get('/', async (req, res) => {
    try {
        const users = await User_1.default.find().select('-__v');
        res.json(users);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// GET /api/users/me - Get current user info
router.get('/me', auth_1.authMiddleware, async (req, res) => {
    try {
        const user = await User_1.default.findById(req.userId);
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=users.js.map