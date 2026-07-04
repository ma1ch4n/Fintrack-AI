const express = require('express');
const accountController = require('../controllers/accountController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(accountController.getAccounts)
  .post(accountController.createAccount);

module.exports = router;
