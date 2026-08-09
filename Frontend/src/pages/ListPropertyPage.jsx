import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { Search, MapPin, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const DRAFT_KEY = 'list-property-draft';
const KATHMANDU = { lat: 27.7172, lng: 85.3240 };

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
}

// Recentres the map when a geocoded address moves the pin.
function MapCenter({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView([position.lat, position.lng], 16);
  }, [position, map]);
  return null;
}

const emptyForm = {
  title: '',
  description: '',
  type: 'ROOM',
  price: '',
  bedrooms: '',
  bathrooms: '',
  area: '',
  address: '',
  amenities: [],
};

export default function ListPropertyPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [formData, setFormData] = useState(() => {
    // A four-step wizard is a lot to retype after an accidental refresh.
    const saved = sessionStorage.getItem(DRAFT_KEY);
    return saved ? { ...emptyForm, ...JSON.parse(saved) } : emptyForm;
  });
  // Null until the owner actually picks a spot, so nothing is published on a
  // default pin the owner never looked at.
  const [position, setPosition] = useState(null);
  const [images, setImages] = useState([]);

  useEffect(() => {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
  }, [formData]);

  const commonAmenities = [
    'WiFi', 'Parking', 'Water Supply 24/7', 'Electricity Backup',
    'Furnished', 'Semi-Furnished', 'Air Conditioning', 'Balcony', 'Lift'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const next = { ...prev, [name]: value };
      // Land has no rooms; drop anything already typed so it is not submitted.
      if (name === 'type' && value === 'LAND') {
        next.bedrooms = '';
        next.bathrooms = '';
      }
      return next;
    });
  };

  const handleAmenityToggle = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleImageChange = (e) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      if (selectedFiles.length + images.length > 10) {
        toast.error('Maximum 10 images allowed');
        return;
      }
      setImages(prev => [...prev, ...selectedFiles]);
    }
  };

  const findAddressOnMap = async () => {
    if (!formData.address.trim()) return;
    setGeocoding(true);
    try {
      const query = encodeURIComponent(`${formData.address}, Nepal`);
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${query}`);
      const results = await res.json();
      if (results.length === 0) {
        toast.error('Could not find that address. Please place the pin manually.');
        return;
      }
      setPosition({ lat: parseFloat(results[0].lat), lng: parseFloat(results[0].lon) });
      toast.success('Pin moved to the address. Drag the map and click to fine-tune.');
    } catch {
      toast.error('Address lookup failed. Please place the pin manually.');
    } finally {
      setGeocoding(false);
    }
  };

  const submitStepOne = (e) => {
    e.preventDefault();
    if (parseFloat(formData.price) <= 0) {
      toast.error('Price must be greater than zero');
      return;
    }
    if (formData.description.trim().length < 30) {
      toast.error('Please write at least 30 characters of description');
      return;
    }
    setStep(2);
  };

  const submitStepTwo = (e) => {
    e.preventDefault();
    if (!position) {
      toast.error('Please pin the property location on the map');
      return;
    }
    setStep(3);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (images.length === 0) {
      toast.error('Please add at least one photo');
      return;
    }

    setLoading(true);
    try {
      // Step 1: Create property
      const propertyPayload = {
        ...formData,
        price: parseFloat(formData.price),
        bedrooms: parseInt(formData.bedrooms) || 0,
        bathrooms: parseInt(formData.bathrooms) || 0,
        area: parseFloat(formData.area) || 0,
        latitude: position.lat,
        longitude: position.lng,
      };

      const res = await api.post('/properties', propertyPayload);
      const propertyId = res.data.data.id;

      // Step 2: Upload images
      const formDataImages = new FormData();
      images.forEach(image => {
        formDataImages.append('files', image);
      });

      await api.post(`/properties/${propertyId}/images`, formDataImages, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      sessionStorage.removeItem(DRAFT_KEY);
      toast.success('Property submitted! It goes live once an inspector verifies it.');
      navigate('/owner/properties');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to list property');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "mt-1 block w-full rounded-lg border border-gray-300 shadow-sm px-3 py-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none";
  const labelClass = "block text-sm font-medium text-gray-700";
  const primaryButton = "bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors";
  const secondaryButton = "bg-gray-100 text-gray-800 px-5 py-2.5 rounded-lg font-medium hover:bg-gray-200 transition-colors";

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="bg-white p-5 sm:p-8 rounded-xl shadow-sm border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900">List a New Property</h1>
        <div className="flex items-center gap-2 mt-4 mb-6">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? 'bg-blue-600' : 'bg-gray-200'}`} />
          ))}
        </div>

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <form onSubmit={submitStepOne} className="space-y-4">
            <div>
              <label className={labelClass}>Property Title</label>
              <input type="text" name="title" required value={formData.title} onChange={handleInputChange} placeholder="e.g. Sunny 2BHK near Baneshwor Chowk" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Description</label>
              <textarea name="description" rows="4" required value={formData.description} onChange={handleInputChange} placeholder="Describe the property, the neighbourhood, and who it suits." className={inputClass}></textarea>
              <p className="mt-1 text-xs text-gray-500">{formData.description.trim().length}/30 characters minimum</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Property Type</label>
                <select name="type" value={formData.type} onChange={handleInputChange} className={inputClass}>
                  <option value="ROOM">Room</option>
                  <option value="HOUSE">House</option>
                  <option value="APARTMENT">Apartment</option>
                  <option value="LAND">Land</option>
                  <option value="COMMERCIAL">Commercial</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Monthly Price (Rs.)</label>
                <input type="number" name="price" required min="1" value={formData.price} onChange={handleInputChange} className={inputClass} />
              </div>
            </div>
            {formData.type !== 'LAND' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Bedrooms</label>
                  <input type="number" name="bedrooms" min="0" value={formData.bedrooms} onChange={handleInputChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Bathrooms</label>
                  <input type="number" name="bathrooms" min="0" value={formData.bathrooms} onChange={handleInputChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Area (sq ft)</label>
                  <input type="number" name="area" min="0" value={formData.area} onChange={handleInputChange} className={inputClass} />
                </div>
              </div>
            )}
            <div className="pt-4 flex justify-end">
              <button type="submit" className={primaryButton}>Next Step</button>
            </div>
          </form>
        )}

        {/* Step 2: Location */}
        {step === 2 && (
          <form onSubmit={submitStepTwo} className="space-y-4">
            <div>
              <label className={labelClass}>Address Details</label>
              <div className="mt-1 flex flex-col sm:flex-row gap-2">
                <input type="text" name="address" required value={formData.address} onChange={handleInputChange} placeholder="e.g. Baneshwor, Kathmandu" className="flex-1 block w-full rounded-lg border border-gray-300 shadow-sm px-3 py-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                <button type="button" onClick={findAddressOnMap} disabled={geocoding || !formData.address.trim()} className={`${secondaryButton} flex items-center justify-center gap-2 whitespace-nowrap`}>
                  {geocoding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  Find on map
                </button>
              </div>
            </div>
            <div>
              <label className={`${labelClass} mb-2`}>Pin the exact location (click the map)</label>
              <div className="h-64 sm:h-80 rounded-lg border border-gray-300 overflow-hidden relative z-0">
                <MapContainer center={[KATHMANDU.lat, KATHMANDU.lng]} zoom={13} className="h-full w-full">
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
                  <MapCenter position={position} />
                  <LocationMarker position={position} setPosition={setPosition} />
                </MapContainer>
              </div>
              <p className={`mt-2 text-sm ${position ? 'text-gray-600' : 'text-amber-600'}`}>
                {position
                  ? <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />Pinned at {position.lat.toFixed(5)}, {position.lng.toFixed(5)}</span>
                  : 'No location pinned yet — tenants search by map, so this is required.'}
              </p>
            </div>
            <div className="pt-4 flex justify-between">
              <button type="button" onClick={() => setStep(1)} className={secondaryButton}>Previous</button>
              <button type="submit" className={primaryButton}>Next Step</button>
            </div>
          </form>
        )}

        {/* Step 3: Amenities */}
        {step === 3 && (
          <form onSubmit={(e) => { e.preventDefault(); setStep(4); }} className="space-y-4">
            <label className={`${labelClass} mb-2`}>Select Amenities</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {commonAmenities.map(amenity => (
                <div key={amenity} className="flex items-center">
                  <input
                    type="checkbox"
                    id={amenity}
                    checked={formData.amenities.includes(amenity)}
                    onChange={() => handleAmenityToggle(amenity)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor={amenity} className="ml-2 text-sm text-gray-700">{amenity}</label>
                </div>
              ))}
            </div>
            <div className="pt-4 flex justify-between">
              <button type="button" onClick={() => setStep(2)} className={secondaryButton}>Previous</button>
              <button type="submit" className={primaryButton}>Next Step</button>
            </div>
          </form>
        )}

        {/* Step 4: Photos & Review */}
        {step === 4 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={`${labelClass} mb-2`}>Upload Photos (1–10 required)</label>
              <input type="file" multiple accept="image/*" onChange={handleImageChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              <p className="mt-1 text-sm text-gray-500">{images.length} of 10 selected</p>
            </div>

            {/* Image Previews */}
            {images.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 mt-4">
                {images.map((img, idx) => (
                  <div key={idx} className="relative group rounded-lg overflow-hidden border border-gray-200 aspect-square">
                    <img
                      src={URL.createObjectURL(img)}
                      alt={`Preview ${idx}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImages(images.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-gray-50 p-4 rounded-lg space-y-1 text-sm">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Review Summary</h3>
              <p><strong>Title:</strong> {formData.title}</p>
              <p><strong>Type:</strong> {formData.type}</p>
              <p><strong>Price:</strong> Rs. {formData.price} / month</p>
              <p><strong>Address:</strong> {formData.address}</p>
              <p><strong>Location:</strong> {position ? `${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}` : 'Not pinned'}</p>
              <p><strong>Amenities:</strong> {formData.amenities.join(', ') || 'None'}</p>
            </div>
            <div className="pt-4 flex justify-between">
              <button type="button" onClick={() => setStep(3)} className={secondaryButton}>Previous</button>
              <button type="submit" disabled={loading} className="bg-green-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-400 transition-colors">
                {loading ? 'Submitting...' : 'Submit Listing'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
