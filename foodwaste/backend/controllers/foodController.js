const Food = require('../models/Food');

// @route   POST /api/food
// @desc    Post new food listing
// @access  Private (Restaurant only)
const postFood = async (req, res) => {
  try {
    const { foodName, description, quantity, quantityUnit, foodType, expiryTime, location, image } = req.body;

    const food = await Food.create({
      foodName,
      description,
      quantity,
      quantityUnit,
      foodType,
      expiryTime,
      location,
      image,
      postedBy: req.user._id
    });

    await food.populate('postedBy', 'name email address phone');

    res.status(201).json({ success: true, food });
  } catch (err) {
    res.status(500).json({ message: 'Error posting food', error: err.message });
  }
};

// @route   GET /api/food
// @desc    Get all available food listings
// @access  Private
const getAllFood = async (req, res) => {
  try {
    const { foodType, status } = req.query;

    const filter = {};
    if (foodType) filter.foodType = foodType;
    filter.status = status || 'available';
    // Only return food that hasn't expired yet
    filter.expiryTime = { $gt: new Date() };

    const foods = await Food.find(filter)
      .populate('postedBy', 'name address phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: foods.length, foods });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching food', error: err.message });
  }
};

// @route   GET /api/food/my-posts
// @desc    Get food posted by logged-in restaurant
// @access  Private (Restaurant)
const getMyFoodPosts = async (req, res) => {
  try {
    const foods = await Food.find({ postedBy: req.user._id })
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: foods.length, foods });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching your posts', error: err.message });
  }
};

// @route   GET /api/food/:id
// @desc    Get single food item
// @access  Private
const getFoodById = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id).populate('postedBy', 'name email address phone');

    if (!food) return res.status(404).json({ message: 'Food listing not found' });

    res.json({ success: true, food });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching food item', error: err.message });
  }
};

// @route   DELETE /api/food/:id
// @desc    Delete a food post (only by owner)
// @access  Private (Restaurant)
const deleteFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) return res.status(404).json({ message: 'Food listing not found' });

    // Make sure only the poster can delete
    if (food.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }

    await food.deleteOne();
    res.json({ success: true, message: 'Food listing removed' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting food', error: err.message });
  }
};

// @route   PATCH /api/food/:id/status
// @desc    Update food status
// @access  Private
const updateFoodStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const food = await Food.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!food) return res.status(404).json({ message: 'Food listing not found' });

    res.json({ success: true, food });
  } catch (err) {
    res.status(500).json({ message: 'Error updating status', error: err.message });
  }
};

module.exports = { postFood, getAllFood, getMyFoodPosts, getFoodById, deleteFood, updateFoodStatus };
