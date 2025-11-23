export const verifyAuth = (req, res, next) => {
  if (!req.session?.shopifyAccessToken) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  next();
};
