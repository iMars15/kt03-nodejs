const jwt = require('jsonwebtoken');

const accessSecret = () => process.env.ACCESS_TOKEN_SECRET || 'test-access-secret';
const refreshSecret = () => process.env.REFRESH_TOKEN_SECRET || 'test-refresh-secret';

function signAccess(user) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, accessSecret(), {
    expiresIn: process.env.ACCESS_TOKEN_TTL || '15m',
  });
}

function signRefresh(user) {
  return jwt.sign({ sub: user.id, type: 'refresh' }, refreshSecret(), {
    expiresIn: process.env.REFRESH_TOKEN_TTL || '7d',
  });
}

function verifyAccess(token) { return jwt.verify(token, accessSecret()); }
function verifyRefresh(token) { return jwt.verify(token, refreshSecret()); }

module.exports = { signAccess, signRefresh, verifyAccess, verifyRefresh };
