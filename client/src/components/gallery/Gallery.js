import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { API_BASE_URL } from '../../contexts/AuthContext';
import DesignCanvas from '../design/DesignCanvas';

const Gallery = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [designs, setDesigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    fetchDesigns();
  }, []);

 const fetchDesigns = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/designs/public`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log(data)
        setDesigns(data.designs);
      }
    } catch (error) {
      console.error('Error fetching designs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyDesign = async (design_id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/designs/${design_id}/duplicate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log(data)
        navigate(`/studio/${data.design._id}`);
      }
    } catch (error) {
      console.error('Error fetching designs:', error);
    } finally {
      setIsLoading(false);
    }

  };

  const handleDelete = async (id) => {}
  const handleViewDesign = (design) => {}

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
        <div className="max-w-8xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {designs.map((design) => (
              <div
                key={design._id}
                className="bg-white rounded-lg hover:shadow-lg transition-shadow flex flex-col h-full p-6" >
            {/* Preview */}
            <div className="flex justify-center">
              <div className="bg-white p-4 w-full max-w-md">
                <DesignCanvas
                  design={design}
                  currentSide={'front'}
                  onUpdateElements={() => {}}
                  selectedElement={null}
                  onSelectElement={() => {}}
                />
              </div>
            </div>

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

            <div className="flex space-x-2 mt-auto">
              <button
                className="flex-1 px-3 py-2 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100"
                onClick={() => handleCopyDesign(design._id)}
              >
                <Copy className="h-4 w-4 inline mr-1" />
                Copy Design To My Designs
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Gallery;
