const express = require('express');
const Design = require('../models/Design');
const { authMiddleware } = require('../middleware/auth');
const { adminMiddleware } = require('../middleware/admin');

const router = express.Router();

// Get all orders (admin only)
router.get('/orders', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { filter = 'all', sort = 'date', order = 'desc' } = req.query;

    // Build query for ordered designs
    const baseQuery = {
      status: (filter !== 'all') ? filter : { $ne: 'draft' } // Exclude drafts
    };
    
    // Build sort
    const sortOptions = {
      date: { createdAt: order === 'desc' ? -1 : 1 },
      status: { status: order === 'desc' ? -1 : 1, createdAt: -1 }
    };
    
    const orders = await Design.find(baseQuery)
      .populate('user', 'firstName lastName email')
      .sort(sortOptions[sort])
      .exec();

    res.json({
      orders: orders.map(order => ({
        _id: order._id,
        design: {
          title: order.title,
          shirtStyle: order.shirtStyle,
          shirtColor: order.shirtColor,
          shirtSize: order.shirtSize
        },
        customer: {
          name: `${order.user.firstName} ${order.user.lastName}`,
          email: order.user.email
        },
        status: order.status,
        createdAt: order.createdAt,
        orderInfo: order.orderInfo
      }))
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Update order status (admin only)
router.put('/orders/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Design.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.status = status;
    await order.save();

    res.json({ message: 'Order status updated successfully', order });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

module.exports = router;