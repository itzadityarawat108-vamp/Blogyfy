import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ImagePlus,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { canUserModifyBlog, countWords, estimateReadTime } from "../utils";

export default function WriteBlogPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);
  const titleRef = useRef(null);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [coverFile, setCoverFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditing) return;
    let active = true;
    setLoading(true);
    api
      .getBlog(id)
      .then((data) => {
        if (!active) return;
        const blog = data.blog;
        if (!canUserModifyBlog(blog, user)) {
          showToast("You can only edit your own stories.", "error");
          navigate(`/blog/${id}`, { replace: true });
          return;
        }
        setTitle(blog.title || "");
        setBody(blog.body || "");
        setPreviewUrl(blog.coverImg || "");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Could not load story for editing.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEditing, user, navigate, showToast]);

  useEffect(() => {
    if (titleRef.current) {
      titleRef.current.style.height = "auto";
      titleRef.current.style.height = `${titleRef.current.scrollHeight}px`;
    }
  }, [title, loading]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WebP, or GIF).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Cover image must be smaller than 8 MB.");
      return;
    }
    setError("");
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setCoverFile(file);
    setRemoveCover(false);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setCoverFile(null);
    setPreviewUrl("");
    setRemoveCover(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelect(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please add a title for your story.");
      titleRef.current?.focus();
      return;
    }
    if (!body.trim()) {
      setError("Please write your story content before publishing.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("body", body.trim());
    if (coverFile) {
      formData.append("coverImg", coverFile);
    } else if (isEditing && removeCover) {
      formData.append("removeCover", "true");
    }

    setSubmitting(true);
    try {
      const result = isEditing
        ? await api.updateBlog(id, formData)
        : await api.createBlog(formData);
      showToast(
        isEditing ? "Changes saved." : "Your story is live!",
        "success"
      );
      navigate(`/blog/${result.blog._id}`);
    } catch (err) {
      setError(err.message || "Could not save story.");
    } finally {
      setSubmitting(false);
    }
  };

  const words = countWords(body);

  if (loading) {
    return (
      <div className="page-loader">
        <span className="spinner" />
      </div>
    );
  }

  return (
    <div className="editor-page">
      <form className="container editor-container" onSubmit={handleSubmit}>
        <div className="editor-topbar">
          <Link to={isEditing ? `/blog/${id}` : "/"} className="back-link">
            <ArrowLeft size={16} />
            <span>{isEditing ? "Back to story" : "Back to stories"}</span>
          </Link>

          <div className="editor-topbar-right">
            <span className="editor-stats">
              {words} {words === 1 ? "word" : "words"} · {estimateReadTime(body)}
            </span>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              <Send size={15} />
              <span>
                {submitting
                  ? isEditing
                    ? "Saving…"
                    : "Publishing…"
                  : isEditing
                  ? "Save changes"
                  : "Publish story"}
              </span>
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <div className="cover-uploader-wrap">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="visually-hidden"
            id="coverImg"
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
          />

          {previewUrl ? (
            <div className="cover-preview">
              <img src={previewUrl} alt="Cover preview" className="cover-preview-img" />
              <div className="cover-preview-overlay">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={14} />
                  <span>Change cover</span>
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={handleRemoveImage}
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="coverImg"
              className={`cover-dropzone ${dragActive ? "active" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
            >
              <span className="dropzone-icon">
                <ImagePlus size={24} />
              </span>
              <span className="dropzone-title">Add a cover image</span>
              <span className="dropzone-hint">
                Drag and drop or click to upload (JPG, PNG, WebP · up to 8 MB)
              </span>
            </label>
          )}
        </div>

        <div className="editor-canvas">
          <textarea
            ref={titleRef}
            rows={1}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your story a compelling title…"
            className="editor-title-input"
            aria-label="Story title"
          />

          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Start writing your story here. Press Enter between paragraphs for clean spacing…"
            className="editor-body-input"
            aria-label="Story body"
            rows={14}
          />
        </div>
      </form>
    </div>
  );
}
