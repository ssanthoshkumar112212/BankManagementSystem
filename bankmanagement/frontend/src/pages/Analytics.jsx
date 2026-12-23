import { useMemo } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { ArrowRight, ChartNoAxesCombined, CircleDollarSign, CreditCard, WalletCards } from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import { formatAmount } from "../components/AccountTable.jsx";
import Loading from "../components/Loading.jsx";

const COLORS = ["#3977ee", "#29b99b", "#f0a94f", "#a48be3"];

export default function Analytics() {
  const { allAccounts, loading, loadError, reloadAccounts } = useOutletContext();
  const analysis = useMemo(() => {
    const typeMap = new Map();
    const branchMap = new Map();
    for (const account of allAccounts) {
      const type = account.accountType || "Unspecified";
      const branch = account.branchName || "Unspecified";
      const amount = Number(account.balance) || 0;
      const currentType = typeMap.get(type) || { name: type, accounts: 0, balance: 0 };
      currentType.accounts += 1;
      currentType.balance += amount;
      typeMap.set(type, currentType);
      const currentBranch = branchMap.get(branch) || { name: branch, balance: 0, accounts: 0 };
      currentBranch.balance += amount;
      currentBranch.accounts += 1;
      branchMap.set(branch, currentBranch);
    }
    return {
      byType: [...typeMap.values()],
      byBranch: [...branchMap.values()].sort((a, b) => b.balance - a.balance).slice(0, 8),
      totalBalance: allAccounts.reduce((sum, account) => sum + (Number(account.balance) || 0), 0),
    };
  }, [allAccounts]);

  if (loading && !allAccounts.length) return <Loading label="Loading account analytics..." />;
  if (loadError && !allAccounts.length) return <section className="api-error-card"><div><h2>Analytics unavailable</h2><p>{loadError}</p></div><button className="button button-primary" onClick={reloadAccounts}>Try again</button></section>;

  return (
    <div className="page-stack">
      <section className="page-title-row"><div><span className="eyebrow">DATA & INSIGHTS</span><h2>Analytics</h2><p>Understand your account mix and branch balances.</p></div><div className="analytics-total"><CircleDollarSign size={19} /><div><small>Combined balance</small><strong>{formatAmount(analysis.totalBalance)}</strong></div></div></section>
      {!allAccounts.length ? (
        <section className="panel empty-state analytics-empty"><div className="empty-icon"><ChartNoAxesCombined size={22} /></div><h4>No account data to analyze</h4><p>Charts will appear here when the bank system has accounts.</p><Link className="button button-primary" to="/accounts/new">Add an account <ArrowRight size={15} /></Link></section>
      ) : (
        <>
          <section className="stats-grid analytics-stat-grid">
            <div className="stat-card"><div className="stat-icon stat-icon-blue"><CreditCard size={20} /></div><div className="stat-copy"><p>Total accounts</p><strong>{allAccounts.length}</strong><span className="stat-caption">All account types</span></div></div>
            <div className="stat-card"><div className="stat-icon stat-icon-green"><WalletCards size={20} /></div><div className="stat-copy"><p>Account types</p><strong>{analysis.byType.length}</strong><span className="stat-caption">Represented in your data</span></div></div>
            <div className="stat-card"><div className="stat-icon stat-icon-purple"><ChartNoAxesCombined size={20} /></div><div className="stat-copy"><p>Branches</p><strong>{new Set(allAccounts.map((account) => account.branchName)).size}</strong><span className="stat-caption">With active accounts</span></div></div>
          </section>
          <section className="chart-grid analytics-charts">
            <article className="panel analytics-chart-panel"><div className="panel-heading"><div><h3>Accounts by type</h3><p>Number of accounts and share of the total</p></div></div><div className="analytics-pie">
              <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={analysis.byType} dataKey="accounts" nameKey="name" innerRadius={62} outerRadius={98} paddingAngle={4} stroke="none" label={({ percent }) => `${Math.round(percent * 100)}%`}>{analysis.byType.map((item, index) => <Cell key={item.name} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip formatter={(value, name) => [`${value} account${value === 1 ? "" : "s"}`, name]} /></PieChart></ResponsiveContainer>
            </div><div className="distribution-legend">{analysis.byType.map((item, index) => <div key={item.name}><span><i className="legend-dot" style={{ backgroundColor: COLORS[index % COLORS.length] }} />{item.name}</span><strong>{item.accounts}</strong></div>)}</div></article>
            <article className="panel analytics-chart-panel"><div className="panel-heading"><div><h3>Balance by branch</h3><p>Combined balance for each branch</p></div></div><div className="branch-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={analysis.byBranch} margin={{ top: 8, right: 8, left: 0, bottom: 2 }}><CartesianGrid stroke="#edf1f7" strokeDasharray="4 5" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#8792a5", fontSize: 11 }} interval={0} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#8792a5", fontSize: 11 }} tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value} /><Tooltip formatter={(value) => formatAmount(value)} /><Bar dataKey="balance" name="Balance" fill="#3977ee" radius={[6, 6, 0, 0]} maxBarSize={42} /></BarChart></ResponsiveContainer></div></article>
          </section>
        </>
      )}
    </div>
  );
}
