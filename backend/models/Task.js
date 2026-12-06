const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    workspace: { type: String, index: true },
    assignedUser: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
    taskTitle: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    project: {
      type: String,
      default: "",
    },

    assignedEmployee: {
      type: String,
      default: "",
    },

    tags: {
      type: [String],
      default: [],
    },

    priority: {
      type: String,
      default: "Medium",
    },

    status: {
      type: String,
      default: "Pending",
    },

    category: {
      type: String,
      default: "",
    },

    startDate: {
      type: Date,
      default: null,
    },

    dueDate: {
      type: Date,
      default: null,
    },

    estimatedHours: {
      type: Number,
      default: 0,
      min: 0,
    },

    reminder: {
      type: String,
      default: "",
    },

    recurrence: {
      type: String,
      default: "",
    },

    dependencies: {
      type: [String],
      default: [],
    },

    subtasks: [
      {
        title: String,
        completed: {
          type: Boolean,
          default: false,
        },
      },
    ],

    attachments: [
      {
        name: String,
        filename: String,
        size: Number,
        path: String,
        url: String,
        publicId: String,
        resourceType: String,
      },
    ],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Task", taskSchema);
