const WholesaleInquiry = require('../../models/WholesaleInquiry');
const Distributor = require('../../models/Distributor');

// POST /api/wholesale/inquiries
exports.createInquiry = async (req, res) => {
  try {
    const {
      firstName, lastName, email, phone, company,
      website, address, city, state, zip, country,
      businessType, message, source
    } = req.body || {};

    // Basic validation
    const required = { firstName, lastName, email, phone, company, address, city, state, zip, country, businessType };
    for (const [key, value] of Object.entries(required)) {
      if (!value || String(value).trim() === '') {
        return res.status(400).json({ success: false, message: `${key} is required` });
      }
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email));
    if (!emailOk) return res.status(400).json({ success: false, message: 'Invalid email' });

    const doc = await WholesaleInquiry.create({
      firstName, lastName, email, phone, company,
      website, address, city, state, zip, country,
      businessType, message, source: source || 'wholesale-page'
    });

    return res.status(201).json({ success: true, message: 'Inquiry received', data: doc });
  } catch (error) {
    console.error('createInquiry error', error);
    return res.status(500).json({ success: false, message: 'Failed to create inquiry' });
  }
};

// GET /api/wholesale/inquiries (admin)
exports.listInquiries = async (req, res) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '10', 10);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      WholesaleInquiry.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit),
      WholesaleInquiry.countDocuments({})
    ]);

    return res.json({
      success: true,
      data: {
        inquiries: items,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit,
        }
      }
    });
  } catch (error) {
    console.error('listInquiries error', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch inquiries' });
  }
};


// POST /api/wholesale/inquiries/:id/approve (admin)
exports.approveInquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const inquiry = await WholesaleInquiry.findById(id);
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });

    // Create distributor (coordinates default to [0,0] - admin can update later)
    // Preserve businessType from inquiry as distributor.type (allowed: distributor, store, wholesale, retailer)
    const rawType = String(inquiry.businessType || '').toLowerCase();
    const allowed = new Set(['distributor', 'store', 'wholesale', 'retailer']);
    const normalizedType = allowed.has(rawType) ? rawType : 'distributor';

    // If coordinates provided by admin, validate and use them; else default to [0,0]
    let approvedCoordinates = { type: 'Point', coordinates: [0, 0] };
    if (req.body && req.body.coordinates && Array.isArray(req.body.coordinates.coordinates)) {
      const coords = req.body.coordinates.coordinates;
      if (coords.length === 2 && typeof coords[0] === 'number' && typeof coords[1] === 'number') {
        approvedCoordinates = { type: 'Point', coordinates: [coords[0], coords[1]] };
      }
    }

    const distributor = new Distributor({
      name: inquiry.company || `${inquiry.firstName} ${inquiry.lastName}`,
      address: `${inquiry.address}, ${inquiry.city}, ${inquiry.state} ${inquiry.zip}, ${inquiry.country}`,
      contact: `${inquiry.firstName} ${inquiry.lastName}`,
      phone: inquiry.phone,
      email: inquiry.email,
      website: inquiry.website,
      description: inquiry.message,
      type: normalizedType,
      status: 'active',
      coordinates: approvedCoordinates
    });
    await distributor.save();

    inquiry.status = 'accepted';
    await inquiry.save();

    return res.json({ success: true, message: 'Inquiry approved and distributor created', data: { inquiry, distributor } });
  } catch (error) {
    console.error('approveInquiry error', error);
    return res.status(500).json({ success: false, message: 'Failed to approve inquiry' });
  }
};

// POST /api/wholesale/inquiries/:id/reject (admin)
exports.rejectInquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const inquiry = await WholesaleInquiry.findById(id);
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });

    inquiry.status = 'rejected';
    await inquiry.save();

    return res.json({ success: true, message: 'Inquiry rejected', data: { inquiry } });
  } catch (error) {
    console.error('rejectInquiry error', error);
    return res.status(500).json({ success: false, message: 'Failed to reject inquiry' });
  }
};


