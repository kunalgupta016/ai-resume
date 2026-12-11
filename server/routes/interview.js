const router = require('express').Router();
const multer = require('multer');
const { generateQuestions, evaluateAnswer, transcribeAnswerAudio } = require('../controllers/interviewController');
const auth = require('../middleware/auth');

const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

router.post('/generate-questions', auth, generateQuestions);
router.post('/evaluate-answer', auth, evaluateAnswer);
router.post('/transcribe', auth, audioUpload.single('audio'), transcribeAnswerAudio);

module.exports = router;
