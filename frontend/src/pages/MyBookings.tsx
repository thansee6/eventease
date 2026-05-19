import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../config/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { 
  Ticket, Calendar, MapPin, Download, 
  Clock, CheckCircle, AlertCircle, Loader2,
  ChevronRight, QrCode
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MyBookings: React.FC = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const { token } = useAuth();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/bookings/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBookings(response.data);
      } catch (error) {
        toast.error('Failed to load bookings');
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-5xl mx-auto px-4">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Bookings</h1>
          <p className="text-gray-500">Manage your tickets and view event details</p>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-20 text-center border border-dashed border-gray-300">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Ticket className="h-10 w-10 text-blue-500 opacity-50" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No bookings yet</h3>
            <p className="text-gray-500 mb-8">You haven't booked any events. Start exploring now!</p>
            <button 
              onClick={() => window.location.href = '/events'}
              className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
            >
              Browse Events
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((booking: any) => (
              <motion.div
                key={booking.id}
                layout
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all"
              >
                <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-start space-x-6">
                    <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-gray-100">
                      <img 
                        src={booking.event.banner_url || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80'} 
                        className="w-full h-full object-cover"
                        alt={booking.event.title}
                      />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        {booking.payment_status === 'PAID' ? (
                          <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Confirmed</span>
                        ) : (
                          <span className="bg-yellow-100 text-yellow-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Pending</span>
                        )}
                        <span className="text-xs text-gray-400 font-medium">#{booking.booking_code}</span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{booking.event.title}</h3>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                        <div className="flex items-center"><Calendar className="h-4 w-4 mr-1.5 text-blue-500" /> {new Date(booking.event.start_datetime).toLocaleDateString()}</div>
                        <div className="flex items-center"><MapPin className="h-4 w-4 mr-1.5 text-blue-500" /> {booking.event.venue_name}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="text-right hidden md:block">
                      <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Tickets</p>
                      <p className="text-xl font-extrabold text-gray-900">{booking.quantity}</p>
                    </div>
                    <button
                      onClick={() => setSelectedBooking(selectedBooking?.id === booking.id ? null : booking)}
                      className={`p-3 rounded-xl transition-all ${
                        selectedBooking?.id === booking.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <ChevronRight className={`h-6 w-6 transition-transform ${selectedBooking?.id === booking.id ? 'rotate-90' : ''}`} />
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {selectedBooking?.id === booking.id && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="overflow-hidden bg-gray-50 border-t border-gray-100"
                    >
                      <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Booking Summary */}
                        <div>
                          <h4 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-widest">Booking Details</h4>
                          <div className="space-y-4">
                            <div className="flex justify-between py-2 border-b border-gray-200 text-sm">
                              <span className="text-gray-500">Total Amount</span>
                              <span className="font-bold text-gray-900">₹{booking.total_amount}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-200 text-sm">
                              <span className="text-gray-500">Quantity</span>
                              <span className="font-bold text-gray-900">{booking.quantity} Tickets</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-200 text-sm">
                              <span className="text-gray-500">Booking Date</span>
                              <span className="font-bold text-gray-900">{new Date(booking.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                          
                          <button className="w-full mt-8 flex items-center justify-center space-x-2 bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:border-blue-500 hover:text-blue-600 transition-all shadow-sm">
                            <Download className="h-4 w-4" />
                            <span>Download Receipt</span>
                          </button>
                        </div>

                        {/* QR Tickets */}
                        <div>
                          <h4 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-widest">Your Tickets</h4>
                          {booking.tickets.length > 0 ? (
                            <div className="space-y-4">
                              {booking.tickets.map((ticket: any) => (
                                <div key={ticket.id} className="bg-white p-4 rounded-2xl border border-gray-200 flex items-center space-x-6">
                                  <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                                    {ticket.qr_code ? (
                                      <img src={ticket.qr_code} alt="QR Code" className="w-16 h-16" />
                                    ) : (
                                      <QrCode className="w-16 h-16 text-gray-300" />
                                    )}
                                  </div>
                                  <div className="flex-grow">
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Ticket Code</p>
                                    <p className="text-sm font-extrabold text-gray-900">{ticket.ticket_code}</p>
                                    <div className="mt-1 flex items-center">
                                      {ticket.is_checked_in ? (
                                        <div className="flex items-center text-blue-600 text-[10px] font-bold">
                                          <CheckCircle className="h-3 w-3 mr-1" />
                                          CHECKED IN
                                        </div>
                                      ) : (
                                        <div className="flex items-center text-green-600 text-[10px] font-bold">
                                          <CheckCircle className="h-3 w-3 mr-1" />
                                          VALID TICKET
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="p-6 bg-yellow-50 rounded-2xl border border-yellow-100 flex items-start space-x-3">
                              <AlertCircle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
                              <div>
                                <p className="text-sm font-bold text-yellow-800">Payment Pending</p>
                                <p className="text-xs text-yellow-700 mt-1">Tickets will be generated once your payment is confirmed.</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
