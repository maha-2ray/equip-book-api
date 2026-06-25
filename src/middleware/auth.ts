import { Request, Response, NextFunction } from 'express';

// Simple header-based auth simulation for this project
// In production, replace with JWT/OAuth
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userName?: string;
      userRole?: 'user' | 'admin';
    }
  }
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.headers['x-user-id'] as string;
  const userName = req.headers['x-user-name'] as string;
  const userRole = req.headers['x-user-role'] as string;

  if (!userId || !userName || !userRole) {
    return res.status(401).json({ message: 'Authentication required. Provide x-user-id, x-user-name, x-user-role headers.' });
  }

  req.userId = userId;
  req.userName = userName;
  req.userRole = userRole as 'user' | 'admin';
  next();
};

export const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};
