const router = require('express').Router();
const multer = require('multer');
const {
  generateQuestions,
  evaluateAnswer,
  evaluateAnswerStream,
  followUpQuestion,
  transcribeAnswerAudio
} = require('../controllers/interviewController');
const auth = require('../middleware/auth');

const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

router.post('/generate-questions', auth, generateQuestions);
router.post('/evaluate-answer', auth, evaluateAnswer);
router.post('/evaluate-stream', auth, evaluateAnswerStream);
router.post('/follow-up', auth, followUpQuestion);
router.post('/transcribe', auth, audioUpload.single('audio'), transcribeAnswerAudio);

module.exports = router;
