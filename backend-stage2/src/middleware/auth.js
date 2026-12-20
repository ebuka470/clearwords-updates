import jwt from 'jsonwebtoken';

export function authenticateUser(req, res, next) {
  const secret = process.env.JWT_SECRET;
  if (!secret) return res.status(503).json({ error: 'Stage 2 authentication is not configured' });
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid authorization header' });
  }
  try {
    const decoded = jwt.verify(header.slice(7), secret, { algorithms: ['HS256'] });
    if (!decoded?.sub) return res.status(401).json({ error: 'Invalid session token' });
    req.userId = String(decoded.sub);
    req.user = { _id: req.userId };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}
