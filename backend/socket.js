const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const { role } = require("./middleware/authMiddleware");

function initializeSocket(server) {
  const frontend = process.env.FRONTEND_URL || "http://localhost:5173";

  const io = new Server(server, {
    path: "/api/socket.io",
    cors: {
      origin: frontend,
      methods: ["GET", "POST"],
      credentials: true,
    },
    allowRequest: (req, callback) => {
      callback(null, req.headers.origin === frontend);
    },
    maxHttpBufferSize: 100000,
  });

  async function authenticate(socket) {
    const cookies = socket.handshake.headers.cookie || "";

    const token = cookies
      .split(";")
      .map((item) => item.trim())
      .find((item) => item.startsWith("pulseworkSession="))
      ?.slice("pulseworkSession=".length);

    if (!token) throw new Error("Authentication required");

    const decoded = jwt.verify(
      decodeURIComponent(token),
      process.env.ACCESS_TOKEN_SECRET,
      { algorithms: ["HS256"] },
    );

    const user = await User.findById(decoded.id);

    if (
      !user ||
      !user.active ||
      !user.workspace ||
      user.tokenVersion !== decoded.v
    ) {
      throw new Error("Invalid session");
    }

    return { user, decoded };
  }

  io.use(async (socket, next) => {
    try {
      const { user, decoded } = await authenticate(socket);

      socket.data.userId = user.id;
      socket.data.workspace = String(user.workspace);
      socket.data.role = role(user);
      socket.data.expires = decoded.exp;

      next();
    } catch {
      next(new Error("Unauthorized socket connection"));
    }
  });

  io.on("connection", (socket) => {
    const { userId, workspace, role, expires } = socket.data;

    socket.join(`user:${userId}`);
    socket.join(`workspace:${workspace}`);

    if (role === "manager") {
      socket.join(`managers:${workspace}`);
    }

    console.log("Socket connected:", userId);

    const expiryTimer = setTimeout(
      () => {
        socket.disconnect(true);
      },
      Math.max(0, expires * 1000 - Date.now()),
    );

    const sessionTimer = setInterval(async () => {
      try {
        await authenticate(socket);
      } catch {
        socket.disconnect(true);
      }
    }, 5000);

    socket.on("disconnect", () => {
      clearTimeout(expiryTimer);
      clearInterval(sessionTimer);

      console.log("Socket disconnected:", userId);
    });
  });

  return io;
}

module.exports = initializeSocket;
