import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Layers,
  ClipboardList,
  CalendarDays,
  Users,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Plus,
  Search,
  Menu,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from "lucide-react";
import { statuses } from "./taskStore";
import api from "../lib/axios";
import { socket } from "../lib/socket";
import "./Dashboard.css";
import Management from "./Management";
const menu = [
  ["Overview", LayoutDashboard],
  ["Projects", Layers],
  ["My Tasks", ClipboardList],
  ["Calendar", CalendarDays],
  ["Timeline", Clock],
  ["Team", Users],
  ["Reports", ChartNoAxesCombined],
  ["Settings", Settings],
];
const dateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export default function Dashboard() {
  const navigate = useNavigate();
  const [role, setRole] = useState("");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("Overview");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [collapsed, setCollapsed] = useState(false);
  const [month, setMonth] = useState(new Date());
  const [selected, setSelected] = useState(dateKey(new Date()));
  const [events, setEvents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pulsework.events") || "{}");
    } catch {
      return {};
    }
  });
  const [event, setEvent] = useState("");
  const [error, setError] = useState("");
  const normalize = (task) => ({
    ...task,
    id: task._id,
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    priority: task.priority || "Medium",
  });
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      if (e.response?.status !== 401) {
        setError("Logout failed; retry.");
        return;
      }
    }
    socket.disconnect();
    sessionStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };
  const auth = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });
  useEffect(() => {
    let active = true;
    let requestId = 0;

    const handleUnauthorized = () => {
      socket.disconnect();
      sessionStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login", { replace: true });
    };

    const refreshTasks = async () => {
      const id = ++requestId;
      try {
        const { data } = await api.get("/tasks?limit=100");
        if (!active || id !== requestId) return;
        setTasks(data.tasks.map(normalize));
        if (data.total > 100) {
          setError(
            "Showing first 100 tasks; use API pagination for remaining tasks.",
          );
        }
      } catch (err) {
        if (!active || id !== requestId) return;
        if (err.response?.status === 401) handleUnauthorized();
        else setError(err.response?.data?.message || "Could not load tasks.");
      } finally {
        if (active && id === requestId) setLoading(false);
      }
    };

    const handleConnect = () => {
      console.log("PulseWork real-time connected");
      refreshTasks();
    };
    const handleDisconnect = (reason) =>
      console.log("Socket disconnected:", reason);
    const handleError = (err) =>
      console.error("Socket connection error:", err.message);

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleError);
    socket.on("tasks:changed", refreshTasks);

    api
      .get("/auth/me")
      .then(({ data }) => {
        if (!active) return;
        setRole(data.user.role);
        refreshTasks();
        if (!socket.connected) socket.connect();
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 401) handleUnauthorized();
        else
          setError(err.response?.data?.message || "Could not load workspace.");
        setLoading(false);
      });

    return () => {
      active = false;
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleError);
      socket.off("tasks:changed", refreshTasks);
      socket.disconnect();
    };
  }, [navigate]);
  const updateStatus = async (id, status) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { data } = await api.patch(`/tasks/${id}`, { status }, auth());
      setTasks((old) =>
        old.map((t) => (t.id === id ? normalize(data.task) : t)),
      );
    } catch (err) {
      if (err.response?.status === 401) logout();
      else setError(err.response?.data?.message || "Could not update task.");
    } finally {
      setBusy(false);
    }
  };
  const deleteTask = async (id) => {
    if (busy || !window.confirm("Delete this task?")) return;
    setBusy(true);
    setError("");
    try {
      await api.delete(`/tasks/${id}`, auth());
      setTasks((old) => old.filter((t) => t.id !== id));
    } catch (err) {
      if (err.response?.status === 401) logout();
      else setError(err.response?.data?.message || "Could not delete task.");
    } finally {
      setBusy(false);
    }
  };
  const today = dateKey(new Date());
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const overdue = tasks.filter(
    (t) => t.dueDate && t.dueDate < today && t.status !== "Completed",
  ).length;
  const percent = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;
  const visible = tasks.filter(
    (t) =>
      (filter === "All" || t.status === filter) &&
      [t.taskTitle, t.description, t.project, t.assignedEmployee, t.tags]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const table = (rows = visible) => (
    <div className="pw-table-wrap">
      <table className="pw-table">
        <thead>
          <tr>
            <th>Task</th>
            <th>Assignee</th>
            <th>Priority</th>
            <th>Due date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id}>
              <td>
                <strong>{t.taskTitle}</strong>
                <small>{t.project}</small>
              </td>
              <td>{t.assignedEmployee}</td>
              <td>
                <span className={"pw-priority " + t.priority.toLowerCase()}>
                  {t.priority}
                </span>
              </td>
              <td>{t.dueDate}</td>
              <td>
                <select
                  aria-label={"Status for " + t.taskTitle}
                  value={t.status}
                  disabled={busy}
                  onChange={(e) => updateStatus(t.id, e.target.value)}
                >
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </td>
              <td>
                {role === "manager" && (
                  <button
                    onClick={async () => {
                      const title = prompt("Task title", t.taskTitle);
                      if (!title) return;
                      try {
                        const { data } = await api.patch("/tasks/" + t.id, {
                          taskTitle: title,
                        });
                        setTasks((old) =>
                          old.map((x) =>
                            x.id === t.id ? normalize(data.task) : x,
                          ),
                        );
                      } catch (e) {
                        setError(e.response?.data?.message || "Edit failed");
                      }
                    }}
                  >
                    Edit
                  </button>
                )}
                {role === "manager" && (
                  <button
                    aria-label={"Delete " + t.taskTitle}
                    disabled={busy}
                    onClick={() => deleteTask(t.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                )}
                {t.attachments?.map((a, i) => (
                  <button
                    key={i}
                    onClick={async () => {
                      try {
                        const { data } = await api.get(
                          `/files/view/${t.id}/${i}`,
                        );
                        window.location.assign(data.url);
                      } catch (e) {
                        setError(
                          e.response?.data?.message || "Attachment unavailable",
                        );
                      }
                    }}
                  >
                    {a.name}
                  </button>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!loading && !rows.length && (
        <p className="pw-empty">
          No matching tasks. Create a task to get started.
        </p>
      )}
    </div>
  );
  const stats = (
    <div className="pw-stats">
      {[
        ["Total tasks", tasks.length, ClipboardList],
        [
          "In progress",
          tasks.filter((t) => t.status === "In Progress").length,
          Clock,
        ],
        ["Completed", completed, CheckCircle2],
        ["Overdue", overdue, AlertCircle],
      ].map(([label, n, Icon]) => (
        <section className="pw-card pw-stat" key={label}>
          <Icon size={22} />
          <p>{label}</p>
          <strong>{n}</strong>
        </section>
      ))}
    </div>
  );
  const reports = (
    <div className="pw-report-grid">
      <section className="pw-card">
        <h2>Task distribution</h2>
        <div className="pw-bars">
          {statuses.map((s) => {
            const n = tasks.filter((t) => t.status === s).length;
            return (
              <div key={s}>
                <div className="pw-bar-label">
                  {s}
                  <strong>{n}</strong>
                </div>
                <div className="pw-track">
                  <i
                    style={{
                      width: `${tasks.length ? (n / tasks.length) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="pw-card pw-completion">
        <h2>Completion overview</h2>
        <div
          className="pw-ring"
          style={{
            background: `conic-gradient(#476451 ${percent}%, #dce5d9 0)`,
          }}
        >
          <div>{percent}%</div>
        </div>
        <p>
          {completed} of {tasks.length} tasks completed
        </p>
      </section>
    </div>
  );
  const groups = [...new Set(tasks.map((t) => t.project))];
  const year = month.getFullYear(),
    m = month.getMonth();
  const days = Array.from(
    { length: new Date(year, m + 1, 0).getDate() },
    (_, i) => i + 1,
  );
  return (
    <div
      className={
        "pw-workspace pw-dashboard " + (collapsed ? "pw-collapsed" : "")
      }
    >
      <aside className="pw-sidebar">
        <Link to="/" className="pw-logo">
          pulsework<span>.</span>
        </Link>
        <small>YOUR INTELLIGENT WORKSPACE</small>
        <nav>
          {menu
            .filter(([name]) => role === "manager" || name !== "Team")
            .map(([name, Icon]) => (
              <button
                key={name}
                className={tab === name ? "active" : ""}
                onClick={() => setTab(name)}
                title={name}
              >
                <Icon size={19} />
                <span>{name}</span>
              </button>
            ))}
        </nav>
        <div className="pw-sidebar-bottom">
          <button onClick={logout}>
            <LogOut size={19} />
            <span>Back to login</span>
          </button>
        </div>
      </aside>
      <main className="pw-main">
        <header className="pw-topbar">
          <button
            aria-label="Toggle sidebar"
            onClick={() => setCollapsed(!collapsed)}
          >
            <Menu size={22} />
          </button>
          <span>Workspace / {tab}</span>
          <label className="pw-search">
            <Search size={18} />
            <input
              aria-label="Search tasks"
              placeholder="Search tasks..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setTab("My Tasks");
              }}
            />
          </label>
          {role === "manager" && (
            <Link className="pw-primary" to="/create-task">
              <Plus size={18} /> Create task
            </Link>
          )}
        </header>
        {error && <p role="alert">{error}</p>}
        {loading && <p role="status">Loading tasks...</p>}
        <div className="pw-heading">
          <div className="pw-orbit" aria-hidden="true" />
          <div className="pw-heading-copy">
            <span className="pw-kicker">YOUR WORKSPACE</span>
            <h1>
              {tab === "Overview" ? "Welcome back" : tab}
              <span>.</span>
            </h1>
            <p>Make every project matter.</p>
          </div>
          <div className="pw-banner-note">
            <span>YOUR DAILY FOCUS</span>
            <strong>{percent}% complete</strong>
            <small>Small steps. Meaningful progress.</small>
          </div>
        </div>
        {tab === "Overview" && (
          <>
            {stats}
            {reports}
            <section className="pw-card">
              <h2>Recent tasks</h2>
              {table(tasks.slice(0, 5))}
            </section>
            <section className="pw-card">
              <h2>Kanban board</h2>
              <div className="pw-kanban">
                {statuses.map((s) => (
                  <div key={s}>
                    <h3>{s}</h3>
                    {tasks
                      .filter((t) => t.status === s)
                      .map((t) => (
                        <article key={t.id}>
                          <strong>{t.taskTitle}</strong>
                          <small>
                            {t.priority} · {t.dueDate}
                          </small>
                        </article>
                      ))}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
        {tab === "My Tasks" && (
          <section className="pw-card">
            <div className="pw-bar-label">
              <h2>All tasks</h2>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                {["All", ...statuses].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            {table()}
          </section>
        )}
        {role === "manager" && ["Projects", "Team"].includes(tab) && (
          <Management key={tab} kind={tab} />
        )}
        {tab === "Projects" && role !== "manager" && (
          <div className="pw-stats">
            {groups.map((p) => {
              const a = tasks.filter((t) => t.project === p);
              const n = Math.round(
                (a.filter((t) => t.status === "Completed").length / a.length) *
                  100,
              );
              return (
                <section className="pw-card" key={p}>
                  <h2>{p}</h2>
                  <p>
                    {a.length} tasks · {n}% complete
                  </p>
                  <div className="pw-track">
                    <i style={{ width: n + "%" }} />
                  </div>
                </section>
              );
            })}
            {!groups.length && (
              <p>No projects yet. Assign a project when creating a task.</p>
            )}
          </div>
        )}
        {tab === "Reports" && (
          <>
            {stats}
            {reports}
          </>
        )}
        {tab === "Timeline" && (
          <section className="pw-card">
            <h2>Upcoming deadlines</h2>
            {table(
              [...tasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
            )}
          </section>
        )}
        {tab === "Team" && role !== "manager" && (
          <section className="pw-card">
            <h2>Assigned employees</h2>
            {[...new Set(tasks.map((t) => t.assignedEmployee))].map((n) => (
              <p key={n}>
                {n} — {tasks.filter((t) => t.assignedEmployee === n).length}{" "}
                tasks
              </p>
            ))}
            {!tasks.length && <p>No assigned employees yet.</p>}
          </section>
        )}
        {tab === "Calendar" && (
          <div className="pw-report-grid">
            <section className="pw-card">
              <div className="pw-bar-label">
                <button
                  aria-label="Previous month"
                  onClick={() => setMonth(new Date(year, m - 1, 1))}
                >
                  <ChevronLeft />
                </button>
                <h2>
                  {month.toLocaleString("default", {
                    month: "long",
                    year: "numeric",
                  })}
                </h2>
                <button
                  aria-label="Next month"
                  onClick={() => setMonth(new Date(year, m + 1, 1))}
                >
                  <ChevronRight />
                </button>
              </div>
              <div className="pw-calendar">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <small key={d}>{d}</small>
                ))}
                {Array.from(
                  { length: new Date(year, m, 1).getDay() },
                  (_, i) => (
                    <span key={"blank" + i} />
                  ),
                )}
                {days.map((d) => {
                  const k = dateKey(new Date(year, m, d));
                  return (
                    <button
                      key={d}
                      className={k === selected ? "active" : ""}
                      onClick={() => setSelected(k)}
                    >
                      {d}
                      {tasks.some((t) => t.dueDate === k) || events[k]?.length
                        ? " •"
                        : ""}
                    </button>
                  );
                })}
              </div>
            </section>
            <section className="pw-card">
              <h2>{selected}</h2>
              {tasks
                .filter((t) => t.dueDate === selected)
                .map((t) => (
                  <p key={t.id}>{t.taskTitle}</p>
                ))}
              {(events[selected] || []).map((e, i) => (
                <p key={i}>{e}</p>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!event.trim()) return;
                  const next = {
                    ...events,
                    [selected]: [...(events[selected] || []), event.trim()],
                  };
                  try {
                    localStorage.setItem(
                      "pulsework.events",
                      JSON.stringify(next),
                    );
                    setEvents(next);
                    setEvent("");
                  } catch {
                    setError("Could not save event.");
                  }
                }}
              >
                <input
                  aria-label="Event name"
                  value={event}
                  onChange={(e) => setEvent(e.target.value)}
                  placeholder="Event name"
                />
                <button className="pw-primary">Add event</button>
              </form>
            </section>
          </div>
        )}
        {tab === "Settings" && (
          <section className="pw-card">
            <h2>Workspace settings</h2>
            <p>
              Tasks are stored in MongoDB. Calendar events are stored in this
              browser.
            </p>
            <button
              className="pw-secondary"
              onClick={() => {
                const a = document.createElement("a");
                const url = URL.createObjectURL(
                  new Blob([JSON.stringify(tasks, null, 2)], {
                    type: "application/json",
                  }),
                );
                a.href = url;
                a.download = "pulsework-tasks.json";
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Export tasks
            </button>
          </section>
        )}
        <footer className="pw-footer">
          Pulsework AI · Plan. Collaborate. Grow.
        </footer>
      </main>
    </div>
  );
}
