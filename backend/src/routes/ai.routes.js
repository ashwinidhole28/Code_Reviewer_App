const express = require('express');
const aiController = require('../controllers/ai.controller');

const router = express.Router();

router.post('/get-review', (req, res, next) => {
    console.log('AI route reached');
    next();
}, aiController.getReview);

module.exports = router;