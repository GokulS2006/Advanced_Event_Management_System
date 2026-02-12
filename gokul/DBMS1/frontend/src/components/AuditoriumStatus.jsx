import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuditoriumStatus = () => {
    const navigate = useNavigate();
    const [auditoriums, setAuditoriums] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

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
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus) => {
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
            if (response.ok) {
                fetchAuditoriums();
            }
        } catch (error) {
            setError(error.message);
        }
    };

    return (
        <div className="container mx-auto p-6 bg-gray-50">
            <button
                onClick={() => navigate('/admin-dashboard')}
                className="mb-6 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
            >
                Back to Dashboard
            </button>

            <h2 className="text-2xl font-bold mb-6">Auditorium Status Management</h2>

            {loading ? (
                <div>Loading...</div>
            ) : error ? (
                <div className="text-red-500">{error}</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {auditoriums.map(auditorium => (
                        <div key={auditorium.id} 
                             className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                            <h3 className="text-xl font-semibold mb-4">{auditorium.name}</h3>
                            <p className="text-gray-600 mb-2">Capacity: {auditorium.capacity}</p>
                            <p className="text-gray-600 mb-4">Location: {auditorium.location}</p>
                            <div className="flex items-center justify-between">
                                <span className={`px-3 py-1 rounded-full text-sm ${
                                    auditorium.status === 'empty' 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-red-100 text-red-800'
                                }`}>
                                    {auditorium.status}
                                </span>
                                <button
                                    onClick={() => updateStatus(
                                        auditorium.id, 
                                        auditorium.status === 'empty' ? 'filled' : 'empty'
                                    )}
                                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                                >
                                    Toggle Status
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AuditoriumStatus;