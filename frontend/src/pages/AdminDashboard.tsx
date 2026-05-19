import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../config/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { 
  Plus, Search, Edit, Trash, 
  TrendingUp, Users, Calendar, AlertCircle,
  CheckCircle2, Loader2, XCircle, ArrowUpRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';

const AdminDashboard: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, eventsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/admin/dashboard-summary`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${API_BASE_URL}/api/events`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        setSummary(summaryRes.data);
        setEvents(eventsRes.data);
      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
    </div>
  );

  const chartData = summary?.dailyRevenue?.map((item: any) => ({
    date: new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    revenue: parseFloat(item._sum.total_amount)
  })) || [];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Command Center</h1>
          <p className="text-gray-500">Real-time metrics and platform oversight</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center space-x-2 bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-xl font-bold hover:bg-gray-50 transition-all active:scale-95">
            <span>Download Report</span>
          </button>
          <button className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95">
            <Plus className="h-5 w-5" />
            <span>Create New Event</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Revenue', value: `₹${summary?.totalRevenue}`, icon: TrendingUp, color: 'blue' },
          { title: 'Confirmed Bookings', value: summary?.totalBookings, icon: CheckCircle2, color: 'green' },
          { title: 'Total Events', value: summary?.totalEvents, icon: Calendar, color: 'indigo' },
          { title: 'Failed Payments', value: summary?.failedPaymentsCount, icon: AlertCircle, color: 'red' },
        ].map((card, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all"
          >
            <div className={`p-3 bg-${card.color}-50 text-${card.color}-600 rounded-2xl w-fit mb-4`}>
              <card.icon className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-1">{card.title}</p>
            <h3 className="text-3xl font-extrabold text-gray-900">{card.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-900">Revenue Analytics</h2>
            <select className="bg-gray-50 border-none rounded-lg text-sm font-semibold text-gray-600 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Failed Payments */}
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Failed Payments</h2>
          <div className="space-y-6">
            {summary?.recentFailedPayments?.map((payment: any) => (
              <div key={payment.id} className="flex items-start space-x-4">
                <div className="p-2 bg-red-50 text-red-500 rounded-lg">
                  <XCircle className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-900">{payment.booking?.user?.name}</p>
                  <p className="text-xs text-gray-500">{payment.booking?.event?.title}</p>
                  <p className="text-xs font-medium text-red-500 mt-1">₹{payment.amount} - {new Date(payment.created_at).toLocaleTimeString()}</p>
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            ))}
            {summary?.recentFailedPayments?.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-10">No failed payments found.</p>
            )}
          </div>
          <button className="w-full mt-8 py-3 bg-gray-50 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-100 transition-all">
            View All Failures
          </button>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-gray-900">Event Management</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search events..." 
              className="pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-64"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-widest">
              <tr>
                <th className="px-8 py-5">Event Details</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5">Tickets Sold</th>
                <th className="px-8 py-5">Revenue</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {events.map((event: any) => (
                <tr key={event.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 shadow-sm">
                        <img src={event.banner_url || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80'} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{event.title}</p>
                        <p className="text-xs text-gray-400">{new Date(event.start_datetime).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest ${
                      event.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {event.status}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 h-1.5 w-24 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-600 rounded-full" 
                          style={{ width: `${((event.total_seats - event.available_seats) / event.total_seats) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-600">
                        {event.total_seats - event.available_seats} / {event.total_seats}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm font-bold text-gray-900">
                    ₹{(event.total_seats - event.available_seats) * event.ticket_price}
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 bg-white border border-gray-100 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button className="p-2 bg-white border border-gray-100 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all shadow-sm">
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
