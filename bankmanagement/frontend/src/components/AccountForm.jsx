import { useState } from "react";
import { ArrowLeft, Landmark, Save } from "lucide-react";
import { Link } from "react-router-dom";

const emptyValues = {
  accountHolderName: "",
  accountNumber: "",
  accountType: "Savings",
  branchName: "",
  balance: "",
  openingDate: "",
};

export default function AccountForm({ initialValues, onSubmit, submitting, mode = "create" }) {
  const [values, setValues] = useState(() => ({ ...emptyValues, ...initialValues }));
  const [errors, setErrors] = useState({});
  const isEditing = mode === "edit";

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const next = {};
    if (!values.accountHolderName.trim()) next.accountHolderName = "Enter the account holder's full name.";
    if (!values.accountNumber.trim()) next.accountNumber = "Enter an account number.";
    if (!values.accountType) next.accountType = "Choose an account type.";
    if (!values.branchName.trim()) next.branchName = "Enter a branch name.";
    if (values.balance === "" || values.balance === null) next.balance = "Enter an opening balance.";
    else if (!Number.isFinite(Number(values.balance)) || Number(values.balance) < 0) next.balance = "Balance must be a non-negative number.";
    if (!values.openingDate) next.openingDate = "Choose an opening date.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function submit(event) {
    event.preventDefault();
    if (!validate()) return;
    onSubmit({
      accountHolderName: values.accountHolderName.trim(),
      accountNumber: values.accountNumber.trim(),
      accountType: values.accountType,
      branchName: values.branchName.trim(),
      balance: Number(values.balance),
      openingDate: values.openingDate,
    });
  }

  return (
    <form className="account-form" onSubmit={submit} noValidate>
      <div className="form-section-heading">
        <div className="form-section-icon"><Landmark size={19} /></div>
        <div><h2>Account information</h2><p>Enter the account details below. All fields are required.</p></div>
      </div>
      <div className="form-grid">
        <label className="form-field">
          <span>Account holder name <b>*</b></span>
          <input name="accountHolderName" value={values.accountHolderName} onChange={updateField} placeholder="e.g. Jordan Lee" autoComplete="name" aria-invalid={Boolean(errors.accountHolderName)} />
          {errors.accountHolderName && <small className="field-error">{errors.accountHolderName}</small>}
        </label>
        <label className="form-field">
          <span>Account number <b>*</b></span>
          <input name="accountNumber" value={values.accountNumber} onChange={updateField} placeholder="Enter account number" inputMode="numeric" aria-invalid={Boolean(errors.accountNumber)} />
          {errors.accountNumber && <small className="field-error">{errors.accountNumber}</small>}
        </label>
        <label className="form-field">
          <span>Account type <b>*</b></span>
          <select name="accountType" value={values.accountType} onChange={updateField} aria-invalid={Boolean(errors.accountType)}>
            <option value="Savings">Savings</option>
            <option value="Current">Current</option>
          </select>
          {errors.accountType && <small className="field-error">{errors.accountType}</small>}
        </label>
        <label className="form-field">
          <span>Branch name <b>*</b></span>
          <input name="branchName" value={values.branchName} onChange={updateField} placeholder="e.g. Downtown branch" aria-invalid={Boolean(errors.branchName)} />
          {errors.branchName && <small className="field-error">{errors.branchName}</small>}
        </label>
        <label className="form-field">
          <span>Opening balance <b>*</b></span>
          <input name="balance" type="number" min="0" step="0.01" value={values.balance} onChange={updateField} placeholder="0.00" aria-invalid={Boolean(errors.balance)} />
          {errors.balance && <small className="field-error">{errors.balance}</small>}
        </label>
        <label className="form-field">
          <span>Opening date <b>*</b></span>
          <input name="openingDate" type="date" value={values.openingDate} onChange={updateField} aria-invalid={Boolean(errors.openingDate)} />
          {errors.openingDate && <small className="field-error">{errors.openingDate}</small>}
        </label>
      </div>
      <div className="form-footer">
        <Link className="button button-secondary" to="/accounts"><ArrowLeft size={16} /> Cancel</Link>
        <button className="button button-primary" type="submit" disabled={submitting}>
          <Save size={16} />{submitting ? "Saving..." : isEditing ? "Save changes" : "Create account"}
        </button>
      </div>
    </form>
  );
}
