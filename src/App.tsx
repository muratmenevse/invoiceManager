import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { useCompanyStore, useClientsStore, useInvoicesStore } from './store';

function AppContent() {
  const [step, setStep] = useState<'welcome' | 'setup' | 'dashboard'>('welcome');
  const [companyName, setCompanyName] = useState('');

  // Test Zustand stores
  const { company, setCompany } = useCompanyStore();
  const { clients } = useClientsStore();
  const { invoices } = useInvoicesStore();

  // Auto-advance to dashboard if company is already set
  React.useEffect(() => {
    if (company && step === 'welcome') {
      setStep('dashboard');
    }
  }, [company, step]);

  if (step === 'welcome') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Invoice Application</h1>
            <p className="text-gray-600">Create professional invoices with custom branding</p>
          </div>

          <button
            onClick={() => setStep('setup')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
          >
            Get Started
          </button>
        </div>
      </div>
    );
  }

  if (step === 'setup') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Company Setup</h2>
            <p className="text-gray-600">Tell us about your company</p>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Name
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your company name"
              />
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={() => setStep('welcome')}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors duration-200"
            >
              Back
            </button>
            <button
              onClick={() => {
                if (companyName.trim()) {
                  // Save company to Zustand store
                  setCompany({
                    id: `company_${Date.now()}`,
                    name: companyName.trim(),
                    email: `contact@${companyName.toLowerCase().replace(/\s/g, '')}.com`,
                    address: {
                      street: '',
                      city: '',
                      state: '',
                      postalCode: '',
                      country: 'US'
                    },
                    brandColors: {
                      primary: '#2563eb',
                      secondary: '#64748b',
                      accent: '#10b981',
                      background: '#f8fafc',
                      text: '#1e293b'
                    },
                    createdAt: new Date(),
                    updatedAt: new Date()
                  });
                  setStep('dashboard');
                }
              }}
              disabled={!companyName.trim()}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="text-xl font-semibold text-gray-900">{companyName}</span>
            </div>

            <button
              onClick={() => setStep('welcome')}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Manage your invoices and clients</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Create Invoice</h3>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-4">Create a new invoice for your clients</p>
            <Link to="/invoices/new" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 block text-center">
              New Invoice
            </Link>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Manage Clients</h3>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-4">Add and manage your client information</p>
            <Link to="/clients" className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 block text-center">
              Manage Clients
            </Link>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">View Reports</h3>
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-4">Track your business performance</p>
            <Link to="/invoices" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 block text-center">
              View Invoices
            </Link>
          </div>
        </div>

        {/* Success Message */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <div>
              <h4 className="text-green-800 font-medium">Invoice Application Ready!</h4>
              <p className="text-green-700 text-sm">
                Your invoice application is working perfectly.
                Started on {format(new Date(), 'MMM dd, yyyy')}.
                <br />
                Store Status: Company: {company ? '✓' : '✗'}, Clients: {clients.length}, Invoices: {invoices.length}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Simple page components
function InvoiceListPage() {
  const { invoices } = useInvoicesStore();
  const { getClient } = useClientsStore();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'viewed': return 'bg-purple-100 text-purple-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Invoices ({invoices.length})</h1>
          <Link
            to="/invoices/new"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            New Invoice
          </Link>
        </div>

        {invoices.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <p className="text-gray-600 mb-4">No invoices yet. Create your first invoice!</p>
            <Link
              to="/invoices/new"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg inline-block"
            >
              Create Invoice
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {invoices.map((invoice) => {
                  const client = getClient(invoice.clientId);
                  return (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">#{invoice.number}</div>
                        <div className="text-sm text-gray-500">Due {format(new Date(invoice.dateDue), 'MMM dd, yyyy')}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{client?.name || 'Unknown'}</div>
                        <div className="text-sm text-gray-500">{client?.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                          {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatCurrency(invoice.total)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {format(new Date(invoice.dateIssued), 'MMM dd, yyyy')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Link to="/" className="text-blue-600 hover:text-blue-700 mt-4 inline-block">← Back to Dashboard</Link>
      </div>
    </div>
  );
}

function NewInvoicePage() {
  const navigate = useNavigate();
  const [clientName, setClientName] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const { addInvoice } = useInvoicesStore();
  const { addClient, clients } = useClientsStore();

  const handleCreateInvoice = () => {
    console.log('Create invoice button clicked!');

    if (!clientName.trim() || !invoiceNumber.trim()) {
      alert('Please fill in required fields: Client Name and Invoice Number');
      return;
    }

    try {
      console.log('Creating invoice with data:', { clientName, invoiceNumber, amount, description });

      // Create or find client
      let client = clients.find(c => c.name.toLowerCase() === clientName.toLowerCase());
      if (!client) {
        const clientId = `client_${Date.now()}`;
        client = {
          id: clientId,
          name: clientName,
          email: `${clientName.toLowerCase().replace(/\s/g, '')}@example.com`,
          address: {
            street: '',
            city: '',
            state: '',
            postalCode: '',
            country: 'US'
          }
        };
        console.log('Creating new client:', client);
        addClient(client);
      }

      // Create invoice
      const invoice = {
        id: `inv_${Date.now()}`,
        number: invoiceNumber,
        clientId: client.id,
        dateIssued: new Date().toISOString(),
        dateDue: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'draft' as const,
        lineItems: description.trim() ? [{
          id: `item_${Date.now()}`,
          description: description || 'Service',
          quantity: 1,
          rate: parseFloat(amount) || 0,
          amount: parseFloat(amount) || 0,
          unit: 'each'
        }] : [],
        subtotal: parseFloat(amount) || 0,
        taxTotal: 0,
        total: parseFloat(amount) || 0,
        currency: 'USD',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      console.log('Creating invoice:', invoice);
      addInvoice(invoice);

      alert(`Invoice #${invoiceNumber} created successfully!`);
      console.log('Navigating to /invoices');
      navigate('/invoices');

    } catch (error) {
      console.error('Error creating invoice:', error);
      alert('Error creating invoice. Check console for details.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Invoice</h1>
        <div className="bg-white rounded-lg p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Client Name *</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="Enter client name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Invoice Number *</label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="e.g. INV-001"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="What service or product?"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Amount ($)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="0.00"
                step="0.01"
              />
            </div>
            <button
              onClick={handleCreateInvoice}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
            >
              Create Invoice
            </button>
          </div>
        </div>
        <Link to="/invoices" className="text-blue-600 hover:text-blue-700 mt-4 inline-block">← Back to Invoices</Link>
      </div>
    </div>
  );
}

function ClientsPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Clients</h1>
        <div className="bg-white rounded-lg p-6">
          <p className="text-gray-600">Client management will be here.</p>
        </div>
        <Link to="/" className="text-blue-600 hover:text-blue-700 mt-4 inline-block">← Back to Dashboard</Link>
      </div>
    </div>
  );
}

function SettingsPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
        <div className="bg-white rounded-lg p-6">
          <p className="text-gray-600">Application settings will be here.</p>
        </div>
        <Link to="/" className="text-blue-600 hover:text-blue-700 mt-4 inline-block">← Back to Dashboard</Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AppContent />} />
        <Route path="/invoices" element={<InvoiceListPage />} />
        <Route path="/invoices/new" element={<NewInvoicePage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </Router>
  );
}

export default App;