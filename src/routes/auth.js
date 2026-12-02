const express = require('express');
const bcrypt = require('bcryptjs');
const { prisma } = require('../config');
const { signAccess, signRefresh, verifyRefresh } = require('../utils/jwt');
const { authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

const router = express.Router();
const cookie = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' };
const publicUser = ({ passwordHash, ...user }) => user;

router.post('/register', validate(schemas.register), async (req, res, next) => {
  try {
    const { password, ...profile } = req.valid.body;
    const existing = await prisma.user.findUnique({ where: { email: profile.email } });
    if (existing) return res.status(409).json({ error: 'Email уже используется' });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { ...profile, passwordHash } });
    res.status(201).json(publicUser(user));
  } catch (error) { next(error); }
});

router.post('/login', validate(schemas.login), async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { email: req.valid.body.email } });
    if (!user || !(await bcrypt.compare(req.valid.body.password, user.passwordHash))) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }
    const refreshToken = signRefresh(user);
    res.cookie('refreshToken', refreshToken, cookie).json({ accessToken: signAccess(user), user: publicUser(user) });
  } catch (error) { next(error); }
});

router.post('/refresh', async (req, res) => {
  try {
    const payload = verifyRefresh(req.cookies.refreshToken);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) return res.status(401).json({ error: 'Пользователь не найден' });
    res.json({ accessToken: signAccess(user) });
  } catch { res.status(401).json({ error: 'Недействительный refresh token' }); }
});
router.post('/logout', (req, res) => res.clearCookie('refreshToken', cookie).status(204).end());
router.get('/me', authenticate, async (req, res, next) => {
  try { res.json(await prisma.user.findUnique({ where: { id: req.user.sub }, select: { id: true, email: true, name: true, role: true } })); }
  catch (error) { next(error); }
});

module.exports = router;
