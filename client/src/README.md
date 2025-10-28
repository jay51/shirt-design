# Shirt Design App - Component Structure

This React application has been refactored into a modular component structure for better maintainability and organization.

## Directory Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── LoginForm.js          # User login form
│   │   └── RegisterForm.js       # User registration form
│   ├── dashboard/
│   │   └── Dashboard.js          # Main dashboard view
│   ├── design/
│   │   ├── DesignCanvas.js       # Interactive design canvas
│   │   ├── DesignStudio.js       # Main design studio page
│   │   ├── DesignTools.js        # Design editing tools
│   │   └── SendDesignModal.js    # Modal for sending designs
│   ├── layout/
│   │   └── Navigation.js         # Main navigation component
│   └── index.js                  # Component exports
├── contexts/
│   └── AuthContext.js            # Authentication context and API utilities
├── App.js                        # Main app component
└── index.js                      # App entry point
```

## Component Descriptions

### Authentication Components (`/auth`)
- **LoginForm**: Handles user login with email/password
- **RegisterForm**: Handles user registration with form validation

### Dashboard Components (`/dashboard`)
- **Dashboard**: Main dashboard showing user stats and design list

### Design Components (`/design`)
- **DesignCanvas**: Interactive canvas for designing shirts with drag-and-drop
- **DesignStudio**: Main design page that combines canvas and tools
- **DesignTools**: Toolbar for adding text, images, and customizing shirt properties
- **SendDesignModal**: Modal for sending completed designs to print

### Layout Components (`/layout`)
- **Navigation**: Main navigation bar with user menu and mobile responsiveness

### Context (`/contexts`)
- **AuthContext**: Provides authentication state, API calls, and user management

## Key Features

### Design Studio
- Interactive canvas with drag-and-drop functionality
- Text and image element support
- Real-time design preview
- Shirt customization (color, style, size)

### Authentication
- JWT-based authentication
- Persistent login state
- Form validation and error handling

### Dashboard
- Design statistics and overview
- Design management and organization
- Quick access to design studio

## API Integration

The app uses a RESTful API with the following endpoints:
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user
- `GET /api/designs` - Get user designs
- `POST /api/designs` - Save design
- `POST /api/email/send-design/:id` - Send design to print

## Usage

To use the components, import them from the components directory:

```javascript
import { LoginForm, Dashboard, DesignStudio } from './components';
```

Or import individual components:

```javascript
import LoginForm from './components/auth/LoginForm';
import DesignCanvas from './components/design/DesignCanvas';
```

## Benefits of This Structure

1. **Modularity**: Each component has a single responsibility
2. **Reusability**: Components can be easily reused across the app
3. **Maintainability**: Easier to find and modify specific functionality
4. **Scalability**: New features can be added as separate components
5. **Testing**: Individual components can be tested in isolation
6. **Code Organization**: Clear separation of concerns and logical grouping 




# TODO
- Add shiping address to UI and save in api ✅
- Allow for designs to be public 
- Add Icons for the user to pick from
- Allow the user to pick from hoodies, longsleeve, short sleeve, and tank tops
- Add admin page and admin user
