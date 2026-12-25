import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  PenLine,
  Search,
  X,
} from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import FeaturedStory from "../components/FeaturedStory";
import StoryCard from "../components/StoryCard";
import SkeletonCard, { FeaturedSkeleton } from "../components/SkeletonCard";
import ConfirmModal from "../components/ConfirmModal";

export default function HomePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const showMine = searchParams.get("mine") === "1" && Boolean(user);

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [blogToDelete, setBlogToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadBlogs = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getBlogs();
      setBlogs(data?.blogs || []);
    } catch (err) {
      setError(err.message || "Could not load stories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  const filteredBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return blogs.filter((blog) => {
      if (showMine && String(blog.createBy?._id) !== String(user?._id)) {
        return false;
      }
      if (!q) return true;
      const inTitle = blog.title?.toLowerCase().includes(q);
      const inBody = blog.body?.toLowerCase().includes(q);
      const inAuthor = blog.createBy?.FirstName?.toLowerCase().includes(q);
      return inTitle || inBody || inAuthor;
    });
  }, [blogs, searchQuery, showMine, user]);

  const showFeatured = !showMine && !searchQuery.trim() && filteredBlogs.length > 0;
  const featuredBlog = showFeatured ? filteredBlogs[0] : null;
  const gridBlogs = showFeatured ? filteredBlogs.slice(1) : filteredBlogs;

  const setFilter = (mine) => {
    if (mine) {
      setSearchParams({ mine: "1" });
    } else {
      setSearchParams({});
    }
  };

  const handleConfirmDelete = async () => {
    if (!blogToDelete) return;
    setDeleting(true);
    try {
      await api.deleteBlog(blogToDelete._id);
      setBlogs((prev) => prev.filter((item) => item._id !== blogToDelete._id));
      showToast("Story deleted.", "success");
      setBlogToDelete(null);
    } catch (err) {
      showToast(err.message || "Failed to delete story.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="container hero-inner">
          <span className="hero-eyebrow">Editorial Journal</span>
          <h1 className="hero-title">
            Stories worth <em>slowing down</em> for.
          </h1>
          <p className="hero-subtitle">
            Discover thoughtful perspectives, personal essays, and creative ideas
            from writers in the Blogyfy community.
          </p>
          <div className="hero-actions">
            <Link to={user ? "/write" : "/signup"} className="btn btn-primary btn-lg">
              <PenLine size={18} />
              <span>{user ? "Write a story" : "Start writing"}</span>
            </Link>
            <a href="#stories-feed" className="btn btn-secondary btn-lg">
              <span>Explore stories</span>
              <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </section>

      <section id="stories-feed" className="container feed-section">
        <div className="feed-toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Story filters">
            <button
              type="button"
              role="tab"
              aria-selected={!showMine}
              className={`filter-tab ${!showMine ? "active" : ""}`}
              onClick={() => setFilter(false)}
            >
              All stories
              {!loading && <span className="tab-count">{blogs.length}</span>}
            </button>
            {user && (
              <button
                type="button"
                role="tab"
                aria-selected={showMine}
                className={`filter-tab ${showMine ? "active" : ""}`}
                onClick={() => setFilter(true)}
              >
                My stories
                {!loading && (
                  <span className="tab-count">
                    {
                      blogs.filter(
                        (b) => String(b.createBy?._id) === String(user._id)
                      ).length
                    }
                  </span>
                )}
              </button>
            )}
          </div>

          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, topics, or authors…"
              aria-label="Search stories"
              className="search-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {loading && (
          <div className="feed-content">
            {!showMine && <FeaturedSkeleton />}
            <div className="stories-grid">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="state-card state-error">
            <h3>Could not load stories</h3>
            <p>{error}</p>
            <button type="button" className="btn btn-primary" onClick={loadBlogs}>
              Try again
            </button>
          </div>
        )}

        {!loading && !error && filteredBlogs.length === 0 && (
          <div className="state-card">
            <span className="state-icon">
              <BookOpen size={26} />
            </span>
            <h3>
              {searchQuery
                ? "No matching stories found"
                : showMine
                ? "You haven’t published a story yet"
                : "No stories published yet"}
            </h3>
            <p>
              {searchQuery
                ? "Try searching with different keywords or clear your filter."
                : "Share your first thought, tutorial, or essay with the community."}
            </p>
            {searchQuery ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSearchQuery("")}
              >
                Clear search
              </button>
            ) : (
              <Link to={user ? "/write" : "/signup"} className="btn btn-primary">
                <PenLine size={16} />
                <span>{user ? "Write your first story" : "Create an account"}</span>
              </Link>
            )}
          </div>
        )}

        {!loading && !error && filteredBlogs.length > 0 && (
          <div className="feed-content">
            {featuredBlog && (
              <div className="featured-wrap">
                <FeaturedStory blog={featuredBlog} />
              </div>
            )}

            {gridBlogs.length > 0 && (
              <>
                {showFeatured && (
                  <div className="section-heading">
                    <h2>Latest stories</h2>
                    <span className="section-count">
                      {gridBlogs.length}{" "}
                      {gridBlogs.length === 1 ? "article" : "articles"}
                    </span>
                  </div>
                )}
                <div className="stories-grid">
                  {gridBlogs.map((blog) => (
                    <StoryCard
                      key={blog._id}
                      blog={blog}
                      currentUser={user}
                      onDelete={setBlogToDelete}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(blogToDelete)}
        title="Delete this story?"
        message={
          blogToDelete
            ? `“${blogToDelete.title}” will be permanently removed. This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete story"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setBlogToDelete(null)}
      />
    </div>
  );
}
