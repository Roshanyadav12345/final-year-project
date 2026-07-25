import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import OtpVerifyPage from './pages/OtpVerifyPage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import PropertyListPage from './pages/PropertyListPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import ListPropertyPage from './pages/ListPropertyPage';
import MyPropertiesPage from './pages/MyPropertiesPage';
import BookingRequestPage from './pages/BookingRequestPage';
import MyBookingsPage from './pages/MyBookingsPage';
import BookingRequestsPage from './pages/BookingRequestsPage';
import PaymentPage from './pages/PaymentPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import PaymentFailedPage from './pages/PaymentFailedPage';
import InvoicesPage from './pages/InvoicesPage';
import WishlistPage from './pages/WishlistPage';
import ComparePage from './pages/ComparePage';
import ExpensePage from './pages/ExpensePage';
import NoticeBoardPage from './pages/NoticeBoardPage';
import PaymentHistoryPage from './pages/PaymentHistoryPage';
import ComplaintsPage from './pages/ComplaintsPage';
import OwnerComplaintsPage from './pages/OwnerComplaintsPage';
import AdminAssignmentsPage from './pages/AdminAssignmentsPage';
import InspectorDashboard from './pages/InspectorDashboard';
import AdminDashboardPage from './pages/AdminDashboardPage';
import UserManagementPage from './pages/UserManagementPage';
import NotificationsPage from './pages/NotificationsPage';
import TenantDashboard from './pages/TenantDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import AdminAnalyticsDashboard from './pages/AdminAnalyticsDashboard';
import MessagesPage from './pages/MessagesPage';
import TenantToursPage from './pages/TenantToursPage';
import OwnerToursPage from './pages/OwnerToursPage';
import KycVerificationPage from './pages/KycVerificationPage';
import AdminKycPage from './pages/AdminKycPage';
import Footer from './components/Footer';
import AIAssistantWidget from './components/AIAssistantWidget';

function App() {
  useEffect(() => {
    AOS.init({
      duration: 800,
      once: true,
      easing: 'ease-out',
    });
  }, []);

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/properties" element={<PropertyListPage />} />
            <Route path="/properties/:id" element={<PropertyDetailPage />} />
            <Route path="/payment/success" element={<PaymentSuccessPage />} />
            <Route path="/payment/failed" element={<PaymentFailedPage />} />
            
            {/* Auth Routes */}
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-otp" element={<OtpVerifyPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Tenant Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['TENANT']} />}>
              <Route path="/tenant/dashboard" element={<TenantDashboard />} />
              <Route path="/tenant/book/:id" element={<BookingRequestPage />} />
              <Route path="/tenant/bookings" element={<MyBookingsPage />} />
              <Route path="/tenant/payment" element={<PaymentPage />} />
              <Route path="/tenant/payments" element={<PaymentHistoryPage />} />
              <Route path="/tenant/complaints" element={<ComplaintsPage />} />
              <Route path="/tenant/invoices" element={<InvoicesPage />} />
              <Route path="/tenant/wishlist" element={<WishlistPage />} />
              <Route path="/tenant/tours" element={<TenantToursPage />} />
              <Route path="/compare" element={<ComparePage />} />
            </Route>
            
            {/* Owner Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['OWNER']} />}>
              <Route path="/owner/dashboard" element={<OwnerDashboard />} />
              <Route path="/owner/properties" element={<MyPropertiesPage />} />
              <Route path="/owner/list-property" element={<ListPropertyPage />} />
              <Route path="/owner/bookings" element={<BookingRequestsPage />} />
              <Route path="/owner/payments" element={<PaymentHistoryPage />} />
              <Route path="/owner/complaints" element={<OwnerComplaintsPage />} />
              <Route path="/owner/invoices" element={<InvoicesPage />} />
              <Route path="/owner/expenses" element={<ExpensePage />} />
              <Route path="/owner/notices" element={<NoticeBoardPage />} />
              <Route path="/owner/tours" element={<OwnerToursPage />} />
              <Route path="/owner/verify-kyc" element={<KycVerificationPage />} />
            </Route>

            {/* Admin Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/analytics" element={<AdminAnalyticsDashboard />} />
              <Route path="/admin/users" element={<UserManagementPage />} />
              <Route path="/admin/assignments" element={<AdminAssignmentsPage />} />
              <Route path="/admin/kyc" element={<AdminKycPage />} />
            </Route>

            {/* Inspector Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['INSPECTOR']} />}>
              <Route path="/inspector/dashboard" element={<InspectorDashboard />} />
            </Route>

            {/* General Protected Routes (Any Authenticated User) */}
            <Route element={<ProtectedRoute allowedRoles={['TENANT', 'OWNER', 'SUPER_ADMIN', 'INSPECTOR']} />}>
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/messages" element={<MessagesPage />} />
            </Route>
          </Routes>
        </main>
        <AIAssistantWidget />
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
