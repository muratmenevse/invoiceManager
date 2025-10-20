// Global state management using Zustand

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type {
  Invoice,
  Client,
  Company,
  DashboardStats,
  BrandColors,
} from '../types';
import { generateInvoiceNumber, calculateInvoiceSubtotal, calculateInvoiceTaxTotal, calculateInvoiceTotal } from '../utils';

// Company Store
interface CompanyState {
  company: Company | null;
  setCompany: (company: Company) => void;
  updateCompany: (updates: Partial<Company>) => void;
  updateBrandColors: (colors: BrandColors) => void;
  setLogo: (logo: string) => void;
}

export const useCompanyStore = create<CompanyState>()(
  devtools(
    persist(
      (set, get) => ({
        company: null,

        setCompany: (company) =>
          set({ company }, false, 'setCompany'),

        updateCompany: (updates) =>
          set(
            (state) => ({
              company: state.company ? { ...state.company, ...updates } : null,
            }),
            false,
            'updateCompany'
          ),

        updateBrandColors: (colors) =>
          set(
            (state) => ({
              company: state.company
                ? { ...state.company, brandColors: colors }
                : null,
            }),
            false,
            'updateBrandColors'
          ),

        setLogo: (logo) =>
          set(
            (state) => ({
              company: state.company ? { ...state.company, logo } : null,
            }),
            false,
            'setLogo'
          ),
      }),
      {
        name: 'company-storage',
      }
    ),
    {
      name: 'company-store',
    }
  )
);

// Clients Store
interface ClientsState {
  clients: Client[];
  addClient: (client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateClient: (id: string, updates: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  getClient: (id: string) => Client | undefined;
}

export const useClientsStore = create<ClientsState>()(
  devtools(
    persist(
      (set, get) => ({
        clients: [],

        addClient: (clientData) => {
          const newClient: Client = {
            ...clientData,
            id: crypto.randomUUID(),
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          set(
            (state) => ({ clients: [...state.clients, newClient] }),
            false,
            'addClient'
          );
        },

        updateClient: (id, updates) =>
          set(
            (state) => ({
              clients: state.clients.map((client) =>
                client.id === id
                  ? { ...client, ...updates, updatedAt: new Date() }
                  : client
              ),
            }),
            false,
            'updateClient'
          ),

        deleteClient: (id) =>
          set(
            (state) => ({
              clients: state.clients.filter((client) => client.id !== id),
            }),
            false,
            'deleteClient'
          ),

        getClient: (id) => {
          const state = get();
          return state.clients.find((client) => client.id === id);
        },
      }),
      {
        name: 'clients-storage',
      }
    ),
    {
      name: 'clients-store',
    }
  )
);

// Invoices Store
interface InvoicesState {
  invoices: Invoice[];
  addInvoice: (invoice: Omit<Invoice, 'id' | 'number' | 'createdAt' | 'updatedAt'>) => void;
  updateInvoice: (id: string, updates: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  getInvoice: (id: string) => Invoice | undefined;
}

export const useInvoicesStore = create<InvoicesState>()(
  devtools(
    persist(
      (set, get) => ({
        invoices: [],

        addInvoice: (invoiceData) => {
          const state = get();
          const company = useCompanyStore.getState().company;

          if (!company) {
            throw new Error('Company must be set before creating invoices');
          }

          // Calculate totals
          const subtotal = calculateInvoiceSubtotal(invoiceData.lineItems);
          const taxTotal = calculateInvoiceTaxTotal(invoiceData.lineItems);
          const total = calculateInvoiceTotal(invoiceData.lineItems, invoiceData.discountAmount);

          // Generate invoice number
          const lastInvoice = state.invoices
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

          const invoiceNumber = generateInvoiceNumber(
            company.invoiceNumberPrefix,
            company.invoiceNumberFormat,
            lastInvoice?.number
          );

          const newInvoice: Invoice = {
            ...invoiceData,
            id: crypto.randomUUID(),
            number: invoiceNumber,
            companyId: company.id,
            subtotal,
            taxTotal,
            total,
            currency: 'USD',
            createdAt: new Date(),
            updatedAt: new Date(),
          };

          set(
            (state) => ({ invoices: [...state.invoices, newInvoice] }),
            false,
            'addInvoice'
          );
        },

        updateInvoice: (id, updates) => {
          set(
            (state) => ({
              invoices: state.invoices.map((invoice) => {
                if (invoice.id === id) {
                  const updatedInvoice = { ...invoice, ...updates, updatedAt: new Date() };

                  // Recalculate totals if line items changed
                  if (updates.lineItems) {
                    updatedInvoice.subtotal = calculateInvoiceSubtotal(updates.lineItems);
                    updatedInvoice.taxTotal = calculateInvoiceTaxTotal(updates.lineItems);
                    updatedInvoice.total = calculateInvoiceTotal(
                      updates.lineItems,
                      updatedInvoice.discountAmount
                    );
                  }

                  return updatedInvoice;
                }
                return invoice;
              }),
            }),
            false,
            'updateInvoice'
          );
        },

        deleteInvoice: (id) =>
          set(
            (state) => ({
              invoices: state.invoices.filter((invoice) => invoice.id !== id),
            }),
            false,
            'deleteInvoice'
          ),

        getInvoice: (id) => {
          const state = get();
          return state.invoices.find((invoice) => invoice.id === id);
        },
      }),
      {
        name: 'invoices-storage',
      }
    ),
    {
      name: 'invoices-store',
    }
  )
);

// Dashboard Store
interface DashboardState {
  getDashboardStats: () => DashboardStats;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  getDashboardStats: () => {
    const invoices = useInvoicesStore.getState().invoices;
    const clients = useClientsStore.getState().clients;

    const totalInvoices = invoices.length;
    const totalRevenue = invoices
      .filter((inv) => inv.status === 'paid')
      .reduce((sum, inv) => sum + inv.total, 0);
    const paidInvoices = invoices.filter((inv) => inv.status === 'paid').length;
    const pendingInvoices = invoices.filter((inv) => ['sent', 'viewed'].includes(inv.status)).length;
    const overdueInvoices = invoices.filter((inv) => inv.status === 'overdue').length;
    const averageInvoiceValue = totalInvoices > 0 ? totalRevenue / (paidInvoices || 1) : 0;

    // Recent invoices (last 5)
    const recentInvoices = invoices
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    // Monthly revenue (placeholder)
    const monthlyRevenue = [
      { month: 'Jan', revenue: 0 },
      { month: 'Feb', revenue: 0 },
      { month: 'Mar', revenue: 0 },
    ];

    // Top clients by revenue
    const clientRevenue = new Map<string, number>();
    invoices
      .filter((inv) => inv.status === 'paid')
      .forEach((inv) => {
        const current = clientRevenue.get(inv.clientId) || 0;
        clientRevenue.set(inv.clientId, current + inv.total);
      });

    const topClients = Array.from(clientRevenue.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([clientId, totalRevenue]) => ({
        client: clients.find((c) => c.id === clientId)!,
        totalRevenue,
      }))
      .filter((item) => item.client);

    return {
      totalInvoices,
      totalRevenue,
      paidInvoices,
      pendingInvoices,
      overdueInvoices,
      averageInvoiceValue,
      monthlyRevenue,
      recentInvoices,
      topClients,
    };
  },
}));