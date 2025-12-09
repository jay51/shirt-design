import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { API_BASE_URL } from '../../contexts/AuthContext';

const SendDesignModal = ({ design, onClose, onSend }) => {
  const { token, user } = useAuth();
  const [formData, setFormData] = useState({
    quantity: 1,
    phone: user?.phone || '',
    specialInstructions: '',
    shippingAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States'
    }
  });
  const [errors, setErrors] = useState({});
  const [isSending, setIsSending] = useState(false);
  const [notification, setNotification] = useState({ visible: false, message: '', type: '' });

  const showNotification = (message, type = 'success', duration = 3000) => {
    setNotification({ visible: true, message, type });
    setTimeout(() => setNotification({ visible: false, message: '', type: '' }), duration);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validate = () => {
      const newErrors = {};

        // Phone validation: only digits allowed, no country code, no + or parentheses
        const phoneVal = (formData.phone || '').trim();
        if (!phoneVal) {
          newErrors.phone = 'Phone number is required';
        } else {
          // Disallow plus sign or parentheses anywhere
          if (/[+()]/.test(phoneVal)) {
            newErrors.phone = 'Do not include + or parentheses. Enter local number only (no country code)';
          } else {
            // Remove spaces, dashes, dots to allow simple formatting like 555-5555 or 555 5555
            const cleaned = phoneVal.replace(/[\s\-\.]/g, '');
            if (!/^[0-9]+$/.test(cleaned)) {
              newErrors.phone = 'Phone number must contain only digits (no + or parentheses)';
            } else if (cleaned.length !== 10) {
              newErrors.phone = 'Phone number invalid';
            }
          }
        }

      // Shipping address validation
      const addr = formData.shippingAddress || {};
      if (!addr.street || !addr.street.trim()) newErrors.street = 'Street address is required';
      if (!addr.city || !addr.city.trim()) newErrors.city = 'City is required';
      if (!addr.state || !addr.state.trim()) newErrors.state = 'State is required';
      if (!addr.zipCode || !addr.zipCode.trim()) newErrors.zipCode = 'ZIP code is required';
      if (!addr.country || !addr.country.trim()) newErrors.country = 'Country is required';

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    if (!validate()) return;

    setIsSending(true);

    try {
      // Ensure design is saved: create or update
      let designId = design._id;
      if (!designId) {
        // Create
        const createResponse = await fetch(`${API_BASE_URL}/designs`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ ...design })
        });
        if (!createResponse.ok) {
          throw new Error('Failed to save design');
        }
        const created = await createResponse.json();
        designId = created.design._id;
      }

      // Make order via designs endpoint
      const orderResponse = await fetch(`${API_BASE_URL}/designs/${designId}/make-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          orderDetails: { quantity: formData.quantity },
          specialInstructions: formData.specialInstructions,
          shippingAddress: formData.shippingAddress,
          phone: formData.phone,
          sendEmail: true
        })
      });

      if (orderResponse.ok) {
        showNotification('Order placed successfully', 'success');
        // give the user a moment to see the message then onSend closes the modal
        setTimeout(() => onSend(), 800);
      } else {
        const err = await orderResponse.json();
        showNotification(err.error || 'Failed to make order', 'error', 5000);
      }
    } catch (error) {
      console.error('Send error:', error);
      showNotification(error.message || 'Error sending design', 'error', 5000);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Get a quote to print</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Inline notification banner inside modal */}
        {notification.visible && (
          <div className={`mb-4 rounded-md p-3 ${notification.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            <div className="text-sm font-medium" style={{ color: notification.type === 'success' ? '#065f46' : '#7f1d1d' }}>
              {notification.message}
            </div>
          </div>
        )}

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
              Shipping Address
            </label>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Street Address"
                value={formData.shippingAddress?.street || ''}
                onChange={e =>
                  setFormData({
                    ...formData,
                    shippingAddress: {
                      ...formData.shippingAddress,
                      street: e.target.value
                    }
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
              />
              {errors.street && <p className="text-xs text-red-600 mt-1">{errors.street}</p>}
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="City"
                  value={formData.shippingAddress?.city || ''}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      shippingAddress: {
                        ...formData.shippingAddress,
                        city: e.target.value
                      }
                    })
                  }
                  className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
                <input
                  type="text"
                  placeholder="State"
                  value={formData.shippingAddress?.state || ''}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      shippingAddress: {
                        ...formData.shippingAddress,
                        state: e.target.value
                      }
                    })
                  }
                  className="w-1/4 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {errors.state && <p className="text-xs text-red-600 mt-1">{errors.state}</p>}
                <input
                  type="text"
                  placeholder="ZIP"
                  value={formData.shippingAddress?.zipCode || ''}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      shippingAddress: {
                        ...formData.shippingAddress,
                        zipCode: e.target.value
                      }
                    })
                  }
                  className="w-1/4 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {errors.zipCode && <p className="text-xs text-red-600 mt-1">{errors.zipCode}</p>}
              </div>
              <input
                type="text"
                placeholder="Country"
                value={formData.shippingAddress?.country || ''}
                onChange={e =>
                  setFormData({
                    ...formData,
                    shippingAddress: {
                      ...formData.shippingAddress,
                      country: e.target.value
                    }
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              {errors.country && <p className="text-xs text-red-600 mt-1">{errors.country}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number (Required)
            </label>
            <input
              type="tel"
              placeholder="e.g. 5555555555"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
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

export default SendDesignModal; 