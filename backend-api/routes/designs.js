// routes/designs.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Design = require('../models/Design');
const User = require('../models/User');
const { sendDesignEmail } = require('../utils/emailService');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/designs');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `design-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|svg/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get all designs for a user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const query = { user: req.user.userId };
    if (status) query.status = status;

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 },
      populate: {
        path: 'user',
        select: 'firstName lastName email'
      }
    };

    const designs = await Design.find(query)
      .populate(options.populate)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit)
      .exec();

    const total = await Design.countDocuments(query);

    res.json({
      designs,
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        pages: Math.ceil(total / options.limit)
      }
    });
  } catch (error) {
    console.error('Get designs error:', error);
    res.status(500).json({ error: 'Failed to fetch designs' });
  }
});

// Get public designs (gallery)
router.get('/public', async (req, res) => {
  try {
    const { page = 1, limit = 12, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const query = { isPublic: true };

    const designs = await Design.find(query)
      .populate('user', 'firstName lastName')
      .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .exec();

    const total = await Design.countDocuments(query);

    res.json({
      designs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get public designs error:', error);
    res.status(500).json({ error: 'Failed to fetch public designs' });
  }
});

// Get single design
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const design = await Design.findById(req.params.id).populate('user', 'firstName lastName email');
    
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    // Check if user owns the design, is an admin, or if the design is public
    if (design.user._id.toString() !== req.user.userId && !design.isPublic && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ design });
  } catch (error) {
    console.error('Get design error:', error);
    res.status(500).json({ error: 'Failed to fetch design' });
  }
});

// Create new design
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      title,
      description,
      shirtStyle,
      shirtColor,
      shirtSize,
      designArea,
      elements,
      canvas,
      previewImage
    } = req.body;

    // Validation
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    // TODO: change defaults
    const design = new Design({
      title,
      description,
      user: req.user.userId,
      shirtStyle: shirtStyle || 't-shirt',
      shirtColor: shirtColor || '#FFFFFF',
      shirtSize: shirtSize || 'M',
      designArea: designArea || 'front',
      elements: elements || { front: [], back: [] },
      canvas: canvas || { width: 400, height: 500, backgroundColor: 'transparent' },
      previewImage
    });

    // Calculate pricing
    design.calculatePricing();

    await design.save();

    // Add design to user's designs array
    await User.findByIdAndUpdate(req.user.userId, {
      $push: { designs: design._id }
    });

    await design.populate('user', 'firstName lastName email');

    res.status(201).json({
      message: 'Design created successfully',
      design
    });
  } catch (error) {
    console.error('Create design error:', error);
    res.status(500).json({ error: 'Failed to create design' });
  }
});

// Update design
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const design = await Design.findById(req.params.id);
    
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    // Check ownership
    if (design.user.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const allowedUpdates = [
      'title', 'description', 'shirtStyle', 'shirtColor', 'shirtSize',
      'designArea', 'elements', 'canvas', 'previewImage', 'isPublic', 'status'
    ];

    const updates = {};
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    Object.assign(design, updates);

    // Recalculate pricing if elements changed
    if (updates.elements) {
      design.calculatePricing();
    }

    await design.save();
    await design.populate('user', 'firstName lastName email');

    res.json({
      message: 'Design updated successfully',
      design
    });
  } catch (error) {
    console.error('Update design error:', error);
    res.status(500).json({ error: 'Failed to update design' });
  }
});

// Delete design
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const design = await Design.findById(req.params.id);
    
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    // Check ownership
    if (design.user.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await Design.findByIdAndDelete(req.params.id);

    // Remove design from user's designs array
    await User.findByIdAndUpdate(req.user.userId, {
      $pull: { designs: req.params.id }
    });

    res.json({ message: 'Design deleted successfully' });
  } catch (error) {
    console.error('Delete design error:', error);
    res.status(500).json({ error: 'Failed to delete design' });
  }
});

// Upload image for design
router.post('/upload-image', authMiddleware, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const imageUrl = `/uploads/designs/${req.file.filename}`;
    
    res.json({
      message: 'Image uploaded successfully',
      imageUrl,
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size
    });
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// Make order for a design (creates order info and optionally sends email)
router.post('/:id/make-order', authMiddleware, async (req, res) => {
  try {
    const { orderDetails, shippingAddress, specialInstructions, sendEmail = true, phone } = req.body;

    const design = await Design.findById(req.params.id).populate('user', 'firstName lastName email');
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    // Ownership check
    if (design.user._id.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update design with order info and status
    design.orderInfo = {
      quantity: orderDetails?.quantity || 1,
      customerEmail: design.user.email,
      customerName: `${design.user.firstName} ${design.user.lastName}`,
      customerPhone: phone || design.user.phone || null,
      shippingAddress: shippingAddress,
      orderDate: new Date(),
      specialInstructions: specialInstructions || ''
    };
    design.status = 'ordered';
    if (design.elements.front.length > 0 && design.elements.back.length > 0) {
      design.designArea = 'both';
    } else if (design.elements.front.length > 0) {
      design.designArea = 'front';
    } else if (design.elements.back.length > 0) {
      design.designArea = 'back';
    }

    await design.save();

    // If a phone was provided, update the user's phone on their profile
    if (phone) {
      try {
        await User.findByIdAndUpdate(req.user.userId, { phone }, { new: true });
      } catch (err) {
        console.warn('Failed to update user phone:', err.message || err);
      }
    }

    // Optionally send email notification
    if (sendEmail) {
      await sendDesignEmail(design);
    }

    return res.json({
      message: 'Order created successfully',
      designId: design._id,
      status: design.status
    });
  } catch (error) {
    console.error('Make order error:', error);
    return res.status(500).json({ error: 'Failed to create order' });
  }
});

// Duplicate design
router.post('/:id/duplicate', authMiddleware, async (req, res) => {
  try {
    const originalDesign = await Design.findById(req.params.id);
    
    if (!originalDesign) {
      return res.status(404).json({ error: 'Design not found' });
    }

    // Check if user owns the design or if it's public
    if (originalDesign.user.toString() !== req.user.userId && !originalDesign.isPublic) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Create duplicate
    const duplicateData = originalDesign.toObject();
    delete duplicateData._id;
    delete duplicateData.createdAt;
    delete duplicateData.updatedAt;
    
    duplicateData.user = req.user.userId;
    duplicateData.title = `${duplicateData.title} (Copy)`;
    duplicateData.status = 'draft';
    duplicateData.isPublic = false;
    duplicateData.orderInfo = {};

    const duplicateDesign = new Design(duplicateData);
    await duplicateDesign.save();

    // Add to user's designs
    await User.findByIdAndUpdate(req.user.userId, {
      $push: { designs: duplicateDesign._id }
    });

    await duplicateDesign.populate('user', 'firstName lastName email');

    res.status(201).json({
      message: 'Design duplicated successfully',
      design: duplicateDesign
    });
  } catch (error) {
    console.error('Duplicate design error:', error);
    res.status(500).json({ error: 'Failed to duplicate design' });
  }
});


module.exports = router;