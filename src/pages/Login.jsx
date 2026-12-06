import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Mail,
  LockKeyhole,
  CheckCircle2,
  Layers,
  Sparkles,
  CalendarDays,
} from "lucide-react";

import api from "../lib/axios";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [role,setRole]=useState("employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      // Send login details to backend
      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password: password,
        role,
      });

      if (response.data.success) {
        // Store JWT token
        localStorage.removeItem("token");

        // Store logged-in user details
        sessionStorage.setItem("user", JSON.stringify(response.data.user));

        // Navigate only after successful authentication
        navigate("/dashboard", { replace: true });
      } else {
        setError("Login failed. Please try again.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to sign in. Check your backend connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="sl-page">
      <div className="sl-mesh" aria-hidden="true" />

      <header className="sl-header">
        <Link to="/" className="sl-brand">
          pulse<span>work.</span>
        </Link>

        <Link to="/" className="sl-back">
          <ArrowLeft size={16} /> Back to home
        </Link>
      </header>

      <div className="sl-layout">
        <section className="sl-story">
          <div className="sl-kicker">
            <span /> YOUR SPACE TO GROW
          </div>

          <h1>
            Find your
            <br /> rhythm.
            <br />
            <em>Do great work.</em>
          </h1>

          <p>
            Less noise, more focus. Bring your ideas, tasks and team into one
            harmonious workspace.
          </p>

          <div className="sl-art" aria-hidden="true">
            <div className="sl-orbit sl-orbit-one" />
            <div className="sl-orbit sl-orbit-two" />
            <div className="sl-orbit sl-orbit-three" />

            <div className="sl-core">
              <Layers size={45} />
            </div>

            <div className="sl-float sl-float-one">
              <CheckCircle2 size={23} />
              <div>
                <strong>Stay focused</strong>
                <small>One task at a time</small>
              </div>
            </div>

            <div className="sl-float sl-float-two">
              <CalendarDays size={23} />
              <div>
                <strong>Plan ahead</strong>
                <small>Make room for progress</small>
              </div>
            </div>

            <div className="sl-float sl-float-three">
              <Sparkles size={21} /> Work in harmony
            </div>
          </div>
        </section>

        <section className="sl-panel">
          <div className="sl-form-icon">
            <LockKeyhole size={25} />
          </div>

          <span className="sl-kicker">LET'S GET TO WORK</span>

          <h2>Welcome back.</h2>

          <p className="sl-description">Sign in to your Pulsework workspace.</p>

          <form onSubmit={handleLogin} noValidate>
<label>Sign in as</label><select className="pw-role" value={role} onChange={e=>setRole(e.target.value)}><option value="employee">Employee</option><option value="manager">Manager</option></select>
            <label htmlFor="login-email">Email address</label>

            <div className="sl-input">
              <Mail size={19} />

              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                required
                disabled={loading}
              />
            </div>

            <label htmlFor="login-password">Password</label>

            <div className="sl-input">
              <LockKeyhole size={19} />

              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                required
                disabled={loading}
              />

              <button
                type="button"
                className="sl-eye"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <div className="sl-options">
              <label>
                <input type="checkbox" disabled />
                Remember me
              </label>

              <button
                type="button"
                onClick={() => {
                  setError("Contact your workspace manager for account recovery.");
                }}
              >
                Forgot password?
              </button>
            </div>

            {error && (
              <div className="sl-message sl-error" role="alert">
                {error}
              </div>
            )}

            <button className="sl-submit" type="submit" disabled={loading}>
              {loading ? (
                "Signing in..."
              ) : (
                <>
                  Sign in <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <div className="sl-divider" />

          <p className="sl-switch">
            New to Pulsework? <Link to="/register">Create an account</Link>
          </p>
        </section>
      </div>

      <footer className="sl-footer">
        © 2026 Pulsework AI <span>Designed for meaningful progress.</span>
      </footer>
    </main>
  );
}
