import React, { useState, useRef } from 'react';

const DesignCanvas = ({ design, onUpdateDesign, selectedElement, onSelectElement }) => {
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
            <svg viewBox="0 0 400 500" className="w-full h-full" fill="currentColor">
                <path d="
                    M100 50 Q90 10 50 10 Q10 10 0 60
                    L0 100 Q30 100 30 130 L30 450 Q30 480 60 480
                    H340 Q370 480 370 450 L370 130 Q370 100 400 100
                    V60 Q390 10 350 10 Q310 10 300 50
                    H260 Q240 20 200 20 Q160 20 140 50
                    H100 Z" />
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

export default DesignCanvas; 