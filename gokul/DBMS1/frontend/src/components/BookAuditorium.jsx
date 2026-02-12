import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const BookAuditorium = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    auditorium: '',
    date: '',
    startTime: '',
    endTime: '',
    purpose: '',
    userName: '',
    userEmail: '',
  });

  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const [auditoriums, setAuditoriums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch available auditoriums from the database
  useEffect(() => {
    const fetchAvailableAuditoriums = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/auditoriums/available', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch auditoriums');
        }
        
        const data = await response.json();
        // Filter only empty auditoriums
        const availableAuditoriums = data.filter(aud => aud.status === 'empty');
        setAuditoriums(availableAuditoriums);
      } catch (error) {
        setError('Failed to fetch available auditoriums');
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAvailableAuditoriums();
  }, []);
  

  const validate = () => {
    const errors = {};
    if (!formData.auditorium) errors.auditorium = 'Select an auditorium';
    if (!formData.date) errors.date = 'Select a date';
    if (!formData.startTime) errors.startTime = 'Select start time';
    if (!formData.endTime) errors.endTime = 'Select end time';
    if (formData.startTime && formData.endTime && formData.startTime >= formData.endTime)
      errors.time = 'End time must be after start time';
    if (!formData.purpose) errors.purpose = 'Enter purpose';
    if (!formData.userName) errors.userName = 'Enter your name';
    if (!formData.userEmail) {
      errors.userEmail = 'Enter your email';
    } else if (!/\S+@\S+\.\S+/.test(formData.userEmail)) {
      errors.userEmail = 'Email is invalid';
    }
    return errors;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
    setSuccessMsg('');
  };

// Update the handleSubmit function
const handleSubmit = async (e) => {
  e.preventDefault();
  const validationErrors = validate();
  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    return;
  }

  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch('http://localhost:5000/api/bookings', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to book auditorium');
    }

    setSuccessMsg('Auditorium booked successfully!');
    setFormData({
      auditorium: '',
      date: '',
      startTime: '',
      endTime: '',
      purpose: '',
      userName: '',
      userEmail: '',
    });
    setErrors({});
  } catch (error) {
    console.error('Booking error:', error);
    setErrors({ 
      submit: error.message || 'An error occurred while booking the auditorium'
    });
  }
};

  if (loading) {
    return <div className="text-center py-4">Loading available auditoriums...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center py-4">{error}</div>;
  }

return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Book Auditorium</h2>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Back to Dashboard
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
            <p className="text-red-700">{error}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Auditorium Selection */}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Auditorium
                </label>
                <select
                  name="auditorium"
                  value={formData.auditorium}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">-- Select an Auditorium --</option>
                  {auditoriums.map((aud) => (
                    <option key={aud.id} value={aud.id}>
                      {aud.name} - Capacity: {aud.capacity}
                    </option>
                  ))}
                </select>
                {errors.auditorium && (
                  <p className="mt-1 text-sm text-red-600">{errors.auditorium}</p>
                )}
              </div>

              {/* Date Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.date && (
                  <p className="mt-1 text-sm text-red-600">{errors.date}</p>
                )}
              </div>

              {/* Time Selection */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Time
                  </label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {errors.startTime && (
                    <p className="mt-1 text-sm text-red-600">{errors.startTime}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Time
                  </label>
                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {errors.endTime && (
                    <p className="mt-1 text-sm text-red-600">{errors.endTime}</p>
                  )}
                </div>
              </div>

              {/* Purpose */}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purpose of Booking
                </label>
                <textarea
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleChange}
                  rows="3"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe the purpose of your booking..."
                />
                {errors.purpose && (
                  <p className="mt-1 text-sm text-red-600">{errors.purpose}</p>
                )}
              </div>

              {/* Contact Information */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  name="userName"
                  value={formData.userName}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.userName && (
                  <p className="mt-1 text-sm text-red-600">{errors.userName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Email
                </label>
                <input
                  type="email"
                  name="userEmail"
                  value={formData.userEmail}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.userEmail && (
                  <p className="mt-1 text-sm text-red-600">{errors.userEmail}</p>
                )}
              </div>
            </div>

            {errors.submit && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                <p className="text-red-700">{errors.submit}</p>
              </div>
            )}

            <div className="flex justify-end mt-8">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
              >
                Book Now
              </button>
            </div>
          </form>
        )}

        {successMsg && (
          <div className="mt-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-md">
            <p className="text-green-700">{successMsg}</p>
          </div>
        )}
      </div>
    </div>
  );
};

 
export default BookAuditorium;
