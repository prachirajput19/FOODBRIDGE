const Claim = require('../models/Claim');
const Food = require('../models/Food');

// @route   POST /api/claims/:foodId
// @desc    Claim a food item
// @access  Private (NGO only)
const claimFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.foodId);

    if (!food) return res.status(404).json({ message: 'Food listing not found' });
    if (food.status !== 'available') {
      return res.status(400).json({ message: 'This food is no longer available' });
    }

    // Prevent duplicate claims
    const existingClaim = await Claim.findOne({
      food: req.params.foodId,
      claimedBy: req.user._id
    });
    if (existingClaim) {
      return res.status(400).json({ message: 'You already claimed this food' });
    }

    const claim = await Claim.create({
      food: req.params.foodId,
      claimedBy: req.user._id,
      message: req.body.message || ''
    });

    // Mark food as claimed
    await Food.findByIdAndUpdate(req.params.foodId, { status: 'claimed' });

    await claim.populate([
      { path: 'food', select: 'foodName quantity location expiryTime' },
      { path: 'claimedBy', select: 'name email phone' }
    ]);

    res.status(201).json({ success: true, claim });
  } catch (err) {
    res.status(500).json({ message: 'Error claiming food', error: err.message });
  }
};

// @route   GET /api/claims/my-claims
// @desc    Get all claims made by logged-in NGO
// @access  Private (NGO)
const getMyClaims = async (req, res) => {
  try {
    const claims = await Claim.find({ claimedBy: req.user._id })
      .populate('food', 'foodName quantity location expiryTime postedBy status')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: claims.length, claims });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching claims', error: err.message });
  }
};

// @route   GET /api/claims/incoming
// @desc    Get claims on food posted by restaurant
// @access  Private (Restaurant)
const getIncomingClaims = async (req, res) => {
  try {
    // Get all food posted by this restaurant
    const myFoods = await Food.find({ postedBy: req.user._id }).select('_id');
    const foodIds = myFoods.map(f => f._id);

    const claims = await Claim.find({ food: { $in: foodIds } })
      .populate('food', 'foodName quantity location')
      .populate('claimedBy', 'name email phone address')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: claims.length, claims });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching incoming claims', error: err.message });
  }
};

// @route   PATCH /api/claims/:id/status
// @desc    Update claim status (accept/reject/complete)
// @access  Private (Restaurant)
const updateClaimStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['accepted', 'rejected', 'completed'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const claim = await Claim.findById(req.params.id).populate('food');

    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    // Only the restaurant that posted the food can update claim status
    if (claim.food.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this claim' });
    }

    claim.status = status;
    if (status === 'completed') {
      claim.completedAt = new Date();
      await Food.findByIdAndUpdate(claim.food._id, { status: 'completed' });
    }
    if (status === 'rejected') {
      // Make food available again
      await Food.findByIdAndUpdate(claim.food._id, { status: 'available' });
    }

    await claim.save();

    res.json({ success: true, claim });
  } catch (err) {
    res.status(500).json({ message: 'Error updating claim', error: err.message });
  }
};

module.exports = { claimFood, getMyClaims, getIncomingClaims, updateClaimStatus };
