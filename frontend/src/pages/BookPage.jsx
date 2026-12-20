import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import BookCover from "../BookCover.jsx";

export default function BookPage() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setError("");
    setMessage("");
    Promise.all([api(`/api/books/${id}`), api("/api/reading")])
      .then(([bookData, list]) => {
        setBook(bookData);
        const row = list.find((item) => String(item.book_id) === String(id));
        setStatus(row?.status || "");
      })
      .catch((err) => setError(err.message));
  }, [id]);

  async function saveStatus(nextStatus) {
    setError("");
    setMessage("");
    try {
      await api(`/api/reading/${id}`, {
        method: "PUT",
        body: { status: nextStatus },
      });
      setStatus(nextStatus);
      setMessage(nextStatus === "read" ? "Marked as read." : "Saved to want to read.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeFromList() {
    setError("");
    setMessage("");
    try {
      await api(`/api/reading/${id}`, { method: "DELETE" });
      setStatus("");
      setMessage("Removed from your list.");
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !book) return <p className="error">{error}</p>;
  if (!book) return <p className="page-note">Loading book…</p>;

  return (
    <article className="book-detail">
      <Link to="/" className="back">
        Back to catalog
      </Link>
      <BookCover book={book} className="detail-cover" />
      <div>
        <p className="eyebrow">{book.category}</p>
        <h1>{book.title}</h1>
        <p className="description">{book.description || "No description yet."}</p>
        <div className="actions">
          <button type="button" onClick={() => saveStatus("want-to-read")}>
            Want to read
          </button>
          <button type="button" className="secondary" onClick={() => saveStatus("read")}>
            Mark as read
          </button>
          {status && (
            <button type="button" className="ghost" onClick={removeFromList}>
              Remove from list
            </button>
          )}
        </div>
        {status && <p className="status-line">On your list as {status}.</p>}
        {message && <p className="ok">{message}</p>}
        {error && <p className="error">{error}</p>}
      </div>
    </article>
  );
}
