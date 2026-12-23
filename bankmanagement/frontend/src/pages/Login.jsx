import { useEffect, useState } from "react";
import { Eye, EyeOff, Landmark, ShieldCheck } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import api, { getApiErrorMessage } from "../services/api.js";
import { getAuthToken, saveAuth } from "../services/auth.js";
import bankMark from "../assets/mbank-mark.svg";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validation, setValidation] = useState({});
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.registrationComplete) setNotice("Your admin account is ready. Sign in to continue.");
  }, [location.state]);

  if (getAuthToken()) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextValidation = {};
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      nextValidation.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextValidation.email = "Enter a valid email address.";
    }
    if (!password) {
      nextValidation.password = "Enter your password.";
    }
    setValidation(nextValidation);
    setError("");
    if (Object.keys(nextValidation).length > 0) return;

    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email: normalizedEmail, password });
      if (!data?.token || !data?.admin) {
        throw new Error("The server returned an invalid login response.");
      }
      saveAuth(data);
      setPassword("");
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setError("The email or password you entered is incorrect.");
      } else {
        setError(getApiErrorMessage(requestError));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-aside" aria-label="Bank Management System">
        <div className="login-brand">
          <div className="login-brand-mark"><img src={bankMark} alt="" /></div>
          <span>MBank <small>Management</small></span>
        </div>
        <div className="login-aside-copy">
          <span className="login-overline">BANK MANAGEMENT SYSTEM</span>
          <h1>Clarity and control for every account.</h1>
          <p>Manage your bank accounts, monitor performance, and keep your operations moving securely.</p>
        </div>
        <div className="login-aside-footer"><ShieldCheck size={17} /> Secure administrator access</div>
        <div className="login-decoration login-decoration-one" />
        <div className="login-decoration login-decoration-two" />
      </section>

      <section className="login-main">
        <div className="login-card">
          <div className="login-card-icon"><Landmark size={22} /></div>
          <span className="login-overline">ADMIN PORTAL</span>
          <h2>Welcome back</h2>
          <p className="login-intro">Sign in to continue to your dashboard.</p>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {notice && <div className="login-success" role="status">{notice}</div>}
            <label className="login-field" htmlFor="admin-email">
              <span>Email address</span>
              <input
                autoComplete="username"
                id="admin-email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setValidation((current) => ({ ...current, email: "" }));
                }}
                aria-invalid={Boolean(validation.email)}
                aria-describedby={validation.email ? "email-error" : undefined}
                placeholder="admin@yourbank.com"
                disabled={loading}
              />
              {validation.email && <small id="email-error" className="login-field-error">{validation.email}</small>}
            </label>

            <label className="login-field" htmlFor="admin-password">
              <span>Password</span>
              <span className={`login-password-wrap ${validation.password ? "login-password-invalid" : ""}`}>
                <input
                  autoComplete="current-password"
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setValidation((current) => ({ ...current, password: "" }));
                  }}
                  aria-invalid={Boolean(validation.password)}
                  aria-describedby={validation.password ? "password-error" : undefined}
                  placeholder="Enter your password"
                  disabled={loading}
                />
                <button
                  className="login-show-password"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={loading}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
              {validation.password && <small id="password-error" className="login-field-error">{validation.password}</small>}
            </label>

            {error && <div className="login-error" role="alert">{error}</div>}

            <button className="login-submit" type="submit" disabled={loading}>
              {loading ? <><span className="spinner" /> Signing in…</> : "Sign in"}
            </button>
          </form>

          <p className="login-switch">New to MBank? <Link to="/register">Create Admin Account</Link></p>
          <div className="login-security-note"><ShieldCheck size={15} /> Your sign-in is protected with secure authentication.</div>
        </div>
        <p className="login-copyright">© {new Date().getFullYear()} Bank Management System</p>
      </section>
    </main>
  );
}
