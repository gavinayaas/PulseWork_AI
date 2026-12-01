import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Layers,
  Users,
  Zap,
} from "lucide-react";
import axios from "../lib/axios";
import "./Register.css";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const p = formData.password;

  const rules = [
    p.length >= 8,
    /[A-Z]/.test(p),
    /[a-z]/.test(p),
    /\d/.test(p),
    /[^A-Za-z0-9\s]/.test(p),
  ];

  const score = rules.filter(Boolean).length;

  const matches = !!formData.confirmPassword && p === formData.confirmPassword;

  function handleChange(e) {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
    setSuccess("");
  }

  async function handleRegister(e) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    // Validate full name
    if (formData.name.trim().length < 2) {
      return setError("Please enter your full name.");
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(formData.email.trim())) {
      return setError("Please enter a valid email address.");
    }

    // Validate password
    if (score !== 5) {
      return setError(
        "Password must contain at least 8 characters, uppercase, lowercase, number and special character.",
      );
    }

    if (new TextEncoder().encode(p).length > 72) {
      return setError("Password is too long.");
    }

    if (!matches) {
      return setError("Passwords do not match.");
    }

    try {
      setLoading(true);

      // Send registration details to backend
      const response = await axios.post("/auth/register", {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      if (response.data.success) {
        setSuccess("Account created successfully! You can now sign in.");

        // Clear form after successful registration
        setFormData({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to register. Please check your backend connection.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="sage-reg">
      <div className="sr-mesh" aria-hidden="true" />

      <header className="sr-header">
        <Link to="/" className="sr-brand">
          pulsework<span>.</span>
        </Link>

        <Link to="/login" className="sr-login">
          Already a member? <strong>Sign in ↗</strong>
        </Link>
      </header>

      <div className="sr-layout">
        <section className="sr-story">
          <span className="sr-kicker">
            <i /> A BETTER WAY TO WORK
          </span>

          <h1>
            Good things
            <br />
            grow <em>together.</em>
          </h1>

          <p>
            Give your ideas room to grow. Bring your people, projects and plans
            into one beautifully organized workspace.
          </p>

          <div className="sr-art" aria-hidden="true">
            <div className="sr-orbit sr-o1" />
            <div className="sr-orbit sr-o2" />
            <div className="sr-orbit sr-o3" />

            <div className="sr-core">
              <Layers size={46} />
              <span>YOUR WORKSPACE</span>
            </div>

            <div className="sr-float sr-f1">
              <CheckCircle2 />
              <div>
                <strong>Make progress</strong>
                <small>One task at a time</small>
              </div>
            </div>

            <div className="sr-float sr-f2">
              <Users />
              <div>
                <strong>Work together</strong>
                <small>Stay connected</small>
              </div>
            </div>

            <div className="sr-float sr-f3">
              <Zap />
              <div>
                <strong>Find your flow</strong>
                <small>Focus on what matters</small>
              </div>
            </div>
          </div>

          <div className="sr-footnote">
            01 / PLAN &nbsp; — &nbsp; 02 / CONNECT &nbsp; — &nbsp; 03 / GROW
          </div>
        </section>

        <section className="sr-card">
          <span className="sr-kicker">LET'S GET STARTED</span>

          <h2>Create account</h2>

          <p className="sr-sub">Your next great project starts here.</p>

          <form onSubmit={handleRegister}>
            <div className="sr-field">
              <label htmlFor="register-name">Full name</label>

              <input
                id="register-name"
                name="name"
                autoComplete="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="sr-field">
              <label htmlFor="register-email">Email address</label>

              <input
                id="register-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="sr-field">
              <label htmlFor="register-password">Password</label>

              <div className="sr-password">
                <input
                  id="register-password"
                  name="password"
                  autoComplete="new-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  value={p}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="sr-meter" aria-hidden="true">
                {rules.map((_, i) => (
                  <span key={i} className={i < score ? "filled" : ""} />
                ))}
              </div>

              <small className="sr-hint">
                {p ? `Password requirements met: ${score}/5. ` : ""}
                8+ characters, uppercase, lowercase, number and symbol.
              </small>
            </div>

            <div className="sr-field">
              <label htmlFor="register-confirm">Confirm password</label>

              <div className="sr-password">
                <input
                  id="register-confirm"
                  name="confirmPassword"
                  autoComplete="new-password"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  aria-label={
                    showConfirm ? "Hide confirmation" : "Show confirmation"
                  }
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {formData.confirmPassword && (
                <small className={matches ? "sr-match" : "sr-mismatch"}>
                  {matches ? "✓ Passwords match" : "Passwords do not match"}
                </small>
              )}
            </div>

            {error && (
              <div role="alert" className="sr-message sr-mismatch">
                {error}
              </div>
            )}

            {success && (
              <div role="status" className="sr-message sr-match">
                {success}
              </div>
            )}

            <button className="sr-submit" type="submit" disabled={loading}>
              {loading ? (
                "Creating account..."
              ) : (
                <>
                  Create account <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="sr-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>

          <Link className="sr-back" to="/">
            ← Back to home
          </Link>
        </section>
      </div>

      <footer className="sr-footer">
        © 2026 Pulsework AI. All rights reserved.
      </footer>
    </main>
  );
}
