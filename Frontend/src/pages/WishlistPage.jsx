import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Heart, MapPin, Bed, Bath, Square, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const res = await api.get('/wishlists');
      if (res.data.success) {
        setWishlist(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (propertyId) => {
    try {
      const res = await api.post(`/wishlists/toggle/${propertyId}`);
      if (res.data.success) {
        toast.success('Removed from wishlist');
        setWishlist(wishlist.filter(w => w.propertyId !== propertyId));
      }
    } catch (error) {
      toast.error('Failed to remove property');
    }
  };

  if (loading) {
    return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div></div>;
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center space-x-3 mb-8">
        <div className="p-3 bg-red-100 rounded-lg">
          <Heart className="w-8 h-8 text-red-600 fill-current" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">My Wishlist</h1>
          <p className="text-gray-500">Properties you have saved for later.</p>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-gray-200 shadow-sm">
          <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">Your wishlist is empty</h3>
          <p className="text-gray-500 mb-6">Start exploring properties and save your favorites here.</p>
          <Link to="/properties" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlist.map((item) => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col hover:-translate-y-1">
              <div className="relative h-48 bg-gray-200 group">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
                <button 
                  onClick={() => removeFromWishlist(item.propertyId)}
                  className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md text-red-500 hover:text-red-700 transition-colors z-10"
                  title="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                {item.vacantSoon && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/90 text-white backdrop-blur-sm shadow-sm">
                    Vacant in {Math.ceil((new Date(item.availableDate) - new Date()) / (1000 * 60 * 60 * 24))} days
                  </span>
                )}
                <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur-sm text-white text-xs font-bold tracking-wider uppercase">
                  {item.type}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">{item.title}</h3>
                <p className="text-sm text-gray-500 flex items-center mb-4">
                  <MapPin className="w-4 h-4 mr-1 flex-shrink-0 text-blue-500" />
                  <span className="truncate">{item.address}</span>
                </p>
                <div className="mt-auto">
                  <div className="flex items-center justify-between border-t border-gray-100 pt-3 mb-3">
                    {item.bedrooms && (
                      <div className="flex items-center text-gray-600 text-sm font-medium">
                        <Bed className="w-4 h-4 mr-1 text-blue-500" /> {item.bedrooms}
                      </div>
                    )}
                    {item.bathrooms && (
                      <div className="flex items-center text-gray-600 text-sm font-medium">
                        <Bath className="w-4 h-4 mr-1 text-blue-500" /> {item.bathrooms}
                      </div>
                    )}
                    {item.area && (
                      <div className="flex items-center text-gray-600 text-sm font-medium">
                        <Square className="w-4 h-4 mr-1 text-blue-500" /> {item.area} sqft
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xl font-extrabold text-blue-600">Rs. {item.price.toLocaleString()}</p>
                    <Link to={`/properties/${item.propertyId}`} className="text-sm font-bold text-white bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                      View
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
