import { useMemo } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, CircleDollarSign, CreditCard,
  Plus, Sparkles, WalletCards,
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import StatCard from "../components/StatCard.jsx";
import AccountTable, { formatAmount } from "../components/AccountTable.jsx";

const CHART_COLORS = ["#3977ee", "#27b99a", "#f0a94f", "#9d7bea"];

function getAccountStats(accounts) {
  return accounts.reduce((stats, account) => {
    const type = String(account.accountType || "").toLowerCase();
    stats.balance += Number(account.balance) || 0;
    if (type === "savings") stats.savings += 1;
    else if (type === "current") stats.current += 1;
    else stats.other += 1;
    return stats;
  }, { balance: 0, savings: 0, current: 0, other: 0 });
}

function makeBalanceSeries(accounts) {
  const grouped = new Map();
  accounts.forEach((account) => {
    if (!account.openingDate) return;
    const month = String(account.openingDate).slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) return;
    grouped.set(month, (grouped.get(month) || 0) + (Number(account.balance) || 0));
  });
  return [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, balance]) => ({
      month: new Date(`${month}-01T00:00:00`).toLocaleDateString("en", { month: "short", year: "2-digit" }),
      balance: Number(balance.toFixed(2)),
    }));
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="chart-tooltip"><strong>{label}</strong><span>{formatAmount(payload[0].value)}</span></div>;
}

export default function Dashboard() {
  const { accounts, allAccounts, loading, query, requestDelete, admin } = useOutletContext();
  const stats = useMemo(() => getAccountStats(allAccounts), [allAccounts]);
  const balanceSeries = useMemo(() => makeBalanceSeries(allAccounts), [allAccounts]);
  const distribution = useMemo(() => [
    { name: "Savings", value: stats.savings },
    { name: "Current", value: stats.current },
    ...(stats.other ? [{ name: "Other", value: stats.other }] : []),
  ].filter((item) => item.value > 0), [stats]);
  const recentAccounts = useMemo(() => [...accounts]
    .sort((a, b) => Number(b.accountId) - Number(a.accountId))
    .slice(0, 5), [accounts]);

  return (
    <div className="dashboard-page">
      <section className="welcome-row">
        <div>
          <div className="welcome-kicker"><Sparkles size={15} /> YOUR BANKING AT A GLANCE</div>
          <h2>Good day, <span>{admin.name || "Bank Admin"}</span></h2>
          <p className="welcome-admin-email">{admin.email}</p>
          <p>Here’s what’s happening with your accounts today.</p>
        </div>
        <Link className="button button-primary" to="/accounts/new"><Plus size={17} /> Add new account</Link>
      </section>

      <section className="stats-grid" aria-label="Account summary">
        <StatCard title="Total accounts" value={allAccounts.length.toLocaleString()} caption="Across all branches" icon={CreditCard} tone="blue" />
        <StatCard title="Savings accounts" value={stats.savings.toLocaleString()} caption="Personal savings" icon={WalletCards} tone="green" />
        <StatCard title="Current accounts" value={stats.current.toLocaleString()} caption="Everyday banking" icon={ArrowUpRight} tone="purple" />
        <StatCard title="Total bank balance" value={formatAmount(stats.balance)} caption="Combined account balance" icon={CircleDollarSign} tone="orange" />
      </section>

      <section className="chart-grid">
        <article className="panel balance-panel">
          <div className="panel-heading">
            <div><h3>Balance overview</h3><p>Account balances grouped by opening month</p></div>
            <span className="panel-icon"><ArrowUpRight size={17} /></span>
          </div>
          <div className="balance-chart">
            {balanceSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={balanceSeries} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                  <defs><linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3977ee" stopOpacity={0.2} /><stop offset="95%" stopColor="#3977ee" stopOpacity={0.01} /></linearGradient></defs>
                  <CartesianGrid stroke="#edf1f7" strokeDasharray="4 5" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8792a5", fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8792a5", fontSize: 11 }} tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="balance" stroke="#3977ee" strokeWidth={2.5} fill="url(#balanceFill)" activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <div className="chart-empty"><span>No opening-date data yet</span><small>Add accounts to see the balance overview.</small></div>}
          </div>
          <div className="chart-footnote"><span><i className="legend-dot legend-blue" />Balance by opening month</span><strong>{formatAmount(stats.balance)} total</strong></div>
        </article>

        <article className="panel distribution-panel">
          <div className="panel-heading">
            <div><h3>Account distribution</h3><p>Accounts by type</p></div>
            <span className="panel-icon panel-icon-green"><WalletCards size={17} /></span>
          </div>
          <div className="donut-wrap">
            {distribution.length ? (
              <>
                <ResponsiveContainer width="100%" height={194}>
                  <PieChart>
                    <Pie data={distribution} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={4} stroke="none">
                      {distribution.map((item, index) => <Cell key={item.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value, name) => [`${value} account${value === 1 ? "" : "s"}`, name]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center"><strong>{allAccounts.length}</strong><span>Accounts</span></div>
              </>
            ) : <div className="chart-empty"><span>No accounts yet</span><small>Create an account to see its type distribution.</small></div>}
          </div>
          <div className="distribution-legend">
            {distribution.map((item, index) => <div key={item.name}><span><i className="legend-dot" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />{item.name}</span><strong>{item.value}</strong></div>)}
          </div>
        </article>
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading recent-heading">
          <div><h3>{query ? "Matching accounts" : "Recent accounts"}</h3><p>{query ? `${accounts.length} result${accounts.length === 1 ? "" : "s"} for “${query}”` : "A quick look at your latest accounts"}</p></div>
          <Link className="text-link" to="/accounts">View all accounts <ArrowRight size={15} /></Link>
        </div>
        {recentAccounts.length ? <AccountTable accounts={recentAccounts} onDelete={requestDelete} compact /> : (
          <div className="empty-state"><div className="empty-icon"><CreditCard size={22} /></div><h4>{allAccounts.length && query ? "No accounts match your search" : "No accounts to show"}</h4><p>{allAccounts.length && query ? "Try another name, number, branch, or account type." : "Create your first bank account to get started."}</p>{!allAccounts.length && <Link className="button button-primary" to="/accounts/new"><Plus size={16} /> Create an account</Link>}</div>
        )}
        {loading && <span className="visually-hidden">Refreshing account data</span>}
      </section>
      <p className="dashboard-footnote">All figures are calculated from the account data currently stored in your bank system.</p>
    </div>
  );
}
