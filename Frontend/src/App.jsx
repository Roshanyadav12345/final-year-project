import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import GuidedTour from './components/GuidedTour';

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
import ActivePropertiesPage from './pages/ActivePropertiesPage';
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
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
import TenantToursPage from './pages/TenantToursPage';
import OwnerToursPage from './pages/OwnerToursPage';
import KycVerificationPage from './pages/KycVerificationPage';
import AdminKycPage from './pages/AdminKycPage';
import FaqPage from './pages/FaqPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import AboutUsPage from './pages/AboutUsPage';
import ContactUsPage from './pages/ContactUsPage';
import Footer from './components/Footer';
import AIAssistantWidget from './components/AIAssistantWidget';

const PageTransition = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="flex-grow flex flex-col"
    >
      {children}
    </motion.div>
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
        <Route path="/properties" element={<PageTransition><PropertyListPage /></PageTransition>} />
        <Route path="/properties/:id" element={<PageTransition><PropertyDetailPage /></PageTransition>} />
        <Route path="/payment/success" element={<PageTransition><PaymentSuccessPage /></PageTransition>} />
        <Route path="/payment/failed" element={<PageTransition><PaymentFailedPage /></PageTransition>} />
        <Route path="/faq" element={<PageTransition><FaqPage /></PageTransition>} />
        <Route path="/terms" element={<PageTransition><TermsPage /></PageTransition>} />
        <Route path="/privacy" element={<PageTransition><PrivacyPage /></PageTransition>} />
        <Route path="/about" element={<PageTransition><AboutUsPage /></PageTransition>} />
        <Route path="/contact" element={<PageTransition><ContactUsPage /></PageTransition>} />
        
        {/* Auth Routes */}
        <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />
        <Route path="/verify-otp" element={<PageTransition><OtpVerifyPage /></PageTransition>} />
        <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
        <Route path="/forgot-password" element={<PageTransition><ForgotPasswordPage /></PageTransition>} />
        <Route path="/reset-password" element={<PageTransition><ResetPasswordPage /></PageTransition>} />

        {/* Tenant Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={['TENANT']} />}>
          <Route path="/tenant/dashboard" element={<PageTransition><TenantDashboard /></PageTransition>} />
          <Route path="/tenant/active-properties" element={<PageTransition><ActivePropertiesPage /></PageTransition>} />
          <Route path="/tenant/book/:id" element={<PageTransition><BookingRequestPage /></PageTransition>} />
          <Route path="/tenant/bookings" element={<PageTransition><MyBookingsPage /></PageTransition>} />
          <Route path="/tenant/payment" element={<PageTransition><PaymentPage /></PageTransition>} />
          <Route path="/tenant/payments" element={<PageTransition><PaymentHistoryPage /></PageTransition>} />
          <Route path="/tenant/complaints" element={<PageTransition><ComplaintsPage /></PageTransition>} />
          <Route path="/tenant/invoices" element={<PageTransition><InvoicesPage /></PageTransition>} />
          <Route path="/tenant/wishlist" element={<PageTransition><WishlistPage /></PageTransition>} />
          <Route path="/tenant/tours" element={<PageTransition><TenantToursPage /></PageTransition>} />
          <Route path="/compare" element={<PageTransition><ComparePage /></PageTransition>} />
        </Route>
        
        {/* Owner Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={['OWNER']} />}>
          <Route path="/owner/dashboard" element={<PageTransition><OwnerDashboard /></PageTransition>} />
          <Route path="/owner/properties" element={<PageTransition><MyPropertiesPage /></PageTransition>} />
          <Route path="/owner/list-property" element={<PageTransition><ListPropertyPage /></PageTransition>} />
          <Route path="/owner/bookings" element={<PageTransition><BookingRequestsPage /></PageTransition>} />
          <Route path="/owner/payments" element={<PageTransition><PaymentHistoryPage /></PageTransition>} />
          <Route path="/owner/complaints" element={<PageTransition><OwnerComplaintsPage /></PageTransition>} />
          <Route path="/owner/invoices" element={<PageTransition><InvoicesPage /></PageTransition>} />
          <Route path="/owner/expenses" element={<PageTransition><ExpensePage /></PageTransition>} />
          <Route path="/owner/notices" element={<PageTransition><NoticeBoardPage /></PageTransition>} />
          <Route path="/owner/tours" element={<PageTransition><OwnerToursPage /></PageTransition>} />
          <Route path="/owner/verify-kyc" element={<PageTransition><KycVerificationPage /></PageTransition>} />
        </Route>

        {/* Admin Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
          <Route path="/admin/dashboard" element={<PageTransition><AdminDashboardPage /></PageTransition>} />
          <Route path="/admin/analytics" element={<PageTransition><AdminAnalyticsDashboard /></PageTransition>} />
          <Route path="/admin/users" element={<PageTransition><UserManagementPage /></PageTransition>} />
          <Route path="/admin/assignments" element={<PageTransition><AdminAssignmentsPage /></PageTransition>} />
          <Route path="/admin/kyc" element={<PageTransition><AdminKycPage /></PageTransition>} />
        </Route>

        {/* Inspector Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={['INSPECTOR']} />}>
          <Route path="/inspector/dashboard" element={<PageTransition><InspectorDashboard /></PageTransition>} />
        </Route>

        {/* General Protected Routes (Any Authenticated User) */}
        <Route element={<ProtectedRoute allowedRoles={['TENANT', 'OWNER', 'SUPER_ADMIN', 'INSPECTOR']} />}>
          <Route path="/notifications" element={<PageTransition><NotificationsPage /></PageTransition>} />
          <Route path="/messages" element={<PageTransition><MessagesPage /></PageTransition>} />
          <Route path="/profile" element={<PageTransition><ProfilePage /></PageTransition>} />
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<PageTransition><NotFoundPage /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

import { useAuthStore } from './store/authStore';

function App() {
  const { isAuthenticated, fetchUser } = useAuthStore();

  useEffect(() => {
    AOS.init({ duration: 800, once: true });
    
    if (isAuthenticated) {
      fetchUser();
    }
  }, [isAuthenticated, fetchUser]);

  return (
    <HelmetProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-[#f8fafc] font-sans selection:bg-blue-200">
          <Toaster 
            position="top-right" 
            toastOptions={{
              className: 'rounded-xl shadow-lg border border-slate-100 font-medium',
              duration: 4000,
            }} 
          />
          <Navbar />
          <div className="flex flex-1">
            <Sidebar />
            <div className="flex flex-col flex-1 min-w-0 relative">
              <AnimatedRoutes />
              <AIAssistantWidget />
              <GuidedTour />
              <Footer />
            </div>
          </div>
        </div>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
