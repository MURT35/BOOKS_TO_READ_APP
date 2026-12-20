import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";

export default function AccountPage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function save(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    const body = { email };
    if (password) body.password = password;
    try {
      const updated = await api(`/api/users/${user.user_id}`, {
        method: "PUT",
        body,
      });
      setUser(updated);
      setPassword("");
      setMessage("Account updated.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeAccount() {
    if (!window.confirm("Delete your account and reading list?")) return;
    try {
      await api(`/api/users/${user.user_id}`, { method: "DELETE" });
      logout();
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="narrow">
      <p className="eyebrow">Account</p>
      <h1>{user.email}</h1>
      <p className="page-note">Role: {user.role}</p>
      <form className="stack" onSubmit={save}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          New password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Leave blank to keep the current password"
            minLength={8}
          />
        </label>
        {error && <p className="error">{error}</p>}
        {message && <p className="ok">{message}</p>}
        <button type="submit">Save changes</button>
      </form>
      <button type="button" className="danger" onClick={removeAccount}>
        Delete account
      </button>
    </section>
  );
}
