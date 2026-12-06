import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ShieldCheck,
  UserRound,
  BriefcaseBusiness,
  KeyRound,
  Eye,
  EyeOff,
  Layers,
} from "lucide-react";
import axios from "../lib/axios";
import "./Register.css";

const steps = ["Personal details", "Professional profile", "Account security"];
const initial = {
  name: "",
  email: "",
  phone: "",
  dob: "",
  address: "",
  department: "",
  designation: "",
  experience: "0",
  education: "",
  skills: "",
  previousEmployer: "",
  invite: "",
  password: "",
  confirmPassword: "",
};
export default function Register() {
  const [data, setData] = useState(initial),
    [step, setStep] = useState(0),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false),
    [success, setSuccess] = useState(false),
    [show, setShow] = useState(false),
    [confirmShow, setConfirmShow] = useState(false);
  const change = (e) => {
    setData((d) => ({ ...d, [e.target.name]: e.target.value }));
    setError("");
  };
  const rules = [
    data.password.length >= 8,
    /[A-Z]/.test(data.password),
    /[a-z]/.test(data.password),
    /\d/.test(data.password),
    /[^A-Za-z0-9\s]/.test(data.password),
  ];
  const score = rules.filter(Boolean).length;
  const field = (name, label, placeholder, opts = {}) => (
    <label
      className={"on-field " + (opts.wide ? "on-wide" : "")}
      htmlFor={"on-" + name}
    >
      <span>
        {label}
        {opts.optional ? <small> Optional</small> : <b> *</b>}
      </span>
      {opts.area ? (
        <textarea
          id={"on-" + name}
          name={name}
          value={data[name]}
          onChange={change}
          placeholder={placeholder}
          required={!opts.optional}
          maxLength={opts.maxLength}
          rows={3}
        />
      ) : (
        <input
          id={"on-" + name}
          name={name}
          value={data[name]}
          onChange={change}
          placeholder={placeholder}
          required={!opts.optional}
          type={opts.type || "text"}
          maxLength={opts.maxLength}
          min={opts.min}
          max={opts.max}
          step={opts.step}
          autoComplete={opts.autoComplete}
        />
      )}
    </label>
  );
  async function submit(e) {
    e.preventDefault();
    if (loading) return;
    setError("");
    if (step === 0) {
      if (
        data.name.trim().length < 2 ||
        !data.phone.trim() ||
        !data.address.trim()
      )
        return setError("Please complete your personal details.");
      setStep(1);
      return;
    }
    if (step === 1) {
      if (
        !data.department.trim() ||
        !data.designation.trim() ||
        !data.education.trim()
      )
        return setError("Please complete your professional details.");
      setStep(2);
      return;
    }
    if (!data.invite.trim())
      return setError("Enter the invitation code from your manager.");
    if (score !== 5 || new TextEncoder().encode(data.password).length > 72)
      return setError("Use a strong password of 8–72 bytes.");
    if (data.password !== data.confirmPassword)
      return setError("Passwords do not match.");
    try {
      setLoading(true);
      const {
        name,
        email,
        password,
        invite,
        phone,
        address,
        dob,
        department,
        designation,
        experience,
        education,
        skills,
        previousEmployer,
      } = data;
      const res = await axios.post("/auth/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        invite: invite.trim(),
        profile: {
          phone: phone.trim(),
          address: address.trim(),
          dob,
          department: department.trim(),
          designation: designation.trim(),
          experience: Number(experience),
          education: education.trim(),
          skills: skills.trim(),
          previousEmployer: previousEmployer.trim(),
        },
      });
      if (res.data.success) {
        setSuccess(true);
        setData(initial);
      } else setError("Registration failed. Please try again.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to register. Check your backend connection.",
      );
    } finally {
      setLoading(false);
    }
  }
  const passwordField = (name, label, visible, toggle) => (
    <label className="on-field on-wide">
      <span>
        {label} <b>*</b>
      </span>
      <div className="on-password">
        <input
          name={name}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          required
          value={data[name]}
          onChange={change}
          placeholder="Enter password"
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={toggle}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </label>
  );
  return (
    <main className="on-page">
      <header className="on-header">
        <Link to="/" className="on-brand">
          pulsework<span>.</span>
        </Link>
        <Link to="/login">
          Already a member? <strong>Sign in ↗</strong>
        </Link>
      </header>
      <div className="on-layout">
        <aside className="on-story">
          <div className="on-emblem">
            <Layers size={32} />
          </div>
          <span className="on-kicker">PEOPLE · PURPOSE · PROGRESS</span>
          <h1>
            Great work
            <br />
            starts with <em>you.</em>
          </h1>
          <p>
            Join your team and build a workspace where meaningful progress
            happens every day.
          </p>
          <div className="on-roadmap">
            {steps.map((s, i) => {
              const Icon = [UserRound, BriefcaseBusiness, KeyRound][i];
              return (
                <div key={s} className={i === step ? "active" : ""}>
                  <span>
                    {i < step ? <Check size={19} /> : <Icon size={19} />}
                  </span>
                  <div>
                    <small>STEP 0{i + 1}</small>
                    <strong>{s}</strong>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="on-trust">
            <ShieldCheck size={20} /> Invitation-only employee onboarding
          </div>
        </aside>
        <section className="on-card">
          {success ? (
            <div className="on-success">
              <Check size={48} />
              <h2>You're all set.</h2>
              <p>Your employee account has been created successfully.</p>
              <Link className="on-primary" to="/login">
                Sign in <ArrowRight size={19} />
              </Link>
            </div>
          ) : (
            <>
              <div className="on-top">
                <span className="on-kicker">EMPLOYEE ONBOARDING</span>
                <span>0{step + 1} / 03</span>
              </div>
              <div className="on-progress">
                {steps.map((s, i) => (
                  <i key={s} className={i <= step ? "active" : ""} />
                ))}
              </div>
              <h2>{steps[step]}</h2>
              <p className="on-sub">
                {
                  [
                    "Tell us a little about yourself.",
                    "Share your experience and expertise.",
                    "Secure your account and join your workspace.",
                  ][step]
                }
              </p>
              <form onSubmit={submit}>
                <fieldset disabled={loading} key={step} className="on-fields">
                  {step === 0 ? (
                    <>
                      {field("name", "Full name", "Enter your full name", {
                        maxLength: 50,
                        autoComplete: "name",
                      })}
                      {field("email", "Work email", "you@example.com", {
                        type: "email",
                        maxLength: 254,
                        autoComplete: "email",
                      })}
                      {field("phone", "Phone number", "+91 00000 00000", {
                        type: "tel",
                        maxLength: 30,
                        autoComplete: "tel",
                      })}
                      {field("dob", "Date of birth", "", {
                        type: "date",
                        max: new Date().toISOString().slice(0, 10),
                      })}
                      {field(
                        "address",
                        "Residential address",
                        "Street, city, state and postal code",
                        { area: true, wide: true, maxLength: 500 },
                      )}
                    </>
                  ) : step === 1 ? (
                    <>
                      {field("department", "Department", "e.g. Engineering", {
                        maxLength: 200,
                      })}
                      {field(
                        "designation",
                        "Designation",
                        "e.g. Software Developer",
                        { maxLength: 200 },
                      )}
                      {field("experience", "Experience (years)", "0", {
                        type: "number",
                        min: 0,
                        max: 80,
                        step: 0.5,
                      })}
                      {field(
                        "education",
                        "Qualification",
                        "e.g. B.E. Computer Science",
                        { maxLength: 200 },
                      )}
                      {field(
                        "previousEmployer",
                        "Previous employer",
                        "Company name",
                        { wide: true, optional: true, maxLength: 200 },
                      )}
                      {field(
                        "skills",
                        "Technical skills",
                        "React, Python, project management…",
                        {
                          area: true,
                          wide: true,
                          optional: true,
                          maxLength: 1000,
                        },
                      )}
                    </>
                  ) : (
                    <>
                      {field(
                        "invite",
                        "Employee invitation code",
                        "Paste the code from your manager",
                        { wide: true, maxLength: 200 },
                      )}
                      {passwordField("password", "Password", show, () =>
                        setShow((v) => !v),
                      )}
                      <div className="on-wide">
                        <div className="on-meter">
                          {rules.map((_, i) => (
                            <i key={i} className={i < score ? "active" : ""} />
                          ))}
                        </div>
                        <small className="on-hint">
                          {score}/5 requirements met · 8+ characters, uppercase,
                          lowercase, number and symbol.
                        </small>
                      </div>
                      {passwordField(
                        "confirmPassword",
                        "Confirm password",
                        confirmShow,
                        () => setConfirmShow((v) => !v),
                      )}
                      {data.confirmPassword && (
                        <small className="on-wide on-hint">
                          {data.password === data.confirmPassword
                            ? "Passwords match"
                            : "Passwords do not match"}
                        </small>
                      )}
                    </>
                  )}
                </fieldset>
                {error && (
                  <p role="alert" className="on-error">
                    {error}
                  </p>
                )}
                <div className="on-actions">
                  {step > 0 && (
                    <button
                      type="button"
                      className="on-back"
                      disabled={loading}
                      onClick={() => {
                        setStep((s) => s - 1);
                        setError("");
                      }}
                    >
                      <ArrowLeft size={18} /> Back
                    </button>
                  )}
                  <button
                    className="on-primary"
                    disabled={loading}
                    type="submit"
                  >
                    {loading
                      ? "Creating account…"
                      : step === 2
                        ? "Create employee account"
                        : "Continue"}{" "}
                    <ArrowRight size={19} />
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
      <footer className="on-footer">
        © 2026 Pulsework AI · Designed for meaningful progress.
      </footer>
    </main>
  );
}
