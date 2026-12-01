function allowRoles(...roles) {
  return (req, res, next) => roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ error: 'Недостаточно прав' });
}

function allowOwnerOrRoles(getOwnerId, ...roles) {
  return async (req, res, next) => {
    try {
      const ownerId = await getOwnerId(req);
      if (Number(ownerId) === Number(req.user.sub) || roles.includes(req.user.role)) return next();
      return res.status(403).json({ error: 'Недостаточно прав' });
    } catch (error) { return next(error); }
  };
}

module.exports = { allowRoles, allowOwnerOrRoles };
