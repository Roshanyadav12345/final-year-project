import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Edit, Trash2, Plus, Eye, Building } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';

export default function MyPropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    id: null,
    isLoading: false
  });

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

  const handleDeleteClick = (id) => {
    setConfirmConfig({ isOpen: true, id, isLoading: false });
  };

  const executeDelete = async () => {
    const { id } = confirmConfig;
    if (!id) return;
    setConfirmConfig(prev => ({ ...prev, isLoading: true }));
    try {
      await api.delete(`/properties/${id}`);
      toast.success('Property deleted');
      setProperties(properties.filter(p => p.id !== id));
    } catch (error) {
      toast.error('Failed to delete property');
    } finally {
      setConfirmConfig({ isOpen: false, id: null, isLoading: false });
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
            <EmptyState 
              icon={Building}
              title="No Properties Listed"
              message="You haven't listed any properties yet. Start your journey as an owner today!"
              actionText="List Your First Property"
              actionLink="/owner/list-property"
            />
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
                        {!property.owner?.isVerified && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            Pending Owner Verification
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="ml-5 flex-shrink-0 space-x-2">
                    <Link to={`/properties/${property.id}`} className="text-gray-400 hover:text-gray-500 p-1">
                      <Eye className="w-5 h-5 inline" />
                    </Link>
                    <button className="text-blue-400 hover:text-blue-500 p-1">
                      <Edit className="w-5 h-5 inline" />
                    </button>
                    <button onClick={() => handleDeleteClick(property.id)} className="text-red-400 hover:text-red-500 p-1">
                      <Trash2 className="w-5 h-5 inline" />
                    </button>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title="Delete Property?"
        message="Are you sure you want to delete this property? This will permanently remove the listing and any associated bookings or data."
        confirmText="Delete Property"
        cancelText="Cancel"
        type="danger"
        isLoading={confirmConfig.isLoading}
        onConfirm={executeDelete}
        onCancel={() => setConfirmConfig({ isOpen: false, id: null, isLoading: false })}
      />
    </div>
  );
}
