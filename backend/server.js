const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const http = require("http");
const initializeSocket = require("./socket");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const fileRoutes = require("./routes/fileRoutes");
const taskRoutes = require("./routes/taskRoutes");
const adminRoutes = require("./routes/adminRoutes");
const aiRoutes = require("./routes/aiRoutes");
const app = express();

const server = http.createServer(app);
const io = initializeSocket(server);

app.set("io", io);

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use((req, res, next) => {
  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    req.headers.origin &&
    req.headers.origin !== (process.env.FRONTEND_URL || "http://localhost:5173")
  )
    return res.status(403).json({ message: "Origin denied" });
  next();
});
app.use("/api/projects", require("./routes/projectRoutes"));

const port = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.send("Pulsework AI Backend is running");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "API is working",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/admin", adminRoutes);

app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, req, res, next) => {
  console.error(err.message);
  res
    .status(
      err.code === 11000
        ? 409
        : err.status || 400 * (err.name === "ValidationError") || 500,
    )
    .json({
      success: false,
      message:
        err.code === 11000
          ? "Duplicate record"
          : err.status === 400
            ? err.message
            : "Request failed",
    });
});
if (
  !process.env.ACCESS_TOKEN_SECRET ||
  process.env.ACCESS_TOKEN_SECRET.length < 32
)
  throw Error("ACCESS_TOKEN_SECRET must be at least 32 characters");
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB Atlas Connected Successfully");

    server.listen(port, () => {
      console.log(`Server running at http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  });
