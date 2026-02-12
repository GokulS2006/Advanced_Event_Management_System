import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminAuditoriumList = () => {
  const navigate = useNavigate();
  const [auditoriums, setAuditoriums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updateStatus, setUpdateStatus] = useState(false);

  useEffect(() => {
    fetchAuditoriums();
  }, [updateStatus]);

  const fetchAuditoriums = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/auditoriums', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Failed to fetch auditoriums');
      const data = await response.json();
      setAuditoriums(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/auditoriums/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) throw new Error('Failed to update status');
      setUpdateStatus(prev => !prev); // Trigger re-fetch
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Manage Auditoriums</h2>
          <button
            onClick={() => navigate('/admin-dashboard')}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {auditoriums.map((auditorium) => (
            <div
              key={auditorium.id}
              className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">{auditorium.name}</h3>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      auditorium.status === 'empty'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {auditorium.status}
                  </span>
                </div>

                <div className="space-y-2 mb-6">
                  <p className="text-gray-600">
                    <span className="font-medium">Capacity:</span> {auditorium.capacity}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-medium">Location:</span> {auditorium.location}
                  </p>
                  {auditorium.facilities && (
                    <p className="text-gray-600">
                      <span className="font-medium">Facilities:</span> {auditorium.facilities}
                    </p>
                  )}
                </div>

                <div className="flex justify-end space-x-2 mt-4">
                  <button
                    onClick={() => handleStatusChange(auditorium.id, 'empty')}
                    className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                      auditorium.status === 'empty'
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                    disabled={auditorium.status === 'empty'}
                  >
                    Mark as Empty
                  </button>
                  <button
                    onClick={() => handleStatusChange(auditorium.id, 'filled')}
                    className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                      auditorium.status === 'filled'
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-red-500 text-white hover:bg-red-600'
                    }`}
                    disabled={auditorium.status === 'filled'}
                  >
                    Mark as Filled
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminAuditoriumList;