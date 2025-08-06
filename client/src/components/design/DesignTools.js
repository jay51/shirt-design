import React, { useState } from 'react';
import { Type, Image, Palette, Plus, Trash2 } from 'lucide-react';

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

export default DesignTools; 