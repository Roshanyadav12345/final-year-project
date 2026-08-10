import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Search, MapPin, SlidersHorizontal, Bed, BedDouble, Bath, Square, Heart, CheckSquare, Grid, List as ListIcon, Map as MapIcon, EyeOff, Filter, Navigation, BadgeCheck } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker } from 'react-leaflet';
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

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
    setTimeout(() => {
      map.invalidateSize();
    }, 250);
  }, [center, map]);
  return null;
}

const NoPropertiesFound = () => (
  <div className="col-span-full py-16 text-center bg-white rounded-xl border border-gray-200">
    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
      <Filter className="w-8 h-8 text-gray-400" />
    </div>
    <h3 className="text-lg font-bold text-gray-900 mb-1">No properties found</h3>
    <p className="text-gray-500">Try adjusting your filters or searching a different city.</p>
  </div>
);

const PropertyCard = ({ property, index, compareIds, toggleCompare, wishlistIds, toggleWishlist, sortByDistance }) => (
  <div data-aos="fade-up" data-aos-delay={index * 50} className={`glass-card hover-lift overflow-hidden flex flex-col group ${compareIds.has(property.id) ? 'border-blue-500 ring-2 ring-blue-200 shadow-blue-500/20' : 'border-white/60'}`}>
    <div className="relative h-48 bg-slate-200 overflow-hidden">
      {property.images && property.images.length > 0 ? (
        <img src={property.images[0].imageUrl} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400">
          <span className="text-sm font-medium">No Image Available</span>
        </div>
      )}
      <button 
        onClick={(e) => { e.preventDefault(); toggleWishlist(property.id); }}
        className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full shadow hover:bg-white transition-colors z-10"
      >
        <Heart className={`w-5 h-5 ${wishlistIds.has(property.id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
      </button>
      <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider shadow-sm backdrop-blur ${property.type === 'HOUSE' ? 'bg-blue-600/90 text-white' : property.type === 'APARTMENT' ? 'bg-purple-600/90 text-white' : property.type === 'ROOM' ? 'bg-emerald-600/90 text-white' : 'bg-amber-500/90 text-white'}`}>
          {property.type}
        </span>
        {property.vacantSoon && (
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-orange-500/90 text-white shadow-sm backdrop-blur border border-white/20 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
            Vacant Soon
          </span>
        )}
      </div>
      {property.isVerified && (
        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur rounded-full shadow-sm px-2 py-1 flex items-center gap-1 z-10">
          <BadgeCheck className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-bold text-gray-800">Verified</span>
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent"></div>
    </div>
    <div className="p-5 flex flex-col flex-1 bg-white relative">
      <button 
        onClick={(e) => { e.preventDefault(); toggleCompare(property.id); }}
        className={`absolute -top-6 right-4 w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 z-20 border-4 border-white ${compareIds.has(property.id) ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-100 text-gray-500 hover:bg-blue-50 hover:text-blue-600'}`}
        title="Compare Property"
      >
        <CheckSquare className="w-5 h-5" />
      </button>
      <div className="flex-1">
        <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors line-clamp-1 pr-10">{property.title}</h3>
        <p className="text-gray-500 text-sm mb-4 flex items-center font-medium">
          <MapPin className="w-4 h-4 mr-1 text-gray-400" />
          <span className="truncate">{property.address}</span>
        </p>
        {property.owner && (
          <p className="text-xs text-gray-400 mb-4 font-medium flex items-center">
            By <span className="text-gray-700 ml-1">{property.owner.name}</span>
          </p>
        )}
        {sortByDistance && property.distance !== Infinity && (
          <div className="bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-full mb-4 inline-flex items-center">
            <Navigation className="w-3 h-3 mr-1" />
            {property.distance < 1 ? `${Math.round(property.distance * 1000)} m away` : `${property.distance.toFixed(1)} km away`}
          </div>
        )}
        <div className="grid grid-cols-3 gap-2 mb-6 p-3 bg-slate-50 rounded-xl border border-slate-100">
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
      </div>
      <div className="flex items-center justify-between mt-auto">
        <p className="text-xl font-extrabold text-blue-600">Rs. {property.price.toLocaleString()}</p>
        <Link to={`/properties/${property.id}`} className="btn btn-primary px-4 py-2 text-sm">
          View
        </Link>
      </div>
    </div>
  </div>
);

const MapView = ({ mapCenter, userLocation, displayProperties, sortByDistance }) => (
  <MapContainer center={mapCenter} zoom={12} scrollWheelZoom={false} className="w-full rounded-lg z-0" style={{ height: '100%', minHeight: '600px', width: '100%' }}>
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
    <MapUpdater center={mapCenter} />
    {userLocation && (
      <CircleMarker center={[userLocation.lat, userLocation.lng]} radius={10} pathOptions={{ color: 'white', fillColor: '#3b82f6', fillOpacity: 1, weight: 3 }}>
        <Popup className="custom-popup font-bold">📍 You are here</Popup>
      </CircleMarker>
    )}
    {displayProperties.map((property, index) => {
      let lat = property.latitude;
      let lng = property.longitude;
      if (!lat || !lng) {
        const offsetLat = (index % 5 - 2) * 0.005;
        const offsetLng = (Math.floor(index / 5) % 5 - 2) * 0.005;
        lat = mapCenter[0] + offsetLat;
        lng = mapCenter[1] + offsetLng;
      }
      return (
        <Marker key={property.id} position={[lat, lng]}>
          <Popup className="custom-popup">
            <div className="w-64">
              <img src={property.images?.[0]?.imageUrl || 'https://via.placeholder.com/150'} alt={property.title} className="w-full h-36 object-cover mb-2 rounded shadow-sm" />
              <h4 className="font-bold text-sm text-gray-900 truncate mb-1">{property.title}</h4>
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
      );
    })}
  </MapContainer>
);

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
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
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

  const clearFilters = () => {
    setFilters({
      city: '',
      type: '',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      vacantSoon: false,
      amenities: []
    });
    setSearchParams({});
    setPage(0);
    setProperties([]);
    setMapCenter([27.7172, 85.3240]);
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
    <div className="w-full mx-auto py-8 px-4 sm:px-6 lg:px-8 relative">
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
          <div className="glass-card p-6 sticky top-28 relative overflow-hidden group">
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
                <label className="label-text">City / Location</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none z-10" />
                  <input type="text" name="city" placeholder="e.g. Pokhara" value={filters.city} onChange={handleFilterChange} className="!pl-12 input-field py-2 w-full" />
                </div>
              </div>

              <div>
                <label className="label-text">Property Type</label>
                <select name="type" value={filters.type} onChange={handleFilterChange} className="input-field py-2">
                  <option value="">All Types</option>
                  <option value="ROOM">Room</option>
                  <option value="HOUSE">House</option>
                  <option value="APARTMENT">Apartment</option>
                  <option value="COMMERCIAL">Commercial</option>
                </select>
              </div>

              <div>
                <label className="label-text">Price Range (Rs.)</label>
                <div className="flex items-center space-x-2">
                  <input type="number" name="minPrice" placeholder="Min" value={filters.minPrice} onChange={handleFilterChange} className="input-field py-2" />
                  <span className="text-gray-400">-</span>
                  <input type="number" name="maxPrice" placeholder="Max" value={filters.maxPrice} onChange={handleFilterChange} className="input-field py-2" />
                </div>
              </div>

              <div>
                <label className="label-text">Bedrooms</label>
                <select name="bedrooms" value={filters.bedrooms} onChange={handleFilterChange} className="input-field py-2">
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </div>

              <div>
                <label className="label-text mb-2">Amenities</label>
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
                <input
                  type="checkbox"
                  name="vacantSoon"
                  id="vacantSoon"
                  checked={filters.vacantSoon}
                  onChange={handleFilterChange}
                  className="toggle toggle-primary"
                />
              </div>
              <div className="flex gap-2 mt-2">
                <button onClick={clearFilters} className="w-1/3 btn btn-outline py-4">
                  Clear
                </button>
                <button onClick={applyFilters} className="w-2/3 btn btn-primary py-4">
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 w-full">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : viewMode === 'split' ? (
            <div className="flex flex-col xl:flex-row gap-6 xl:h-[800px]">
              <div className="w-full xl:flex-1 overflow-y-auto pr-2 custom-scrollbar max-h-[800px]">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {displayProperties.length > 0 ? displayProperties.map((property, index) => (
                    <PropertyCard 
                      key={property.id} 
                      property={property} 
                      index={index}
                      compareIds={compareIds}
                      toggleCompare={toggleCompare}
                      wishlistIds={wishlistIds}
                      toggleWishlist={toggleWishlist}
                      sortByDistance={sortByDistance}
                    />
                  )) : <NoPropertiesFound />}
                </div>
                {hasMore && !loading && (
                  <div className="mt-8 mb-8 flex justify-center">
                    <button onClick={handleLoadMore} disabled={loadingMore} className="btn btn-secondary py-2 px-6 rounded-full">
                      {loadingMore ? 'Loading...' : 'Load More Properties'}
                    </button>
                  </div>
                )}
              </div>
              <div className="w-full xl:flex-1 h-[600px] xl:h-full sticky top-0 rounded-xl overflow-hidden border border-gray-200 shadow-sm z-0">
                <MapView 
                  mapCenter={mapCenter} 
                  userLocation={userLocation} 
                  displayProperties={displayProperties} 
                  sortByDistance={sortByDistance} 
                />
              </div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {displayProperties.length > 0 ? displayProperties.map((property, index) => (
                <PropertyCard 
                  key={property.id} 
                  property={property} 
                  index={index}
                  compareIds={compareIds}
                  toggleCompare={toggleCompare}
                  wishlistIds={wishlistIds}
                  toggleWishlist={toggleWishlist}
                  sortByDistance={sortByDistance}
                />
              )) : <NoPropertiesFound />}
            </div>
          ) : (
            <div className="bg-white p-2 rounded-xl border border-gray-200 h-[75vh] min-h-[700px] w-full shadow-sm">
              <MapView 
                mapCenter={mapCenter} 
                userLocation={userLocation} 
                displayProperties={displayProperties} 
                sortByDistance={sortByDistance} 
              />
            </div>
          )}

          {viewMode !== 'split' && hasMore && !loading && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="btn btn-secondary py-2 px-6 rounded-full"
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
