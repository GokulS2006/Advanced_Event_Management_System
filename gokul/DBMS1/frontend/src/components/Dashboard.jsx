import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [dashboardData, setDashboardData] = useState({
        stats: {
            totalBookings: 0,
            pendingBookings: 0
        },
        recentBookings: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchUserDashboard();
    }, []);

    const fetchUserDashboard = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/user/dashboard', { // Changed endpoint
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch dashboard data');
            }
            
            const data = await response.json();
            setDashboardData(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Dashboard error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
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
    <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Your Dashboard</h1>
            
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Bookings</h3>
                    <p className="text-3xl font-bold text-blue-600">
                        {dashboardData.stats.totalBookings}
                    </p>
                </div>
                <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Pending Bookings</h3>
                    <p className="text-3xl font-bold text-yellow-600">
                        {dashboardData.stats.pendingBookings}
                    </p>
                </div>
            </div>

            {/* Navigation Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Link to="/book-auditorium" 
                      className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg p-6 text-center">
                    <h3 className="text-xl font-semibold mb-2">Book Auditorium</h3>
                    <p>Reserve an auditorium for your event</p>
                </Link>
                <Link to="/booking-status" 
                      className="bg-green-500 hover:bg-green-600 text-white rounded-lg p-6 text-center">
                    <h3 className="text-xl font-semibold mb-2">Check Status</h3>
                    <p>View your booking status</p>
                </Link>
                <Link to="/auditorium-list" 
                      className="bg-purple-500 hover:bg-purple-600 text-white rounded-lg p-6 text-center">
                    <h3 className="text-xl font-semibold mb-2">View Auditoriums</h3>
                    <p>See all available auditoriums</p>
                </Link>
            </div>

            {/* Recent Bookings */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-semibold mb-4">Recent Bookings</h2>
                <div className="space-y-4">
                    {dashboardData.recentBookings.map(booking => (
                        <div key={booking.id} 
                             className="border-l-4 border-blue-500 pl-4 py-2">
                            <h4 className="font-semibold">{booking.auditorium_name}</h4>
                            <p className="text-sm text-gray-600">
                                Date: {new Date(booking.event_date).toLocaleDateString()}
                            </p>
                            <span className={`inline-block px-2 py-1 text-sm rounded ${
                                booking.status === 'Approved' 
                                    ? 'bg-green-100 text-green-800' 
                                    : booking.status === 'Rejected'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-yellow-100 text-yellow-800'
                            }`}>
                                {booking.status}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
)};
export default Dashboard;
