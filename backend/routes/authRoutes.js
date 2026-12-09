const r = require("express").Router(),
  U = require("../models/User"),
  Invite = require("../models/Invite"),
  bcrypt = require("bcryptjs"),
  jwt = require("jsonwebtoken"),
  crypto = require("crypto");
const { protect, role } = require("../middleware/authMiddleware");
const { authLimiter } = require("../middleware/rateLimitMiddleware");
const {
  z,
  text,
  email,
  password,
  profile,
  validate,
} = require("../middleware/validation");
const hash = (v) => crypto.createHash("sha256").update(v).digest("hex");
const opts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
  path: "/api",
};
const view = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: role(u),
  profile: u.profile,
});
r.post(
  "/register",
  authLimiter,
  validate(
    z
      .object({ name: text(50), email, password, invite: text(200), profile })
      .strict(),
  ),
  async (req, res) => {
    const b = req.body;
    const i = await Invite.findOneAndUpdate(
      {
        hash: hash(b.invite),
        email: b.email,
        used: false,
        expires: { $gt: new Date() },
      },
      { $set: { used: true } },
    );
    if (!i)
      return res.status(403).json({ message: "Invalid or expired invitation" });
    try {
      await U.create({
        name: b.name,
        email: b.email,
        password: await bcrypt.hash(b.password, 12),
        profile: b.profile,
        workspace: i.workspace,
        role: "employee",
      });
    } catch (e) {
      await Invite.updateOne({ _id: i.id }, { $set: { used: false } });
      throw e;
    }
    res.status(201).json({ success: true });
  },
);
r.post(
  "/login",
  authLimiter,
  validate(
    z
      .object({
        email,
        password: z.string().min(1).max(72),
        role: z.enum(["manager", "employee"]),
      })
      .strict(),
  ),
  async (req, res) => {
    const b = req.body,
      u = await U.findOne({ email: b.email }).select("+password");
    if (!u || !u.active || !u.workspace || u.lockedUntil > Date.now())
      return res
        .status(401)
        .json({ message: "Invalid credentials or account locked" });
    if (!(await bcrypt.compare(b.password, u.password)) || role(u) !== b.role) {
      const updated = await U.findOneAndUpdate(
        { _id: u.id },
        { $inc: { failedAttempts: 1 } },
        { new: true },
      );
      if (updated.failedAttempts >= 5)
        await U.updateOne(
          { _id: u.id },
          {
            $set: {
              lockedUntil: new Date(Date.now() + 15 * 60000),
              failedAttempts: 0,
            },
          },
        );
      return res.status(401).json({ message: "Invalid credentials or role" });
    }
    await U.updateOne(
      { _id: u.id },
      { $set: { failedAttempts: 0 }, $unset: { lockedUntil: 1 } },
    );
    res.cookie(
      "pulseworkSession",
      jwt.sign(
        { id: u.id, v: u.tokenVersion },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "30m", algorithm: "HS256" },
      ),
      { ...opts, maxAge: 1800000 },
    );
    res.json({ success: true, user: view(u) });
  },
);
r.get("/me", protect, (req, res) =>
  res.json({ success: true, user: view(req.user) }),
);
r.post("/logout", protect, async (req, res) => {
  // Invalidate existing JWT sessions
  await U.updateOne({ _id: req.user.id }, { $inc: { tokenVersion: 1 } });

  // Disconnect active Socket.IO connections
  const io = req.app.get("io");

  if (io) {
    io.in(`user:${req.user.id}`).disconnectSockets(true);
  }

  // Clear authentication cookie
  res.clearCookie("pulseworkSession", opts);

  res.json({
    success: true,
  });
});

r.post(
  "/change-password",
  protect,
  validate(
    z.object({ currentPassword: z.string().max(72), password }).strict(),
  ),
  async (req, res) => {
    const u = await U.findById(req.user.id).select("+password");
    if (!(await bcrypt.compare(req.body.currentPassword, u.password)))
      return res.status(400).json({ message: "Incorrect current password" });
    u.password = await bcrypt.hash(req.body.password, 12);
    u.tokenVersion++;
    await u.save();
    const io = req.app.get("io");

    if (io) {
      io.in(`user:${req.user.id}`).disconnectSockets(true);
    }
    res.clearCookie("pulseworkSession", opts);
    res.json({ success: true });
  },
);
module.exports = r;
