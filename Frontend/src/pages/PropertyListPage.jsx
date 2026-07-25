import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Search, MapPin, SlidersHorizontal, Bed, BedDouble, Bath, Square, Heart, CheckSquare, Grid, List as ListIcon, Map as MapIcon, EyeOff, Filter, Navigation } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to dynamically update map center
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function PropertyListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [properties, setProperties] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // New Phase 16 States
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [compareIds, setCompareIds] = useState(new Set());
  const [mapCenter, setMapCenter] = useState([27.7172, 85.3240]); // Default Kathmandu
  const [userLocation, setUserLocation] = useState(null);
  const [sortByDistance, setSortByDistance] = useState(false);

  const [filters, setFilters] = useState({
    city: searchParams.get('city') || '',
    type: searchParams.get('type') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    vacantSoon: searchParams.get('vacantSoon') === 'true',
    amenities: searchParams.get('amenities') ? searchParams.get('amenities').split(',') : []
  });

  const availableAmenities = ['WiFi', 'Parking', 'Water Supply', 'Furnished', 'AC', 'Security', 'Gym', 'Pool'];

  useEffect(() => {
    fetchProperties();
    if (user?.role === 'TENANT') {
      fetchWishlist();
    }
  }, [searchParams, user]);

  const fetchProperties = async (pageNum = 0, isLoadMore = false) => {
    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    
    try {
      const params = Object.fromEntries(searchParams);
      params.page = pageNum;
      params.size = 9; // Show 9 properties per page for nice 3x3 grid
      
      const res = await api.get('/properties', { params });
      
      if (res.data.success) {
        const newProperties = res.data.data.content;
        
        if (isLoadMore) {
          setProperties(prev => [...prev, ...newProperties]);
        } else {
          setProperties(newProperties);
        }
        
        setHasMore(!res.data.data.last);
        
        // Auto-center map to the first property if in map view and not loading more
        if (!isLoadMore && newProperties.length > 0 && newProperties[0].latitude && newProperties[0].longitude) {
          setMapCenter([newProperties[0].latitude, newProperties[0].longitude]);
        }
      }
    } catch (error) {
      console.error('Failed to fetch properties', error);
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchProperties(nextPage, true);
    }
  };

  // Haversine formula to calculate distance between two lat/lng coordinates in km
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const handleNearMeClick = () => {
    if (sortByDistance) {
      setSortByDistance(false);
      setUserLocation(null);
      return;
    }

    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    const toastId = toast.loading('Getting your location...');
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setSortByDistance(true);
        
        // Trigger a backend search with lat/lng
        const newParams = Object.fromEntries(searchParams);
        newParams.lat = latitude;
        newParams.lng = longitude;
        setSearchParams(newParams);
        
        toast.success('Location found! Sorting properties by distance.', { id: toastId });
      },
      (error) => {
        toast.error('Unable to retrieve your location. Please check permissions.', { id: toastId });
        console.error('Error getting location:', error);
      },
      { timeout: 10000 }
    );
  };

  const fetchWishlist = async () => {
    try {
      const res = await api.get('/wishlists');
      if (res.data.success) {
        setWishlistIds(new Set(res.data.data.map(w => w.propertyId)));
      }
    } catch (error) {
      console.error('Failed to fetch wishlist', error);
    }
  };

  const toggleWishlist = async (propertyId) => {
    if (!user) {
      toast.error('Please login to save to wishlist');
      navigate('/login');
      return;
    }
    if (user.role !== 'TENANT') {
      toast.error('Only tenants can save to wishlist');
      return;
    }

    try {
      const res = await api.post(`/wishlists/toggle/${propertyId}`);
      if (res.data.success) {
        setWishlistIds(prev => {
          const newSet = new Set(prev);
          res.data.isSaved ? newSet.add(propertyId) : newSet.delete(propertyId);
          return newSet;
        });
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  const toggleCompare = (propertyId) => {
    setCompareIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(propertyId)) {
        newSet.delete(propertyId);
      } else {
        if (newSet.size >= 3) {
          toast.error("You can only compare up to 3 properties at once.");
          return prev;
        }
        newSet.add(propertyId);
      }
      return newSet;
    });
  };

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox' && name === 'amenity') {
      setFilters(prev => ({
        ...prev,
        amenities: checked 
          ? [...prev.amenities, value]
          : prev.amenities.filter(a => a !== value)
      }));
    } else {
      setFilters(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const applyFilters = () => {
    const newParams = {};
    if (filters.city) newParams.city = filters.city;
    if (filters.type) newParams.type = filters.type;
    if (filters.minPrice) newParams.minPrice = filters.minPrice;
    if (filters.maxPrice) newParams.maxPrice = filters.maxPrice;
    if (filters.bedrooms) newParams.bedrooms = filters.bedrooms;
    if (filters.vacantSoon) newParams.vacantSoon = filters.vacantSoon;
    if (filters.amenities.length > 0) newParams.amenities = filters.amenities.join(',');
    
    // Preserve lat/lng if we are sorting by distance
    if (sortByDistance && userLocation) {
      newParams.lat = userLocation.lat;
      newParams.lng = userLocation.lng;
    }
    
    setSearchParams(newParams);
    setPage(0);
    setProperties([]);
    
    // Quick geocoding for famous Nepal cities
    const cityMap = {
      'kathmandu': [27.7172, 85.3240],
      'pokhara': [28.2096, 83.9856],
      'lalitpur': [27.6588, 85.3247],
      'bhaktapur': [27.6710, 85.4298],
      'chitwan': [27.5291, 84.3542],
      'dharan': [26.8126, 87.2847]
    };
    if (filters.city && cityMap[filters.city.toLowerCase()]) {
      setMapCenter(cityMap[filters.city.toLowerCase()]);
      setViewMode('map');
    }
  };

  const displayProperties = [...properties];
  
  // Client-side distance calculation for display ONLY, sorting is now done on the backend
  if (sortByDistance && userLocation) {
    displayProperties.forEach(p => {
      if (p.latitude && p.longitude) {
        p.distance = calculateDistance(userLocation.lat, userLocation.lng, p.latitude, p.longitude);
      } else {
        p.distance = Infinity; 
      }
    });
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 relative">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Properties</h1>
        <div className="flex bg-gray-100 rounded-lg p-1 shadow-inner">
          <button 
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'grid' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
            onClick={() => setViewMode('grid')}
          >
            Grid
          </button>
          <button 
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'map' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
            onClick={() => setViewMode('map')}
          >
            Map
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <div className="w-full lg:w-72 flex-shrink-0 animate-fade-in-up">
          <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 sticky top-24 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500 transform origin-left transition-transform group-hover:scale-x-100"></div>
            
            <h2 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center mb-6">
              <Filter className="w-5 h-5 mr-2 text-blue-600" /> Search Filters
            </h2>
            
            <div className="mb-6 pb-6 border-b border-gray-100">
              <button 
                onClick={handleNearMeClick}
                className={`w-full py-3 px-4 rounded-xl flex items-center justify-center font-bold text-sm transition-all duration-300 ${sortByDistance ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}
              >
                <Navigation className={`w-4 h-4 mr-2 ${sortByDistance ? 'animate-pulse' : ''}`} />
                {sortByDistance ? 'Sorting: Near Me' : 'Properties Near Me'}
              </button>
              {sortByDistance && (
                <p className="text-xs text-center mt-2 text-blue-600 font-medium">Showing closest properties first</p>
              )}
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">City / Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input type="text" name="city" placeholder="e.g. Pokhara" value={filters.city} onChange={handleFilterChange} className="pl-9 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border py-2" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Property Type</label>
                <select name="type" value={filters.type} onChange={handleFilterChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border bg-gray-50">
                  <option value="">All Types</option>
                  <option value="ROOM">Room</option>
                  <option value="HOUSE">House</option>
                  <option value="APARTMENT">Apartment</option>
                  <option value="COMMERCIAL">Commercial</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Price Range (Rs.)</label>
                <div className="flex items-center space-x-2">
                  <input type="number" name="minPrice" placeholder="Min" value={filters.minPrice} onChange={handleFilterChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border bg-gray-50" />
                  <span className="text-gray-400">-</span>
                  <input type="number" name="maxPrice" placeholder="Max" value={filters.maxPrice} onChange={handleFilterChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border bg-gray-50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Bedrooms</label>
                <select name="bedrooms" value={filters.bedrooms} onChange={handleFilterChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border bg-gray-50">
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Amenities</label>
                <div className="grid grid-cols-2 gap-2">
                  {availableAmenities.map(amenity => (
                    <label key={amenity} className="flex items-center space-x-2 cursor-pointer text-sm text-gray-700 hover:text-blue-600 transition-colors">
                      <input 
                        type="checkbox" 
                        name="amenity" 
                        value={amenity} 
                        checked={filters.amenities.includes(amenity)}
                        onChange={handleFilterChange}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                      />
                      <span>{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
                <label htmlFor="vacantSoon" className="text-sm font-bold text-blue-900 cursor-pointer">
                  Vacant Soon Only
                </label>
                <div className="relative inline-block w-12 align-middle select-none transition duration-200 ease-in">
                  <input 
                    type="checkbox" 
                    name="vacantSoon" 
                    id="vacantSoon" 
                    checked={filters.vacantSoon} 
                    onChange={handleFilterChange}
                    className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer transition-transform duration-300 ease-in-out border-gray-300 checked:right-0 checked:border-blue-600 checked:translate-x-full"
                    style={{ right: filters.vacantSoon ? '0' : '1.5rem' }}
                  />
                  <label htmlFor="vacantSoon" className={`toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 cursor-pointer transition-colors duration-300 ${filters.vacantSoon ? 'bg-blue-600' : ''}`}></label>
                </div>
              </div>

              <button onClick={applyFilters} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 border border-transparent rounded-xl shadow-lg py-4 px-4 flex justify-center text-sm font-extrabold text-white hover:from-blue-700 hover:to-indigo-700 transition-all hover:shadow-xl hover:-translate-y-0.5">
                Apply Filters
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {displayProperties.length > 0 ? displayProperties.map(property => (
                <div key={property.id} className={`bg-white border ${compareIds.has(property.id) ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'} rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col group`}>
                  <div className="relative h-48 bg-gray-200 overflow-hidden">
                    {property.images && property.images.length > 0 ? (
                      <img src={property.images[0].imageUrl} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-400">
                        <EyeOff className="w-12 h-12 mb-2 text-gray-300" />
                        <span className="text-sm font-medium">No Image Available</span>
                      </div>
                    )}
                    
                    {/* Wishlist Button */}
                    <button 
                      onClick={(e) => { e.preventDefault(); toggleWishlist(property.id); }}
                      className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full shadow hover:bg-white transition-colors z-10"
                    >
                      <Heart className={`w-5 h-5 ${wishlistIds.has(property.id) ? 'fill-red-500 text-red-500' : 'text-gray-400 hover:text-red-500'}`} />
                    </button>

                    {/* Compare Checkbox */}
                    <button
                      onClick={(e) => { e.preventDefault(); toggleCompare(property.id); }}
                      className={`absolute top-3 left-3 px-3 py-1.5 rounded-full text-xs font-bold shadow backdrop-blur transition-colors flex items-center ${compareIds.has(property.id) ? 'bg-blue-600 text-white' : 'bg-white/90 text-gray-600 hover:bg-blue-50 hover:text-blue-600'}`}
                    >
                      <CheckSquare className="w-3.5 h-3.5 mr-1.5" />
                      {compareIds.has(property.id) ? 'Added to Compare' : 'Compare'}
                    </button>

                    <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur text-white text-xs font-bold tracking-wider uppercase">
                      {property.type}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">{property.title}</h3>
                    <p className="text-sm text-gray-500 flex items-center mb-4">
                      <MapPin className="w-4 h-4 mr-1 flex-shrink-0 text-blue-500" />
                      <span className="truncate">{property.address}</span>
                    </p>
                    {sortByDistance && property.distance !== Infinity && (
                      <p className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md inline-block mb-3 self-start">
                        {property.distance < 1 ? `${Math.round(property.distance * 1000)} m away` : `${property.distance.toFixed(1)} km away`}
                      </p>
                    )}
                    <div className="mt-auto">
                      <div className="flex items-center justify-between border-t border-gray-100 pt-3 mb-3">
                        {property.bedrooms && (
                          <div className="flex items-center text-gray-600 text-sm font-medium">
                            <Bed className="w-4 h-4 mr-1 text-blue-400" /> {property.bedrooms} Beds
                          </div>
                        )}
                        {property.bathrooms && (
                          <div className="flex items-center text-gray-600 text-sm font-medium">
                            <Bath className="w-4 h-4 mr-1 text-blue-400" /> {property.bathrooms} Baths
                          </div>
                        )}
                        {property.area && (
                          <div className="flex items-center text-gray-600 text-sm font-medium">
                            <Square className="w-4 h-4 mr-1 text-blue-400" /> {property.area} sqft
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xl font-extrabold text-blue-600">Rs. {property.price.toLocaleString()}</p>
                        <Link to={`/properties/${property.id}`} className="text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors">
                          View
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="col-span-full py-16 text-center bg-white rounded-xl border border-gray-200">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                    <Filter className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-1">No properties found</h3>
                  <p className="text-gray-500">Try adjusting your filters or searching a different city.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-2 rounded-xl border border-gray-200 h-[600px] w-full shadow-sm">
              <MapContainer center={mapCenter} zoom={12} scrollWheelZoom={false} className="h-full w-full rounded-lg z-0">
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapUpdater center={mapCenter} />
                {displayProperties.filter(p => p.latitude && p.longitude).map(property => (
                  <Marker key={property.id} position={[property.latitude, property.longitude]}>
                    <Popup className="custom-popup">
                      <div className="w-48">
                        <img src={property.images?.[0]?.imageUrl || 'https://via.placeholder.com/150'} alt={property.title} className="w-full h-28 object-cover mb-2 rounded shadow-sm" />
                        <h4 className="font-bold text-sm text-gray-900 truncate">{property.title}</h4>
                        {sortByDistance && property.distance !== Infinity && (
                          <p className="text-xs font-bold text-blue-600 mb-1">
                            {property.distance < 1 ? `${Math.round(property.distance * 1000)} m away` : `${property.distance.toFixed(1)} km away`}
                          </p>
                        )}
                        <p className="text-blue-600 font-extrabold mb-2">Rs. {property.price.toLocaleString()}</p>
                        <Link to={`/properties/${property.id}`} className="block text-center bg-blue-50 text-blue-600 font-bold py-1.5 rounded text-xs hover:bg-blue-100 transition-colors">View Property</Link>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          )}

          {hasMore && !loading && (
            <div className="mt-8 flex justify-center">
              <button 
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="bg-white border border-gray-300 text-gray-700 font-bold py-2 px-6 rounded-full hover:bg-gray-50 hover:text-blue-600 transition-colors shadow-sm disabled:opacity-50"
              >
                {loadingMore ? 'Loading...' : 'Load More Properties'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Floating Compare Button */}
      {compareIds.size > 0 && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-white rounded-full shadow-2xl border border-gray-200 px-6 py-3 flex items-center space-x-6 z-50 animate-bounce-short">
          <div className="flex items-center">
            <div className="bg-blue-100 text-blue-600 font-bold rounded-full w-8 h-8 flex items-center justify-center mr-3">
              {compareIds.size}
            </div>
            <span className="text-gray-700 font-medium">properties selected</span>
          </div>
          <div className="w-px h-8 bg-gray-200"></div>
          <div className="flex space-x-3">
            <button 
              onClick={() => setCompareIds(new Set())} 
              className="text-gray-500 hover:text-gray-700 text-sm font-medium px-2 py-1"
            >
              Clear
            </button>
            <Link 
              to={`/compare?ids=${Array.from(compareIds).join(',')}`} 
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2 rounded-full transition-colors shadow-sm"
            >
              Compare Now
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
