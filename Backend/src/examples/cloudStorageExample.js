// FREE Cloud Storage Examples
// Choose one of these free solutions for your gym management system

const express = require('express');
const MessageController = require('../controllers/MessageController');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const CloudStorageService = require('../../../services/CloudStorageService');

const router = express.Router();

// OPTION 1: Use Cloudinary (25GB free - RECOMMENDED for images)
const uploadToCloudinary = CloudStorageService.getCloudinaryUpload(
  'gym-messages', // folder name
  ['image/jpeg', 'image/png', 'image/gif', 'application/pdf']
);

// OPTION 2: Keep using local storage for now (simplest)
const uploadLocal = CloudStorageService.getLocalUpload(
  'messages',
  ['image/jpeg', 'image/png', 'image/gif', 'application/pdf']
);

// All routes require authentication
router.use(authMiddleware);

// Example routes using different storage options:

// Route 1: Upload to Cloudinary (if configured)
router.post('/send-cloud', uploadToCloudinary.single('file'), MessageController.sendMessage);

// Route 2: Upload locally (always works)
router.post('/send-local', uploadLocal.single('file'), MessageController.sendMessage);

module.exports = router;

/* 
FREE CLOUD STORAGE OPTIONS FOR YOUR GYM:

🎨 1. CLOUDINARY (BEST FOR IMAGES) - 25GB FREE
Setup steps:
1. Sign up at cloudinary.com (free account)
2. npm install cloudinary multer-storage-cloudinary
3. Add to .env:
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret

🔥 2. FIREBASE STORAGE - 1GB FREE
1. Create Firebase project (free)
2. npm install firebase-admin
3. Download service account key
4. Perfect for all file types

📦 3. SUPABASE STORAGE - 1GB FREE  
1. Sign up at supabase.com
2. npm install @supabase/supabase-js
3. Great integration with PostgreSQL

💾 4. KEEP LOCAL STORAGE (SIMPLEST)
- No setup required
- Works with your current code
- Migrate to cloud later

RECOMMENDATION FOR YOUR GYM:
- Start with LOCAL storage (no changes needed)
- Add Cloudinary later for images (profile pics, course banners)
- Keep workout/diet plan PDFs local for now
*/
