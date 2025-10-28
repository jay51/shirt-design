import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shirt, Paintbrush, Mail, Eye, Plus, Trash, Lock, LockOpen } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { API_BASE_URL } from '../../contexts/AuthContext';

const Dashboard = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [designs, setDesigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDesigns();
  }, []);

  const handleTogglePublic = async (design_id) => {
    const targetDesign = designs.filter(design => design._id === design_id)

    try {
      const response = await fetch(`${API_BASE_URL}/designs/${design_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isPublic: !targetDesign.isPublic })
      });

      if (response.ok) {
        const data = await response.json();
        setDesigns(data.designs);
        setDesigns(designs.map(design => {
          if (design._id === design_id) {
            return { ...design, isPublic: !design.isPublic };
          }
          return design
        }));
      }
    } catch (error) {
      console.error('Error fetching designs:', error);
    } finally {
      setIsLoading(false);
    }
  };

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

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this design?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/designs/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        setDesigns(designs.filter(d => d._id !== id));
      } else {
        alert('Failed to delete design');
      }
    } catch (error) {
      alert('Error deleting design');
    }
  };

  const handleCreateNewDesign = () => {
    navigate('/studio');
  };

  const handleViewDesign = (design) => {
    navigate(`/studio/${design._id}`);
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
          onClick={handleCreateNewDesign}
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
            onClick={handleCreateNewDesign}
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
                  <button
                    className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100"
                    onClick={() => handleViewDesign(design)}
                  >
                    <Eye className="h-4 w-4 inline mr-1" />
                    View
                  </button>

                  <button
                    className="flex-1 px-3 py-2 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100"
                    onClick={() => handleDelete(design._id)}
                  >
                    <Trash className="h-4 w-4 inline mr-1" />
                    Delete
                  </button>

                  <button
                    className={`flex-1 px-3 py-2 text-sm rounded-lg transition-colors ${
                    design.isPublic
                    ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    : 'bg-green-50 text-green-700 hover:bg-green-100'
                    }`} onClick={() => handleTogglePublic(design._id)} >
                    {
                      design.isPublic ? ( <> <Lock className="h-4 w-4 inline mr-1" /> Make Private </> )
                      : ( <> <LockOpen className="h-4 w-4 inline mr-1" /> Make Public </> )
                    }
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

export default Dashboard; 
