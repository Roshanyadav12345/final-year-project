import React, { useState } from 'react';
import { Shield, Upload, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';

export default function KycVerificationPage() {
  const { user, setAuth } = useAuthStore();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fallback to NONE if not defined
  const currentStatus = user?.kycStatus || 'NONE';

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a document to upload');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/kyc/upload', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'userId': user.id
        }
      });
      
      if (res.data.success) {
        toast.success('KYC document submitted successfully!');
        // Update user state locally
        setAuth({ ...user, kycStatus: 'PENDING' }, useAuthStore.getState().accessToken, useAuthStore.getState().refreshToken);
      }
    } catch (error) {
      toast.error('Failed to submit KYC document. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStatus = () => {
    switch (currentStatus) {
      case 'PENDING':
        return (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
            <Clock className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Review in Progress</h2>
            <p className="text-gray-600 mb-4">Your documents have been submitted and are currently being reviewed by our team. This usually takes 24-48 hours.</p>
          </div>
        );
      case 'APPROVED':
        return (
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">You are Verified!</h2>
            <p className="text-gray-600 mb-4">Your identity has been verified. The "Verified Owner" badge is now displayed on all your property listings, significantly boosting tenant trust.</p>
          </div>
        );
      case 'REJECTED':
        return (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center mb-8">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Verification Failed</h2>
            <p className="text-gray-600 mb-4">Unfortunately, we could not verify your document. Please ensure it is clear, legible, and matches your registered name, then try uploading again.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-10">
        <Shield className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Trust & Safety Verification</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          At Mero Ghar, we prioritize safety. Verified owners receive up to 80% more inquiries from tenants. Verify your identity by uploading a government-issued ID.
        </p>
      </div>

      {renderStatus()}

      {(currentStatus === 'NONE' || currentStatus === 'REJECTED') && (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          <div className="p-8 sm:p-10">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Upload Verification Document</h3>
            <p className="text-sm text-gray-500 mb-8">
              Please upload a clear photo of your Citizenship Card, Passport, or PAN Card. The document must clearly show your full name and photo.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="mb-8">
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="space-y-1 text-center">
                    {preview ? (
                      <div className="relative w-full max-w-md mx-auto h-48 mb-4">
                        <img src={preview} alt="Document preview" className="rounded-lg object-contain w-full h-full" />
                        <button
                          type="button"
                          onClick={() => { setFile(null); setPreview(null); }}
                          className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full hover:bg-red-700"
                        >
                          X
                        </button>
                      </div>
                    ) : (
                      <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    )}
                    <div className="flex text-sm text-gray-600 justify-center">
                      <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                        <span>Upload a file</span>
                        <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*,.jpeg,.jpg,.png,.gif,.webp,.img,.heic" onChange={handleFileChange} />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!file || loading}
                  className="inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all w-full sm:w-auto"
                >
                  {loading ? 'Uploading...' : 'Submit Document'}
                </button>
              </div>
            </form>
          </div>
          <div className="bg-gray-50 px-8 py-6 border-t border-gray-100">
            <h4 className="text-sm font-bold text-gray-900 mb-2 flex items-center"><Shield className="w-4 h-4 mr-2 text-green-600"/> Secure & Private</h4>
            <p className="text-xs text-gray-500">
              Your documents are encrypted and securely stored. They will only be used for verification purposes and will never be shared with third parties or other users.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
