import React, { useState, useEffect } from 'react';
import { Book, Users, Clock, AlertTriangle, DollarSign, CheckCircle, XCircle, Eye, Plus } from 'lucide-react';
import axios from 'axios';

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [pendingRequests, setPendingRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [showFineModal, setShowFineModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [fineAmount, setFineAmount] = useState('');
  const [fineReason, setFineReason] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch stats
      const statsResponse = await axios.get('http://localhost:5000/api/stats');
      setStats(statsResponse.data);

      // Fetch pending requests
      const requestsResponse = await axios.get('http://localhost:5000/api/book-requests');
      setPendingRequests(requestsResponse.data.filter(req => req.status === 'pending'));

      // Fetch users for fines
      const usersResponse = await axios.get('http://localhost:5000/api/users');
      setUsers(usersResponse.data);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const handleApproveRequest = async (requestId) => {
    try {
      await axios.put(`http://localhost:5000/api/book-requests/${requestId}/approve`);
      alert('Book request approved successfully!');
      fetchDashboardData();
    } catch (error) {
      console.error('Error approving request:', error);
      alert('Error approving request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await axios.put(`http://localhost:5000/api/book-requests/${requestId}/reject`);
      alert('Book request rejected!');
      fetchDashboardData();
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('Error rejecting request');
    }
  };

  const handleAddFine = (user) => {
    setSelectedUser(user);
    setShowFineModal(true);
  };

  const submitFine = async () => {
    try {
      await axios.post('http://localhost:5000/api/fines/add', {
        user_id: selectedUser.id,
        amount: fineAmount,
        reason: fineReason
      });
      
      alert('Fine added successfully!');
      setShowFineModal(false);
      setFineAmount('');
      setFineReason('');
    } catch (error) {
      console.error('Error adding fine:', error);
      alert('Error adding fine');
    }
  };

  const statsData = [
    {
      title: 'Total Books',
      value: stats.totalBooks || 0,
      icon: Book,
      color: 'bg-blue-500'
    },
    {
      title: 'Total Users',
      value: stats.totalUsers || 0,
      icon: Users,
      color: 'bg-green-500'
    },
    {
      title: 'Pending Requests',
      value: stats.pendingRequests || 0,
      icon: AlertTriangle,
      color: 'bg-yellow-500'
    },
    {
      title: 'Pending Fines',
      value: `₹${stats.pendingFines || 0}`,
      icon: DollarSign,
      color: 'bg-red-500'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600">Real-time library management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Book Requests */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Pending Book Requests ({pendingRequests.length})
            </h2>
          </div>
          <div className="p-6">
            {pendingRequests.length > 0 ? (
              <div className="space-y-4">
                {pendingRequests.map((request) => (
                  <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{request.title}</h3>
                        <p className="text-sm text-gray-600">by {request.author}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Requested by: {request.user_name}
                        </p>
                      </div>
                      <div className="flex space-x-2 ml-4">
                        <button
                          onClick={() => handleApproveRequest(request.id)}
                          className="text-green-600 hover:text-green-900 p-1"
                          title="Approve"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleRejectRequest(request.id)}
                          className="text-red-600 hover:text-red-900 p-1"
                          title="Reject"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No pending requests</p>
            )}
          </div>
        </div>

        {/* Users List for Fines */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Users Management
            </h2>
          </div>
          <div className="p-6">
            {users.length > 0 ? (
              <div className="space-y-3">
                {users.map((user) => (
                  <div key={user.id} className="flex justify-between items-center py-2 border-b border-gray-100">
                    <div>
                      <p className="font-medium text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <p className="text-xs text-gray-500">{user.membership_id}</p>
                    </div>
                    <button
                      onClick={() => handleAddFine(user)}
                      className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 text-sm flex items-center space-x-1"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Fine</span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No users</p>
            )}
          </div>
        </div>
      </div>

      {/* Add Fine Modal */}
      {showFineModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Add Fine to {selectedUser.name}</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Amount (₹)</label>
                <input
                  type="number"
                  value={fineAmount}
                  onChange={(e) => setFineAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter amount"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Reason</label>
                <input
                  type="text"
                  value={fineReason}
                  onChange={(e) => setFineReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter reason for fine"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowFineModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={submitFine}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Add Fine
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;