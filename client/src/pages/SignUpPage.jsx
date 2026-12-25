import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Feather } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function SignUpPage() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!firstName.trim() || !email.trim() || !password) {
      setError("Please fill out all fields to create your account.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await signup(firstName.trim(), email.trim(), password);
      showToast(`Welcome to Blogyfy, ${user.FirstName}!`, "success");
      navigate("/");
    } catch (err) {
      setError(err.message || "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-aside auth-aside-alt">
          <Link to="/" className="brand auth-brand">
            <span className="brand-mark">
              <Feather size={18} strokeWidth={2.2} />
            </span>
            <span className="brand-name">Blogyfy</span>
          </Link>

          <div className="auth-quote-block">
            <p className="auth-quote">
              “Start writing, no matter what. The water does not flow until the
              faucet is turned on.”
            </p>
            <span className="auth-quote-author">— Louis L’Amour</span>
          </div>

          <p className="auth-aside-foot">
            Publish distraction-free stories in seconds.
          </p>
        </aside>

        <div className="auth-panel">
          <div className="auth-form-wrap">
            <h1 className="auth-title">Create your account</h1>
            <p className="auth-subtitle">
              Join a growing community of curious readers and independent writers.
            </p>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              <div className="field">
                <label htmlFor="signup-name" className="field-label">
                  Full name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  className="field-input"
                  placeholder="Alex Rivera"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="signup-email" className="field-label">
                  Email address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  className="field-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
                <span className="field-hint">
                  We’ll never share your email with anyone else.
                </span>
              </div>

              <div className="field">
                <label htmlFor="signup-password" className="field-label">
                  Password
                </label>
                <div className="password-wrap">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    className="field-input password-input"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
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
                <span>{submitting ? "Creating account…" : "Create account"}</span>
                {!submitting && <ArrowRight size={17} />}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account?{" "}
              <Link to="/signin" className="text-link">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
