/**
 * Middleware to require a specific role.
 * Usage: router.post('/something', verifyFirebaseToken, requireRole('ADMIN'), handler)
 */
module.exports = function requireRole(role) {
  return (req, res, next) => {
    try {
      // Check firebase decoded claims first
      const firebaseDecoded = req.firebase || {};
      if (firebaseDecoded.role && firebaseDecoded.role === role) return next();

      // Fallback to DB-stored role (req.user)
      const dbUser = req.user;
      if (dbUser && dbUser.rol && dbUser.rol === role) return next();

      return res.status(403).json({ message: 'Forbidden: requires role ' + role });
    } catch (err) {
      console.error('requireRole error', err);
      return res.status(500).json({ message: 'Server error' });
    }
  };
};
