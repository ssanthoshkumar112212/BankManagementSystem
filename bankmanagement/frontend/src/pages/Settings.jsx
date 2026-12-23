import { Monitor, Moon, Sun } from "lucide-react";
import { useOutletContext } from "react-router-dom";

export default function Settings() {
  const { theme, setTheme } = useOutletContext();

  return (
    <div className="page-stack settings-page">
      <section className="page-title-row"><div><span className="eyebrow">PREFERENCES</span><h2>Settings</h2><p>Personalize your dashboard experience.</p></div></section>
      <section className="panel settings-panel">
        <div className="settings-section-heading"><span className="settings-icon"><Monitor size={19} /></span><div><h3>Dashboard appearance</h3><p>Choose the color theme for this browser.</p></div></div>
        <div className="theme-options">
          <button className={`theme-option ${theme === "light" ? "theme-option-selected" : ""}`} onClick={() => setTheme("light")}><span className="theme-preview theme-preview-light"><Sun size={19} /></span><span><strong>Light</strong><small>Bright and clear</small></span><i className="radio-indicator" /></button>
          <button className={`theme-option ${theme === "dark" ? "theme-option-selected" : ""}`} onClick={() => setTheme("dark")}><span className="theme-preview theme-preview-dark"><Moon size={19} /></span><span><strong>Dark</strong><small>Easy on the eyes</small></span><i className="radio-indicator" /></button>
        </div>
      </section>
      <p className="settings-note">Appearance preferences are saved on this device. Your administrator profile is managed separately.</p>
    </div>
  );
}
