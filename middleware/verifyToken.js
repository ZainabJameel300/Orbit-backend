const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function verifyToken(req, res, next) {
  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // A password reset increments sessionVersion, which invalidates older JWTs.
    const user = await User.findById(decoded._id).select('sessionVersion');

    if (!user || (decoded.sessionVersion ?? 0) !== (user.sessionVersion ?? 0)) {
      return res.status(401).json({ err: 'Invalid token.' });
    }

    // Controllers use req.user to identify who made the request.
    req.user = decoded;
  } catch (err) {
    return res.status(401).json({ err: 'Invalid token.' });
  }

  next();
}

module.exports = verifyToken;
