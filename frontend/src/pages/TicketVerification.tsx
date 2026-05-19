import React, { useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../config/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { 
  QrCode, Search, CheckCircle, XCircle, 
  User, Calendar, Loader2, ArrowRight 
} from 'lucide-react';

const TicketVerification: React.FC = () => {
  const [ticketCode, setTicketCode] = useState('');
  const [ticketData, setTicketData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const { token } = useAuth();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketCode) return;

    setLoading(true);
    setTicketData(null);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/admin/verify-ticket`, {
        ticket_code: ticketCode
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTicketData(response.data.ticket);
      toast.success('Ticket found!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Invalid Ticket');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    setCheckingIn(true);
    try {
      await axios.post(`${API_BASE_URL}/api/admin/check-in`, {
        ticket_code: ticketCode
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Check-in successful!');
      setTicketData({ ...ticketData, is_checked_in: true, checked_in_at: new Date() });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Check-in failed');
    } finally {
      setCheckingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4">
            <QrCode className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Ticket Verification</h1>
          <p className="text-gray-500">Scan or enter ticket code to verify validity</p>
        </div>

        <form onSubmit={handleVerify} className="mb-10">
          <div className="flex gap-4">
            <div className="flex-grow relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Enter Ticket Code (e.g. TKT-XXXX)"
                value={ticketCode}
                onChange={(e) => setTicketCode(e.target.value.toUpperCase())}
                className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !ticketCode}
              className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Verify'}
            </button>
          </div>
        </form>

        {ticketData && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl border border-gray-100 shadow-2xl overflow-hidden"
          >
            <div className={`p-6 text-center ${ticketData.is_checked_in ? 'bg-blue-50' : 'bg-green-50'}`}>
              {ticketData.is_checked_in ? (
                <div className="flex flex-col items-center">
                  <XCircle className="h-12 w-12 text-blue-500 mb-2" />
                  <h2 className="text-xl font-bold text-blue-900">ALREADY CHECKED IN</h2>
                  <p className="text-blue-700 text-sm">Checked in at {new Date(ticketData.checked_in_at).toLocaleString()}</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mb-2" />
                  <h2 className="text-xl font-bold text-green-900">VALID TICKET</h2>
                  <p className="text-green-700 text-sm">Ready for check-in</p>
                </div>
              )}
            </div>

            <div className="p-8 space-y-6">
              <div className="flex items-center space-x-4 pb-6 border-b border-gray-100">
                <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                  <img src={ticketData.booking.event.banner_url} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{ticketData.booking.event.title}</h3>
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="h-4 w-4 mr-1 text-blue-500" />
                    {new Date(ticketData.booking.event.start_datetime).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Attendee</p>
                  <div className="flex items-center text-gray-900 font-bold">
                    <User className="h-4 w-4 mr-2 text-blue-500" />
                    {ticketData.booking.user.name}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Ticket Code</p>
                  <div className="text-gray-900 font-mono font-bold tracking-wider">
                    {ticketData.ticket_code}
                  </div>
                </div>
              </div>

              {!ticketData.is_checked_in && (
                <button
                  onClick={handleCheckIn}
                  disabled={checkingIn}
                  className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-700 transition-all shadow-xl shadow-green-200 active:scale-95 flex items-center justify-center space-x-2"
                >
                  {checkingIn ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <>
                      <span>Mark as Checked In</span>
                      <ArrowRight className="h-5 w-5" />
                    </>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default TicketVerification;
