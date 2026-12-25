import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Feather } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function SignInPage() {
  const { signin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await signin(email.trim(), password);
      showToast(`Welcome back, ${user.FirstName}!`, "success");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-aside">
          <Link to="/" className="brand auth-brand">
            <span className="brand-mark">
              <Feather size={18} strokeWidth={2.2} />
            </span>
            <span className="brand-name">Blogyfy</span>
          </Link>

          <div className="auth-quote-block">
            <p className="auth-quote">
              “There is no greater agony than bearing an untold story inside you.”
            </p>
            <span className="auth-quote-author">— Maya Angelou</span>
          </div>

          <p className="auth-aside-foot">
            Pick up right where your readers left off.
          </p>
        </aside>

        <div className="auth-panel">
          <div className="auth-form-wrap">
            <h1 className="auth-title">Welcome back</h1>
            <p className="auth-subtitle">
              Sign in to write, edit, and manage your stories on Blogyfy.
            </p>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              <div className="field">
                <label htmlFor="signin-email" className="field-label">
                  Email address
                </label>
                <input
                  id="signin-email"
                  type="email"
                  className="field-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="signin-password" className="field-label">
                  Password
                </label>
                <div className="password-wrap">
                  <input
                    id="signin-password"
                    type={showPassword ? "text" : "password"}
                    className="field-input password-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-block"
                disabled={submitting}
              >
                <span>{submitting ? "Signing in…" : "Sign in"}</span>
                {!submitting && <ArrowRight size={17} />}
              </button>
            </form>

            <p className="auth-switch">
              New to Blogyfy?{" "}
              <Link to="/signup" className="text-link">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
