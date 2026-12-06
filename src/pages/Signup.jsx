import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Aperture } from "lucide-react";
import Field from "../components/Field.jsx";
import { signup } from "../api";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";


const FIELDS = [
  { name: "name", label: "Full name" },
  { name: "username", label: "Username" },
  { name: "email", label: "Email", type: "email" },
  { name: "password", label: "Password", type: "password" },
  { name: "rePassword", label: "Confirm password", type: "password" },
  { name: "dateOfBirth", label: "Date of birth", type: "date" },
  { name: "gender", label: "Gender", type: "select", options: ["male", "female"] },
];

export default function Signup() {
  const { setSession } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => Object.fromEntries(FIELDS.map((f) => [f.name, f.type === "select" ? f.options[0] : ""])));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.rePassword) return setError("Passwords do not match");
    setBusy(true);
    try {
      const d = await signup(form);
      if (d?.token) {
        setSession(d.token, d.user);
        toast.success("Account created!");
        navigate("/", { replace: true });
      } else {
        toast.success("Account created, please log in");
        navigate("/login", { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth wide" onSubmit={submit}>
        <div className="auth-logo"><Aperture size={36} /> Route Posts</div>
        <h1>Create a new account</h1>
        <div className="grid2">
          {FIELDS.map((f) => <Field key={f.name} {...f} value={form[f.name]} onChange={set} required />)}
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-green full" disabled={busy}>{busy ? "Creating..." : "Sign up"}</button>
        <p className="muted center">Already have an account? <Link to="/login" className="blue">Log in</Link></p>
      </form>
    </div>
  );
}
