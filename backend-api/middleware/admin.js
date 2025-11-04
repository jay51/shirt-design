const adminMiddleware = async (req, res, next) => {
  try {
    // User should already be authenticated via authMiddleware
    const user = req.user;
    console.log('Admin middleware check for user:', user);
    
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }
    
    next();
  } catch (error) {
    res.status(500).json({ error: 'Error checking admin privileges' });
  }
};

module.exports = { adminMiddleware };