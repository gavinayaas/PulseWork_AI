import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  ClipboardList,
  CalendarDays,
  Flag,
  Sparkles,
} from "lucide-react";

import { statuses, projects } from "./taskStore";
import api from "../lib/axios";
import "./Workspace.css";

export default function CreateTask() {
  const navigate = useNavigate();

  const [subtasks, setSubtasks] = useState([]);
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      priority: "Medium",
      status: "To Do",
      recurrence: "None",
      reminder: "None",
    },
  });

  // Convert comma-separated values into arrays
  const toArray = (value) =>
    (value || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  // Create task in MongoDB
  const submit = async (data) => {
    if (loading) return;

    setMessage("");

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please sign in before creating a task.");
      return;
    }

    if (files.some((file) => file.size > 10 * 1024 * 1024)) {
      setMessage("Each attachment must be below 10 MB.");
      return;
    }

    try {
      setLoading(true);

      const attachments = [];

      // Upload files one by one using Multer
      for (const file of files) {
        const formData = new FormData();

        formData.append("file", file);

        const uploadResponse = await api.post("/files/upload", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        });

        attachments.push({
          name: file.name,
          filename: uploadResponse.data.file,
          size: uploadResponse.data.size,
          url: uploadResponse.data.url,
          publicId: uploadResponse.data.publicId,
          resourceType: uploadResponse.data.resourceType,
        });
      }

      // Prepare task data
      const taskData = {
        ...data,

        tags: toArray(data.tags),

        dependencies: toArray(data.dependencies),

        startDate: data.startDate || null,

        dueDate: data.dueDate || null,

        estimatedHours: Number(data.estimatedHours || 0),

        subtasks: subtasks
          .filter((s) => s.trim())
          .map((title) => ({
            title: title.trim(),
            completed: false,
          })),

        attachments,
      };

      // Save task in MongoDB
      const response = await api.post("/tasks", taskData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Task creation error:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to create task. Check backend connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, options = {}) => (
    <label className="pw-field">
      {label}

      <input
        {...register(name, options.rules)}
        type={options.type || "text"}
        placeholder={options.placeholder || ""}
        min={options.min}
        step={options.step}
      />

      {errors[name] && (
        <small className="pw-error">{errors[name].message}</small>
      )}
    </label>
  );

  const select = (name, label, values) => (
    <label className="pw-field">
      {label}

      <select {...register(name)}>
        {values.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );

  return (
    <main className="pw-workspace pw-create">
      <div className="pw-create-wrap">
        <Link className="pw-back" to="/dashboard">
          <ArrowLeft size={18} /> Back to dashboard
        </Link>

        <header className="pw-heading">
          <span className="pw-kicker">WORKSPACE / TASKS / CREATE</span>

          <h1>
            Create a new task<span>.</span>
          </h1>

          <p>Turn your ideas into actionable work.</p>
        </header>

        <form onSubmit={handleSubmit(submit)} className="pw-form-grid">
          <section className="pw-card">
            <h2>
              <ClipboardList size={20} /> Task details
            </h2>

            {field("taskTitle", "Task title *", {
              placeholder: "What needs to be done?",
              rules: {
                required: "Enter a task title",
                validate: (v) => !!v.trim() || "Enter a task title",
              },
            })}

            <label className="pw-field">
              Description *
              <textarea
                rows={5}
                placeholder="Describe the requirements..."
                {...register("description", {
                  required: "Enter a description",
                })}
              />
              {errors.description && (
                <small className="pw-error">{errors.description.message}</small>
              )}
            </label>

            <div className="pw-two">
              {select("project", "Project", ["Personal", ...projects])}

              {field("assignedEmployee", "Assigned employee *", {
                placeholder: "Employee name",
                rules: {
                  required: "Enter employee name",
                },
              })}
            </div>

            {field("tags", "Tags", {
              placeholder: "Design, sprint, frontend",
            })}

            <h3>Subtasks</h3>

            {subtasks.map((s, i) => (
              <div className="pw-inline" key={i}>
                <input
                  aria-label={`Subtask ${i + 1}`}
                  value={s}
                  onChange={(e) =>
                    setSubtasks((old) =>
                      old.map((v, j) => (j === i ? e.target.value : v)),
                    )
                  }
                />

                <button
                  type="button"
                  aria-label="Remove subtask"
                  onClick={() =>
                    setSubtasks((old) => old.filter((_, j) => j !== i))
                  }
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}

            <button
              type="button"
              className="pw-secondary"
              onClick={() => setSubtasks((old) => [...old, ""])}
            >
              <Plus size={16} /> Add subtask
            </button>

            <label className="pw-field pw-upload">
              Attachments
              <input
                type="file"
                multiple
                disabled={loading}
                onChange={(e) => setFiles(Array.from(e.target.files))}
              />
              <small>Upload attachments. Maximum 10 MB per file.</small>
              {files.map((f, i) => (
                <small key={`${f.name}-${i}`}>
                  {f.name} — {(f.size / 1024).toFixed(1)} KB
                </small>
              ))}
            </label>
          </section>

          <div className="pw-stack">
            <section className="pw-card">
              <h2>
                <Flag size={20} /> Task settings
              </h2>

              {select("priority", "Priority", [
                "Low",
                "Medium",
                "High",
                "Critical",
              ])}

              {select("status", "Status", statuses)}

              {select("category", "Category", [
                "Development",
                "Design",
                "Testing",
                "Research",
                "Documentation",
                "Other",
              ])}

              <div className="pw-two">
                {field("startDate", "Start date", {
                  type: "date",
                })}

                {field("dueDate", "Due date *", {
                  type: "date",
                  min: watch("startDate"),
                  rules: {
                    required: "Select due date",
                    validate: (v) =>
                      !watch("startDate") ||
                      v >= watch("startDate") ||
                      "Due date must follow start date",
                  },
                })}
              </div>

              {field("estimatedHours", "Estimated hours", {
                type: "number",
                min: 0,
                step: 0.5,
              })}

              {select("reminder", "Reminder preference", [
                "None",
                "1 hour before",
                "1 day before",
                "1 week before",
              ])}

              {select("recurrence", "Repeat preference", [
                "None",
                "Daily",
                "Weekly",
                "Monthly",
              ])}

              {field("dependencies", "Dependencies", {
                placeholder: "Related task titles",
              })}

              <small>Reminder and repeat preferences are saved only.</small>
            </section>

            <section className="pw-card">
              <h2>
                <Sparkles size={20} /> Planning tip
              </h2>

              <p>
                Break large tasks into small, measurable steps and choose a
                realistic deadline.
              </p>
            </section>
          </div>

          <div className="pw-form-actions">
            <Link className="pw-secondary" to="/dashboard">
              Cancel
            </Link>

            <button className="pw-primary" type="submit" disabled={loading}>
              {loading ? (
                "Creating task..."
              ) : (
                <>
                  Create task <Plus size={18} />
                </>
              )}
            </button>

            {message && (
              <p role="alert" className="pw-error">
                {message}
              </p>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}
