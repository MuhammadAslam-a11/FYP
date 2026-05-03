const Blog = require('../models/Blog');

// @route  GET /api/blogs
exports.getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ isPublished: true }).sort({ createdAt: -1 });
    res.json({ total: blogs.length, blogs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  GET /api/blogs/:id
exports.getBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ error: 'Blog nahi mila' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  POST /api/blogs (Admin)
exports.createBlog = async (req, res) => {
  try {
    const blog = await Blog.create(req.body);
    res.status(201).json({ message: 'Blog create ho gaya!', blog });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  PUT /api/blogs/:id (Admin)
exports.updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!blog) return res.status(404).json({ error: 'Blog nahi mila' });
    res.json({ message: 'Blog update ho gaya!', blog });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  DELETE /api/blogs/:id (Admin)
exports.deleteBlog = async (req, res) => {
  try {
    await Blog.findByIdAndDelete(req.params.id);
    res.json({ message: 'Blog delete ho gaya!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
