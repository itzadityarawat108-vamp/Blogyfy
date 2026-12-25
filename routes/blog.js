const { Router } = require("express");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const multer = require("multer");
const Blog = require("../models/blog");
const { requireAuth } = require("../middleware/authentication");

const router = Router();

const uploadsDir = path.join(__dirname, "../public/uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed for cover images."), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024 },
});

function handleUpload(req, res, next) {
  upload.single("coverImg")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "Cover image must be smaller than 8 MB." });
      }
      return res.status(400).json({ error: err.message });
    }
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    return next();
  });
}

function canModifyBlog(blog, user) {
  if (!user) return false;
  if (user.Role === "ADMIN") return true;
  if (!blog.createBy) return false;
  const authorId = blog.createBy._id ? blog.createBy._id.toString() : blog.createBy.toString();
  return authorId === user._id.toString();
}

function removeUploadedFile(coverImg) {
  if (!coverImg || !coverImg.startsWith("/uploads/")) return;
  const filePath = path.join(__dirname, "../public", coverImg);
  fs.unlink(filePath, () => {});
}

// GET all blogs
router.get("/", async (req, res) => {
  try {
    const { q, author } = req.query;
    const filter = {};

    if (author && mongoose.isValidObjectId(author)) {
      filter.createBy = author;
    }

    if (q && q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: regex }, { body: regex }];
    }

    const blogs = await Blog.find(filter)
      .populate("createBy", "FirstName ProfileImg Role")
      .sort({ createdAt: -1 });

    return res.json({ blogs });
  } catch (error) {
    return res.status(500).json({ error: "Failed to load stories." });
  }
});

// GET single blog
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid story ID." });
  }

  try {
    const blog = await Blog.findById(id).populate("createBy", "FirstName ProfileImg Role");
    if (!blog) {
      return res.status(404).json({ error: "Story not found." });
    }
    return res.json({ blog });
  } catch (error) {
    return res.status(500).json({ error: "Failed to load story." });
  }
});

// CREATE blog
router.post("/", requireAuth, handleUpload, async (req, res) => {
  const { title, body } = req.body || {};

  if (!title?.trim() || !body?.trim()) {
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    return res.status(400).json({ error: "Title and story content are required." });
  }

  try {
    const coverImg = req.file ? `/uploads/${req.file.filename}` : null;
    const created = await Blog.create({
      title: title.trim(),
      body: body.trim(),
      coverImg,
      createBy: req.user._id,
    });

    const blog = await Blog.findById(created._id).populate("createBy", "FirstName ProfileImg Role");
    return res.status(201).json({ blog });
  } catch (error) {
    return res.status(500).json({ error: "Failed to publish story." });
  }
});

// UPDATE blog
router.put("/:id", requireAuth, handleUpload, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    if (req.file) fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error: "Invalid story ID." });
  }

  try {
    const blog = await Blog.findById(id);
    if (!blog) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(404).json({ error: "Story not found." });
    }

    if (!canModifyBlog(blog, req.user)) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(403).json({ error: "You are not allowed to edit this story." });
    }

    const { title, body, removeCover } = req.body || {};
    if (!title?.trim() || !body?.trim()) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(400).json({ error: "Title and story content are required." });
    }

    blog.title = title.trim();
    blog.body = body.trim();

    if (req.file) {
      removeUploadedFile(blog.coverImg);
      blog.coverImg = `/uploads/${req.file.filename}`;
    } else if (removeCover === "true") {
      removeUploadedFile(blog.coverImg);
      blog.coverImg = null;
    }

    await blog.save();
    const updated = await Blog.findById(blog._id).populate("createBy", "FirstName ProfileImg Role");
    return res.json({ blog: updated });
  } catch (error) {
    return res.status(500).json({ error: "Failed to update story." });
  }
});

// DELETE blog
router.delete("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid story ID." });
  }

  try {
    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({ error: "Story not found." });
    }

    if (!canModifyBlog(blog, req.user)) {
      return res.status(403).json({ error: "You are not allowed to delete this story." });
    }

    await Blog.findByIdAndDelete(id);
    removeUploadedFile(blog.coverImg);
    return res.json({ message: "Story deleted successfully.", id });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete story." });
  }
});

module.exports = router;
