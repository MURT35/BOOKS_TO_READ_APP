import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import BookCover from "../BookCover.jsx";

export default function CatalogPage() {
  const [books, setBooks] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load(event) {
    event?.preventDefault();
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category.trim()) params.set("category", category.trim());
    try {
      const data = await api(`/api/books?${params.toString()}`);
      setBooks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1>Books on the shelf</h1>
        </div>
      </div>
      <form className="filters" onSubmit={load}>
        <input
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="Search by title"
        />
        <input
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          placeholder="Category"
        />
        <button type="submit">Search</button>
      </form>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="page-note">Loading books…</p>
      ) : books.length === 0 ? (
        <p className="page-note">No books match that search.</p>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <Link className="book-card" key={book.book_id} to={`/books/${book.book_id}`}>
              <BookCover book={book} />
              <div className="book-card-body">
                <span className="category">{book.category}</span>
                <h2>{book.title}</h2>
                <p>{book.description || "No description yet."}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
