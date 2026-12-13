// Libs
import multer from 'multer';
import crypto from 'crypto';
import path from 'path';

// Utils
import rootDir from '../utils/root-dir.js';

const storage = multer.diskStorage({
  destination: path.join(rootDir, 'images'),
  filename: (req, file, callback) => {
    crypto.randomBytes(16, function (err, raw) {
      if (err) return callback(err);

      callback(null, raw.toString('hex') + '-' + file.originalname);
    });
  },
});

const fileFilter = (req, file, callback) => {
  const isAccepted = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.mimetype);

  if (isAccepted) {
    callback(null, true);
  } else {
    callback(null, false);
  }
}

export const uploadImage = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB, in bytes
}).single('image');