import { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Navbar from "./components/Navbar.jsx";
import Notification from "./components/Notification.jsx";
import ConfirmDialog from "./components/ConfirmDialog.jsx";
import accountService from "./services/accountService.js";
import adminService from "./services/adminService.js";
import { getApiErrorMessage } from "./services/api.js";
import { clearAuth, getAuthAdmin, saveAuthAdmin } from "./services/auth.js";

export default function App() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [notification, setNotification] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("mbank-theme") || "light");
  const [admin, setAdmin] = useState(() => getAuthAdmin() || { name: "Bank Admin", email: "" });
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem("mbank-theme", theme);
  }, [theme]);

  const reloadAccounts = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setAccounts(await accountService.getAll());
    } catch (error) {
      const message = error.response || error.code
        ? getApiErrorMessage(error)
        : error.message || "The server returned an unexpected accounts response.";
      setLoadError(message);
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reloadAccounts();
  }, [reloadAccounts]);

  useEffect(() => {
    let active = true;
    adminService.getProfile()
      .then((profile) => {
        if (!active) return;
        setAdmin(profile);
        saveAuthAdmin(profile);
      })
      .catch((error) => {
        if (active && error.response?.status !== 401) {
          setNotification({ message: getApiErrorMessage(error), type: "error", id: Date.now() });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!notification) return undefined;
    const timer = window.setTimeout(() => setNotification(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notification]);

  const visibleAccounts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return accounts;
    return accounts.filter((account) => [
      account.accountHolderName,
      account.accountNumber,
      account.accountType,
      account.branchName,
      account.accountId,
    ].some((value) => String(value ?? "").toLowerCase().includes(normalizedQuery)));
  }, [accounts, query]);

  function notify(message, type = "success") {
    setNotification({ message, type, id: Date.now() });
  }

  function logout() {
    clearAuth();
    navigate("/login", { replace: true });
  }

  async function confirmDelete() {
    if (!accountToDelete) return;
    setDeleting(true);
    try {
      await accountService.remove(accountToDelete.accountId);
      setAccountToDelete(null);
      notify("Account deleted successfully.");
      await reloadAccounts();
    } catch (error) {
      notify(getApiErrorMessage(error), "error");
    } finally {
      setDeleting(false);
    }
  }

  const outletContext = {
    accounts: visibleAccounts,
    allAccounts: accounts,
    loading,
    loadError,
    reloadAccounts,
    query,
    notify,
    requestDelete: setAccountToDelete,
    theme,
    setTheme,
    admin,
    setAdmin: (updatedAdmin) => {
      setAdmin(updatedAdmin);
      saveAuthAdmin(updatedAdmin);
    },
  };

  return (
    <div className={`app-shell ${theme === "dark" ? "theme-dark" : ""}`}>
      <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <div className="main-shell">
        <Navbar
          searchValue={query}
          onSearchChange={setQuery}
          onMenuClick={() => setMobileMenuOpen(true)}
          onNotificationClick={() => notify("You’re all caught up. There are no new notifications.", "info")}
          profileName={admin.name || "Bank Admin"}
          profileEmail={admin.email}
          onLogout={logout}
        />
        <main className="page-content">
          {loadError && accounts.length === 0 && (
            <section className="api-error-card">
              <div><h2>Couldn’t load your accounts</h2><p>{loadError}</p></div>
              <button className="button button-primary" onClick={reloadAccounts}>Try again</button>
            </section>
          )}
          {loading && accounts.length === 0 && !loadError && (
            <div className="loading-inline"><span className="spinner" /> Loading account data…</div>
          )}
          <Outlet context={outletContext} />
        </main>
      </div>
      <Notification notification={notification} onDismiss={() => setNotification(null)} />
      <ConfirmDialog
        open={Boolean(accountToDelete)}
        account={accountToDelete}
        busy={deleting}
        onCancel={() => setAccountToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
