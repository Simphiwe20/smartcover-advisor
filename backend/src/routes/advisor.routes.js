const express = require('express');
const router = express.Router();
const controller = require('../controllers/advisor.controller');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.post('/match', controller.matchProduct);
router.post('/extract', upload.single('file'), controller.extractInfo);
router.post('/explain',  controller.aiResponse);

module.exports = router;
