import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { ArrowLeft, Check, X, MapPin, Bed, Bath, Square } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ComparePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Read property IDs from URL query params (e.g. ?ids=uuid1,uuid2,uuid3)
  useEffect(() => {
    const fetchProperties = async () => {
      const searchParams = new URLSearchParams(location.search);
      const idsParam = searchParams.get('ids');
      
      if (!idsParam) {
        toast.error("No properties selected for comparison");
        navigate('/properties');
        return;
      }
      
      const ids = idsParam.split(',');
      if (ids.length < 2) {
        toast.error("Select at least 2 properties to compare");
        navigate('/properties');
        return;
      }

      try {
        // Fetch each property concurrently
        const promises = ids.map(id => api.get(`/properties/${id}`));
        const responses = await Promise.all(promises);
        setProperties(responses.map(res => res.data.data));
      } catch (error) {
        toast.error("Failed to load properties for comparison");
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [location, navigate]);

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  }

  // Get a unique list of all amenities across all compared properties
  const allAmenities = [...new Set(properties.flatMap(p => p.amenities || []))].sort();

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 bg-gray-50 min-h-screen">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <button onClick={() => navigate(-1)} className="flex items-center text-blue-600 hover:text-blue-800 mb-2 font-medium">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Search
          </button>
          <h1 className="text-3xl font-extrabold text-gray-900">Compare Properties</h1>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-6 py-8 bg-gray-50 text-left text-sm font-semibold text-gray-500 uppercase tracking-wider min-w-[150px] md:w-1/4">
                Overview
              </th>
              {properties.map(p => (
                <th key={p.id} className="px-6 py-6 bg-white text-left align-top min-w-[300px] border-l border-gray-100">
                  <div className="relative h-48 rounded-xl overflow-hidden mb-4 shadow-sm">
                    {p.images && p.images.length > 0 ? (
                      <img src={p.images[0].imageUrl} alt={p.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">No Image</div>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">{p.title}</h3>
                  <p className="text-2xl font-extrabold text-blue-600 mb-4">Rs. {p.price.toLocaleString()}</p>
                  <Link to={`/properties/${p.id}`} className="block w-full text-center bg-blue-50 text-blue-700 hover:bg-blue-100 py-2 rounded-lg font-bold transition-colors">
                    View Full Details
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {/* Basic Info */}
            <tr className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 bg-gray-50/50">Location</td>
              {properties.map(p => (
                <td key={p.id} className="px-6 py-4 border-l border-gray-100">
                  <div className="flex items-center text-gray-600 text-sm">
                    <MapPin className="w-4 h-4 mr-2 text-blue-500" /> {p.address}
                  </div>
                </td>
              ))}
            </tr>
            <tr className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 bg-gray-50/50">Property Type</td>
              {properties.map(p => (
                <td key={p.id} className="px-6 py-4 border-l border-gray-100 text-gray-700 font-medium capitalize">
                  {p.type.toLowerCase()}
                </td>
              ))}
            </tr>
            
            {/* Stats */}
            <tr className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 bg-gray-50/50">Bedrooms</td>
              {properties.map(p => (
                <td key={p.id} className="px-6 py-4 border-l border-gray-100">
                  <div className="flex items-center text-gray-700 font-bold text-lg">
                    <Bed className="w-5 h-5 mr-2 text-blue-400" /> {p.bedrooms || '-'}
                  </div>
                </td>
              ))}
            </tr>
            <tr className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 bg-gray-50/50">Bathrooms</td>
              {properties.map(p => (
                <td key={p.id} className="px-6 py-4 border-l border-gray-100">
                  <div className="flex items-center text-gray-700 font-bold text-lg">
                    <Bath className="w-5 h-5 mr-2 text-blue-400" /> {p.bathrooms || '-'}
                  </div>
                </td>
              ))}
            </tr>
            <tr className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 bg-gray-50/50">Area (sq ft)</td>
              {properties.map(p => (
                <td key={p.id} className="px-6 py-4 border-l border-gray-100">
                  <div className="flex items-center text-gray-700 font-bold text-lg">
                    <Square className="w-5 h-5 mr-2 text-blue-400" /> {p.area || '-'}
                  </div>
                </td>
              ))}
            </tr>

            {/* Amenities Section */}
            <tr>
              <td colSpan={properties.length + 1} className="px-6 py-4 bg-gray-100 text-sm font-bold text-gray-500 uppercase tracking-wider">
                Amenities Comparison
              </td>
            </tr>
            {allAmenities.map(amenity => (
              <tr key={amenity} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700 bg-gray-50/50">{amenity}</td>
                {properties.map(p => {
                  const hasAmenity = p.amenities && p.amenities.includes(amenity);
                  return (
                    <td key={p.id} className="px-6 py-4 border-l border-gray-100 text-center">
                      {hasAmenity ? (
                        <Check className="w-6 h-6 text-green-500 mx-auto" />
                      ) : (
                        <X className="w-5 h-5 text-gray-300 mx-auto" />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
