const router = require('express').Router();
const {
  uploadResume,
  analyzeResume,
  analyzeResumeStream,
  rewriteBulletPoint,
  shareResume,
  getSharedResume,
  createCoverLetter
} = require('../controllers/resumeController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/upload', auth, upload.single('resume'), uploadResume);
router.post('/analyze', auth, analyzeResume);
router.post('/analyze-stream', auth, analyzeResumeStream);
router.post('/rewrite-bullet', auth, rewriteBulletPoint);
router.post('/cover-letter', auth, createCoverLetter);
router.post('/:id/share', auth, shareResume);
router.get('/shared/:token', getSharedResume);

module.exports = router;
