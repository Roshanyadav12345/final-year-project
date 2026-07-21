import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import toast from 'react-hot-toast';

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

export default function ListPropertyPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'ROOM',
    price: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
    address: '',
    amenities: [],
  });
  const [position, setPosition] = useState({ lat: 27.7172, lng: 85.3240 }); // Default Kathmandu
  const [images, setImages] = useState([]);

  const commonAmenities = [
    'WiFi', 'Parking', 'Water Supply 24/7', 'Electricity Backup', 
    'Furnished', 'Semi-Furnished', 'Air Conditioning', 'Balcony', 'Lift'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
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

  const handleSubmit = async () => {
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

      // Step 2: Upload images if any
      if (images.length > 0) {
        const formDataImages = new FormData();
        images.forEach(image => {
          formDataImages.append('files', image);
        });

        await api.post(`/properties/${propertyId}/images`, formDataImages, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      toast.success('Property listed successfully! Pending admin approval.');
      navigate('/owner/properties');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to list property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">List a New Property - Step {step} of 4</h1>
        
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Property Title</label>
              <input type="text" name="title" required value={formData.title} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea name="description" rows="4" value={formData.description} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border px-3 py-2"></textarea>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Property Type</label>
                <select name="type" value={formData.type} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border px-3 py-2">
                  <option value="ROOM">Room</option>
                  <option value="HOUSE">House</option>
                  <option value="APARTMENT">Apartment</option>
                  <option value="LAND">Land</option>
                  <option value="COMMERCIAL">Commercial</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Price (Rs.)</label>
                <input type="number" name="price" required value={formData.price} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border px-3 py-2" />
              </div>
            </div>
            {formData.type !== 'LAND' && (
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Bedrooms</label>
                  <input type="number" name="bedrooms" value={formData.bedrooms} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Bathrooms</label>
                  <input type="number" name="bathrooms" value={formData.bathrooms} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Area (sq ft)</label>
                  <input type="number" name="area" value={formData.area} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border px-3 py-2" />
                </div>
              </div>
            )}
            <div className="pt-4 flex justify-end">
              <button onClick={() => setStep(2)} disabled={!formData.title || !formData.price} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400">Next Step</button>
            </div>
          </div>
        )}

        {/* Step 2: Location */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Address Details</label>
              <input type="text" name="address" required value={formData.address} onChange={handleInputChange} placeholder="e.g. Baneshwor, Kathmandu" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Pin Location on Map (Click to set marker)</label>
              <div className="h-64 rounded-md border border-gray-300 overflow-hidden relative z-0">
                <MapContainer center={[position.lat, position.lng]} zoom={13} className="h-full w-full">
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <LocationMarker position={position} setPosition={setPosition} />
                </MapContainer>
              </div>
            </div>
            <div className="pt-4 flex justify-between">
              <button onClick={() => setStep(1)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Previous</button>
              <button onClick={() => setStep(3)} disabled={!formData.address} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400">Next Step</button>
            </div>
          </div>
        )}

        {/* Step 3: Amenities */}
        {step === 3 && (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Amenities</label>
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
              <button onClick={() => setStep(2)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Previous</button>
              <button onClick={() => setStep(4)} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">Next Step</button>
            </div>
          </div>
        )}

        {/* Step 4: Photos & Review */}
        {step === 4 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Upload Photos (Up to 10)</label>
              <input type="file" multiple accept="image/*" onChange={handleImageChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              <p className="mt-1 text-sm text-gray-500">{images.length} files selected</p>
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
                      onClick={() => setImages(images.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Review Summary</h3>
              <p><strong>Title:</strong> {formData.title}</p>
              <p><strong>Type:</strong> {formData.type}</p>
              <p><strong>Price:</strong> Rs. {formData.price}</p>
              <p><strong>Address:</strong> {formData.address}</p>
              <p><strong>Amenities:</strong> {formData.amenities.join(', ') || 'None'}</p>
            </div>
            <div className="pt-4 flex justify-between">
              <button onClick={() => setStep(3)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Previous</button>
              <button onClick={handleSubmit} disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400">
                {loading ? 'Submitting...' : 'Submit Listing'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
