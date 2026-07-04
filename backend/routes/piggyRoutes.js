const express = require('express');
const piggyController = require('../controllers/piggyController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // Require auth for all Piggy endpoints

router.route('/')
  .get(piggyController.getUserJars)
  .post(piggyController.createJar);

router.post('/drop', piggyController.dropCoin);
router.post('/withdraw', piggyController.withdrawCoin);
router.post('/break/:id', piggyController.breakJar);

module.exports = router;
