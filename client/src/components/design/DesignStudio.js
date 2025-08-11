import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, Send, Shirt, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { API_BASE_URL } from '../../contexts/AuthContext';
import DesignCanvas from './DesignCanvas';
import DesignTools from './DesignTools';
import SendDesignModal from './SendDesignModal';

const defaultDesign = {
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
    width: 500,
    height: 600,
    backgroundColor: 'transparent'
  },
  status: 'draft'
};

const DesignStudio = () => {
  const { designId } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [design, setDesign] = useState(defaultDesign);
  const [selectedElement, setSelectedElement] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showSendModal, setShowSendModal] = useState(false);
  const [currentSide, setCurrentSide] = useState('front'); // 'front' or 'back'

  // Load design if designId is provided
  useEffect(() => {
    if (designId) {
      loadDesign(designId);
    } else {
      setIsLoading(false);
    }
  }, [designId]);

  const loadDesign = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/designs/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setDesign(data.design);
      } else {
        console.error('Failed to load design');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Error loading design:', error);
      navigate('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const saveDesign = async () => {
    setIsSaving(true);
    try {
      const url = design._id 
        ? `${API_BASE_URL}/designs/${design._id}`
        : `${API_BASE_URL}/designs`;
      
      const method = design._id ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...design,
          userId: user._id
        })
      });

      if (response.ok) {
        const data = await response.json();
        setDesign(data.design);
        alert('Design saved successfully!');
        
        // Navigate to the design URL if this was a new design
        if (!design._id && data.design._id) {
          navigate(`/studio/${data.design._id}`);
        }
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

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const updateDesign = (updates) => {
    setDesign(prevDesign => ({
      ...prevDesign,
      ...updates
    }));
  };

  const updateElements = (newElements) => {
    setDesign(prevDesign => ({
      ...prevDesign,
      elements: {
        ...prevDesign.elements,
        [currentSide]: newElements
      }
    }));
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
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBackToDashboard}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Design Studio</h1>
              <p className="text-gray-600 mt-2">Create your custom shirt design</p>
            </div>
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
            onChange={(e) => updateDesign({ title: e.target.value })}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Design title..."
          />
        </div>

        {/* Front/Back Toggle */}
        <div className="mt-4 flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Design Side:</span>
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setCurrentSide('front')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentSide === 'front'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Shirt className="h-4 w-4 inline mr-2" />
              Front
            </button>
            <button
              onClick={() => setCurrentSide('back')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentSide === 'back'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Shirt className="h-4 w-4 inline mr-2" />
              Back
            </button>
          </div>
          <span className="text-sm text-gray-500">
            {design.elements[currentSide].length} elements on {currentSide}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Design Canvas */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <DesignCanvas
              design={design}
              currentSide={currentSide}
              onUpdateElements={updateElements}
              selectedElement={selectedElement}
              onSelectElement={setSelectedElement}
            />
          </div>
        </div>

        {/* Design Tools */}
        <div className="lg:col-span-1">
          <DesignTools
            design={design}
            currentSide={currentSide}
            onUpdateDesign={updateDesign}
            onUpdateElements={updateElements}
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

export default DesignStudio; 