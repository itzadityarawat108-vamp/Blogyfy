import { Link } from "react-router-dom";
import { Feather } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Link to="/" className="brand">
            <span className="brand-mark brand-mark-sm">
              <Feather size={14} strokeWidth={2.2} />
            </span>
            <span className="brand-name">Blogyfy</span>
          </Link>
          <p className="footer-tagline">
            A calm space for stories, essays, and ideas worth sharing.
          </p>
        </div>

        <div className="footer-links">
          <Link to="/">Stories</Link>
          <Link to="/write">Write</Link>
          <Link to="/signin">Sign in</Link>
          <Link to="/signup">Create account</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} Blogyfy. Crafted for thoughtful reading.</p>
      </div>
    </footer>
  );
}
