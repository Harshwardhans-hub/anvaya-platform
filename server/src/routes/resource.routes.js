const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { uploadResource, handleUpload } = require('../middleware/upload.middleware');
const {
  getResources,
  createResource,
  deleteResource,
} = require('../controllers/resource.controller');

router.use(protect);

router.get('/', getResources);
router.post(
  '/',
  authorize('alumni', 'admin'),
  handleUpload(uploadResource.single('file')),
  createResource
);
router.delete('/:id', authorize('alumni', 'admin'), deleteResource);

module.exports = router;
