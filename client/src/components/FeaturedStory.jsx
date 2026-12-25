import { Link } from "react-router-dom";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import {
  createExcerpt,
  estimateReadTime,
  formatDate,
  getCoverUrl,
} from "../utils";
import AuthorAvatar from "./AuthorAvatar";

export default function FeaturedStory({ blog }) {
  if (!blog) return null;

  return (
    <article className="featured-card">
      <Link to={`/blog/${blog._id}`} className="featured-media">
        <img
          src={getCoverUrl(blog)}
          alt={blog.title}
          className="featured-image"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/images/default.png";
          }}
        />
      </Link>

      <div className="featured-content">
        <div className="featured-eyebrow">
          <span className="badge badge-accent">
            <Sparkles size={12} />
            Featured
          </span>
          <span className="meta-dot">•</span>
          <span className="meta-read-time">
            <Clock size={13} />
            {estimateReadTime(blog.body)}
          </span>
        </div>

        <Link to={`/blog/${blog._id}`} className="featured-title-link">
          <h2 className="featured-title">{blog.title}</h2>
        </Link>

        <p className="featured-excerpt">{createExcerpt(blog.body, 220)}</p>

        <div className="featured-footer">
          <div className="author-chip">
            <AuthorAvatar user={blog.createBy} size={36} />
            <div className="author-stack">
              <span className="author-name">
                {blog.createBy?.FirstName || "Anonymous"}
              </span>
              <span className="meta-date">{formatDate(blog.createdAt)}</span>
            </div>
          </div>

          <Link to={`/blog/${blog._id}`} className="read-more-link">
            <span>Read story</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
