import React, { useState, useRef } from 'react';
import { 
  Heart, Star, Circle, Square, Smile, Award, Crown, Gift,
  Sun, Moon, Cloud, Zap, Music, Camera, Coffee, Flag
} from 'lucide-react';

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

const DesignCanvas = ({ design, currentSide, onUpdateElements, selectedElement, onSelectElement }) => {
  const canvasRef = useRef(null);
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
    
    const currentElements = [...design.elements[currentSide]];
    currentElements[selectedElement] = {
      ...currentElements[selectedElement],
      position: { x: Math.max(0, x), y: Math.max(0, y) }
    };
    
    onUpdateElements(currentElements);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="relative">
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Design Preview - {currentSide.charAt(0).toUpperCase() + currentSide.slice(1)}</h3>
        <p className="text-gray-600">Click elements to select and drag to move</p>
      </div>
      
      <div 
        ref={canvasRef}
        className="relative mx-auto border-2 border-gray-300 rounded-lg overflow-hidden cursor-crosshair"
        style={{
          width: design.canvas.width,
          height: design.canvas.height,
          backgroundColor: '#FFFFFF'
        }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Shirt silhouette as background image */}
        <div
          className="absolute inset-0 opacity-100 pointer-events-none"
          style={{
            backgroundImage: currentSide === 'front' ? `url('/images/${design.shirtStyle}-${design.shirtColor}-front.png')` : `url('/images/${design.shirtStyle}-${design.shirtColor}-back.png')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            width: '100%',
            height: '100%',
          }}
        />

        {/* Design elements for current side */}
        {design.elements[currentSide].map((element, index) => (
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
                  whiteSpace: 'nowrap',
                  width: 'auto',
                  height: 'auto',
                  maxWidth: `${design.canvas.width * 0.8}px`, // Limit text width to 80% of canvas
                  overflow: 'visible',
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
            {element.type === 'shape' && (
              <div style={{ color: element.style.color || '#000000', opacity: element.style.opacity || 1 }}>
                {React.createElement(icons.find(i => i.name === element.content)?.component || Star, {
                  size: '100%',
                  strokeWidth: 1.5
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DesignCanvas; 