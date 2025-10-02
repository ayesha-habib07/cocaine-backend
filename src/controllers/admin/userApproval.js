const User = require('../../models/User');
const emailService = require('../../services/email/emailService');

// Get all pending user registrations
const getPendingRegistrations = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { registrationStatus: 'pending' };
    
    if (role) {
      filter.role = role;
    }
    
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { businessName: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password -passwordResetToken -passwordResetExpires -emailVerificationToken -emailVerificationExpires')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending registrations',
      error: error.message
    });
  }
};

// Get user details for approval
const getUserDetails = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .select('-password -passwordResetToken -passwordResetExpires -emailVerificationToken -emailVerificationExpires');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user details',
      error: error.message
    });
  }
};

// Approve user registration
const approveUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const adminId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.registrationStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'User registration is not pending approval'
      });
    }

    // Update user status
    user.registrationStatus = 'approved';
    user.approvedAt = new Date();
    user.approvedBy = adminId;
    await user.save();

    // Send approval notification email
    try {
      await emailService.sendNotificationEmail(
        user.email,
        'Registration Approved',
        `Congratulations! Your registration has been approved. You now have access to customized pricing and all premium features.`,
        'Access Your Account',
        `${process.env.FRONTEND_URL || 'http://localhost:3000'}/login`
      );
    } catch (emailError) {
      console.error('Failed to send approval email:', emailError);
    }

    res.json({
      success: true,
      message: 'User registration approved successfully',
      data: {
        user: user.getProfile()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to approve user registration',
      error: error.message
    });
  }
};

// Reject user registration
const rejectUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { rejectionReason } = req.body;
    const adminId = req.user._id;

    if (!rejectionReason) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.registrationStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'User registration is not pending approval'
      });
    }

    // Update user status
    user.registrationStatus = 'rejected';
    user.rejectionReason = rejectionReason;
    user.rejectedAt = new Date();
    user.rejectedBy = adminId;
    await user.save();

    // Send rejection notification email
    try {
      await emailService.sendNotificationEmail(
        user.email,
        'Registration Status Update',
        `We regret to inform you that your registration has been rejected. Reason: ${rejectionReason}. If you believe this is an error, please contact our support team.`,
        'Contact Support',
        `${process.env.FRONTEND_URL || 'http://localhost:3000'}/contact`
      );
    } catch (emailError) {
      console.error('Failed to send rejection email:', emailError);
    }

    res.json({
      success: true,
      message: 'User registration rejected successfully',
      data: {
        user: user.getProfile()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to reject user registration',
      error: error.message
    });
  }
};

// Get approval statistics
const getApprovalStats = async (req, res) => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: '$registrationStatus',
          count: { $sum: 1 }
        }
      }
    ]);

    const formattedStats = {
      pending: 0,
      approved: 0,
      rejected: 0
    };

    stats.forEach(stat => {
      formattedStats[stat._id] = stat.count;
    });

    res.json({
      success: true,
      data: { stats: formattedStats }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch approval statistics',
      error: error.message
    });
  }
};

module.exports = {
  getPendingRegistrations,
  getUserDetails,
  approveUser,
  rejectUser,
  getApprovalStats
};
