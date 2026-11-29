import { useState } from "react";
import { Link } from "react-router-dom";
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
import "./Login.css";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    setSuccess(
      "Your details are valid. Authentication will be connected next.",
    );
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
            <label htmlFor="login-email">Email address</label>
            <div className="sl-input">
              <Mail size={19} />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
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
                onChange={(e) => setPassword(e.target.value)}
                required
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
                <input type="checkbox" /> Remember me
              </label>
              <button
                type="button"
                onClick={() => {
                  setError("Password recovery will be added next.");
                  setSuccess("");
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
            {success && (
              <div className="sl-message sl-success" role="status">
                {success}
              </div>
            )}
            <button className="sl-submit" type="submit">
              Sign in <ArrowRight size={19} />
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
