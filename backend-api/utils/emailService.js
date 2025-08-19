// utils/emailService.js
const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  // Gmail configuration (you can change this to your preferred email service)
  if (process.env.EMAIL_SERVICE === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD // Use app password for Gmail
      }
    });
  }

  // SMTP configuration for other email services
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

// Send basic email
const sendEmail = async ({ to, subject, html, text, attachments = [] }) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${process.env.COMPANY_NAME || 'Shirt Designer'}" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ''), // Strip HTML for text version
      attachments
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return info;

  } catch (error) {
    console.error('Email sending failed:', error);
    throw error;
  }
};

// Send design to business email
const sendDesignEmail = async (design) => {
  try {
    const businessEmail = process.env.BUSINESS_EMAIL;
    
    if (!businessEmail) {
      throw new Error('Business email not configured');
    }

    // Create design summary
    const designElements = {
      front: design.elements.front.length,
      back: design.elements.back.length
    };

    const totalPrice = design.pricing.totalPrice.toFixed(2);

    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333; border-bottom: 2px solid #4CAF50; padding-bottom: 10px;">
          New Custom Shirt Order
        </h1>
        
        <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="color: #4CAF50; margin-top: 0;">Order Details</h2>
          <p><strong>Order ID:</strong> ${design._id}</p>
          <p><strong>Order Date:</strong> ${new Date().toLocaleDateString()}</p>
          <p><strong>Status:</strong> ${design.status}</p>
        </div>

        <div style="background-color: #f0f8ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="color: #2196F3; margin-top: 0;">Customer Information</h2>
          <p><strong>Name:</strong> ${design.user.firstName} ${design.user.lastName}</p>
          <p><strong>Email:</strong> ${design.user.email}</p>
          ${design.user.phone ? `<p><strong>Phone:</strong> ${design.user.phone}</p>` : ''}
          
          ${design.orderInfo.shippingAddress ? `
            <h3>Shipping Address:</h3>
            <p>
              ${design.orderInfo.shippingAddress.street}<br>
              ${design.orderInfo.shippingAddress.city}, ${design.orderInfo.shippingAddress.state} ${design.orderInfo.shippingAddress.zipCode}<br>
              ${design.orderInfo.shippingAddress.country || 'USA'}
            </p>
          ` : ''}
        </div>

        <div style="background-color: #fff3e0; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="color: #FF9800; margin-top: 0;">Design Specifications</h2>
          <p><strong>Design Title:</strong> ${design.title}</p>
          ${design.description ? `<p><strong>Description:</strong> ${design.description}</p>` : ''}
          <p><strong>Shirt Style:</strong> ${design.shirtStyle}</p>
          <p><strong>Shirt Color:</strong> ${design.shirtColor}</p>
          <p><strong>Size:</strong> ${design.shirtSize}</p>
          <p><strong>Design Area:</strong> ${design.designArea}</p>
          <p><strong>Quantity:</strong> ${design.orderInfo.quantity || 1}</p>
          
          <h3>Design Elements:</h3>
          <ul>
            <li>Front elements: ${designElements.front}</li>
            <li>Back elements: ${designElements.back}</li>
            <li>Total elements: ${designElements.front + designElements.back}</li>
          </ul>
          
          <h3>Canvas Size:</h3>
          <p>${design.canvas.width} x ${design.canvas.height} pixels</p>
        </div>

        <div style="background-color: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="color: #4CAF50; margin-top: 0;">Pricing</h2>
          <p><strong>Base Price:</strong> $${design.pricing.basePrice.toFixed(2)}</p>
          <p><strong>Design Complexity:</strong> ${design.pricing.designComplexity} (+$${(design.pricing.designComplexity * 0.5).toFixed(2)})</p>
          <p><strong>Quantity:</strong> ${design.orderInfo.quantity || 1}</p>
          <p style="font-size: 18px; font-weight: bold; color: #4CAF50;">
            <strong>Total Price:</strong> $${(totalPrice * (design.orderInfo.quantity || 1)).toFixed(2)}
          </p>
        </div>

        ${design.orderInfo.specialInstructions ? `
          <div style="background-color: #fff8e1; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="color: #FFC107; margin-top: 0;">Special Instructions</h2>
            <p style="font-style: italic;">${design.orderInfo.specialInstructions}</p>
          </div>
        ` : ''}

        <div style="background-color: #fce4ec; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="color: #E91E63; margin-top: 0;">Design Data</h2>
          <p><strong>Design JSON:</strong></p>
          <pre style="background-color: #f5f5f5; padding: 10px; border-radius: 4px; overflow-x: auto; font-size: 12px;">
${JSON.stringify(design.elements, null, 2)}
          </pre>
        </div>

        ${design.previewImage ? `
          <div style="text-align: center; margin: 20px 0;">
            <h2 style="color: #333;">Design Preview</h2>
            <img src="data:image/png;base64,${design.previewImage}" 
                 alt="Design Preview" 
                 style="max-width: 400px; height: auto; border: 2px solid #ddd; border-radius: 8px;">
          </div>
        ` : ''}

        <div style="background-color: #f0f0f0; padding: 15px; border-radius: 8px; margin-top: 30px; text-align: center;">
          <p style="margin: 0; color: #666;">
            This email was automatically generated from your Custom Shirt Designer website.
          </p>
        </div>
      </div>
    `;

    await sendEmail({
      to: businessEmail,
      subject: `New Custom Shirt Order - ${design.title} (#${design._id})`,
      html: emailContent
    });

    // Also send confirmation to customer
    const customerConfirmation = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #4CAF50;">Order Confirmation</h1>
        <p>Hi ${design.user.firstName},</p>
        <p>Thank you for your custom shirt design order! We've received your design and will begin processing it shortly.</p>
        
        <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Order Summary</h3>
          <p><strong>Order ID:</strong> ${design._id}</p>
          <p><strong>Design:</strong> ${design.title}</p>
          <p><strong>Quantity:</strong> ${design.orderInfo.quantity || 1}</p>
          <p><strong>Total:</strong> $${(totalPrice * (design.orderInfo.quantity || 1)).toFixed(2)}</p>
        </div>
        
        <p>We'll send you updates as your order progresses. If you have any questions, please don't hesitate to contact us.</p>
        <p>Thank you for choosing our custom shirt design service!</p>
      </div>
    `;

    await sendEmail({
      to: design.user.email,
      subject: `Order Confirmation - ${design.title}`,
      html: customerConfirmation
    });

  } catch (error) {
    console.error('Design email sending failed:', error);
    throw error;
  }
};

// Send bulk emails (for marketing, etc.)
const sendBulkEmail = async ({ recipients, subject, html, text }) => {
  try {
    const transporter = createTransporter();
    const results = [];

    for (const recipient of recipients) {
      try {
        const info = await transporter.sendMail({
          from: `"${process.env.COMPANY_NAME || 'Shirt Designer'}" <${process.env.EMAIL_USER}>`,
          to: recipient,
          subject,
          html,
          text: text || html.replace(/<[^>]*>/g, '')
        });
        
        results.push({ email: recipient, success: true, messageId: info.messageId });
      } catch (error) {
        results.push({ email: recipient, success: false, error: error.message });
      }
    }

    return results;
  } catch (error) {
    console.error('Bulk email sending failed:', error);
    throw error;
  }
};

module.exports = {
  sendEmail,
  sendDesignEmail,
  sendBulkEmail
};