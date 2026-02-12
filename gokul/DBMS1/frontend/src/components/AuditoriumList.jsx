import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AuditoriumList = ({ isAdmin = false }) => {
  const navigate = useNavigate();
  const [auditoriums, setAuditoriums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAuditoriums();
  }, [isAdmin]);

  const fetchAuditoriums = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const endpoint = isAdmin ? '/api/admin/auditoriums' : '/api/user/auditoriums';
      
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!res.ok) throw new Error('Failed to fetch auditoriums');
      const data = await res.json();
      setAuditoriums(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    if (!isAdmin) return;
    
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

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      setAuditoriums(auditoriums.map(aud => 
        aud.id === id ? { ...aud, status: newStatus } : aud
      ));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            {isAdmin ? 'Manage Auditoriums' : 'Available Auditoriums'}
          </h2>
          <button
            onClick={() => navigate(isAdmin ? '/admin-dashboard' : '/dashboard')}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
          >
            Back to Dashboard
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <p className="text-red-700">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {auditoriums.map((auditorium) => (
              <div key={auditorium.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-semibold">{auditorium.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      auditorium.status === 'empty' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {auditorium.status}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <p><span className="font-medium">Capacity:</span> {auditorium.capacity}</p>
                    <p><span className="font-medium">Location:</span> {auditorium.location}</p>
                    {auditorium.facilities && (
                      <p><span className="font-medium">Facilities:</span> {auditorium.facilities}</p>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => handleStatusChange(auditorium.id, 'empty')}
                        className={`px-4 py-2 rounded ${
                          auditorium.status === 'empty'
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-green-500 text-white hover:bg-green-600'
                        }`}
                        disabled={auditorium.status === 'empty'}
                      >
                        Mark Empty
                      </button>
                      <button
                        onClick={() => handleStatusChange(auditorium.id, 'filled')}
                        className={`px-4 py-2 rounded ${
                          auditorium.status === 'filled'
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-red-500 text-white hover:bg-red-600'
                        }`}
                        disabled={auditorium.status === 'filled'}
                      >
                        Mark Filled
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditoriumList;