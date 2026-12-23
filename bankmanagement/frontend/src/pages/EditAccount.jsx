import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { ArrowLeft, Landmark } from "lucide-react";
import AccountForm from "../components/AccountForm.jsx";
import Loading from "../components/Loading.jsx";
import accountService from "../services/accountService.js";
import { getApiErrorMessage } from "../services/api.js";

export default function EditAccount() {
  const { id } = useParams();
  const { notify, reloadAccounts } = useOutletContext();
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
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

  async function updateAccount(values) {
    setSubmitting(true);
    try {
      await accountService.update(id, values);
      await reloadAccounts();
      notify("Account changes saved successfully.");
      navigate(`/accounts/${id}`);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Loading label="Loading account details..." />;
  if (error || !account) return <section className="api-error-card"><div><h2>Account unavailable</h2><p>{error || "This account could not be found."}</p></div><Link className="button button-secondary" to="/accounts">Back to accounts</Link></section>;

  return (
    <div className="page-stack form-page">
      <Link to={`/accounts/${id}`} className="back-link"><ArrowLeft size={16} /> Back to account details</Link>
      <section className="page-title-row"><div><span className="eyebrow">ACCOUNT #{account.accountId}</span><h2>Edit account</h2><p>Update account information for {account.accountHolderName}.</p></div><div className="form-page-mark"><Landmark size={25} /></div></section>
      <section className="panel form-panel"><AccountForm initialValues={account} onSubmit={updateAccount} submitting={submitting} mode="edit" /></section>
      <p className="form-security-note">Changes are saved to the connected bank management system.</p>
    </div>
  );
}
