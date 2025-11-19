import React, { useState, useEffect } from 'react';
import { Book, Clock, DollarSign, Plus, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';

const UserDashboard = () => {
  const [myRequests, setMyRequests] = useState([]);
  const [myFines, setMyFines] = useState([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestForm, setRequestForm] = useState({
    title: '',
    author: '',
    isbn: '',
    category: '',
    published_year: '',
    description: ''
  });

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      console.log('🔄 Fetching user data...');
      
      // Fetch my book requests
      const requestsResponse = await axios.get('http://localhost:5000/api/book-requests/my-requests');
      setMyRequests(requestsResponse.data);
      console.log('✅ My requests:', requestsResponse.data);

      // Fetch my fines
      const finesResponse = await axios.get('http://localhost:5000/api/fines/my-fines');
      setMyFines(finesResponse.data);
      console.log('✅ My fines:', finesResponse.data);

    } catch (error) {
      console.error('❌ Error fetching user data:', error);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    try {
      console.log('📝 Submitting book request:', requestForm);
      
      const response = await axios.post('http://localhost:5000/api/book-requests', requestForm);
      
      console.log('✅ Book request submitted:', response.data);
      alert(response.data.message);
      
      setShowRequestModal(false);
      setRequestForm({
        title: '', author: '', isbn: '', category: '', published_year: '', description: ''
      });
      
      // Refresh data
      fetchUserData();
      
    } catch (error) {
      console.error('❌ Error submitting request:', error);
      alert(error.response?.data?.message || 'Error submitting request');
    }
  };

  const handlePayFine = async (fineId) => {
    try {
      await axios.put(`http://localhost:5000/api/fines/${fineId}/pay`);
      alert('Fine paid successfully!');
      fetchUserData();
    } catch (error) {
      console.error('Error paying fine:', error);
      alert('Error paying fine');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-gray-600">Manage your book requests and fines</p>
        </div>
        <button
          onClick={() => setShowRequestModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Request Book</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Book Requests */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              My Book Requests ({myRequests.length})
            </h2>
          </div>
          <div className="p-6">
            {myRequests.length > 0 ? (
              <div className="space-y-4">
                {myRequests.map((request) => (
                  <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{request.title}</h3>
                        <p className="text-sm text-gray-600">by {request.author}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Requested: {new Date(request.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                    {request.status === 'approved' && (
                      <div className="flex items-center mt-2 text-green-600 text-sm">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approved! Book added to library
                      </div>
                    )}
                    {request.status === 'rejected' && (
                      <div className="flex items-center mt-2 text-red-600 text-sm">
                        <XCircle className="h-4 w-4 mr-1" />
                        Rejected by admin
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No book requests yet</p>
            )}
          </div>
        </div>

        {/* My Fines */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              My Fines ({myFines.length})
            </h2>
          </div>
          <div className="p-6">
            {myFines.length > 0 ? (
              <div className="space-y-4">
                {myFines.map((fine) => (
                  <div key={fine.id} className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div>
                      <p className="font-medium text-gray-900">₹{fine.amount}</p>
                      <p className="text-sm text-gray-600">{fine.reason}</p>
                      <p className="text-xs text-gray-500">
                        Date: {new Date(fine.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    {fine.status === 'pending' ? (
                      <button
                        onClick={() => handlePayFine(fine.id)}
                        className="bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 text-sm"
                      >
                        Pay Now
                      </button>
                    ) : (
                      <span className="text-green-600 text-sm font-medium">Paid</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No fines</p>
            )}
          </div>
        </div>
      </div>

      {/* Request Book Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Request New Book</h3>
              <button
                onClick={() => setShowRequestModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitRequest}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Book Title *</label>
                  <input
                    type="text"
                    name="title"
                    required
                    value={requestForm.title}
                    onChange={(e) => setRequestForm({...requestForm, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter book title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Author *</label>
                  <input
                    type="text"
                    name="author"
                    required
                    value={requestForm.author}
                    onChange={(e) => setRequestForm({...requestForm, author: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter author name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Category</label>
                  <input
                    type="text"
                    name="category"
                    value={requestForm.category}
                    onChange={(e) => setRequestForm({...requestForm, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter category"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;