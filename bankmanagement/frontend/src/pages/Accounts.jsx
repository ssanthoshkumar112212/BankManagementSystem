import { useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { ArrowDownToLine, Plus, SlidersHorizontal, UsersRound } from "lucide-react";
import AccountTable from "../components/AccountTable.jsx";

export default function Accounts() {
  const { accounts, allAccounts, query, requestDelete } = useOutletContext();
  const [type, setType] = useState("All types");
  const filteredAccounts = useMemo(() => type === "All types"
    ? accounts
    : accounts.filter((account) => String(account.accountType).toLowerCase() === type.toLowerCase()), [accounts, type]);

  function exportCsv() {
    const fields = ["accountId", "accountHolderName", "accountNumber", "accountType", "branchName", "balance", "openingDate"];
    const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [fields.join(","), ...filteredAccounts.map((account) => fields.map((field) => escape(account[field])).join(","))].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "bank-accounts.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-stack">
      <section className="page-title-row">
        <div><span className="eyebrow">ACCOUNT DIRECTORY</span><h2>All accounts</h2><p>Manage and review your bank accounts in one place.</p></div>
        <div className="page-title-actions">
          <button className="button button-secondary" onClick={exportCsv} disabled={!filteredAccounts.length}><ArrowDownToLine size={16} /> Export CSV</button>
          <Link className="button button-primary" to="/accounts/new"><Plus size={17} /> Add account</Link>
        </div>
      </section>
      <section className="panel accounts-panel">
        <div className="accounts-toolbar">
          <div className="toolbar-count"><span className="toolbar-icon"><UsersRound size={17} /></span><div><strong>{filteredAccounts.length} account{filteredAccounts.length === 1 ? "" : "s"}</strong><small>of {allAccounts.length} total</small></div></div>
          <label className="filter-select"><SlidersHorizontal size={15} /><select value={type} onChange={(event) => setType(event.target.value)} aria-label="Filter by account type"><option>All types</option><option>Savings</option><option>Current</option></select></label>
        </div>
        {filteredAccounts.length ? <AccountTable accounts={filteredAccounts} onDelete={requestDelete} /> : (
          <div className="empty-state"><div className="empty-icon"><UsersRound size={22} /></div><h4>{allAccounts.length ? "No matching accounts" : "Your account list is empty"}</h4><p>{allAccounts.length ? "Adjust the account type filter or search for something else." : "Add your first bank account and it will appear here."}</p>{!allAccounts.length && <Link className="button button-primary" to="/accounts/new"><Plus size={16} /> Add account</Link>}</div>
        )}
      </section>
    </div>
  );
}
