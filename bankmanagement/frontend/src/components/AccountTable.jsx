import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Eye, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

const dateFormatter = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function formatAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00";
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

export default function AccountTable({ accounts, onDelete, compact = false }) {
  const [sort, setSort] = useState({ field: "accountId", direction: "desc" });
  const [page, setPage] = useState(1);
  const pageSize = compact ? 5 : 8;

  useEffect(() => {
    setPage(1);
  }, [accounts]);

  const sortedAccounts = useMemo(() => [...accounts].sort((a, b) => {
    const left = a[sort.field] ?? "";
    const right = b[sort.field] ?? "";
    const result = typeof left === "number" || typeof right === "number"
      ? Number(left) - Number(right)
      : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: "base" });
    return sort.direction === "asc" ? result : -result;
  }), [accounts, sort]);

  const totalPages = Math.max(1, Math.ceil(sortedAccounts.length / pageSize));
  const visibleAccounts = sortedAccounts.slice((page - 1) * pageSize, page * pageSize);

  function changeSort(field) {
    setPage(1);
    setSort((current) => ({
      field,
      direction: current.field === field && current.direction === "asc" ? "desc" : "asc",
    }));
  }

  function sortIcon(field) {
    if (sort.field !== field) return <ArrowUpDown size={13} />;
    return sort.direction === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />;
  }

  const headers = [
    ["accountId", "Account ID"],
    ["accountHolderName", "Account holder"],
    ["accountNumber", "Account number"],
    ["accountType", "Type"],
    ["branchName", "Branch"],
    ["balance", "Balance"],
    ["openingDate", "Opening date"],
  ];

  return (
    <>
      <div className="table-scroll">
        <table className="accounts-table">
          <thead>
            <tr>
              {headers.map(([field, label]) => (
                <th key={field}>
                  <button className="sort-button" onClick={() => changeSort(field)}>
                    {label}{sortIcon(field)}
                  </button>
                </th>
              ))}
              <th className="actions-heading">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleAccounts.map((account) => (
              <tr key={account.accountId}>
                <td className="account-id">#{account.accountId}</td>
                <td><div className="holder-cell"><span className="holder-avatar">{String(account.accountHolderName || "?").trim().charAt(0).toUpperCase()}</span><strong>{account.accountHolderName}</strong></div></td>
                <td className="number-cell">{account.accountNumber}</td>
                <td><span className={`account-type type-${String(account.accountType || "").toLowerCase()}`}>{account.accountType}</span></td>
                <td>{account.branchName}</td>
                <td className="balance-cell">{formatAmount(account.balance)}</td>
                <td className="date-cell">{formatDate(account.openingDate)}</td>
                <td>
                  <div className="row-actions">
                    <Link className="row-action" to={`/accounts/${account.accountId}`} aria-label={`View account ${account.accountId}`} title="View"><Eye size={16} /></Link>
                    <Link className="row-action" to={`/accounts/${account.accountId}/edit`} aria-label={`Edit account ${account.accountId}`} title="Edit"><Pencil size={15} /></Link>
                    <button className="row-action row-action-delete" onClick={() => onDelete(account)} aria-label={`Delete account ${account.accountId}`} title="Delete"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {accounts.length > pageSize && (
        <div className="table-pagination">
          <span>Showing {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, accounts.length)} of {accounts.length} accounts</span>
          <div>
            <button className="pagination-button" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span className="page-number">{page} / {totalPages}</span>
            <button className="pagination-button" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      )}
    </>
  );
}
