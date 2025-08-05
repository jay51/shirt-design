// routes/email.js
const express = require('express');
const Design = require('../models/Design');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');
const { sendDesignEmail } = require('../utils/emailService');

const router = express.Router();

// Send design to business email
router.post('/send-design/:id', authMiddleware, async (req, res) => {
  try {
    const { customerInfo, orderDetails, specialInstructions } = req.body;
    
    const design = await Design.findById(req.params.id).populate('user', 'firstName lastName email');
    
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    // Check ownership
    if (design.user._id.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update design with order info
    design.orderInfo = {
      quantity: orderDetails?.quantity || 1,
      customerEmail: customerInfo?.email || design.user.email,
      customerName: `${customerInfo?.firstName || design.user.firstName} ${customerInfo?.lastName || design.user.lastName}`,
      shippingAddress: customerInfo?.shippingAddress || {},
      orderDate: new Date(),
      specialInstructions: specialInstructions || ''
    };
    
    design.status = 'ordered';
    await design.save();

    // Send email with design details
    await sendDesignEmail({
      design,
      customerInfo: customerInfo || {
        firstName: design.user.firstName,
        lastName: design.user.lastName,
        email: design.user.email
      },
      orderDetails: orderDetails || { quantity: 1 },
      specialInstructions
    });

    res.json({
      message: 'Design sent successfully',
      orderId: design._id
    });
  } catch (error) {
    console.error('Send design error:', error);
    res.status(500).json({ error: 'Failed to send design' });
  }
});

// Send design completion notification to customer
router.post('/notify-customer/:id', async (req, res) => {
  try {
    const { status, message, trackingNumber } = req.body;
    
    const design = await Design.findById(req.params.id).populate('user', 'firstName lastName email');
    
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    // Validate business admin (you might want to add admin middleware)
    const businessEmail = process.env.BUSINESS_EMAIL;
    
    // Update design status
    design.status = status || 'processing';
    if (trackingNumber) {
      design.orderInfo.trackingNumber = trackingNumber;
    }
    await design.save();

    // Send notification to customer
    const { sendEmail } = require('../utils/emailService');
    
    let emailSubject = 'Order Status Update - Your Custom Shirt Design';
    let emailContent = `
      <h2>Order Status Update</h2>
      <p>Hi ${design.user.firstName},</p>
      <p>Your custom shirt design order has been updated:</p>
      
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3>Design: ${design.title}</h3>
        <p><strong>Order ID:</strong> ${design._id}</p>
        <p><strong>Status:</strong> ${status}</p>
        <p><strong>Quantity:</strong> ${design.orderInfo.quantity}</p>
        ${trackingNumber ? `<p><strong>Tracking Number:</strong> ${trackingNumber}</p>` : ''}
      </div>
      
      ${message ? `<p><strong>Message:</strong> ${message}</p>` : ''}
      
      <p>Thank you for your business!</p>
      <p>Best regards,<br>Your Shirt Design Team</p>
    `;

    await sendEmail({
      to: design.user.email,
      subject: emailSubject,
      html: emailContent
    });

    res.json({
      message: 'Customer notification sent successfully'
    });
  } catch (error) {
    console.error('Customer notification error:', error);
    res.status(500).json({ error: 'Failed to send customer notification' });
  }
});

// Send design preview to customer email
router.post('/send-preview/:id', authMiddleware, async (req, res) => {
  try {
    const { recipientEmail, message } = req.body;
    
    const design = await Design.findById(req.params.id).populate('user', 'firstName lastName email');
    
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    // Check ownership
    if (design.user._id.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { sendEmail } = require('../utils/emailService');

    const emailContent = `
      <h2>Custom Shirt Design Preview</h2>
      <p>Hi there!</p>
      <p>${design.user.firstName} ${design.user.lastName} wanted to share this custom shirt design with you:</p>
      
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3>${design.title}</h3>
        ${design.description ? `<p>${design.description}</p>` : ''}
        <p><strong>Shirt Style:</strong> ${design.shirtStyle}</p>
        <p><strong>Shirt Color:</strong> ${design.shirtColor}</p>
        <p><strong>Size:</strong> ${design.shirtSize}</p>
        ${design.previewImage ? `<img src="data:image/png;base64,${design.previewImage}" alt="Design Preview" style="max-width: 300px; height: auto; border-radius: 8px;">` : ''}
      </div>
      
      ${message ? `<p><strong>Personal Message:</strong> ${message}</p>` : ''}
      
      <p>What do you think? Pretty cool, right?</p>
      <p>Create your own custom designs at ${process.env.FRONTEND_URL}</p>
    `;

    await sendEmail({
      to: recipientEmail,
      subject: `Check out this custom shirt design from ${design.user.firstName}!`,
      html: emailContent
    });

    res.json({
      message: 'Design preview sent successfully'
    });
  } catch (error) {
    console.error('Send preview error:', error);
    res.status(500).json({ error: 'Failed to send design preview' });
  }
});

// Get email templates
router.get('/templates', (req, res) => {
  const templates = {
    orderConfirmation: {
      subject: 'Order Confirmation - Custom Shirt Design',
      variables: ['customerName', 'designTitle', 'orderId', 'quantity', 'totalPrice']
    },
    designComplete: {
      subject: 'Your Custom Shirt Design is Ready!',
      variables: ['customerName', 'designTitle', 'orderId', 'trackingNumber']
    },
    orderShipped: {
      subject: 'Your Order is on the Way!',
      variables: ['customerName', 'orderId', 'trackingNumber', 'estimatedDelivery']
    }
  };

  res.json({ templates });
});

module.exports = router;