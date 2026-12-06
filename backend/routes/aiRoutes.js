const express = require("express");
const router = express.Router();

const { generateTasks } = require("../controllers/aiController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.post("/generate-tasks", protect, authorize("manager"), require("express-rate-limit")({windowMs:60000,limit:5}), require("../middleware/validation").validate(require("../middleware/validation").z.object({projectDescription:require("../middleware/validation").z.string().min(10).max(5000),taskCount:require("../middleware/validation").z.number().int().min(1).max(10).optional()}).strict()), generateTasks);

module.exports = router;
