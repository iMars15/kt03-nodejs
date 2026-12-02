const express = require('express');
const { prisma } = require('../config');
const { authenticate } = require('../middleware/auth');
const { allowRoles } = require('../middleware/rbac');
const { validate, schemas } = require('../middleware/validate');

const router = express.Router();

router.patch(
  '/users/:id/role',
  authenticate,
  allowRoles('ADMIN'),
  validate(schemas.idParams, 'params'),
  validate(schemas.rolePatch),
  async (req, res, next) => {
    try {
      const user = await prisma.user.update({
        where: { id: req.valid.params.id },
        data: { role: req.valid.body.role },
        select: { id: true, email: true, name: true, role: true },
      });
      res.json(user);
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
