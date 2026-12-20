export default function BookCover({ book, className = "" }) {
  if (!book?.cover) {
    return (
      <div className={`cover-fallback ${className}`.trim()} aria-hidden="true">
        {book?.title?.[0] || "?"}
      </div>
    );
  }

  return (
    <img
      className={`book-cover ${className}`.trim()}
      src={book.cover}
      alt={`Cover of ${book.title}`}
    />
  );
}
