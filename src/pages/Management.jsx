import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Shield,
  Trash2,
  Copy,
  Layers,
  ChevronDown,
} from "lucide-react";
import api from "../lib/axios";
import "./Management.css";
export default function Management({ kind }) {
  const employees = kind === "Team",
    base = employees ? "/admin/users" : "/projects";
  const [rows, setRows] = useState([]),
    [error, setError] = useState(""),
    [code, setCode] = useState(""),
    [name, setName] = useState(""),
    [description, setDescription] = useState(""),
    [query, setQuery] = useState(""),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [edit, setEdit] = useState(null),
    [copied, setCopied] = useState(false);
  const load = async () => {
    const { data } = await api.get(base);
    setRows((employees ? data.users : data.projects) || []);
  };
  useEffect(() => {
    setLoading(true);
    load()
      .catch((e) =>
        setError(e.response?.data?.message || "Unable to load records"),
      )
      .finally(() => setLoading(false));
  }, [kind]);
  const act = async (fn) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Request failed");
    } finally {
      setBusy(false);
    }
  };
  const visible = rows.filter((r) =>
    [
      r.name,
      r.email,
      r.description,
      r.profile?.department,
      r.profile?.designation,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <div className="mg-root">
      <div className="mg-stats">
        {[
          [employees ? "Team members" : "Projects", rows.length],
          [
            employees ? "Active members" : "Active projects",
            rows.filter((r) => (employees ? r.active : r.status === "Active"))
              .length,
          ],
          [
            employees ? "Disabled members" : "Other projects",
            rows.filter((r) => (employees ? !r.active : r.status !== "Active"))
              .length,
          ],
        ].map(([label, n]) => (
          <div className="mg-stat" key={label}>
            <span>{label}</span>
            <strong>{n}</strong>
          </div>
        ))}
      </div>
      <section className="mg-panel">
        <div className="mg-heading">
          <div className="mg-icon">{employees ? <UserPlus /> : <Layers />}</div>
          <div>
            <h2>{employees ? "Invite an employee" : "Create a project"}</h2>
            <p>
              {employees
                ? "Generate a private, one-time registration code."
                : "Organize work into dedicated projects."}
            </p>
          </div>
        </div>
        <form
          className="mg-form"
          onSubmit={(e) => {
            e.preventDefault();
            act(async () => {
              if (employees) {
                const { data } = await api.post("/admin/invite", {
                  email: name.trim(),
                });
                setCode(data.code);
                setCopied(false);
              } else
                await api.post(base, {
                  name: name.trim(),
                  description,
                  status: "Active",
                });
              setName("");
              setDescription("");
            });
          }}
        >
          <label>
            {employees ? "Employee email" : "Project name"}
            <input
              required
              type={employees ? "email" : "text"}
              placeholder={
                employees ? "name@company.com" : "Enter project name"
              }
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          {!employees && (
            <label>
              Description
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
          )}
          <button className="mg-primary" disabled={busy}>
            {employees ? <UserPlus size={17} /> : <Layers size={17} />}{" "}
            {busy
              ? "Please wait…"
              : employees
                ? "Generate invitation"
                : "Add project"}
          </button>
        </form>
        {code && (
          <div className="mg-invite">
            <div>
              <strong>Invitation ready</strong>
              <p>Share privately with the employee. Valid for 24 hours.</p>
              <code>{code}</code>
            </div>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(code);
                  setCopied(true);
                } catch {
                  setError("Copy the invitation code manually.");
                }
              }}
            >
              <Copy size={16} />
              {copied ? "Copied" : "Copy code"}
            </button>
          </div>
        )}
      </section>
      {error && (
        <p className="mg-error" role="alert">
          {error}
        </p>
      )}
      <section className="mg-panel">
        <div className="mg-directory">
          <div>
            <h2>{employees ? "Employee directory" : "Project directory"}</h2>
            <p>
              {visible.length} of {rows.length} records
            </p>
          </div>
          <label className="mg-search">
            <Search size={18} />
            <input
              aria-label="Search directory"
              placeholder={employees ? "Search employees…" : "Search projects…"}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        {loading ? (
          <p className="mg-empty">Loading…</p>
        ) : !visible.length ? (
          <p className="mg-empty">No matching records.</p>
        ) : (
          <div className="mg-grid">
            {visible.map((r) => (
              <article className="mg-person" key={r._id}>
                <div className="mg-person-top">
                  <div className="mg-avatar">
                    {(r.name || "?")
                      .split(" ")
                      .slice(0, 2)
                      .map((s) => s[0])
                      .join("")
                      .toUpperCase()}
                  </div>
                  <div className="mg-identity">
                    <h3>{r.name}</h3>
                    <p>{employees ? r.email : r.description}</p>
                  </div>
                  <span
                    className={
                      "mg-status " +
                      ((employees ? r.active : r.status === "Active")
                        ? "is-active"
                        : "")
                    }
                  >
                    {employees ? (r.active ? "Active" : "Disabled") : r.status}
                  </span>
                </div>
                {employees && (
                  <details className="mg-details">
                    <summary>
                      Employee profile <ChevronDown size={16} />
                    </summary>
                    <dl>
                      {Object.entries(r.profile || {}).map(([k, v]) => (
                        <div key={k}>
                          <dt>{k.replace(/([A-Z])/g, " $1")}</dt>
                          <dd>{String(v ?? "—")}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                )}
                {edit?.id === r._id && (
                  <form
                    className="mg-edit"
                    onSubmit={(e) => {
                      e.preventDefault();
                      act(async () => {
                        await api.patch(base + "/" + r._id, {
                          name: edit.name.trim(),
                        });
                        setEdit(null);
                      });
                    }}
                  >
                    <input
                      required
                      aria-label="New name"
                      value={edit.name}
                      onChange={(e) =>
                        setEdit({ ...edit, name: e.target.value })
                      }
                    />
                    <button disabled={busy}>Save</button>
                    <button type="button" onClick={() => setEdit(null)}>
                      Cancel
                    </button>
                  </form>
                )}
                <div className="mg-actions">
                  <button
                    disabled={busy}
                    onClick={() => setEdit({ id: r._id, name: r.name })}
                  >
                    <Pencil size={15} /> Edit name
                  </button>
                  {employees ? (
                    <button
                      disabled={busy}
                      onClick={() =>
                        act(() =>
                          api.patch(base + "/" + r._id, { active: !r.active }),
                        )
                      }
                    >
                      <Shield size={15} />
                      {r.active ? "Disable" : "Enable"}
                    </button>
                  ) : (
                    <select
                      aria-label="Project status"
                      disabled={busy}
                      value={r.status}
                      onChange={(e) =>
                        act(() =>
                          api.patch(base + "/" + r._id, {
                            status: e.target.value,
                          }),
                        )
                      }
                    >
                      {["Active", "Completed", "Archived"].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  )}
                  <button
                    className="mg-danger"
                    disabled={busy}
                    onClick={() => {
                      if (
                        window.confirm(
                          employees
                            ? "Deactivate employee?"
                            : "Delete project?",
                        )
                      )
                        act(() => api.delete(base + "/" + r._id));
                    }}
                  >
                    <Trash2 size={15} />
                    {employees ? "Remove access" : "Delete"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
