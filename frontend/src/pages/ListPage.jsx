import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import BookCover from "../BookCover.jsx";

export default function ListPage() {
  const [status, setStatus] = useState("");
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");

  async function load(nextStatus = status) {
    setError("");
    const params = new URLSearchParams();
    if (nextStatus) params.set("status", nextStatus);
    try {
      setBooks(await api(`/api/reading?${params.toString()}`));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load("");
  }, []);

  async function changeStatus(bookId, nextStatus) {
    try {
      await api(`/api/reading/${bookId}`, {
        method: "PUT",
        body: { status: nextStatus },
      });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(bookId) {
    try {
      await api(`/api/reading/${bookId}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">Your reading</p>
          <h1>My list</h1>
        </div>
        <div className="tabs">
          {[
            ["", "All"],
            ["want-to-read", "Want to read"],
            ["read", "Read"],
          ].map(([value, label]) => (
            <button
              key={label}
              type="button"
              className={status === value ? "tab active" : "tab"}
              onClick={() => {
                setStatus(value);
                load(value);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {books.length === 0 ? (
        <p className="page-note">Nothing here yet. Add a book from the catalog.</p>
      ) : (
        <ul className="list">
          {books.map((book) => (
            <li key={book.book_id}>
              <div className="list-book">
                <BookCover book={book} className="list-cover" />
                <div>
                  <Link to={`/books/${book.book_id}`}>{book.title}</Link>
                  <span>{book.category}</span>
                </div>
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() =>
                    changeStatus(book.book_id, book.status === "read" ? "want-to-read" : "read")
                  }
                >
                  {book.status === "read" ? "Move to want to read" : "Mark as read"}
                </button>
                <button type="button" className="ghost" onClick={() => remove(book.book_id)}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
