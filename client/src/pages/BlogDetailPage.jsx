import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Pencil,
  Share2,
  Trash2,
} from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  canUserModifyBlog,
  estimateReadTime,
  formatDate,
  getCoverUrl,
} from "../utils";
import AuthorAvatar from "../components/AuthorAvatar";
import ReadingProgress from "../components/ReadingProgress";
import StoryCard from "../components/StoryCard";
import ConfirmModal from "../components/ConfirmModal";

export default function BlogDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [targetToDelete, setTargetToDelete] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    let active = true;
    setLoading(true);
    setError("");

    Promise.all([api.getBlog(id), api.getBlogs()])
      .then(([single, all]) => {
        if (!active) return;
        setBlog(single.blog);
        const others = (all.blogs || [])
          .filter((item) => item._id !== id)
          .slice(0, 3);
        setRelated(others);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Story not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast("Link copied to clipboard.", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Could not copy link.", "error");
    }
  };

  const handleDeleteCurrent = async () => {
    if (!targetToDelete) return;
    setDeleting(true);
    try {
      await api.deleteBlog(targetToDelete._id);
      showToast("Story deleted.", "success");
      if (targetToDelete._id === id) {
        navigate("/");
      } else {
        setRelated((prev) => prev.filter((item) => item._id !== targetToDelete._id));
        setConfirmOpen(false);
        setTargetToDelete(null);
      }
    } catch (err) {
      showToast(err.message || "Failed to delete story.", "error");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="container article-skeleton">
        <div className="skeleton skeleton-line-sm" />
        <div className="skeleton skeleton-title-lg" />
        <div className="skeleton skeleton-title-lg short" />
        <div className="skeleton skeleton-hero-cover" />
        <div className="skeleton skeleton-text" />
        <div className="skeleton skeleton-text" />
        <div className="skeleton skeleton-text medium" />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="container state-section">
        <div className="state-card">
          <h3>Story unavailable</h3>
          <p>{error || "We could not find the story you are looking for."}</p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} />
            <span>Back to stories</span>
          </Link>
        </div>
      </div>
    );
  }

  const canModify = canUserModifyBlog(blog, user);
  const paragraphs = (blog.body || "").split(/\n+/).filter((p) => p.trim().length > 0);

  return (
    <>
      <ReadingProgress />

      <article className="article-page">
        <div className="container article-header-wrap">
          <Link to="/" className="back-link">
            <ArrowLeft size={16} />
            <span>All stories</span>
          </Link>

          <div className="article-meta-top">
            <span className="meta-read-time">
              <Calendar size={14} />
              {formatDate(blog.createdAt)}
            </span>
            <span className="meta-dot">•</span>
            <span className="meta-read-time">
              <Clock size={14} />
              {estimateReadTime(blog.body)}
            </span>
          </div>

          <h1 className="article-title">{blog.title}</h1>

          <div className="article-byline">
            <div className="author-chip">
              <AuthorAvatar user={blog.createBy} size={44} />
              <div className="author-stack">
                <span className="author-name author-name-lg">
                  {blog.createBy?.FirstName || "Anonymous"}
                </span>
                <span className="meta-date">Blogyfy Author</span>
              </div>
            </div>

            <div className="article-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleShare}
              >
                {copied ? <Check size={15} /> : <Share2 size={15} />}
                <span>{copied ? "Copied" : "Share"}</span>
              </button>

              {canModify && (
                <>
                  <Link
                    to={`/blog/${blog._id}/edit`}
                    className="btn btn-secondary btn-sm"
                  >
                    <Pencil size={15} />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => {
                      setTargetToDelete(blog);
                      setConfirmOpen(true);
                    }}
                  >
                    <Trash2 size={15} />
                    <span>Delete</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="container article-cover-wrap">
          <img
            src={getCoverUrl(blog)}
            alt={blog.title}
            className="article-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/images/default.png";
            }}
          />
        </div>

        <div className="container article-body-wrap">
          <div className="article-prose">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="author-bio-card">
            <AuthorAvatar user={blog.createBy} size={56} />
            <div>
              <p className="author-bio-label">Written by</p>
              <h3 className="author-bio-name">
                {blog.createBy?.FirstName || "Anonymous"}
              </h3>
              <p className="author-bio-text">
                Sharing thoughtful stories and ideas with readers on Blogyfy.
              </p>
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="related-section">
          <div className="container">
            <div className="section-heading">
              <h2>More stories to explore</h2>
              <Link to="/" className="text-link">
                View all
              </Link>
            </div>
            <div className="stories-grid">
              {related.map((item) => (
                <StoryCard
                  key={item._id}
                  blog={item}
                  currentUser={user}
                  onDelete={(story) => {
                    setTargetToDelete(story);
                    setConfirmOpen(true);
                  }}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Delete this story?"
        message={
          targetToDelete
            ? `“${targetToDelete.title}” will be permanently removed. This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete story"
        loading={deleting}
        onConfirm={handleDeleteCurrent}
        onCancel={() => {
          setConfirmOpen(false);
          setTargetToDelete(null);
        }}
      />
    </>
  );
}
