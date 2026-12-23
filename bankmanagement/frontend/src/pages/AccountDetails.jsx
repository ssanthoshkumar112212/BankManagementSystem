import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, CreditCard, Landmark, MapPin, Pencil, Trash2, UserRound, Wallet } from "lucide-react";
import Loading from "../components/Loading.jsx";
import { formatAmount, formatDate } from "../components/AccountTable.jsx";
import accountService from "../services/accountService.js";
import { getApiErrorMessage } from "../services/api.js";

export default function AccountDetails() {
  const { id } = useParams();
  const { accounts, requestDelete } = useOutletContext();
  const [account, setAccount] = useState(() => accounts.find((item) => String(item.accountId) === id) || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);
    accountService.getById(id)
      .then((data) => { if (active) setAccount(data); })
      .catch((requestError) => { if (active) setError(getApiErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <Loading label="Loading account details..." />;
  if (error || !account) return <section className="api-error-card"><div><h2>Account unavailable</h2><p>{error || "This account could not be found."}</p></div><Link className="button button-secondary" to="/accounts">Back to accounts</Link></section>;

  const details = [
    { label: "Account holder", value: account.accountHolderName, icon: UserRound },
    { label: "Account number", value: account.accountNumber, icon: CreditCard },
    { label: "Account type", value: account.accountType, icon: Wallet },
    { label: "Branch", value: account.branchName, icon: MapPin },
    { label: "Opening date", value: formatDate(account.openingDate), icon: CalendarDays },
    { label: "Account ID", value: `#${account.accountId}`, icon: Landmark },
  ];

  return (
    <div className="page-stack details-page">
      <Link to="/accounts" className="back-link"><ArrowLeft size={16} /> Back to accounts</Link>
      <section className="details-hero">
        <div className="details-hero-top">
          <div className="details-avatar">{String(account.accountHolderName || "?").trim().charAt(0).toUpperCase()}</div>
          <span className={`account-type type-${String(account.accountType || "").toLowerCase()}`}>{account.accountType}</span>
        </div>
        <h2>{account.accountHolderName}</h2>
        <p>Account #{account.accountId} <span>·</span> {account.branchName} branch</p>
        <div className="details-balance-label">CURRENT BALANCE</div>
        <div className="details-balance">{formatAmount(account.balance)}</div>
        <div className="details-hero-actions">
          <Link className="button button-primary" to={`/accounts/${account.accountId}/edit`}><Pencil size={16} /> Edit account</Link>
          <button className="button button-danger-soft" onClick={() => { requestDelete(account); navigate("/accounts"); }}><Trash2 size={16} /> Delete</button>
        </div>
      </section>
      <section className="panel details-info-panel">
        <div className="panel-heading"><div><h3>Account information</h3><p>Details recorded for this account</p></div></div>
        <div className="detail-grid">{details.map(({ label, value, icon: Icon }) => <div className="detail-item" key={label}><span className="detail-icon"><Icon size={17} /></span><div><small>{label}</small><strong>{value || "—"}</strong></div></div>)}</div>
      </section>
    </div>
  );
}
