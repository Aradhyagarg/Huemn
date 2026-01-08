const jwt = require('jsonwebtoken');
const { decrypt } = require('../utils/encryption');
const User = require('../models/User');

const auth = async (req, res, next) => {
  // Get token from header
  const tokenHeader = req.header('Authorization');

  // Check if not token
  if (!tokenHeader) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  try {
    // Expect format "Bearer <token>"
    const token = tokenHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    // Decrypt the token
    const decryptedToken = decrypt(token);

    // Verify token
    const decoded = jwt.verify(decryptedToken, process.env.JWT_SECRET);

    // Get user from DB (optional, but good for role check completeness if roles change)
    // Or just use decoded payload if it contains role. 
    // Let's attach the user object to req.
    req.user = decoded.user;
    
    // Check if user exists (optional extra security)
    // const user = await User.findById(decoded.user.id);
    // if (!user) return res.status(401).json({ msg: 'Token valid but user not found' });

    next();
  } catch (err) {
    console.error('Auth error:', err.message);
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

const checkRole = (roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ msg: 'Access denied: Insufficient permissions' });
    }
    next();
};

const optionalAuth = async (req, res, next) => {
    const tokenHeader = req.header('Authorization');
    if (!tokenHeader) return next();

    try {
        const token = tokenHeader.split(' ')[1];
        if (!token) return next();

        const decryptedToken = decrypt(token);
        const decoded = jwt.verify(decryptedToken, process.env.JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch (err) {
        // Just continue without user
        next();
    }
}

module.exports = { auth, checkRole, optionalAuth };
