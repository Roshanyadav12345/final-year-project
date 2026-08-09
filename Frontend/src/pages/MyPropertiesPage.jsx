import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Edit, Trash2, Plus, Eye, Home, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MyPropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchMyProperties();
  }, []);

  const fetchMyProperties = async () => {
    setLoading(true);
    try {
      const res = await api.get('/properties/owner');
      setProperties(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch properties');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        await api.delete(`/properties/${id}`);
        toast.success('Property deleted');
        setProperties(properties.filter(p => p.id !== id));
      } catch (error) {
        toast.error('Failed to delete property');
      }
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // The API replaces the whole property, so send every field back - not just
      // the ones on this form.
      await api.put(`/properties/${editing.id}`, {
        title: editing.title,
        description: editing.description,
        type: editing.type,
        price: parseFloat(editing.price),
        address: editing.address,
        latitude: editing.latitude,
        longitude: editing.longitude,
        bedrooms: editing.bedrooms || 0,
        bathrooms: editing.bathrooms || 0,
        area: editing.area || 0,
        amenities: editing.amenities || [],
      });
      toast.success('Property updated');
      setEditing(null);
      fetchMyProperties();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update property');
    } finally {
      setSaving(false);
    }
  };

  const handleVacantSoon = async (property) => {
    const input = window.prompt('Available from (YYYY-MM-DD):');
    if (!input) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) {
      toast.error('Please use the format YYYY-MM-DD');
      return;
    }
    try {
      await api.patch(`/properties/${property.id}/vacant-soon`, { availableDate: input });
      toast.success('Marked as vacant soon - tenants can find it before it frees up');
      fetchMyProperties();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update availability');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Properties</h1>
        <Link to="/owner/list-property" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center">
          <Plus className="w-4 h-4 mr-2" /> List New Property
        </Link>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {properties.length === 0 ? (
            <div className="py-16 text-center">
              <Home className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No properties listed yet</h3>
              <p className="text-gray-500 mb-6">Get started by listing your first property for rent or sale.</p>
              <Link to="/owner/list-property" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors">
                <Plus className="w-5 h-5 mr-2" />
                List Your First Property
              </Link>
            </div>
          ) : (
            properties.map((property) => (
              <li key={property.id}>
                <div className="px-4 py-4 flex items-center sm:px-6">
                  <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between">
                    <div className="truncate">
                      <div className="flex text-sm">
                        <p className="font-medium text-blue-600 truncate">{property.title}</p>
                        <p className="ml-1 flex-shrink-0 font-normal text-gray-500">in {property.address}</p>
                      </div>
                      <div className="mt-2 flex">
                        <div className="flex items-center text-sm text-gray-500">
                          Rs. {property.price} • {property.type}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex-shrink-0 sm:mt-0 sm:ml-5">
                      <div className="flex overflow-hidden space-x-2">
                        {property.status === 'AVAILABLE' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Available
                          </span>
                        )}
                        {property.status === 'BOOKED' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Booked
                          </span>
                        )}
                        {!property.isVerified && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            Pending Verification
                          </span>
                        )}
                        {property.vacantSoon && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Vacant {property.availableDate ? `from ${property.availableDate}` : 'soon'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="ml-5 flex-shrink-0 space-x-2">
                    {property.status === 'BOOKED' && !property.vacantSoon && (
                      <button onClick={() => handleVacantSoon(property)} className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-1 border border-blue-200 rounded-md">
                        Mark vacant soon
                      </button>
                    )}
                    <Link to={`/properties/${property.id}`} className="text-gray-400 hover:text-gray-500 p-1">
                      <Eye className="w-5 h-5 inline" />
                    </Link>
                    <button onClick={() => setEditing({ ...property })} title="Edit listing" className="text-blue-400 hover:text-blue-500 p-1">
                      <Edit className="w-5 h-5 inline" />
                    </button>
                    <button onClick={() => handleDelete(property.id)} className="text-red-400 hover:text-red-500 p-1">
                      <Trash2 className="w-5 h-5 inline" />
                    </button>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">Edit Listing</h2>
              <button type="button" onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input type="text" required value={editing.title || ''} onChange={e => setEditing({ ...editing, title: e.target.value })} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea rows="4" required value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Monthly Price (Rs.)</label>
                  <input type="number" min="1" required value={editing.price || ''} onChange={e => setEditing({ ...editing, price: e.target.value })} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Address</label>
                  <input type="text" required value={editing.address || ''} onChange={e => setEditing({ ...editing, address: e.target.value })} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Bedrooms</label>
                  <input type="number" min="0" value={editing.bedrooms ?? ''} onChange={e => setEditing({ ...editing, bedrooms: e.target.value })} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Bathrooms</label>
                  <input type="number" min="0" value={editing.bathrooms ?? ''} onChange={e => setEditing({ ...editing, bathrooms: e.target.value })} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Area (sq ft)</label>
                  <input type="number" min="0" value={editing.area ?? ''} onChange={e => setEditing({ ...editing, area: e.target.value })} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                </div>
              </div>
              <p className="text-xs text-gray-500">Photos and map location stay as they are.</p>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
