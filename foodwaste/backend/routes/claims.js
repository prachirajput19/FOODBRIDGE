const express = require('express');
const router = express.Router();
const { claimFood, getMyClaims, getIncomingClaims, updateClaimStatus } = require('../controllers/claimController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);

router.post('/:foodId', restrictTo('ngo'), claimFood);
router.get('/my-claims', restrictTo('ngo'), getMyClaims);
router.get('/incoming', restrictTo('restaurant'), getIncomingClaims);
router.patch('/:id/status', restrictTo('restaurant'), updateClaimStatus);

module.exports = router;
