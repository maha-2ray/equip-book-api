"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Item_1 = __importDefault(require("../models/Item"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Helper to convert item document to plain object with specs as Record
function itemToJSON(item) {
    const obj = item.toObject ? item.toObject() : item;
    const specs = obj.specs;
    if (specs && typeof specs === 'object' && !(specs instanceof Array)) {
        // If it's a Map, convert; if it's already a plain object, just use it
        if (specs instanceof Map || (specs.entries && typeof specs.entries === 'function')) {
            obj.specs = Object.fromEntries(specs);
        }
        // Otherwise it's already a plain object, leave it
    }
    return obj;
}
// GET /api/items - Browse all items (public for authenticated users)
router.get('/', auth_1.authMiddleware, async (req, res) => {
    try {
        const { category, search, available } = req.query;
        const filter = {};
        if (category && category !== 'all')
            filter.category = category;
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }
        if (available === 'true')
            filter.availableQuantity = { $gt: 0 };
        const items = await Item_1.default.find(filter).sort({ createdAt: -1 });
        res.json(items.map(itemToJSON));
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// GET /api/items/:id - Get single item
router.get('/:id', auth_1.authMiddleware, async (req, res) => {
    try {
        const item = await Item_1.default.findById(req.params.id);
        if (!item)
            return res.status(404).json({ message: 'Item not found' });
        res.json(itemToJSON(item));
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// POST /api/items - Create new item (admin only)
router.post('/', auth_1.authMiddleware, auth_1.adminMiddleware, async (req, res) => {
    try {
        const { name, description, category, imageUrl, totalQuantity, specs } = req.body;
        const item = new Item_1.default({
            name,
            description,
            category,
            imageUrl: imageUrl || '',
            totalQuantity,
            availableQuantity: totalQuantity,
            specs: specs || {},
        });
        const saved = await item.save();
        res.status(201).json(itemToJSON(saved));
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
// PUT /api/items/:id - Update item (admin only)
router.put('/:id', auth_1.authMiddleware, auth_1.adminMiddleware, async (req, res) => {
    try {
        const { name, description, category, imageUrl, totalQuantity, availableQuantity, specs } = req.body;
        const updateData = {};
        if (name !== undefined)
            updateData.name = name;
        if (description !== undefined)
            updateData.description = description;
        if (category !== undefined)
            updateData.category = category;
        if (imageUrl !== undefined)
            updateData.imageUrl = imageUrl;
        if (totalQuantity !== undefined)
            updateData.totalQuantity = totalQuantity;
        if (availableQuantity !== undefined)
            updateData.availableQuantity = availableQuantity;
        if (specs !== undefined)
            updateData.specs = specs;
        const item = await Item_1.default.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true,
        });
        if (!item)
            return res.status(404).json({ message: 'Item not found' });
        res.json(itemToJSON(item));
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
// DELETE /api/items/:id - Delete item (admin only)
router.delete('/:id', auth_1.authMiddleware, auth_1.adminMiddleware, async (req, res) => {
    try {
        const item = await Item_1.default.findByIdAndDelete(req.params.id);
        if (!item)
            return res.status(404).json({ message: 'Item not found' });
        res.json({ message: 'Item deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=items.js.map