import { useEffect, useRef } from "react";
import { Bell, LogOut, Menu, Search, X } from "lucide-react";
import { Link } from "react-router-dom";

export default function Navbar({ searchValue, onSearchChange, onMenuClick, onNotificationClick, profileName, profileEmail, onLogout }) {
  const searchRef = useRef(null);

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const initials = (profileName || "Bank Admin").split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <header className="topbar">
      <button className="icon-button menu-button" onClick={onMenuClick} aria-label="Open navigation">
        <Menu size={21} />
      </button>
      <div className="topbar-heading">
        <span className="eyebrow">OVERVIEW</span>
        <h1>Bank Management</h1>
      </div>
      <label className="top-search">
        <Search size={17} />
        <input
          ref={searchRef}
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search accounts..."
          aria-label="Search accounts"
        />
        {searchValue && <button className="search-clear" onClick={() => onSearchChange("")} aria-label="Clear search"><X size={15} /></button>}
        {!searchValue && <kbd>⌘ K</kbd>}
      </label>
      <button className="icon-button notification-button" onClick={onNotificationClick} aria-label="Notifications" title="Notifications">
        <Bell size={20} /><span className="notification-dot" />
      </button>
      <Link to="/profile" className="profile-chip" aria-label="Open admin profile">
        <div className="avatar">{initials}</div>
        <div className="profile-copy"><strong>{profileName || "Bank Admin"}</strong><span>{profileEmail || "Administrator"}</span></div>
      </Link>
      <button className="icon-button logout-button" onClick={onLogout} aria-label="Log out" title="Log out">
        <LogOut size={18} />
      </button>
    </header>
  );
}
