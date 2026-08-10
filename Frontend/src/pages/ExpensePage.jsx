import { useState, useEffect } from 'react';
import api from '../api/axios';
import { DollarSign, Plus, Trash2, Calendar, FileText, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';

export default function ExpensePage() {
  const [expenses, setExpenses] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    propertyId: '',
    category: 'Maintenance',
    description: '',
    amount: '',
    expenseDate: new Date().toISOString().split('T')[0]
  });

  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    id: null,
    isLoading: false
  });

  useEffect(() => {
    fetchExpenses();
    fetchProperties();
  }, []);

  const fetchExpenses = async () => {
    try {
      const res = await api.get('/expenses/owner');
      if (res.data.success) {
        setExpenses(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  };

  const fetchProperties = async () => {
    try {
      const res = await api.get('/properties/owner');
      if (res.data.success) {
        setProperties(res.data.data);
        if (res.data.data.length > 0) {
          setFormData(prev => ({ ...prev, propertyId: res.data.data[0].id }));
        }
      }
    } catch (error) {
      console.error('Failed to load properties');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/expenses', formData);
      if (res.data.success) {
        toast.success(res.data.message);
        setIsModalOpen(false);
        fetchExpenses();
        setFormData(prev => ({ ...prev, description: '', amount: '' }));
      }
    } catch (error) {
      toast.error('Failed to log expense');
    }
  };

  const handleDeleteClick = (id) => {
    setConfirmConfig({ isOpen: true, id, isLoading: false });
  };

  const executeDelete = async () => {
    const { id } = confirmConfig;
    if (!id) return;
    setConfirmConfig(prev => ({ ...prev, isLoading: true }));
    try {
      const res = await api.delete(`/expenses/${id}`);
      if (res.data.success) {
        toast.success('Expense deleted');
        setExpenses(expenses.filter(e => e.id !== id));
      }
    } catch (error) {
      toast.error('Failed to delete expense');
    } finally {
      setConfirmConfig({ isOpen: false, id: null, isLoading: false });
    }
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-red-100 rounded-lg">
            <BarChart3 className="w-8 h-8 text-red-600" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Expense Tracker</h1>
            <p className="text-gray-500">Manage property maintenance and operational costs.</p>
          </div>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5 mr-1" /> Log Expense
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center">
          <div className="p-4 rounded-full bg-red-50 text-red-500 mr-4">
            <DollarSign className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Expenses</p>
            <h3 className="text-2xl font-bold text-gray-900">Rs. {totalExpenses.toLocaleString()}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center">
          <div className="p-4 rounded-full bg-blue-50 text-blue-500 mr-4">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Records</p>
            <h3 className="text-2xl font-bold text-gray-900">{expenses.length}</h3>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
        ) : expenses.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-bold text-gray-900 mb-1">No expenses logged yet</h3>
            <p>Click "Log Expense" to start tracking your property costs.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Property</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {expenses.map(expense => (
                  <tr key={expense.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center"><Calendar className="w-4 h-4 mr-1 text-gray-400" /> {expense.expenseDate}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{expense.propertyTitle}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-blue-100 text-blue-800">
                        {expense.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{expense.description}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-red-600">Rs. {expense.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleDeleteClick(expense.id)} className="text-red-600 hover:text-red-900 p-1 bg-red-50 rounded-md">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Log New Expense</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Property</label>
                <select name="propertyId" value={formData.propertyId} onChange={handleChange} required className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 py-2 px-3 border">
                  {properties.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
                <select name="category" value={formData.category} onChange={handleChange} required className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 py-2 px-3 border">
                  <option value="Maintenance">Maintenance & Repairs</option>
                  <option value="Utilities">Utilities & Bills</option>
                  <option value="Taxes">Taxes & Fees</option>
                  <option value="Renovation">Renovation</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Amount (Rs.)</label>
                <input type="number" name="amount" value={formData.amount} onChange={handleChange} required min="1" className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 py-2 px-3 border" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Date</label>
                <input type="date" name="expenseDate" value={formData.expenseDate} onChange={handleChange} required className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 py-2 px-3 border" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} required rows="3" className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 py-2 px-3 border"></textarea>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm">Save Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title="Delete Expense?"
        message="Are you sure you want to delete this expense record? This action cannot be undone and will affect your analytics."
        confirmText="Delete Expense"
        cancelText="Keep Record"
        type="danger"
        isLoading={confirmConfig.isLoading}
        onConfirm={executeDelete}
        onCancel={() => setConfirmConfig({ isOpen: false, id: null, isLoading: false })}
      />
    </div>
  );
}
