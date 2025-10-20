import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  Users,
  Calendar,
  Plus,
  ArrowUpRight,
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';
import { useDashboardStore, useInvoicesStore, useClientsStore } from '../store';
import { formatCurrency, formatShortDate } from '../utils';

const Dashboard: React.FC = () => {
  const { getDashboardStats } = useDashboardStore();
  const { invoices } = useInvoicesStore();
  const { clients } = useClientsStore();

  const stats = getDashboardStats();

  const statCards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      change: '+12%',
      changeType: 'positive' as const,
      icon: DollarSign,
    },
    {
      title: 'Invoices',
      value: stats.totalInvoices.toString(),
      change: `${stats.paidInvoices} paid`,
      changeType: 'neutral' as const,
      icon: FileText,
    },
    {
      title: 'Clients',
      value: clients.length.toString(),
      change: '+2 this month',
      changeType: 'positive' as const,
      icon: Users,
    },
    {
      title: 'Avg. Invoice',
      value: formatCurrency(stats.averageInvoiceValue),
      change: '-3%',
      changeType: 'negative' as const,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">
            Welcome back! Here's what's happening with your invoices.
          </p>
        </div>
        <Link to="/invoices/new">
          <Button icon={Plus}>
            New Invoice
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Icon className="h-6 w-6 text-primary-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  {stat.changeType === 'positive' && (
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  )}
                  {stat.changeType === 'negative' && (
                    <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <span
                    className={`text-sm font-medium ${
                      stat.changeType === 'positive'
                        ? 'text-green-600'
                        : stat.changeType === 'negative'
                        ? 'text-red-600'
                        : 'text-gray-600'
                    }`}
                  >
                    {stat.change}
                  </span>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Invoices */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <Card.Header>
              <div className="flex items-center justify-between">
                <Card.Title>Recent Invoices</Card.Title>
                <Link to="/invoices">
                  <Button variant="ghost" size="sm" icon={ArrowUpRight}>
                    View All
                  </Button>
                </Link>
              </div>
            </Card.Header>

            <Card.Content>
              {stats.recentInvoices.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">No invoices yet</p>
                  <Link to="/invoices/new">
                    <Button size="sm">Create Your First Invoice</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.recentInvoices.slice(0, 5).map((invoice) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-gray-900">{invoice.number}</p>
                          <StatusBadge status={invoice.status} size="sm" />
                        </div>
                        <p className="text-sm text-gray-600">
                          Due {formatShortDate(invoice.dateDue)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">
                          {formatCurrency(invoice.total)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Content>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <Card.Header>
              <Card.Title>Quick Actions</Card.Title>
              <Card.Description>
                Common tasks to help you manage your invoices
              </Card.Description>
            </Card.Header>

            <Card.Content>
              <div className="space-y-3">
                <Link to="/invoices/new" className="block">
                  <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                    <div className="flex items-center">
                      <div className="h-10 w-10 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
                        <Plus className="h-5 w-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Create Invoice</p>
                        <p className="text-sm text-gray-600">Start a new invoice</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link to="/clients/new" className="block">
                  <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                    <div className="flex items-center">
                      <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                        <Users className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Add Client</p>
                        <p className="text-sm text-gray-600">Add a new client</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link to="/settings" className="block">
                  <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                    <div className="flex items-center">
                      <div className="h-10 w-10 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
                        <Calendar className="h-5 w-5 text-yellow-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Company Settings</p>
                        <p className="text-sm text-gray-600">Update your company info</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            </Card.Content>
          </Card>
        </motion.div>
      </div>

      {/* Overdue Invoices Alert */}
      {stats.overdueInvoices > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="border-red-200 bg-red-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="h-10 w-10 bg-red-100 rounded-lg flex items-center justify-center mr-3">
                  <Calendar className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-red-900">
                    {stats.overdueInvoices} Overdue Invoice{stats.overdueInvoices !== 1 ? 's' : ''}
                  </p>
                  <p className="text-sm text-red-700">
                    You have overdue invoices that need attention
                  </p>
                </div>
              </div>
              <Link to="/invoices?status=overdue">
                <Button variant="outline" size="sm">
                  Review Overdue
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default Dashboard;