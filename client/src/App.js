import React, { useState, useEffect, createContext, useContext } from 'react';
import { User, Shirt, Paintbrush, Mail, Home, LogOut, Menu, X, Plus, Save, Send, Eye, Palette, Type, Image, RotateCw, Trash2, Download } from 'lucide-react';

// API Configuration
const API_BASE_URL = 'http://192.168.1.12:3000/api';

// Auth Context
const AuthContext = createContext();

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setIsLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        logout();
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      
      if (response.ok) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('token', data.token);
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.log("line 74 ------------>", error)
      return { success: false, error: 'Network error' };
    }
  };

  const register = async (userData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });

      const data = await response.json();
      
      if (response.ok) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('token', data.token);
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.log("line 100 ------------>", error)
      return { success: false, error: 'Network error' };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login,
      register,
      logout,
      isLoading
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// Login Component
const LoginForm = ({ onToggle }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const result = await login(email, password);
    
    if (!result.success) {
      setError(result.error);
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <Shirt className="mx-auto h-12 w-12 text-indigo-600 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-gray-600 mt-2">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <button
              onClick={() => onToggle('register')}
              className="text-indigo-600 hover:text-indigo-500 font-medium"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// Register Component
const RegisterForm = ({ onToggle }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setIsLoading(false);
      return;
    }

    const result = await register({
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      password: formData.password
    });
    
    if (!result.success) {
      setError(result.error);
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <Shirt className="mx-auto h-12 w-12 text-indigo-600 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
          <p className="text-gray-600 mt-2">Start designing custom shirts</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                First Name
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <button
              onClick={() => onToggle('login')}
              className="text-indigo-600 hover:text-indigo-500 font-medium"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// Design Canvas Component
const DesignCanvas = ({ design, onUpdateDesign, selectedElement, onSelectElement }) => {
  const canvasRef = React.useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e, element, index) => {
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setDragOffset({
      x: x - element.position.x,
      y: y - element.position.y
    });
    setIsDragging(true);
    onSelectElement(index);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || selectedElement === null) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - dragOffset.x;
    const y = e.clientY - rect.top - dragOffset.y;
    
    const updatedElements = [...design.elements.front];
    updatedElements[selectedElement] = {
      ...updatedElements[selectedElement],
      position: { x: Math.max(0, x), y: Math.max(0, y) }
    };
    
    onUpdateDesign({
      ...design,
      elements: {
        ...design.elements,
        front: updatedElements
      }
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="relative">
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Design Preview</h3>
        <p className="text-gray-600">Click elements to select and drag to move</p>
      </div>
      
      <div 
        ref={canvasRef}
        className="relative mx-auto border-2 border-gray-300 rounded-lg overflow-hidden cursor-crosshair"
        style={{
          width: design.canvas.width,
          height: design.canvas.height,
          backgroundColor: design.shirtColor || '#FFFFFF'
        }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Shirt silhouette */}
        <div className="absolute inset-0 opacity-10">
          <svg viewBox="0 0 400 500" className="w-full h-full">
            <path
              d="M50 100 Q50 50 100 50 L150 50 Q170 30 230 30 Q270 30 300 50 L350 50 Q400 50 400 100 L400 150 Q380 150 380 170 L380 450 Q380 480 350 480 L50 480 Q20 480 20 450 L20 170 Q20 150 0 150 L0 100 Q0 50 50 50"
              fill="currentColor"
            />
          </svg>
        </div>

        {/* Design elements */}
        {design.elements.front.map((element, index) => (
          <div
            key={index}
            className={`absolute cursor-move ${selectedElement === index ? 'ring-2 ring-blue-500' : ''}`}
            style={{
              left: element.position.x,
              top: element.position.y,
              width: element.size.width,
              height: element.size.height,
              transform: `rotate(${element.rotation || 0}deg)`,
              zIndex: element.zIndex || 1
            }}
            onMouseDown={(e) => handleMouseDown(e, element, index)}
          >
            {element.type === 'text' && (
              <div
                style={{
                  color: element.style.color || '#000000',
                  fontSize: `${element.style.fontSize || 16}px`,
                  fontFamily: element.style.fontFamily || 'Arial',
                  fontWeight: element.style.fontWeight || 'normal',
                  textAlign: element.style.textAlign || 'left',
                  opacity: element.style.opacity || 1,
                  whiteSpace: 'nowrap'
                }}
              >
                {element.content}
              </div>
            )}
            
            {element.type === 'image' && (
              <img
                src={element.content}
                alt="Design element"
                className="w-full h-full object-contain"
                draggable={false}
                style={{
                  opacity: element.style.opacity || 1
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Design Tools Component
const DesignTools = ({ design, onUpdateDesign, selectedElement, onSelectElement }) => {
  const [activeTab, setActiveTab] = useState('text');
  const [textInput, setTextInput] = useState('');
  const [fontSize, setFontSize] = useState(16);
  const [textColor, setTextColor] = useState('#000000');

  const addTextElement = () => {
    if (!textInput.trim()) return;

    const newElement = {
      type: 'text',
      content: textInput,
      position: { x: 100, y: 100 },
      size: { width: 200, height: 50 },
      rotation: 0,
      style: {
        color: textColor,
        fontSize: fontSize,
        fontFamily: 'Arial',
        fontWeight: 'normal',
        textAlign: 'left',
        opacity: 1
      },
      zIndex: design.elements.front.length + 1
    };

    onUpdateDesign({
      ...design,
      elements: {
        ...design.elements,
        front: [...design.elements.front, newElement]
      }
    });

    setTextInput('');
  };

  const updateSelectedElement = (updates) => {
    if (selectedElement === null) return;

    const updatedElements = [...design.elements.front];
    updatedElements[selectedElement] = {
      ...updatedElements[selectedElement],
      ...updates
    };

    onUpdateDesign({
      ...design,
      elements: {
        ...design.elements,
        front: updatedElements
      }
    });
  };

  const deleteSelectedElement = () => {
    if (selectedElement === null) return;

    const updatedElements = design.elements.front.filter((_, index) => index !== selectedElement);
    
    onUpdateDesign({
      ...design,
      elements: {
        ...design.elements,
        front: updatedElements
      }
    });

    onSelectElement(null);
  };

  const selectedEl = selectedElement !== null ? design.elements.front[selectedElement] : null;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Design Tools</h3>
      
      {/* Tool Tabs */}
      <div className="flex space-x-1 mb-4">
        <button
          onClick={() => setActiveTab('text')}
          className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
            activeTab === 'text'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Type className="h-4 w-4" />
          <span>Text</span>
        </button>
        <button
          onClick={() => setActiveTab('image')}
          className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
            activeTab === 'image'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Image className="h-4 w-4" />
          <span>Image</span>
        </button>
        <button
          onClick={() => setActiveTab('shirt')}
          className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
            activeTab === 'shirt'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Palette className="h-4 w-4" />
          <span>Shirt</span>
        </button>
      </div>

      {/* Text Tools */}
      {activeTab === 'text' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add Text
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Enter text..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={addTextElement}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Font Size
              </label>
              <input
                type="range"
                min="8"
                max="72"
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value))}
                className="w-full"
              />
              <span className="text-sm text-gray-600">{fontSize}px</span>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Color
              </label>
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="w-full h-10 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          {selectedEl && selectedEl.type === 'text' && (
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Edit Selected Text</h4>
              <div className="space-y-3">
                <input
                  type="text"
                  value={selectedEl.content}
                  onChange={(e) => updateSelectedElement({ content: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Font Size
                    </label>
                    <input
                      type="range"
                      min="8"
                      max="72"
                      value={selectedEl.style.fontSize}
                      onChange={(e) => updateSelectedElement({
                        style: { ...selectedEl.style, fontSize: parseInt(e.target.value) }
                      })}
                      className="w-full"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Color
                    </label>
                    <input
                      type="color"
                      value={selectedEl.style.color}
                      onChange={(e) => updateSelectedElement({
                        style: { ...selectedEl.style, color: e.target.value }
                      })}
                      className="w-full h-8 border border-gray-300 rounded"
                    />
                  </div>
                </div>

                <button
                  onClick={deleteSelectedElement}
                  className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center justify-center space-x-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete Element</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Shirt Tools */}
      {activeTab === 'shirt' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Shirt Color
            </label>
            <input
              type="color"
              value={design.shirtColor}
              onChange={(e) => onUpdateDesign({ ...design, shirtColor: e.target.value })}
              className="w-full h-12 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Shirt Style
            </label>
            <select
              value={design.shirtStyle}
              onChange={(e) => onUpdateDesign({ ...design, shirtStyle: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="t-shirt">T-Shirt</option>
              <option value="hoodie">Hoodie</option>
              <option value="tank-top">Tank Top</option>
              <option value="long-sleeve">Long Sleeve</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Size
            </label>
            <select
              value={design.shirtSize}
              onChange={(e) => onUpdateDesign({ ...design, shirtSize: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="XS">XS</option>
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
              <option value="XL">XL</option>
              <option value="XXL">XXL</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
};

// Design Studio Component
const DesignStudio = () => {
  const { user, token } = useAuth();
  const [design, setDesign] = useState({
    title: 'New Design',
    description: '',
    shirtStyle: 't-shirt',
    shirtColor: '#FFFFFF',
    shirtSize: 'M',
    designArea: 'front',
    elements: {
      front: [],
      back: []
    },
    canvas: {
      width: 400,
      height: 500,
      backgroundColor: 'transparent'
    },
    status: 'draft'
  });
  const [selectedElement, setSelectedElement] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);

  const saveDesign = async () => {
    setIsSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/designs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(design)
      });

      if (response.ok) {
        const data = await response.json();
        alert('Design saved successfully!');
      } else {
        alert('Failed to save design');
      }
    } catch (error) {
      console.error('Save error:', error);
      alert('Error saving design');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Design Studio</h1>
            <p className="text-gray-600 mt-2">Create your custom shirt design</p>
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={saveDesign}
              disabled={isSaving}
              className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center space-x-2 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{isSaving ? 'Saving...' : 'Save Design'}</span>
            </button>
            
            <button
              onClick={() => setShowSendModal(true)}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center space-x-2"
            >
              <Send className="h-4 w-4" />
              <span>Send to Print</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex space-x-4">
          <input
            type="text"
            value={design.title}
            onChange={(e) => setDesign({ ...design, title: e.target.value })}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Design title..."
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Design Canvas */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <DesignCanvas
              design={design}
              onUpdateDesign={setDesign}
              selectedElement={selectedElement}
              onSelectElement={setSelectedElement}
            />
          </div>
        </div>

        {/* Design Tools */}
        <div className="lg:col-span-1">
          <DesignTools
            design={design}
            onUpdateDesign={setDesign}
            selectedElement={selectedElement}
            onSelectElement={setSelectedElement}
          />
        </div>
      </div>

      {/* Send Modal */}
      {showSendModal && (
        <SendDesignModal
          design={design}
          onClose={() => setShowSendModal(false)}
          onSend={() => {
            setShowSendModal(false);
            alert('Design sent successfully!');
          }}
        />
      )}
    </div>
  );
};

// Send Design Modal
const SendDesignModal = ({ design, onClose, onSend }) => {
  const { token } = useAuth();
  const [formData, setFormData] = useState({
    quantity: 1,
    specialInstructions: ''
  });
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSending(true);

    try {
      // First save the design
      const saveResponse = await fetch(`${API_BASE_URL}/designs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...design,
          status: 'completed'
        })
      });

      if (saveResponse.ok) {
        const savedDesign = await saveResponse.json();
        
        // Then send the design email
        const emailResponse = await fetch(`${API_BASE_URL}/email/send-design/${savedDesign.design._id}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            orderDetails: {
              quantity: formData.quantity
            },
            specialInstructions: formData.specialInstructions
          })
        });

        if (emailResponse.ok) {
          onSend();
        } else {
          alert('Failed to send design');
        }
      } else {
        alert('Failed to save design');
      }
    } catch (error) {
      console.error('Send error:', error);
      alert('Error sending design');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Send Design to Print</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantity
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Special Instructions (Optional)
            </label>
            <textarea
              value={formData.specialInstructions}
              onChange={(e) => setFormData({ ...formData, specialInstructions: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Any special printing instructions..."
            />
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">Order Summary</h3>
            <div className="text-sm text-blue-800 space-y-1">
              <p><strong>Design:</strong> {design.title}</p>
              <p><strong>Style:</strong> {design.shirtStyle}</p>
              <p><strong>Color:</strong> {design.shirtColor}</p>
              <p><strong>Size:</strong> {design.shirtSize}</p>
              <p><strong>Quantity:</strong> {formData.quantity}</p>
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSending}
              className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
            >
              {isSending ? 'Sending...' : 'Send Design'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Dashboard Component
const Dashboard = ({ onNavigate }) => {
  const { user, token } = useAuth();
  const [designs, setDesigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDesigns();
  }, []);

  const fetchDesigns = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/designs`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setDesigns(data.designs);
      }
    } catch (error) {
      console.error('Error fetching designs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user.firstName}!
          </h1>
          <p className="text-gray-600 mt-2">Manage your custom shirt designs</p>
        </div>
        
        <button
          onClick={() => onNavigate('studio')}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>New Design</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Shirt className="h-8 w-8 text-blue-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Designs</p>
              <p className="text-2xl font-bold text-gray-900">{designs.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Paintbrush className="h-8 w-8 text-green-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">
                {designs.filter(d => d.status === 'completed').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Mail className="h-8 w-8 text-purple-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Ordered</p>
              <p className="text-2xl font-bold text-gray-900">
                {designs.filter(d => d.status === 'ordered').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Eye className="h-8 w-8 text-orange-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Public</p>
              <p className="text-2xl font-bold text-gray-900">
                {designs.filter(d => d.isPublic).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Designs Grid */}
      {designs.length === 0 ? (
        <div className="text-center py-12">
          <Shirt className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No designs yet</h3>
          <p className="text-gray-600 mb-6">Start creating your first custom shirt design</p>
          <button
            onClick={() => onNavigate('studio')}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Create Your First Design
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {designs.map((design) => (
            <div key={design._id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {design.title}
                  </h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    design.status === 'completed' ? 'bg-green-100 text-green-800' :
                    design.status === 'ordered' ? 'bg-blue-100 text-blue-800' :
                    design.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {design.status}
                  </span>
                </div>
                
                <div className="text-sm text-gray-600 space-y-1 mb-4">
                  <p><strong>Style:</strong> {design.shirtStyle}</p>
                  <p><strong>Size:</strong> {design.shirtSize}</p>
                  <p><strong>Elements:</strong> {design.elements.front.length} front, {design.elements.back.length} back</p>
                  <p><strong>Created:</strong> {new Date(design.createdAt).toLocaleDateString()}</p>
                </div>

                <div className="flex space-x-2">
                  <button className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100">
                    <Eye className="h-4 w-4 inline mr-1" />
                    View
                  </button>
                  <button className="flex-1 px-3 py-2 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100">
                    <Paintbrush className="h-4 w-4 inline mr-1" />
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Main Navigation Component
const Navigation = ({ currentPage, onNavigate, user, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'studio', label: 'Design Studio', icon: Paintbrush },
    { id: 'gallery', label: 'Gallery', icon: Eye }
  ];

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <Shirt className="h-8 w-8 text-blue-500" />
            <span className="text-xl font-bold text-gray-900">ShirtDesigner</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                    currentPage === item.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-3">
              <User className="h-8 w-8 text-gray-400" />
              <div className="text-sm">
                <p className="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                <p className="text-gray-600">{user.email}</p>
              </div>
            </div>
            
            <button
              onClick={onLogout}
              className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
            >
              <LogOut className="h-5 w-5" />
              <span className="hidden md:inline">Logout</span>
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center space-x-3 px-4 py-2 rounded-lg ${
                      currentPage === item.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

// Main App Component
const App = () => {
  const [authMode, setAuthMode] = useState('login');
  const [currentPage, setCurrentPage] = useState('dashboard');

  return (
    <AuthProvider>
      <AppContent 
        authMode={authMode}
        setAuthMode={setAuthMode}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
    </AuthProvider>
  );
};

const AppContent = ({ authMode, setAuthMode, currentPage, setCurrentPage }) => {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        {authMode === 'login' ? (
          <LoginForm onToggle={setAuthMode} />
        ) : (
          <RegisterForm onToggle={setAuthMode} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navigation
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        user={user}
        onLogout={logout}
      />
      
      <main>
        {currentPage === 'dashboard' && (
          <Dashboard onNavigate={setCurrentPage} />
        )}
        {currentPage === 'studio' && (
          <DesignStudio />
        )}
        {currentPage === 'gallery' && (
          <div className="max-w-7xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Design Gallery</h1>
            <p className="text-gray-600">Gallery feature coming soon...</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;