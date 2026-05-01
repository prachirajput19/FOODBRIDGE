const express = require('express');
const router = express.Router();
const {
  postFood, getAllFood, getMyFoodPosts,
  getFoodById, deleteFood, updateFoodStatus
} = require('../controllers/foodController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect); // All food routes require login

router.get('/', getAllFood);
router.post('/', restrictTo('restaurant'), postFood);
router.get('/my-posts', restrictTo('restaurant'), getMyFoodPosts);
router.get('/:id', getFoodById);
router.delete('/:id', restrictTo('restaurant'), deleteFood);
router.patch('/:id/status', updateFoodStatus);

module.exports = router;
