import { 
  Home, 
  Calendar, 
  CreditCard, 
  MessageSquare, 
  FileText, 
  Heart, 
  Navigation,
  Building,
  PlusCircle,
  PieChart,
  Users,
  ShieldCheck,
  ClipboardList,
  Receipt
} from 'lucide-react';

export const getNavigationLinks = (role) => {
  if (role === 'TENANT') {
    return [
      { name: 'Dashboard', path: '/tenant/dashboard', icon: Home },
      { name: 'My Bookings', path: '/tenant/bookings', icon: Calendar },
      { name: 'Payments', path: '/tenant/payments', icon: CreditCard },
      { name: 'Invoices', path: '/tenant/invoices', icon: Receipt },
      { name: 'Complaints', path: '/tenant/complaints', icon: MessageSquare },
      { name: 'Wishlist', path: '/tenant/wishlist', icon: Heart },
      { name: 'Property Tours', path: '/tenant/tours', icon: Navigation },
    ];
  }
  if (role === 'OWNER') {
    return [
      { name: 'Dashboard', path: '/owner/dashboard', icon: Home },
      { name: 'My Properties', path: '/owner/properties', icon: Building },
      { name: 'List Property', path: '/owner/list-property', icon: PlusCircle },
      { name: 'Booking Requests', path: '/owner/bookings', icon: Calendar },
      { name: 'Payments', path: '/owner/payments', icon: CreditCard },
      { name: 'Invoices', path: '/owner/invoices', icon: Receipt },
      { name: 'Complaints', path: '/owner/complaints', icon: MessageSquare },
      { name: 'Expenses', path: '/owner/expenses', icon: PieChart },
      { name: 'Notices', path: '/owner/notices', icon: FileText },
      { name: 'Property Tours', path: '/owner/tours', icon: Navigation },
    ];
  }
  if (role === 'SUPER_ADMIN') {
    return [
      { name: 'Dashboard', path: '/admin/dashboard', icon: Home },
      { name: 'Users', path: '/admin/users', icon: Users },
      { name: 'KYC Verification', path: '/admin/kyc', icon: ShieldCheck },
      { name: 'Assignments', path: '/admin/assignments', icon: ClipboardList },
    ];
  }
  if (role === 'INSPECTOR') {
    return [
      { name: 'Dashboard', path: '/inspector/dashboard', icon: Home },
    ];
  }
  return [];
};
