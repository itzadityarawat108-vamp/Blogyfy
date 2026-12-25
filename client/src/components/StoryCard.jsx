import { Link } from "react-router-dom";
import { Clock, Pencil, Trash2 } from "lucide-react";
import {
  canUserModifyBlog,
  createExcerpt,
  estimateReadTime,
  formatRelativeDate,
  getCoverUrl,
} from "../utils";
import AuthorAvatar from "./AuthorAvatar";

export default function StoryCard({ blog, currentUser, onDelete }) {
  const canModify = canUserModifyBlog(blog, currentUser);

  return (
    <article className="story-card">
      <Link to={`/blog/${blog._id}`} className="story-card-image-link">
        <img
          src={getCoverUrl(blog)}
          alt={blog.title}
          className="story-card-image"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/images/default.png";
          }}
        />
      </Link>

      <div className="story-card-body">
        <div className="story-card-meta-top">
          <span className="meta-date">{formatRelativeDate(blog.createdAt)}</span>
          <span className="meta-dot">•</span>
          <span className="meta-read-time">
            <Clock size={12} />
            {estimateReadTime(blog.body)}
          </span>
        </div>

        <Link to={`/blog/${blog._id}`} className="story-card-title-link">
          <h3 className="story-card-title">{blog.title}</h3>
        </Link>

        <p className="story-card-excerpt">{createExcerpt(blog.body, 128)}</p>

        <div className="story-card-footer">
          <div className="author-chip">
            <AuthorAvatar user={blog.createBy} size={28} />
            <span className="author-name">
              {blog.createBy?.FirstName || "Anonymous"}
            </span>
          </div>

          {canModify && (
            <div className="card-owner-actions">
              <Link
                to={`/blog/${blog._id}/edit`}
                className="icon-action"
                title="Edit story"
                aria-label={`Edit ${blog.title}`}
              >
                <Pencil size={14} />
              </Link>
              <button
                type="button"
                className="icon-action icon-action-danger"
                onClick={() => onDelete(blog)}
                title="Delete story"
                aria-label={`Delete ${blog.title}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
