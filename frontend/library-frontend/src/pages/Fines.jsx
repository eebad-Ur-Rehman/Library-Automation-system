import React, { useState, useEffect } from 'react';
import { Search, DollarSign, Filter, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Fines = () => {
  const [fines, setFines] = useState([]);
  const [myFines, setMyFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const { user } = useAuth();

  // Fetch all fines (for admin)
  const fetchAllFines = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/fines');
      setFines(response.data);
    } catch (error) {
      console.error('Error fetching fines:', error);
      alert('Error loading fines');
    }
  };

  // Fetch my fines (for regular users)
  const fetchMyFines = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/fines/my-fines');
      setMyFines(response.data);
    } catch (error) {
      console.error('Error fetching my fines:', error);
    }
  };

  useEffect(() => {
    const loadFines = async () => {
      setLoading(true);
      if (user?.role === 'admin') {
        await fetchAllFines();
      } else {
        await fetchMyFines();
      }
      setLoading(false);
    };
    loadFines();
  }, [user]);

  // Pay fine
  const handlePayFine = async (fineId) => {
    if (!window.confirm('Are you sure you want to pay this fine?')) return;

    try {
      await axios.put(`http://localhost:5000/api/fines/${fineId}/pay`);
      alert('Fine paid successfully!');
      
      // Refresh fines
      if (user?.role === 'admin') {
        await fetchAllFines();
      } else {
        await fetchMyFines();
      }
    } catch (error) {
      console.error('Error paying fine:', error);
      alert(error.response?.data?.message || 'Error paying fine');
    }
  };

  // Filter fines based on search and tab
  const getFilteredFines = () => {
    const data = user?.role === 'admin' ? fines : myFines;
    
    let filtered = data.filter(fine =>
      fine.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fine.book_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fine.reason?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (activeTab === 'pending') {
      filtered = filtered.filter(fine => fine.status === 'pending');
    } else if (activeTab === 'paid') {
      filtered = filtered.filter(fine => fine.status === 'paid');
    }

    return filtered;
  };

  const filteredFines = getFilteredFines();

  // Calculate totals
  const totalPending = (user?.role === 'admin' ? fines : myFines)
    .filter(fine => fine.status === 'pending')
    .reduce((sum, fine) => sum + parseFloat(fine.amount), 0);

  const totalPaid = (user?.role === 'admin' ? fines : myFines)
    .filter(fine => fine.status === 'paid')
    .reduce((sum, fine) => sum + parseFloat(fine.amount), 0);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Fines Management</h1>
          <p className="text-gray-600">
            {user?.role === 'admin' ? 'Manage all library fines' : 'View and pay your fines'}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-yellow-500 p-3 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Fines</p>
              <p className="text-2xl font-bold text-gray-900">₹{totalPending.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-green-500 p-3 rounded-lg">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Paid Fines</p>
              <p className="text-2xl font-bold text-gray-900">₹{totalPaid.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-blue-500 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Fines</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹{(totalPending + totalPaid).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs and Search */}
      <div className="bg-white p-4 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          {/* Tabs */}
          <div className="flex space-x-4">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-lg font-medium ${
                activeTab === 'all'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              All Fines
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 rounded-lg font-medium ${
                activeTab === 'pending'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setActiveTab('paid')}
              className={`px-4 py-2 rounded-lg font-medium ${
                activeTab === 'paid'
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Paid
            </button>
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search fines by user, book, or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Fines Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {user?.role === 'admin' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Book
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Dates
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredFines.map((fine) => (
                <tr key={fine.id} className="hover:bg-gray-50">
                  {user?.role === 'admin' && (
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {fine.user_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {fine.membership_id}
                        </div>
                      </div>
                    </td>
                  )}
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {fine.book_title}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                    {fine.reason}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                    ₹{parseFloat(fine.amount).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="space-y-1">
                      <div>Issued: {new Date(fine.issue_date).toLocaleDateString()}</div>
                      <div>Due: {new Date(fine.due_date).toLocaleDateString()}</div>
                      {fine.return_date && (
                        <div>Returned: {new Date(fine.return_date).toLocaleDateString()}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      fine.status === 'paid' 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {fine.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {fine.status === 'pending' && (
                      <button
                        onClick={() => handlePayFine(fine.id)}
                        className="bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 flex items-center space-x-1"
                      >
                        <DollarSign className="h-3 w-3" />
                        <span>Pay Now</span>
                      </button>
                    )}
                    {fine.status === 'paid' && (
                      <span className="text-green-600 flex items-center space-x-1">
                        <CheckCircle className="h-4 w-4" />
                        <span>Paid</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredFines.length === 0 && (
            <div className="text-center py-8">
              <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No fines found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Fines;