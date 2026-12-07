require("./config/loadEnv");
const { trustLocalCa } = require("./config/trustLocalCa");
if (trustLocalCa()) {
  console.log("Local HTTPS scanning certificate trusted for outbound requests");
}
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { ensureIntelligenceSchema } = require('./db/ensureIntelligenceSchema');

const PORT = process.env.PORT || 5050;

// Create HTTP server
const server = http.createServer(app);

// Create Socket.IO server
const io = new Server(server, {
  cors: {
    origin: [
      process.env.CLIENT_URL,
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:3002',
      'http://127.0.0.1:3002',
    ].filter(Boolean),
    credentials: true
  }
});

// ✅ Store connected admins & users
let onlineUsers = {};

io.on('connection', (socket) => {
  console.log('🟢 New client connected:', socket.id);

  // ✅ Register user role (admin/user)
  socket.on('register', (role, userId) => {
    onlineUsers[userId] = { socketId: socket.id, role };
    console.log(`🟢 ${role} connected:`, userId);
    console.log('📊 Online users:', Object.keys(onlineUsers));
  });

  // ✅ Listen for property updates
  socket.on('propertyEdited', (property) => {
    console.log('📢 Property updated:', property);

    // Notify admin dashboard
    io.emit('newPropertyUpdate', property);
    console.log('📢 Sent newPropertyUpdate to all clients');
  });

  socket.on('approveProperty', (property) => {
    console.log('✅ Property approved:', property);

    // Notify the user who owns the property
    if (onlineUsers[property.ownerId]) {
      console.log(`📢 Sending propertyApproved to user ${property.ownerId}`);
      io.to(onlineUsers[property.ownerId].socketId)
        .emit('propertyApproved', property);
    } else {
      console.log(`⚠️ User ${property.ownerId} not found in online users`);
    }
  });

  socket.on('disconnect', () => {
    console.log('🔴 Client disconnected:', socket.id);
    Object.keys(onlineUsers).forEach(userId => {
      if (onlineUsers[userId].socketId === socket.id) {
        console.log(`🔴 User ${userId} disconnected`);
        delete onlineUsers[userId];
      }
    });
    console.log('📊 Remaining online users:', Object.keys(onlineUsers));
  });
});

(async () => {
  try {
    const schema = await ensureIntelligenceSchema();
    // Do not exit the process: listing/PI can continue, but Brownfield gaps
    // must never be treated as silent success.
    if (schema && schema.ok === false) {
      if (schema.listingOk === false) {
        console.error('❌ Property Intelligence listing schema readiness returned ok:false');
      }
      if (schema.brownfieldOk === false) {
        const missing = (schema.brownfield && schema.brownfield.missing) || [];
        console.error(
          '❌ Brownfield schema readiness returned ok:false. Missing:',
          missing.join(', ') || 'unspecified'
        );
      }
    }
  } catch (err) {
    console.error('⚠️ Intelligence schema check failed:', err.message);
  }
  try {
    const { getPrivateEvidenceCapability } = require('./services/evidence/privateEvidenceConfig');
    const evidence = getPrivateEvidenceCapability();
    if (!evidence.ingestAvailable) {
      console.warn('⚠️ Private evidence ingest unavailable. Property Intelligence continues without it.');
    }
  } catch {
    console.warn('⚠️ Private evidence capability check failed. Property Intelligence continues.');
  }

  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Another API process is still running.`);
      console.error('   Stop the other process, then restart (Windows: netstat -ano | findstr :5050).');
      process.exit(1);
    }
    throw err;
  });

  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🔌 Socket.IO server ready for real-time updates`);
  });
})();

function shutdownServer(signal) {
  console.log(`\n${signal} received — closing HTTP server on port ${PORT}…`);
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 8000).unref();
}

process.once('SIGINT', () => shutdownServer('SIGINT'));
process.once('SIGTERM', () => shutdownServer('SIGTERM'));