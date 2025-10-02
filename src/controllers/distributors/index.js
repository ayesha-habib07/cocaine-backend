const Distributor = require('../../models/Distributor');
const { validationResult } = require('express-validator');

// Get all distributors
const getAllDistributors = async (req, res) => {
  try {
    const { status, type } = req.query;
    let filter = {};
    
    if (status) {
      filter.status = status;
    }
    
    if (type) {
      filter.type = type;
    }

    const distributors = await Distributor.find(filter).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: distributors
    });
  } catch (error) {
    console.error('Error fetching distributors:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching distributors',
      error: error.message
    });
  }
};

// Get distributor by ID
const getDistributorById = async (req, res) => {
  try {
    const { id } = req.params;
    const distributor = await Distributor.findById(id);
    
    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    res.json({
      success: true,
      data: distributor
    });
  } catch (error) {
    console.error('Error fetching distributor:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching distributor',
      error: error.message
    });
  }
};

// Create new distributor
const createDistributor = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const distributorData = req.body;
    const distributor = new Distributor(distributorData);
    await distributor.save();

    res.status(201).json({
      success: true,
      message: 'Distributor created successfully',
      data: distributor
    });
  } catch (error) {
    console.error('Error creating distributor:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating distributor',
      error: error.message
    });
  }
};

// Update distributor
const updateDistributor = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const updateData = req.body;

    const distributor = await Distributor.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    res.json({
      success: true,
      message: 'Distributor updated successfully',
      data: distributor
    });
  } catch (error) {
    console.error('Error updating distributor:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating distributor',
      error: error.message
    });
  }
};

// Delete distributor
const deleteDistributor = async (req, res) => {
  try {
    const { id } = req.params;
    const distributor = await Distributor.findByIdAndDelete(id);

    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    res.json({
      success: true,
      message: 'Distributor deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting distributor:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting distributor',
      error: error.message
    });
  }
};

// Toggle distributor status
const toggleDistributorStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const distributor = await Distributor.findById(id);

    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    distributor.status = distributor.status === 'active' ? 'inactive' : 'active';
    await distributor.save();

    res.json({
      success: true,
      message: `Distributor ${distributor.status === 'active' ? 'activated' : 'deactivated'} successfully`,
      data: distributor
    });
  } catch (error) {
    console.error('Error toggling distributor status:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling distributor status',
      error: error.message
    });
  }
};

module.exports = {
  getAllDistributors,
  getDistributorById,
  createDistributor,
  updateDistributor,
  deleteDistributor,
  toggleDistributorStatus
};
