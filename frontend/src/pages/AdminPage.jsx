import { useEffect, useState } from "react";
import { api } from "../api.js";
import BookCover from "../BookCover.jsx";

const emptyBook = { title: "", category: "", description: "", cover: "" };

export default function AdminPage() {
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookForm, setBookForm] = useState(emptyBook);
  const [editingId, setEditingId] = useState(null);
  const [userForm, setUserForm] = useState({ email: "", password: "", role: "user" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const [bookRows, userRows] = await Promise.all([
      api("/api/books"),
      api("/api/users"),
    ]);
    setBooks(bookRows);
    setUsers(userRows);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function saveBook(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await api(`/api/books/${editingId}`, { method: "PUT", body: bookForm });
        setMessage("Book updated.");
      } else {
        await api("/api/books", { method: "POST", body: bookForm });
        setMessage("Book added.");
      }
      setBookForm(emptyBook);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteBook(id) {
    if (!window.confirm("Delete this book?")) return;
    try {
      await api(`/api/books/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function createUser(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await api("/api/users", { method: "POST", body: userForm });
      setUserForm({ email: "", password: "", role: "user" });
      setMessage("User created.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeRole(user, role) {
    try {
      await api(`/api/users/${user.user_id}`, {
        method: "PUT",
        body: { email: user.email, role },
      });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteUser(id) {
    if (!window.confirm("Delete this user?")) return;
    try {
      await api(`/api/users/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="admin">
      <div className="page-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Catalog and accounts</h1>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}

      <div className="admin-grid">
        <form className="panel stack" onSubmit={saveBook}>
          <h2>{editingId ? "Edit book" : "Add a book"}</h2>
          <label>
            Title
            <input
              value={bookForm.title}
              onChange={(event) => setBookForm({ ...bookForm, title: event.target.value })}
              required
            />
          </label>
          <label>
            Category
            <input
              value={bookForm.category}
              onChange={(event) => setBookForm({ ...bookForm, category: event.target.value })}
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={bookForm.description}
              onChange={(event) =>
                setBookForm({ ...bookForm, description: event.target.value })
              }
              rows="4"
            />
          </label>
          <label>
            Cover path
            <input
              value={bookForm.cover}
              onChange={(event) => setBookForm({ ...bookForm, cover: event.target.value })}
              placeholder="/covers/2.jpg"
            />
          </label>
          <button type="submit">{editingId ? "Save book" : "Add book"}</button>
          {editingId && (
            <button
              type="button"
              className="ghost"
              onClick={() => {
                setEditingId(null);
                setBookForm(emptyBook);
              }}
            >
              Cancel edit
            </button>
          )}
        </form>

        <div className="panel">
          <h2>Books</h2>
          <ul className="list compact">
            {books.map((book) => (
              <li key={book.book_id}>
                <div className="list-book">
                  <BookCover book={book} className="list-cover" />
                  <div>
                    <strong>{book.title}</strong>
                    <span>{book.category}</span>
                  </div>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="ghost"
                    onClick={() => {
                      setEditingId(book.book_id);
                      setBookForm({
                        title: book.title,
                        category: book.category,
                        description: book.description || "",
                        cover: book.cover || "",
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="ghost" onClick={() => deleteBook(book.book_id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="admin-grid">
        <form className="panel stack" onSubmit={createUser}>
          <h2>Add a user</h2>
          <label>
            Email
            <input
              type="email"
              value={userForm.email}
              onChange={(event) => setUserForm({ ...userForm, email: event.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={userForm.password}
              onChange={(event) => setUserForm({ ...userForm, password: event.target.value })}
              minLength={8}
              required
            />
          </label>
          <label>
            Role
            <select
              value={userForm.role}
              onChange={(event) => setUserForm({ ...userForm, role: event.target.value })}
            >
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
          </label>
          <button type="submit">Create user</button>
        </form>

        <div className="panel">
          <h2>Users</h2>
          <ul className="list compact">
            {users.map((user) => (
              <li key={user.user_id}>
                <div>
                  <strong>{user.email}</strong>
                  <span>{user.role}</span>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="ghost"
                    onClick={() =>
                      changeRole(user, user.role === "admin" ? "user" : "admin")
                    }
                  >
                    Make {user.role === "admin" ? "user" : "admin"}
                  </button>
                  <button type="button" className="ghost" onClick={() => deleteUser(user.user_id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
