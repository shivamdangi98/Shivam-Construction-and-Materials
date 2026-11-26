import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { upload } from '../config/multer.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '../uploads');

const router = express.Router();

// File upload (multipart/form-data)
router.post('/', upload.single('image'), (req, res) => {
  try {
    if (req.file) {
      const fileUrl = `/uploads/${req.file.filename}`;
      return sendSuccess(res, 'Image uploaded successfully', { url: fileUrl });
    }

    // Support Base64 image payload (e.g. from live webcam snapshot)
    if (req.body.imageBase64) {
      const base64Data = req.body.imageBase64.replace(/^data:image\/\w+;base64,/, '');
      const filename = `camera-${Date.now()}-${Math.round(Math.random() * 1e9)}.jpg`;
      const filePath = path.join(uploadsDir, filename);

      fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'));
      return sendSuccess(res, 'Camera snapshot saved successfully', { url: `/uploads/${filename}` });
    }

    return sendError(res, 'No image file or camera snapshot provided', 400);
  } catch (err) {
    return sendError(res, err.message || 'Image upload failed', 500);
  }
});

export default router;