import { useEffect, useState } from "react";
import { KeyRound, UserRound } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import adminService from "../services/adminService.js";
import { getApiErrorMessage } from "../services/api.js";

export default function Profile() {
  const { admin, setAdmin, notify } = useOutletContext();
  const [fullName, setFullName] = useState(admin.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    setFullName(admin.name || "");
  }, [admin.name]);

  async function saveProfile(event) {
    event.preventDefault();
    const trimmedName = fullName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setProfileError("Name must contain between 2 and 100 characters.");
      return;
    }

    setSavingProfile(true);
    setProfileError("");
    try {
      const updatedAdmin = await adminService.updateProfile(trimmedName);
      setAdmin(updatedAdmin);
      notify("Profile updated successfully.");
    } catch (error) {
      setProfileError(getApiErrorMessage(error));
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordError("");
    if (newPassword.length < 12) {
      setPasswordError("Use at least 12 characters for your new password.");
      return;
    }
    if (new TextEncoder().encode(newPassword).length > 72) {
      setPasswordError("Password must be no more than 72 UTF-8 bytes.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    setChangingPassword(true);
    try {
      await adminService.changePassword({ currentPassword, newPassword, confirmPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      notify("Password changed successfully.");
    } catch (error) {
      setPasswordError(getApiErrorMessage(error));
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <div className="page-stack settings-page profile-page">
      <section className="page-title-row">
        <div><span className="eyebrow">ADMINISTRATOR</span><h2>Profile</h2><p>Manage your account details and sign-in password.</p></div>
      </section>

      <section className="panel settings-panel">
        <div className="settings-section-heading">
          <span className="settings-icon"><UserRound size={19} /></span>
          <div><h3>Profile information</h3><p>Your name appears in the dashboard. Your email is your sign-in identity.</p></div>
        </div>
        <form className="profile-form" onSubmit={saveProfile}>
          <label className="form-field">
            <span>Full name</span>
            <input value={fullName} onChange={(event) => setFullName(event.target.value)} minLength={2} maxLength={100} required autoComplete="name" />
          </label>
          <label className="form-field">
            <span>Email address</span>
            <input value={admin.email || ""} type="email" readOnly disabled />
          </label>
          {profileError && <div className="login-error" role="alert">{profileError}</div>}
          <div className="profile-form-action">
            <button className="button button-primary" type="submit" disabled={savingProfile}>
              {savingProfile ? "Saving…" : "Save profile"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel settings-panel">
        <div className="settings-section-heading">
          <span className="settings-icon"><KeyRound size={19} /></span>
          <div><h3>Change password</h3><p>Confirm your current password before choosing a new one.</p></div>
        </div>
        <form className="profile-form" onSubmit={changePassword}>
          <label className="form-field">
            <span>Current password</span>
            <input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" required />
          </label>
          <label className="form-field">
            <span>New password</span>
            <input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" minLength={12} required />
          </label>
          <label className="form-field">
            <span>Confirm new password</span>
            <input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" required />
          </label>
          {passwordError && <div className="login-error" role="alert">{passwordError}</div>}
          <div className="profile-form-action">
            <button className="button button-primary" type="submit" disabled={changingPassword}>
              {changingPassword ? "Changing password…" : "Change password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
