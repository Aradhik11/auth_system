const express = require('express');
const auth = require('../middleware/auth');
const { fundWallet, transferFunds, withdrawFunds, getBalance } = require('../controllers/walletController');

const router = express.Router();

router.post('/fund', auth, fundWallet);
router.post('/transfer', auth, transferFunds);
router.post('/withdraw', auth, withdrawFunds);
router.get('/balance', auth, getBalance);

module.exports = router;