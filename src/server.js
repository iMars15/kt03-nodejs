require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const configureSocket = require('./socket');
const { port, prisma } = require('./config');

const server = http.createServer(app);
configureSocket(new Server(server, { cors: { origin: true, credentials: true } }));
server.listen(port, () => console.log(`http://localhost:${port}`));
async function shutdown() { server.close(); await prisma.$disconnect(); }
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
