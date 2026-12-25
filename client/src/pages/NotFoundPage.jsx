import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="container state-section">
      <div className="state-card">
        <span className="not-found-code">404</span>
        <h3>Page not found</h3>
        <p>The page you are looking for might have been moved or deleted.</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Back to stories</span>
        </Link>
      </div>
    </div>
  );
}
