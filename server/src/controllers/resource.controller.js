const Resource = require('../models/Resource');

/**
 * GET /api/resources
 */
const getResources = async (req, res) => {
  try {
    const query = {};
    if (req.user?.role !== 'admin') {
      query.isApproved = true;
    }
    if (req.query.type && ['PDF', 'Video', 'Link'].includes(req.query.type)) {
      query.type = req.query.type;
    }
    if (req.query.tag && req.query.tag.trim()) {
      query.tags = { $regex: new RegExp(req.query.tag.trim(), 'i') };
    }
    if (req.query.search && req.query.search.trim()) {
      const rx = new RegExp(req.query.search.trim(), 'i');
      query.$or = [{ title: rx }, { description: rx }, { tags: { $in: [rx] } }];
    }

    const resources = await Resource.find(query)
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'name role avatar')
      .lean();

    res.status(200).json({ success: true, count: resources.length, data: resources });
  } catch (error) {
    console.error('Error fetching resources:', error);
    res.status(500).json({ success: false, message: 'Server error fetching resources' });
  }
};

/**
 * POST /api/resources
 */
const createResource = async (req, res) => {
  try {
    const { title, type, description, url, tags } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required',
      });
    }

    const hasFile = Boolean(req.file);
    const cleanUrl = (url || '').trim();
    if (!hasFile && !cleanUrl) {
      return res.status(400).json({
        success: false,
        message: 'Provide either a resource URL or upload a file (max 10MB)',
      });
    }

    const normalizedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean)
      : typeof tags === 'string'
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    const resourceType = ['PDF', 'Video', 'Link'].includes(type)
      ? type
      : hasFile
      ? req.file.originalname.toLowerCase().endsWith('.mp4') ||
        req.file.originalname.toLowerCase().endsWith('.webm')
        ? 'Video'
        : 'PDF'
      : 'Link';

    const filePath = hasFile ? `/uploads/resources/${req.file.filename}` : '';

    const doc = await Resource.create({
      title: title.trim(),
      type: resourceType,
      description: description.trim(),
      url: cleanUrl || filePath,
      filePath,
      fileName: hasFile ? req.file.originalname : '',
      tags: normalizedTags,
      uploadedBy: req.user._id,
      isApproved: true,
    });

    const populated = await Resource.findById(doc._id).populate('uploadedBy', 'name role avatar');
    res.status(201).json({
      success: true,
      message: 'Educational resource uploaded successfully!',
      data: populated,
    });
  } catch (error) {
    console.error('Error uploading resource:', error);
    res.status(500).json({ success: false, message: 'Server error uploading resource' });
  }
};

/**
 * DELETE /api/resources/:id
 */
const deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }
    if (String(resource.uploadedBy) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete resource' });
    }
    await resource.deleteOne();
    res.status(200).json({ success: true, message: 'Resource deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error deleting resource' });
  }
};

module.exports = {
  getResources,
  createResource,
  deleteResource,
};
