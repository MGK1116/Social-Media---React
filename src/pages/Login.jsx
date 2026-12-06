import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Aperture } from "lucide-react";
import Field from "../components/Field.jsx";
import { signin } from "../api";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ login: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const d = await signin(form.login.trim(), form.password);
      setSession(d.token, d.user);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth" onSubmit={submit}>
        <div className="auth-logo"><Aperture size={36} /> Route Posts</div>
        <h1>Log in</h1>
        <Field label="Email or username" name="login" value={form.login} onChange={set} required autoFocus />
        <Field label="Password" type="password" name="password" value={form.password} onChange={set} required />
        {error && <p className="error">{error}</p>}
        <button className="btn full" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
        <hr />
        <Link to="/signup" className="btn btn-green full">Create new account</Link>
      </form>
    </div>
  );
}
