import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'No token provided.' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

// Allows agent OR admin
export function requireAgent(req, res, next) {
  if (!['agent', 'admin'].includes(req.user?.role)) {
    return res.status(403).json({ success: false, message: 'Agent or admin access only.' });
  }
  next();
}

// Generic role guard — pass one or more allowed roles
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ success: false, message: `Access restricted to: ${roles.join(', ')}.` });
    }
    next();
  };
}
