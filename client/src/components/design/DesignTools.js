import React, { useState, useEffect } from 'react';
import { 
  Type, Image, Palette, Plus, Trash2, Upload, Loader,
  Heart, Star, Circle, Square, Smile, Award, Crown, Gift,
  Sun, Moon, Cloud, Zap, Music, Camera, Coffee, Flag
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { API_BASE_URL } from '../../contexts/AuthContext';

const DesignTools = ({ design, currentSide, onUpdateDesign, onUpdateElements, selectedElement, onSelectElement }) => {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState('text');
  const [textInput, setTextInput] = useState('');
  const [fontSize, setFontSize] = useState(16);
  const [textColor, setTextColor] = useState('#000000');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const icons = [
    { name: 'Heart', component: Heart },
    { name: 'Star', component: Star },
    { name: 'Circle', component: Circle },
    { name: 'Square', component: Square },
    { name: 'Smile', component: Smile },
    { name: 'Award', component: Award },
    { name: 'Crown', component: Crown },
    { name: 'Gift', component: Gift },
    { name: 'Sun', component: Sun },
    { name: 'Moon', component: Moon },
    { name: 'Cloud', component: Cloud },
    { name: 'Zap', component: Zap },
    { name: 'Music', component: Music },
    { name: 'Camera', component: Camera },
    { name: 'Coffee', component: Coffee },
    { name: 'Flag', component: Flag }
  ];

  const addIconElement = (IconComponent, iconName) => {
    const currentElements = [...design.elements[currentSide]];
    const newElement = {
      type: 'shape',
      content: iconName,
      position: { x: 100, y: 100 },
      size: { width: 50, height: 50 },
      rotation: 0,
      style: {
        color: textColor,
        opacity: 1
      },
      zIndex: currentElements.length + 1
    };

    onUpdateElements([...currentElements, newElement]);
    onSelectElement(currentElements.length);
  };

  const addTextElement = () => {
    if (!textInput.trim()) return;

    const currentElements = [...design.elements[currentSide]];
    
    // Calculate initial size based on text content and fontSize
    const tempDiv = document.createElement('div');
    tempDiv.style.fontSize = `${fontSize}px`;
    tempDiv.style.fontFamily = 'Arial';
    tempDiv.style.position = 'absolute';
    tempDiv.style.visibility = 'hidden';
    tempDiv.style.whiteSpace = 'nowrap';
    tempDiv.textContent = textInput;
    document.body.appendChild(tempDiv);
    
    const width = Math.max(tempDiv.offsetWidth + 20, 50);
    const height = Math.max(tempDiv.offsetHeight + 10, 30);
    
    document.body.removeChild(tempDiv);
    
    const newElement = {
      type: 'text',
      content: textInput,
      position: { x: 100, y: 100 },
      size: { width, height },
      rotation: 0,
      style: {
        color: textColor,
        fontSize: Math.min(Math.max(fontSize, 8), 40), // Constrain fontSize between 8 and 40
        fontFamily: 'Arial',
        fontWeight: 'normal',
        textAlign: 'left',
        opacity: 1
      },
      zIndex: currentElements.length + 1
    };

    onUpdateElements([...currentElements, newElement]);
    // Select the newly added element
    onSelectElement(currentElements.length);
    setTextInput('');
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image file size must be less than 5MB');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(`${API_BASE_URL}/designs/upload-image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        
        // Construct the full image URL from the backend response
        const fullImageUrl = `${API_BASE_URL.replace('/api', '')}${data.imageUrl}`;
        
        // Add the uploaded image to the current side
        const currentElements = [...design.elements[currentSide]];
        const newElement = {
          type: 'image',
          content: fullImageUrl, // Full URL for the image
          position: { x: 100, y: 100 },
          size: { width: 150, height: 150 }, // Default size
          rotation: 0,
          style: {
            opacity: 1
          },
          zIndex: currentElements.length + 1
        };

        onUpdateElements([...currentElements, newElement]);
        alert('Image uploaded successfully!');
      } else {
        const errorData = await response.json();
        alert(`Upload failed: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading image. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      // Reset the file input
      event.target.value = '';
    }
  };

  const updateSelectedElement = (updates) => {
    if (selectedElement === null) return;

    const currentElements = [...design.elements[currentSide]];
    currentElements[selectedElement] = {
      ...currentElements[selectedElement],
      ...updates
    };

    onUpdateElements(currentElements);
  };

  const deleteSelectedElement = () => {
    if (selectedElement === null) return;

    const currentElements = design.elements[currentSide].filter((_, index) => index !== selectedElement);
    onUpdateElements(currentElements);
    onSelectElement(null);
  };

  const selectedEl = selectedElement !== null ? design.elements[currentSide][selectedElement] : null;

  useEffect(() => {
    if (selectedEl?.type === 'image') {
      setActiveTab('image');
    } else if (selectedEl?.type === 'text') {
      setActiveTab('text');
    }
    // Do not force tab if user clicks a tab manually
  }, [selectedEl]);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Design Tools - {currentSide.charAt(0).toUpperCase() + currentSide.slice(1)}</h3>
      
      {/* Shirt settings (moved from tab to top) */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Shirt Color</label>
          <select
            value={design.shirtColor}
            onChange={(e) => onUpdateDesign({ shirtColor: e.target.value.toLowerCase() })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="white">White</option>
            <option value="black">Black</option>
            <option value="blue">Blue</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Shirt Style</label>
          <select
            value={design.shirtStyle}
            onChange={(e) => onUpdateDesign({ shirtStyle: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="shirt">T-Shirt</option>
            <option value="hoodie">Hoodie</option>
            <option value="tank">Tank Top</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Size</label>
          <select
            value={design.shirtSize}
            onChange={(e) => onUpdateDesign({ shirtSize: e.target.value })}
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
          onClick={() => setActiveTab('icons')}
          className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
            activeTab === 'icons'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Star className="h-4 w-4" />
          <span>Icons</span>
        </button>
      </div>

      {/* Icons Grid */}
      {activeTab === 'icons' && (
        <div className="grid grid-cols-4 gap-4 p-4">
          {icons.map((icon) => (
            <button
              key={icon.name}
              onClick={() => addIconElement(icon.component, icon.name)}
              className="p-4 border rounded-lg hover:bg-gray-50 flex flex-col items-center space-y-2"
            >
              <icon.component className="h-8 w-8" />
              <span className="text-xs">{icon.name}</span>
            </button>
          ))}
        </div>
      )}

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


          {selectedEl && selectedEl.type === 'text' && (
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Edit Selected Text</h4>
              <div className="space-y-3">
                <input
                  type="text"
                  value={selectedEl.content}
                  onChange={(e) => {
                    // Calculate new size based on updated text
                    const tempDiv = document.createElement('div');
                    tempDiv.style.fontSize = `${selectedEl.style.fontSize}px`;
                    tempDiv.style.fontFamily = selectedEl.style.fontFamily || 'Arial';
                    tempDiv.style.position = 'absolute';
                    tempDiv.style.visibility = 'hidden';
                    tempDiv.style.whiteSpace = 'nowrap';
                    tempDiv.textContent = e.target.value;
                    document.body.appendChild(tempDiv);
                    
                    const width = Math.max(tempDiv.offsetWidth + 20, 50);
                    const height = Math.max(tempDiv.offsetHeight + 10, 30);
                    
                    document.body.removeChild(tempDiv);

                    updateSelectedElement({ 
                      content: e.target.value,
                      size: { width, height }
                    });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Font Size
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="8"
                        max="40"
                        value={selectedEl.style.fontSize}
                        onChange={(e) => {
                          const newFontSize = Math.min(parseInt(e.target.value), 40);
                          
                          // Create a temporary element to measure text size
                          const tempDiv = document.createElement('div');
                          tempDiv.style.fontSize = `${newFontSize}px`;
                          tempDiv.style.fontFamily = selectedEl.style.fontFamily || 'Arial';
                          tempDiv.style.position = 'absolute';
                          tempDiv.style.visibility = 'hidden';
                          tempDiv.style.whiteSpace = 'nowrap';
                          tempDiv.textContent = selectedEl.content;
                          document.body.appendChild(tempDiv);
                          
                          const width = Math.max(tempDiv.offsetWidth + 20, 50);
                          const height = Math.max(tempDiv.offsetHeight + 10, 30);
                          
                          document.body.removeChild(tempDiv);

                          updateSelectedElement({
                            style: { ...selectedEl.style, fontSize: newFontSize },
                            size: { width, height }
                          });
                        }}
                        className="w-full"
                      />
                      <span className="text-sm text-gray-600">{selectedEl.style.fontSize}px</span>
                    </div>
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

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rotation
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={selectedEl.rotation || 0}
                    onChange={(e) => updateSelectedElement({
                      rotation: parseInt(e.target.value)
                    })}
                    className="w-full"
                  />
                  <span className="text-sm text-gray-600">{selectedEl.rotation || 0}°</span>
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

      {/* Image Tools */}
      {activeTab === 'image' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Image
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              {isUploading ? (
                <div className="space-y-3">
                  <Loader className="h-8 w-8 text-blue-500 animate-spin mx-auto" />
                  <p className="text-sm text-gray-600">Uploading image...</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              ) : (
                <div>
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-2">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500 mb-4">
                    PNG, JPG, GIF, WebP up to 5MB
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                    disabled={isUploading}
                  />
                  <label
                    htmlFor="image-upload"
                    className="inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Choose Image
                  </label>
                </div>
              )}
            </div>
          </div>

          {selectedEl && selectedEl.type === 'image' && (
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Edit Selected Image</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <img
                    src={selectedEl.content}
                    alt="Selected"
                    className="w-16 h-16 object-cover rounded border"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Opacity
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={(selectedEl.style.opacity || 1) * 100}
                    onChange={(e) => updateSelectedElement({
                      style: { ...selectedEl.style, opacity: parseInt(e.target.value) / 100 }
                    })}
                    className="w-full"
                  />
                  <span className="text-sm text-gray-600">{Math.round((selectedEl.style.opacity || 1) * 100)}%</span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Size
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="300"
                    value={ selectedEl.size.width }
                    onChange={(e) => updateSelectedElement(
                      { ...selectedEl, size: { width: parseInt(e.target.value), height: parseInt(e.target.value) } }
                    )}
                    className="w-full"
                  />
                </div>

                <button
                  onClick={deleteSelectedElement}
                  className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center justify-center space-x-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete Image</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Shirt Tools */}
      {/* The Shirt tools section is now moved to the top of the panel */}
    </div>
  );
};

export default DesignTools; 