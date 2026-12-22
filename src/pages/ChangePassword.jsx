import { useState } from "react";
import Field from "../components/Field.jsx";
import { changePassword } from "../api";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function ChangePassword() {
  const { setSession } = useAuth();
  const toast = useToast();
  const empty = { password: "", newPassword: "", confirm: "" };
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.newPassword !== form.confirm) return setError("New passwords do not match");
    if (form.newPassword === form.password) return setError("New password must be different from the current one");
    setBusy(true);
    try {
      const d = await changePassword(form.password, form.newPassword);
      if (d?.token) setSession(d.token); // الـ API بيغيّر التوكن بعد تغيير الباسورد
      toast.success("Password changed successfully");
      setForm(empty);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card auth" style={{ margin: "0 auto" }} onSubmit={submit}>
      <h1>Change password</h1>
      <Field label="Current password" type="password" name="password" value={form.password} onChange={set} required />
      <Field label="New password" type="password" name="newPassword" value={form.newPassword} onChange={set} required />
      <Field label="Confirm new password" type="password" name="confirm" value={form.confirm} onChange={set} required />
      {error && <p className="error">{error}</p>}
      <button className="btn full" disabled={busy}>{busy ? "Saving..." : "Update password"}</button>
    </form>
  );
}
