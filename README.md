# Custom Shirt Designer Backend

A comprehensive Node.js backend API for a custom shirt design website with user authentication, design management, and email functionality.

## Features

- 🔐 **User Authentication** - JWT-based auth with email verification
- 👕 **Design Management** - Create, save, and manage custom shirt designs
- 📧 **Email Integration** - Send designs to business email, customer notifications
- 🖼️ **File Upload** - Image upload for custom graphics
- 📱 **RESTful API** - Clean, well-documented endpoints
- 🛡️ **Security** - Password hashing, rate limiting, input validation
- 📊 **Database** - MongoDB with Mongoose ODM

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo>
cd shirt-designer-backend
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Required
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/shirt-designer
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=http://localhost:3000

# Email (Gmail example)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
BUSINESS_EMAIL=orders@yourcompany.com
```

### 3. Start MongoDB

```bash
# Using MongoDB locally
mongod

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 4. Run the Server

```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/verify-email` - Verify email address
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/logout` - Logout user

### Designs
- `GET /api/designs` - Get user's designs
- `GET /api/designs/public` - Get public designs gallery
- `GET /api/designs/:id` - Get single design
- `POST /api/designs` - Create new design
- `PUT /api/designs/:id` - Update design
- `DELETE /api/designs/:id` - Delete design
- `POST /api/designs/upload-image` - Upload design image
- `POST /api/designs/:id/duplicate` - Duplicate design

### Email
- `POST /api/email/send-design/:id` - Send design to business
- `POST /api/email/notify-customer/:id` - Notify customer of status
- `POST /api/email/send-preview/:id` - Send design preview
- `GET /api/email/templates` - Get email templates

## Data Models

### User Model
```javascript
{
  email: String (required, unique),
  password: String (required, hashed),
  firstName: String (required),
  lastName: String (required),
  isEmailVerified: Boolean,
  designs: [ObjectId] (ref: Design)
}
```

### Design Model
```javascript
{
  title: String (required),
  description: String,
  user: ObjectId (ref: User),
  shirtStyle: String (t-shirt, hoodie, tank-top, long-sleeve),
  shirtColor: String,
  shirtSize: String (XS, S, M, L, XL, XXL),
  designArea: String (front, back, both),
  elements: {
    front: [DesignElement],
    back: [DesignElement]
  },
  canvas: {
    width: Number,
    height: Number,
    backgroundColor: String
  },
  previewImage: String (base64),
  isPublic: Boolean,
  status: String (draft, completed, ordered, processing),
  pricing: {
    basePrice: Number,
    designComplexity: Number,
    totalPrice: Number
  }
}
```

### Design Element Schema
```javascript
{
  type: String (text, image, shape),
  content: String,
  position: { x: Number, y: Number },
  size: { width: Number, height: Number },
  rotation: Number,
  style: {
    color: String,
    fontSize: Number,
    fontFamily: String,
    opacity: Number
  },
  zIndex: Number
}
```

## Email Configuration

### Gmail Setup
1. Enable 2FA on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → App passwords
   - Generate password for "Mail"
3. Use the app password in `EMAIL_PASSWORD`

### SMTP Setup
For other email providers, configure SMTP settings:
```env
EMAIL_SERVICE=smtp
SMTP_HOST=your-smtp-host.com
SMTP_PORT=587
SMTP_SECURE=false
EMAIL_USER=your-email@domain.com
EMAIL_PASSWORD=your-password
```

## File Upload

Images are stored in `uploads/designs/` directory. Supported formats:
- JPEG/JPG
- PNG
- GIF
- SVG

Max file size: 10MB (configurable)

## Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ CORS protection
- ✅ Rate limiting
- ✅ Input validation
- ✅ File type validation
- ✅ SQL injection prevention (NoSQL)

## Development

### Project Structure
```
├── server.js              # Main server file
├── models/
│   ├── User.js            # User model
│   └── Design.js          # Design model
├── routes/
│   ├── auth.js            # Authentication routes
│   ├── designs.js         # Design routes
│   └── email.js           # Email routes
├── middleware/
│   └── auth.js            # Authentication middleware
├── utils/
│   └── emailService.js    # Email utility functions
└── uploads/               # File upload directory
```

### Running Tests
```bash
npm test
```

### Linting
```bash
npm run lint
```

## Production Deployment

### Environment Variables
Set all required environment variables:
- `NODE_ENV=production`
- `MONGODB_URI` (production database)
- `JWT_SECRET` (strong random string)
- Email configuration
- Business email settings

### Security Recommendations
1. Use strong JWT secrets
2. Enable HTTPS
3. Set up proper CORS origins
4. Use environment variables for secrets
5. Enable MongoDB authentication
6. Set up monitoring and logging

### Deployment Platforms
This backend works with:
- **Heroku** - Easy deployment with MongoDB Atlas
- **DigitalOcean** - App platform or droplets
- **AWS** - EC2, Elastic Beanstalk, or Lambda
- **Railway** - Simple deployment
- **Render** - Free tier available

### MongoDB Hosting
- **MongoDB Atlas** - Cloud MongoDB (recommended)
- **Local MongoDB** - For development
- **Docker** - Containerized deployment

## API Usage Examples

### Register User
```javascript
fetch('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123',
    firstName: 'John',
    lastName: 'Doe'
  })
})
```

### Create Design
```javascript
fetch('/api/designs', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer your-jwt-token'
  },
  body: JSON.stringify({
    title: 'My Cool Design',
    shirtStyle: 't-shirt',
    shirtColor: '#FF0000',
    elements: {
      front: [{
        type: 'text',
        content: 'Hello World',
        position: { x: 100, y: 100 },
        style: { color: '#FFFFFF', fontSize: 24 }
      }],
      back: []
    }
  })
})
```

### Send Design to Business
```javascript
fetch('/api/email/send-design/DESIGN_ID', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer your-jwt-token'
  },
  body: JSON.stringify({
    customerInfo: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com'
    },
    orderDetails: {
      quantity: 2
    },
    specialInstructions: 'Please use high-quality print'
  })
})
```

## Troubleshooting

### Common Issues

**MongoDB Connection Error**
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod
```

**Email Not Sending**
- Check Gmail app password
- Verify SMTP settings
- Check firewall/network restrictions

**JWT Token Issues**
- Ensure JWT_SECRET is set
- Check token expiration
- Verify Authorization header format

**File Upload Fails**
- Check upload directory permissions
- Verify file size limits
- Ensure supported file types

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the API documentation
3. Check server logs for errors
4. Verify environment configuration

## License

MIT License - feel free to use this for your projects!