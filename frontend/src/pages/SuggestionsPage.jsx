import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import BookCover from "../BookCover.jsx";

export default function SuggestionsPage() {
  const [books, setBooks] = useState([]);
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");

  async function load(event) {
    event?.preventDefault();
    setError("");
    const params = new URLSearchParams();
    if (category.trim()) params.set("category", category.trim());
    try {
      setBooks(await api(`/api/books/suggestions?${params.toString()}`));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">Not on your list yet</p>
          <h1>What should you read next?</h1>
        </div>
      </div>
      <form className="filters" onSubmit={load}>
        <input
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          placeholder="Filter by category"
        />
        <button type="submit">Filter</button>
      </form>
      {error && <p className="error">{error}</p>}
      {books.length === 0 && !error ? (
        <p className="page-note">Every book in this view is already on your list.</p>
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
