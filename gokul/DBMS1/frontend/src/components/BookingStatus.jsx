import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const BookingStatus = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);  // Add this line
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setQuery(e.target.value);
    setError('');
    setResult(null);  // Update this line
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch(`http://localhost:5000/api/bookings/status?query=${encodeURIComponent(query)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error fetching booking status');
      }

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Check Booking Status</h2>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Back to Dashboard
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-4">
            <input
              type="email"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              {loading ? 'Checking...' : 'Check Status'}
            </button>
          </div>
        </form>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md mb-6">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {result && (
          <div className="space-y-6">
            {result.availableAuditoriums ? (
              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold text-green-800 mb-4">Available Auditoriums</h3>
                <div className="grid gap-4">
                  {result.availableAuditoriums.map((auditorium, index) => (
                    <div key={index} className="bg-white p-4 rounded-lg shadow border border-green-100">
                      <p className="font-medium text-gray-800">{auditorium.name}</p>
                      <p className="text-green-600 text-sm">Status: Available</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-800">Your Bookings</h3>
                {result.map((booking, index) => (
                  <div key={index} className="bg-white p-6 rounded-lg shadow border">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-lg">{booking.auditorium_name}</h4>
                        <p className="text-gray-600">Date: {new Date(booking.event_date).toLocaleDateString()}</p>
                        <p className="text-gray-600">Time: {booking.start_time} - {booking.end_time}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        booking.status === 'Approved' ? 'bg-green-100 text-green-800' :
                        booking.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingStatus;