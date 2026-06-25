"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Booking_1 = __importDefault(require("../models/Booking"));
const Item_1 = __importDefault(require("../models/Item"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// GET /api/bookings - Get bookings (users see their own, admins see all)
router.get('/', auth_1.authMiddleware, async (req, res) => {
    try {
        const { status, upcoming } = req.query;
        const filter = {};
        if (req.userRole !== 'admin') {
            filter.userId = req.userId;
        }
        if (status)
            filter.status = status;
        if (upcoming === 'true') {
            filter.startDate = { $gte: new Date() };
        }
        const bookings = await Booking_1.default.find(filter)
            .populate('itemId', 'name category imageUrl')
            .sort({ startDate: 1 });
        res.json(bookings);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// GET /api/bookings/dashboard - Admin dashboard data
router.get('/dashboard', auth_1.authMiddleware, auth_1.adminMiddleware, async (req, res) => {
    try {
        const totalBookings = await Booking_1.default.countDocuments();
        const pendingBookings = await Booking_1.default.countDocuments({ status: 'pending' });
        const approvedBookings = await Booking_1.default.countDocuments({ status: 'approved' });
        const activeBookings = await Booking_1.default.countDocuments({
            status: 'approved',
            startDate: { $lte: new Date() },
            endDate: { $gte: new Date() },
        });
        // Recent bookings with item details
        const recentBookings = await Booking_1.default.find()
            .populate('itemId', 'name category')
            .sort({ createdAt: -1 })
            .limit(10);
        // Bookings by category
        const bookingsByCategory = await Booking_1.default.aggregate([
            { $lookup: { from: 'items', localField: 'itemId', foreignField: '_id', as: 'item' } },
            { $unwind: '$item' },
            { $group: { _id: '$item.category', count: { $sum: 1 } } },
        ]);
        res.json({
            totalBookings,
            pendingBookings,
            approvedBookings,
            activeBookings,
            recentBookings,
            bookingsByCategory,
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// POST /api/bookings - Create a booking request
router.post('/', auth_1.authMiddleware, async (req, res) => {
    try {
        const { itemId, quantity, startDate, endDate, purpose } = req.body;
        // Validate item exists
        const item = await Item_1.default.findById(itemId);
        if (!item)
            return res.status(404).json({ message: 'Item not found' });
        // Check availability
        if (item.availableQuantity < quantity) {
            return res.status(400).json({
                message: `Only ${item.availableQuantity} units available`,
                availableQuantity: item.availableQuantity,
            });
        }
        // Check for overlapping bookings
        const overlapping = await Booking_1.default.findOne({
            itemId,
            status: { $in: ['pending', 'approved'] },
            $or: [
                { startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } },
            ],
        });
        // Don't block, but warn — admins can decide. We just check total overlapping quantity.
        const overlappingBookings = await Booking_1.default.find({
            itemId,
            status: { $in: ['pending', 'approved'] },
            startDate: { $lte: new Date(endDate) },
            endDate: { $gte: new Date(startDate) },
        });
        const totalOverlappingQty = overlappingBookings.reduce((sum, b) => sum + b.quantity, 0);
        if (totalOverlappingQty + quantity > item.totalQuantity) {
            return res.status(400).json({
                message: `Not enough availability during the selected dates. ${totalOverlappingQty} units already booked.`,
            });
        }
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (end < start) {
            return res.status(400).json({ message: 'End date must be after start date' });
        }
        if (start < new Date()) {
            return res.status(400).json({ message: 'Start date must be in the future' });
        }
        const booking = new Booking_1.default({
            itemId,
            userId: req.userId,
            userName: req.userName,
            quantity,
            startDate: start,
            endDate: end,
            purpose,
        });
        const saved = await booking.save();
        const populated = await Booking_1.default.findById(saved._id).populate('itemId', 'name category imageUrl');
        res.status(201).json(populated);
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
// PATCH /api/bookings/:id/status - Approve/reject/return a booking (admin only)
router.patch('/:id/status', auth_1.authMiddleware, auth_1.adminMiddleware, async (req, res) => {
    try {
        const { status } = req.body;
        if (!['approved', 'rejected', 'returned'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status. Must be approved, rejected, or returned.' });
        }
        const booking = await Booking_1.default.findById(req.params.id);
        if (!booking)
            return res.status(404).json({ message: 'Booking not found' });
        const previousStatus = booking.status;
        booking.status = status;
        await booking.save();
        // Update item availability
        const item = await Item_1.default.findById(booking.itemId);
        if (item) {
            if (status === 'approved' && previousStatus === 'pending') {
                item.availableQuantity = Math.max(0, item.availableQuantity - booking.quantity);
                await item.save();
            }
            else if (status === 'rejected' && previousStatus === 'pending') {
                // No change needed as we haven't reduced availability yet for pending
            }
            else if (status === 'returned') {
                item.availableQuantity = Math.min(item.totalQuantity, item.availableQuantity + booking.quantity);
                await item.save();
            }
        }
        const populated = await Booking_1.default.findById(booking._id).populate('itemId', 'name category imageUrl');
        res.json(populated);
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
// DELETE /api/bookings/:id - Cancel a booking (user can cancel their own)
router.delete('/:id', auth_1.authMiddleware, async (req, res) => {
    try {
        const booking = await Booking_1.default.findById(req.params.id);
        if (!booking)
            return res.status(404).json({ message: 'Booking not found' });
        // Users can only cancel their own bookings; admins can cancel any
        if (req.userRole !== 'admin' && booking.userId !== req.userId) {
            return res.status(403).json({ message: 'You can only cancel your own bookings' });
        }
        // If booking was approved, restore availability
        if (booking.status === 'approved') {
            const item = await Item_1.default.findById(booking.itemId);
            if (item) {
                item.availableQuantity = Math.min(item.totalQuantity, item.availableQuantity + booking.quantity);
                await item.save();
            }
        }
        await Booking_1.default.findByIdAndDelete(req.params.id);
        res.json({ message: 'Booking cancelled successfully' });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=bookings.js.map