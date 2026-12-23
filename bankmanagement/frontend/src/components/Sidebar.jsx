import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Activity, ChevronLeft, ChevronRight, CreditCard, Grid2X2, Home,
  Landmark, LayoutDashboard, Plus, Settings, UserRound, X,
} from "lucide-react";
import bankMark from "../assets/mbank-mark.svg";

const navigation = [
  { label: "Home", to: "/", icon: Home, end: true },
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "All accounts", to: "/accounts", icon: CreditCard },
  { label: "Add account", to: "/accounts/new", icon: Plus },
  { label: "Analytics", to: "/analytics", icon: Activity },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {mobileOpen && <button className="sidebar-scrim" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar ${collapsed ? "sidebar-collapsed" : ""} ${mobileOpen ? "sidebar-mobile-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><img src={bankMark} alt="" /></div>
          <div className="brand-name"><strong>MBank</strong><span>Management</span></div>
          <button className="icon-button mobile-close" onClick={onClose} aria-label="Close menu"><X size={20} /></button>
        </div>

        <div className="sidebar-label">MENU</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navigation.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}
              title={collapsed ? label : undefined}
            >
              <Icon size={19} strokeWidth={1.9} />
              <span>{label}</span>
              {label === "All accounts" && <Grid2X2 className="nav-trailing" size={14} />}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-label sidebar-label-bottom">PREFERENCES</div>
        <NavLink to="/profile" onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
          <UserRound size={19} strokeWidth={1.9} /><span>Profile</span>
        </NavLink>
        <NavLink to="/settings" onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
          <Settings size={19} strokeWidth={1.9} /><span>Settings</span>
        </NavLink>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><Landmark size={17} /></div>
            <strong>Need a hand?</strong>
            <p>Your account overview, all in one place.</p>
            <NavLink to="/accounts" onClick={onClose}>Explore accounts <ChevronRight size={14} /></NavLink>
          </div>
          <button className="collapse-button" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
            <span>{collapsed ? "Expand sidebar" : "Collapse sidebar"}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
