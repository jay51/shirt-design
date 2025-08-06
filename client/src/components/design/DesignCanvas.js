import React, { useState, useRef } from 'react';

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