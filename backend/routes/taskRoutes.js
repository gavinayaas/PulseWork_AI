const r = require("express").Router();

const T = require("../models/Task");
const U = require("../models/User");
const P = require("../models/Project");
const A = require("../models/Asset");

const { protect, authorize } = require("../middleware/authMiddleware");

const {
  z,
  task,
  status,
  validate,
  validId,
} = require("../middleware/validation");

r.use(protect);

// SOCKET.IO REAL-TIME NOTIFICATION

function notifyTask(req, task, previousAssignee) {
  const io = req.app.get("io");

  if (!io || !task) return;

  const rooms = [`managers:${req.user.workspace}`];

  if (task.assignedUser) {
    rooms.push(`user:${task.assignedUser}`);
  }

  if (previousAssignee) {
    rooms.push(`user:${previousAssignee}`);
  }

  io.to(rooms).emit("tasks:changed");
}

// WORKSPACE AND EMPLOYEE SECURITY

const scope = (req) => ({
  workspace: req.user.workspace,
  ...(req.role === "employee" ? { assignedUser: req.user.id } : {}),
});

// VALIDATE PROJECT, EMPLOYEE AND ATTACHMENTS

async function resolve(req, b) {
  const p = await P.findOne({
    _id: b.projectId,
    workspace: req.user.workspace,
  });

  const u = await U.findOne({
    _id: b.assignedUser,
    workspace: req.user.workspace,
    active: true,
  });

  if (!p || !u) {
    throw Object.assign(Error("Invalid project or assignee"), { status: 400 });
  }

  const attachments = [];

  for (const a of b.attachments || []) {
    const asset = await A.findOne({
      publicId: a.publicId,
      workspace: req.user.workspace,
      owner: req.user.id,
    });

    if (!asset) {
      throw Object.assign(Error("Invalid attachment"), { status: 400 });
    }

    attachments.push({
      name: asset.name,
      publicId: asset.publicId,
      resourceType: asset.resourceType,
      size: asset.size,
      url: asset.url,
      filename: asset.publicId,
    });
  }

  return {
    ...b,
    project: p.name,
    assignedEmployee: u.name,
    ...(b.attachments ? { attachments } : {}),
  };
}

// GET ALL AUTHORIZED TASKS

r.get("/", async (req, res) => {
  const page = Math.max(1, Math.min(10000, Number(req.query.page) || 1));

  const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 50));

  const q = scope(req);

  if (status.safeParse(req.query.status).success) {
    q.status = req.query.status;
  }

  const [tasks, total] = await Promise.all([
    T.find(q)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    T.countDocuments(q),
  ]);

  res.json({
    success: true,
    tasks,
    total,
    page,
    limit,
  });
});

// CREATE TASK — MANAGER ONLY

r.post(
  "/",
  authorize("manager"),
  validate(task),

  async (req, res) => {
    const created = await T.create({
      ...(await resolve(req, req.body)),
      workspace: req.user.workspace,
      createdBy: req.user.id,
    });

    // Send real-time update
    notifyTask(req, created);

    res.status(201).json({
      success: true,
      task: created,
    });
  },
);

// UPDATE TASK

r.patch(
  "/:id",
  validId,

  async (req, res, next) => {
    const s =
      req.role === "manager" ? task.partial() : z.object({ status }).strict();

    return validate(s)(req, res, next);
  },

  async (req, res) => {
    const old = await T.findOne({
      ...scope(req),
      _id: req.params.id,
    });

    if (!old) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    let b = req.body;

    if (
      req.role === "manager" &&
      (b.projectId || b.assignedUser || b.attachments)
    ) {
      b = await resolve(req, {
        projectId: String(old.projectId),
        assignedUser: String(old.assignedUser),
        ...b,
      });
    }

    const t = await T.findOneAndUpdate(
      {
        ...scope(req),
        _id: req.params.id,
      },
      { $set: b },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!t) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    // Notify manager, current and previous assignee
    notifyTask(req, t, old.assignedUser);

    res.json({
      success: true,
      task: t,
    });
  },
);

// DELETE TASK — MANAGER ONLY

r.delete(
  "/:id",
  authorize("manager"),
  validId,

  async (req, res) => {
    const t = await T.findOneAndDelete({
      ...scope(req),
      _id: req.params.id,
    });

    if (!t) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    // Send real-time update
    notifyTask(req, t);

    res.json({
      success: true,
    });
  },
);

module.exports = r;
