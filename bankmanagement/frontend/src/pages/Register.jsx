import { useState } from "react";
import { Eye, EyeOff, Landmark, ShieldCheck } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import adminService from "../services/adminService.js";
import { getApiErrorMessage } from "../services/api.js";
import { getAuthToken } from "../services/auth.js";
import bankMark from "../assets/mbank-mark.svg";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const [values, setValues] = useState({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validation, setValidation] = useState({});
  const navigate = useNavigate();

  if (getAuthToken()) {
    return <Navigate to="/dashboard" replace />;
  }

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setValidation((current) => ({ ...current, [field]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextValidation = {};
    if (values.fullName.trim().length < 2 || values.fullName.trim().length > 100) {
      nextValidation.fullName = "Enter a name between 2 and 100 characters.";
    }
    if (values.email.trim().length > 254 || !EMAIL_PATTERN.test(values.email.trim())) {
      nextValidation.email = "Enter a valid email address.";
    }
    if (values.password.length < 12) nextValidation.password = "Use at least 12 characters.";
    if (new TextEncoder().encode(values.password).length > 72) nextValidation.password = "Password must be no more than 72 UTF-8 bytes.";
    if (!values.confirmPassword) nextValidation.confirmPassword = "Confirm your password.";
    else if (values.password !== values.confirmPassword) nextValidation.confirmPassword = "Passwords do not match.";
    setValidation(nextValidation);
    setError("");
    if (Object.keys(nextValidation).length > 0) return;

    setLoading(true);
    try {
      await adminService.register({
        ...values,
        fullName: values.fullName.trim(),
        email: values.email.trim(),
      });
      navigate("/login", { replace: true, state: { registrationComplete: true } });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    { key: "fullName", label: "Full name", type: "text", autoComplete: "name", placeholder: "Your full name" },
    { key: "email", label: "Email address", type: "email", autoComplete: "email", placeholder: "you@example.com" },
    { key: "password", label: "Password", type: showPasswords ? "text" : "password", autoComplete: "new-password", placeholder: "At least 12 characters" },
    { key: "confirmPassword", label: "Confirm password", type: showPasswords ? "text" : "password", autoComplete: "new-password", placeholder: "Enter your password again" },
  ];

  return (
    <main className="login-page">
      <section className="login-aside" aria-label="Bank Management System">
        <div className="login-brand">
          <div className="login-brand-mark"><img src={bankMark} alt="" /></div>
          <span>MBank <small>Management</small></span>
        </div>
        <div className="login-aside-copy">
          <span className="login-overline">SECURE ADMINISTRATION</span>
          <h1>A workspace for your bank operations.</h1>
          <p>Create your administrator account to securely manage your own bank records.</p>
        </div>
        <div className="login-aside-footer"><ShieldCheck size={17} /> Private, account-scoped access</div>
        <div className="login-decoration login-decoration-one" />
      </section>

      <section className="login-main">
        <div className="login-card">
          <div className="login-card-icon"><Landmark size={22} /></div>
          <span className="login-overline">NEW ADMINISTRATOR</span>
          <h2>Create your account</h2>
          <p className="login-intro">Register to get started with MBank Management.</p>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {fields.map(({ key, label, type, autoComplete, placeholder }) => (
              <label className="login-field" htmlFor={`register-${key}`} key={key}>
                <span>{label}</span>
                <span className={`login-password-wrap ${validation[key] ? "login-password-invalid" : ""}`}>
                  <input
                    autoComplete={autoComplete}
                    id={`register-${key}`}
                    name={key}
                    type={type}
                    value={values[key]}
                    onChange={(event) => updateField(key, event.target.value)}
                    aria-invalid={Boolean(validation[key])}
                    aria-describedby={validation[key] ? `${key}-error` : undefined}
                    placeholder={placeholder}
                    disabled={loading}
                  />
                  {(key === "password" || key === "confirmPassword") && (
                    <button
                      className="login-show-password"
                      type="button"
                      onClick={() => setShowPasswords((visible) => !visible)}
                      aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                      disabled={loading}
                    >
                      {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  )}
                </span>
                {validation[key] && <small id={`${key}-error`} className="login-field-error">{validation[key]}</small>}
              </label>
            ))}

            {error && <div className="login-error" role="alert">{error}</div>}
            <button className="login-submit" type="submit" disabled={loading}>
              {loading ? <><span className="spinner" /> Creating account…</> : "Create Admin Account"}
            </button>
          </form>

          <p className="login-switch">Already registered? <Link to="/login">Sign in</Link></p>
        </div>
        <p className="login-copyright">© {new Date().getFullYear()} Bank Management System</p>
      </section>
    </main>
  );
}
