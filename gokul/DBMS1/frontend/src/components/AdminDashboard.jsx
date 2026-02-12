import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [dashboardData, setDashboardData] = useState({
        stats: {
            totalAuditoriums: 0,
            totalBookings: 0,
            pendingBookings: 0
        },
        recentBookings: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        fetchAdminDashboard();
        fetchBookings();
    }, []);

    const fetchAdminDashboard = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/admin/dashboard', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!res.ok) throw new Error('Failed to fetch dashboard data');
            const data = await res.json();
            setDashboardData(data);
        } catch (err) {
            setError(err.message);
        }
    };

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/admin/bookings', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!res.ok) throw new Error('Failed to fetch bookings');
            const data = await res.json();
            setBookings(data);
        } catch (err) {
            setError(err.message);
        }
        setLoading(false);
    };

    const handleAction = async (bookingId, status) => {
        setActionLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/admin/bookings/${bookingId}`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status }),
            });
            if (!res.ok) throw new Error('Failed to update booking status');
            await fetchBookings();
        } catch (err) {
            setError(err.message);
        }
        setActionLoading(false);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                    <p className="text-red-700">Error: {error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4" style={{ maxWidth: '1200px' }}>
            <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
            
            {/* Navigation Buttons */}
            <div className="flex gap-4 mb-6 p-4 bg-gray-100 rounded-lg">
                <button
                    onClick={() => navigate('/auditorium-management')}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                >
                    Manage Auditoriums
                </button>
                <button
                    onClick={() => navigate('/auditorium-details')}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
                >
                    View Booking Details
                </button>
         
<button
    onClick={() => navigate('/admin/auditorium-list')} // Changed from '/auditorium-list'
    className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded"
>
    View All Auditoriums
</button>
            </div>

            {/* Dashboard Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-100 p-4 rounded-lg shadow">
                    <h3 className="font-bold text-lg">Total Auditoriums</h3>
                    <p className="text-3xl mt-2">{dashboardData.stats.totalAuditoriums}</p>
                </div>
                <div className="bg-green-100 p-4 rounded-lg shadow">
                    <h3 className="font-bold text-lg">Total Bookings</h3>
                    <p className="text-3xl mt-2">{dashboardData.stats.totalBookings}</p>
                </div>
                <div className="bg-yellow-100 p-4 rounded-lg shadow">
                    <h3 className="font-bold text-lg">Pending Bookings</h3>
                    <p className="text-3xl mt-2">{dashboardData.stats.pendingBookings}</p>
                </div>
            </div>

            {/* Bookings Table */}
            <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold mb-4">Recent Bookings</h3>
                {bookings.length === 0 ? (
                    <p className="text-gray-500">No bookings found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Auditorium</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Purpose</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {bookings.map((booking) => (
                                    <tr key={booking.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">{booking.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{booking.auditorium}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{booking.date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{`${booking.startTime} - ${booking.endTime}`}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{booking.purpose}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{booking.userName}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{booking.userEmail}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                booking.status === 'Approved' ? 'bg-green-100 text-green-800' :
                                                booking.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                                'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {booking.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {booking.status === 'Pending' && (
                                                <div className="flex gap-2">
                                                    <button
                                                        disabled={actionLoading}
                                                        onClick={() => handleAction(booking.id, 'Approved')}
                                                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        disabled={actionLoading}
                                                        onClick={() => handleAction(booking.id, 'Rejected')}
                                                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;