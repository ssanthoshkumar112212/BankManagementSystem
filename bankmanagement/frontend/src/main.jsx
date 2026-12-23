import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import App from "./App.jsx";
import Loading from "./components/Loading.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import "./styles/global.css";
import "./styles/dashboard.css";
import "./styles/auth.css";

const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Accounts = lazy(() => import("./pages/Accounts.jsx"));
const AddAccount = lazy(() => import("./pages/AddAccount.jsx"));
const EditAccount = lazy(() => import("./pages/EditAccount.jsx"));
const AccountDetails = lazy(() => import("./pages/AccountDetails.jsx"));
const Analytics = lazy(() => import("./pages/Analytics.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<RequireAuth />}>
          <Route element={<App />}>
            <Route index element={<Suspense fallback={<Loading label="Loading dashboard..." />}><Dashboard /></Suspense>} />
            <Route path="dashboard" element={<Suspense fallback={<Loading label="Loading dashboard..." />}><Dashboard /></Suspense>} />
            <Route path="accounts" element={<Suspense fallback={<Loading label="Loading accounts..." />}><Accounts /></Suspense>} />
            <Route path="accounts/new" element={<Suspense fallback={<Loading label="Loading account form..." />}><AddAccount /></Suspense>} />
            <Route path="accounts/:id" element={<Suspense fallback={<Loading label="Loading account details..." />}><AccountDetails /></Suspense>} />
            <Route path="accounts/:id/edit" element={<Suspense fallback={<Loading label="Loading account form..." />}><EditAccount /></Suspense>} />
            <Route path="analytics" element={<Suspense fallback={<Loading label="Loading analytics..." />}><Analytics /></Suspense>} />
            <Route path="settings" element={<Suspense fallback={<Loading label="Loading settings..." />}><Settings /></Suspense>} />
            <Route path="profile" element={<Suspense fallback={<Loading label="Loading profile..." />}><Profile /></Suspense>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
