import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import CatalogPage from "./pages/CatalogPage.jsx";
import BookPage from "./pages/BookPage.jsx";
import SuggestionsPage from "./pages/SuggestionsPage.jsx";
import ListPage from "./pages/ListPage.jsx";
import AccountPage from "./pages/AccountPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";

function Guard({ children, admin = false }) {
  const { user, ready } = useAuth();
  if (!ready) return <p className="page-note">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}

function Shell({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="app">
      <header className="topbar">
        <NavLink to="/" className="brand">
          Books to Read
        </NavLink>
        <nav>
          <NavLink to="/">Catalog</NavLink>
          <NavLink to="/suggestions">Suggestions</NavLink>
          <NavLink to="/list">My list</NavLink>
          <NavLink to="/account">Account</NavLink>
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="who">
          <span>{user?.email}</span>
          <button type="button" className="ghost" onClick={logout}>
            Log out
          </button>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}

export default function App() {
  const { user, ready } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={ready && user ? <Navigate to="/" replace /> : <AuthPage mode="login" />}
      />
      <Route
        path="/register"
        element={ready && user ? <Navigate to="/" replace /> : <AuthPage mode="register" />}
      />
      <Route
        path="/"
        element={
          <Guard>
            <Shell>
              <CatalogPage />
            </Shell>
          </Guard>
        }
      />
      <Route
        path="/books/:id"
        element={
          <Guard>
            <Shell>
              <BookPage />
            </Shell>
          </Guard>
        }
      />
      <Route
        path="/suggestions"
        element={
          <Guard>
            <Shell>
              <SuggestionsPage />
            </Shell>
          </Guard>
        }
      />
      <Route
        path="/list"
        element={
          <Guard>
            <Shell>
              <ListPage />
            </Shell>
          </Guard>
        }
      />
      <Route
        path="/account"
        element={
          <Guard>
            <Shell>
              <AccountPage />
            </Shell>
          </Guard>
        }
      />
      <Route
        path="/admin"
        element={
          <Guard admin>
            <Shell>
              <AdminPage />
            </Shell>
          </Guard>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
