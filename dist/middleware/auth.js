"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminMiddleware = exports.authMiddleware = void 0;
const authMiddleware = (req, res, next) => {
    const userId = req.headers['x-user-id'];
    const userName = req.headers['x-user-name'];
    const userRole = req.headers['x-user-role'];
    if (!userId || !userName || !userRole) {
        return res.status(401).json({ message: 'Authentication required. Provide x-user-id, x-user-name, x-user-role headers.' });
    }
    req.userId = userId;
    req.userName = userName;
    req.userRole = userRole;
    next();
};
exports.authMiddleware = authMiddleware;
const adminMiddleware = (req, res, next) => {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};
exports.adminMiddleware = adminMiddleware;
//# sourceMappingURL=auth.js.map