import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Feather,
  Moon,
  Sun,
  PenLine,
  LogOut,
  BookOpen,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import AuthorAvatar from "./AuthorAvatar";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      showToast("You have been signed out.", "info");
      navigate("/");
    } catch {
      showToast("Could not sign out. Please try again.", "error");
    }
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label="Blogyfy home">
          <span className="brand-mark">
            <Feather size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-name">Blogyfy</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <Link
            to="/"
            className={`nav-link ${location.pathname === "/" && !location.search.includes("mine=1") ? "active" : ""}`}
          >
            Stories
          </Link>
          {user && (
            <Link
              to="/?mine=1"
              className={`nav-link ${location.search.includes("mine=1") ? "active" : ""}`}
            >
              My Stories
            </Link>
          )}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <>
              <Link to="/write" className="btn btn-primary btn-sm nav-write-btn">
                <PenLine size={15} />
                <span>Write</span>
              </Link>

              <div className="user-menu" ref={dropdownRef}>
                <button
                  type="button"
                  className="user-menu-trigger"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <AuthorAvatar user={user} size={30} />
                  <span className="user-menu-name">{user.FirstName}</span>
                  <ChevronDown
                    size={15}
                    className={`chevron ${menuOpen ? "open" : ""}`}
                  />
                </button>

                {menuOpen && (
                  <div className="dropdown-panel" role="menu">
                    <div className="dropdown-header">
                      <p className="dropdown-name">{user.FirstName}</p>
                      <p className="dropdown-email">{user.Email}</p>
                    </div>
                    <div className="dropdown-divider" />
                    <Link to="/write" className="dropdown-item" role="menuitem">
                      <PenLine size={15} />
                      <span>Write a story</span>
                    </Link>
                    <Link to="/?mine=1" className="dropdown-item" role="menuitem">
                      <BookOpen size={15} />
                      <span>My stories</span>
                    </Link>
                    <div className="dropdown-divider" />
                    <button
                      type="button"
                      className="dropdown-item dropdown-item-danger"
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      <LogOut size={15} />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="auth-buttons">
              <Link to="/signin" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Get started
              </Link>
            </div>
          )}

          <button
            type="button"
            className="icon-btn mobile-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <Link to="/" className="mobile-link">
            Stories
          </Link>
          {user ? (
            <>
              <Link to="/?mine=1" className="mobile-link">
                My Stories
              </Link>
              <Link to="/write" className="mobile-link">
                Write a story
              </Link>
              <button
                type="button"
                className="mobile-link mobile-link-danger"
                onClick={handleLogout}
              >
                Sign out ({user.FirstName})
              </button>
            </>
          ) : (
            <>
              <Link to="/signin" className="mobile-link">
                Sign in
              </Link>
              <Link to="/signup" className="btn btn-primary btn-block">
                Get started
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
