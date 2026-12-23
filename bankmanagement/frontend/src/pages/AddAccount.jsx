import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { ArrowLeft, Landmark } from "lucide-react";
import AccountForm from "../components/AccountForm.jsx";
import { getApiErrorMessage } from "../services/api.js";
import accountService from "../services/accountService.js";

export default function AddAccount() {
  const [submitting, setSubmitting] = useState(false);
  const { notify, reloadAccounts } = useOutletContext();
  const navigate = useNavigate();

  async function createAccount(account) {
    setSubmitting(true);
    try {
      await accountService.create(account);
      await reloadAccounts();
      notify("New bank account created successfully.");
      navigate("/accounts");
    } catch (error) {
      notify(getApiErrorMessage(error), "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-stack form-page">
      <Link to="/accounts" className="back-link"><ArrowLeft size={16} /> Back to accounts</Link>
      <section className="page-title-row"><div><span className="eyebrow">ACCOUNT DIRECTORY</span><h2>Create an account</h2><p>Add a new account to your bank management system.</p></div><div className="form-page-mark"><Landmark size={25} /></div></section>
      <section className="panel form-panel"><AccountForm onSubmit={createAccount} submitting={submitting} mode="create" /></section>
      <p className="form-security-note">Account information is saved to your connected bank management system.</p>
    </div>
  );
}
