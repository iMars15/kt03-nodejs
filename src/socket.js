const { verifyAccess } = require('./utils/jwt');
const online = new Map();

function configureSocket(io) {
  io.use((socket, next) => {
    try { socket.user = verifyAccess(socket.handshake.auth.token); next(); }
    catch { next(new Error('Unauthorized')); }
  });
  io.on('connection', (socket) => {
    online.set(socket.id, socket.user);
    socket.emit('user:online', [...online.values()]);
    socket.broadcast.emit('user:online', socket.user);
    socket.on('message:send', (message) => io.emit('message:new', { user: socket.user, message }));
    socket.on('room:join', (room) => socket.join(room));
    socket.on('room:leave', (room) => socket.leave(room));
    socket.on('room:message', ({ room, message }) => io.to(room).emit('message:new', { room, user: socket.user, message }));
    socket.on('disconnect', () => { online.delete(socket.id); socket.broadcast.emit('user:offline', socket.user); });
  });
}

module.exports = configureSocket;
