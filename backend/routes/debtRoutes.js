const express = require('express');
const debtController = require('../controllers/debtController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // Require auth for all Debt endpoints

router.route('/')
  .get(debtController.getUserDebts)
  .post(debtController.createDebt);

router.post('/:id/payment', debtController.recordPayment);
router.delete('/:id', debtController.deleteDebt);

module.exports = router;
