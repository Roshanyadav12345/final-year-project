import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import { FileText, CreditCard, CheckCircle, Clock, PlusCircle, Info, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import AddUtilityModal from '../components/AddUtilityModal';
import GenerateInvoiceModal from '../components/GenerateInvoiceModal';
import { generateSingleInvoicePDF } from '../utils/pdfGenerator';

export default function InvoicesPage() {
  const { user } = useAuthStore();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [utilityModalOpen, setUtilityModalOpen] = useState(false);
  const [generateModalOpen, setGenerateModalOpen] = useState(false);

  const fetchInvoices = async () => {
    try {
      const endpoint = user?.role === 'OWNER' ? '/invoices/owner' : '/invoices/my-invoices';
      const res = await api.get(endpoint);
      if (res.data.success) {
        setInvoices(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [user]);

  const handleOpenUtilityModal = (invoice) => {
    setSelectedInvoice(invoice);
    setUtilityModalOpen(true);
  };

  const handleSaveUtilities = async (invoiceId, updatedUtilities) => {
    try {
      const res = await api.put(`/invoices/${invoiceId}/utilities`, updatedUtilities);
      if (res.data.success) {
        toast.success('Utilities updated successfully');
        setUtilityModalOpen(false);
        fetchInvoices();
      }
    } catch (error) {
      toast.error('Failed to update utilities');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800"><CheckCircle className="w-4 h-4 mr-1" /> Paid</span>;
      case 'OVERDUE':
        return <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800"><Clock className="w-4 h-4 mr-1" /> Overdue</span>;
      default:
        return <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800"><Clock className="w-4 h-4 mr-1" /> Pending</span>;
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text("Mero Ghar - Invoices Report", 14, 15);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 22);

    const tableColumn = ["ID", "Property", user?.role === 'OWNER' ? "Tenant" : "Owner", "Month", "Total Amount", "Status", "Due Date"];
    const tableRows = [];

    invoices.forEach(inv => {
      const rowData = [
        `INV-${inv.id.substring(0,8)}`,
        inv.propertyTitle,
        user?.role === 'OWNER' ? inv.tenantName : "Owner",
        inv.billingMonth,
        `Rs. ${inv.amount?.toLocaleString()}`,
        inv.status,
        inv.dueDate
      ];
      tableRows.push(rowData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 30,
    });

    doc.save("Invoices_Report.pdf");
  };

  if (loading) {
    return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center space-x-3 mb-8">
        <div className="p-3 bg-blue-100 rounded-lg">
          <FileText className="w-8 h-8 text-blue-600" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Rent Invoices</h1>
          <p className="text-gray-500">Manage your automated billing and payments.</p>
        </div>
        <div className="ml-auto flex items-center space-x-3">
          {user?.role === 'OWNER' && (
            <button 
              onClick={() => setGenerateModalOpen(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700"
            >
              <PlusCircle className="w-5 h-5 mr-2" />
              Generate Invoice
            </button>
          )}
          <button 
            onClick={exportToPDF}
            className="btn btn-primary"
            disabled={invoices.length === 0}
          >
            Export PDF
          </button>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        {invoices.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No invoices found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                  {user?.role === 'OWNER' && (
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tenant</th>
                  )}
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Billing Month</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Breakdown</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{invoice.propertyTitle}</div>
                      <div className="text-sm text-gray-500">INV-{invoice.id.substring(0,8)}</div>
                    </td>
                    {user?.role === 'OWNER' && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {invoice.tenantName}
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      {invoice.billingMonth}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-xs text-gray-500">
                        <div>Rent: Rs. {invoice.rentAmount?.toLocaleString()}</div>
                        {invoice.electricity > 0 && <div>Elec: Rs. {invoice.electricity?.toLocaleString()}</div>}
                        {invoice.water > 0 && <div>Water: Rs. {invoice.water?.toLocaleString()}</div>}
                        {invoice.internet > 0 && <div>Net: Rs. {invoice.internet?.toLocaleString()}</div>}
                        {invoice.others > 0 && <div>Other: Rs. {invoice.others?.toLocaleString()}</div>}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                      Rs. {invoice.amount?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(invoice.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {invoice.dueDate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {user?.role === 'TENANT' && invoice.status === 'PENDING' && (
                        <Link 
                          to={`/tenant/payment?bookingId=${invoice.bookingId}&type=RENT&invoiceId=${invoice.id}`} 
                          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                        >
                          <CreditCard className="w-4 h-4 mr-2" />
                          Pay Now
                        </Link>
                      )}
                      {user?.role === 'OWNER' && invoice.status === 'PENDING' && (
                        <button 
                          onClick={() => handleOpenUtilityModal(invoice)}
                          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 ml-2"
                        >
                          <PlusCircle className="w-4 h-4 mr-2" />
                          Add Utilities
                        </button>
                      )}
                      <button 
                        onClick={() => generateSingleInvoicePDF(invoice, user?.role)}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 ml-2"
                        title="Download Invoice PDF"
                      >
                        <Download className="w-4 h-4 text-gray-500" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AddUtilityModal 
        isOpen={utilityModalOpen} 
        invoice={selectedInvoice} 
        onClose={() => setUtilityModalOpen(false)} 
        onSave={handleSaveUtilities} 
      />
      <GenerateInvoiceModal 
        isOpen={generateModalOpen}
        onClose={() => setGenerateModalOpen(false)}
        onGenerate={fetchInvoices}
      />
    </div>
  );
}
