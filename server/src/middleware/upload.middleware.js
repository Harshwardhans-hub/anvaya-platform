const multer = require('multer');
const path = require('path');
const fs = require('fs');

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB per TP-12 / TP-14

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const createUploader = (subFolder, allowedExts, maxFileSize = MAX_FILE_SIZE) => {
  const targetDir = path.join(__dirname, '../../uploads', subFolder);
  ensureDir(targetDir);

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      ensureDir(targetDir);
      cb(null, targetDir);
    },
    filename: (req, file, cb) => {
      const safeExt = path.extname(file.originalname).toLowerCase();
      const base = path
        .basename(file.originalname, safeExt)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 40);
      cb(null, `${Date.now()}-${base}${safeExt}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExts.includes(ext)) {
      return cb(
        new Error(`Unsupported file format (${ext}). Allowed: ${allowedExts.join(', ')}`)
      );
    }
    cb(null, true);
  };

  return multer({
    storage,
    limits: { fileSize: maxFileSize },
    fileFilter,
  });
};

const uploadResume = createUploader('resumes', ['.pdf', '.doc', '.docx']);
const uploadAvatar = createUploader('avatars', ['.png', '.jpg', '.jpeg', '.webp'], 5 * 1024 * 1024);
const uploadResource = createUploader('resources', ['.pdf', '.mp4', '.webm', '.doc', '.docx', '.ppt', '.pptx']);

/**
 * Wraps multer middleware so size/format errors return clean 400 JSON.
 */
const handleUpload = (multerMiddleware) => (req, res, next) => {
  multerMiddleware(req, res, (err) => {
    if (err) {
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'File size exceeds the maximum 10MB limit'
          : err.message || 'File upload failed';
      return res.status(400).json({ success: false, message });
    }
    next();
  });
};

module.exports = {
  uploadResume,
  uploadAvatar,
  uploadResource,
  handleUpload,
};
