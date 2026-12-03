const express = require("express");
const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Temporary memory storage
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

// Upload file to Cloudinary
router.post("/upload", protect, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a file",
      });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `pulsework_ai/attachments/${req.user._id}`,
          resource_type: "auto",
          type: "authenticated",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        },
      );

      stream.end(req.file.buffer);
    });

    res.status(201).json({
      success: true,
      message: "File uploaded to Cloudinary successfully",
      file: result.public_id,
      name: req.file.originalname,
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
      size: req.file.size,
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error.message);

    res.status(500).json({
      success: false,
      message: "File upload failed",
    });
  }
});

// Handle Multer errors
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  next(error);
});

module.exports = router;
