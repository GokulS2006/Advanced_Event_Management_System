import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AuditoriumManagement = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    capacity: '',
    location: '',
    description: '',
    facilities: '',
    status: 'empty'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('http://localhost:5000/api/admin/auditoriums', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          capacity: parseInt(formData.capacity)
        })
      });
      
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add auditorium');
      }

      alert('Auditorium added successfully');
      setFormData({
        name: '',
        capacity: '',
        location: '',
        description: '',
        facilities: ''
      });
    } catch (error) {
      setError(error.message || 'Error adding auditorium');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };
  return (
        <div className="container mx-auto p-4">
      <button
        onClick={() => navigate('/admin-dashboard')}
        className="mb-4 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
      >
        Back to Dashboard
      </button>
      <h2 className="text-2xl font-bold mb-4">Add New Auditorium</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="max-w-lg">
        <div className="mb-4">
          <label className="block mb-2">Name:</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="w-full p-2 border rounded"
            required
          />
        </div>
             <div className="mb-4">
          <label className="block mb-2">Status:</label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({...formData, status: e.target.value})}
            className="w-full p-2 border rounded bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="empty">Empty</option>
            <option value="filled">Filled</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block mb-2">Capacity:</label>
          <input
            type="number"
            value={formData.capacity}
            onChange={(e) => setFormData({...formData, capacity: e.target.value})}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2">Location:</label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => setFormData({...formData, location: e.target.value})}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2">Description:</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="w-full p-2 border rounded"
            rows="4"
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2">Facilities:</label>
          <input
            type="text"
            value={formData.facilities}
            onChange={(e) => setFormData({...formData, facilities: e.target.value})}
            className="w-full p-2 border rounded"
          />
        </div>

         <button
        type="submit"
        disabled={loading}
        className={`bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 ${
          loading ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        {loading ? 'Adding...' : 'Add Auditorium'}
      </button>
      </form>
    </div>
  );
};

export default AuditoriumManagement;