const express = require("express");
const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const Asset = require("../models/Asset");
const { protect, authorize } = require("../middleware/authMiddleware");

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
router.post("/upload", protect, authorize("manager"), upload.single("file"), async (req, res) => {
  try {
    if (!req.file || !["image/png","image/jpeg","application/pdf"].includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: "Select a JPG, PNG or PDF file",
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

    await Asset.create({owner:req.user.id,workspace:req.user.workspace,publicId:result.public_id,resourceType:result.resource_type,name:req.file.originalname,size:req.file.size,url:result.secure_url});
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

router.get('/view/:id/:index',protect,async(req,res)=>{const Task=require('../models/Task');if(!/^[a-f0-9]{24}$/i.test(req.params.id)||!/^\d+$/.test(req.params.index))return res.status(400).json({message:'Invalid attachment'});const t=await Task.findOne({_id:req.params.id,workspace:req.user.workspace,...(req.role==='employee'?{assignedUser:req.user.id}:{})});const a=t?.attachments[Number(req.params.index)];if(!a?.publicId)return res.status(404).json({message:'Attachment not found'});const asset=await Asset.findOne({workspace:req.user.workspace,publicId:a.publicId});if(!asset)return res.status(404).json({message:'Attachment unavailable'});res.json({url:cloudinary.utils.private_download_url(asset.publicId,undefined,{resource_type:asset.resourceType,type:'authenticated',expires_at:Math.floor(Date.now()/1000)+120})})});
module.exports = router;
