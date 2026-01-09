export function requireRole(role) {
  return (req, res, next) => {
    // ใน middleware auth() ของคุณควรแนบ req.user = { id, email, role }
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (req.user.role !== role) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}
