import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuditoriumDetails = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [selectedAuditorium, setSelectedAuditorium] = useState('');
  const [auditoriums, setAuditoriums] = useState([]);

  useEffect(() => {
    fetchAuditoriums();
  }, []);

  const fetchAuditoriums = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/auditoriums', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setAuditoriums(data);
    } catch (error) {
      console.error('Error fetching auditoriums:', error);
    }
  };

  const fetchBookingDetails = async (auditoriumId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/bookings/auditorium/${auditoriumId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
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

      <h2 className="text-2xl font-bold mb-4">Auditorium Booking Details</h2>
      
      <select 
        value={selectedAuditorium}
        onChange={(e) => {
          setSelectedAuditorium(e.target.value);
          fetchBookingDetails(e.target.value);
        }}
        className="mb-4 p-2 border rounded"
      >
        <option value="">Select Auditorium</option>
        {auditoriums.map(aud => (
          <option key={aud.id} value={aud.id}>{aud.name}</option>
        ))}
      </select>

      {bookings.length > 0 ? (
        <table className="min-w-full border">
          <thead>
            <tr>
              <th className="border p-2">Event Name</th>
              <th className="border p-2">User Name</th>
              <th className="border p-2">Date</th>
              <th className="border p-2">Time</th>
              <th className="border p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map(booking => (
              <tr key={booking.id}>
                <td className="border p-2">{booking.event_name}</td>
                <td className="border p-2">{booking.user_name}</td>
                <td className="border p-2">{booking.event_date}</td>
                <td className="border p-2">{`${booking.start_time} - ${booking.end_time}`}</td>
                <td className="border p-2">{booking.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No bookings found for this auditorium.</p>
      )}
    </div>
  );
};

export default AuditoriumDetails;