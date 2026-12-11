const router = require('express').Router();
const { uploadResume, analyzeResume, rewriteBulletPoint } = require('../controllers/resumeController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/upload', auth, upload.single('resume'), uploadResume);
router.post('/analyze', auth, analyzeResume);
router.post('/rewrite-bullet', auth, rewriteBulletPoint);

module.exports = router;
