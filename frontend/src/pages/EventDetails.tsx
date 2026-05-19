import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from '../config/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { 
  Calendar, MapPin, Clock, Ticket, Users, 
  ShieldCheck, ArrowLeft, Loader2, CloudRain, 
  Thermometer, Wind, Share2, Heart
} from 'lucide-react';
import { motion } from 'framer-motion';
import { loadRazorpayScript } from '../utils/razorpay';

const EventDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isBooking, setIsBooking] = useState(false);
  const [weather, setWeather] = useState<any>(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/events/${id}`);
        setEvent(response.data);
        
        // Fetch weather (Mocking or real if API key provided in future)
        // For now, let's assume a static or random weather for UI demo
        setWeather({
          temp: 24,
          condition: 'Partly Cloudy',
          humidity: 60,
          wind: 12
        });
      } catch (error) {
        toast.error('Failed to load event details');
        navigate('/events');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id, navigate]);

  const handleBooking = async () => {
    if (!user) {
      toast.error('Please login to book tickets');
      navigate('/login');
      return;
    }

    setIsBooking(true);
    try {
      // 1. Create Booking in Backend
      const bookingRes = await axios.post(`${API_BASE_URL}/api/bookings`, {
        event_id: id,
        quantity
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const booking = bookingRes.data.booking;

      // 2. Create Razorpay Order
      const orderRes = await axios.post(`${API_BASE_URL}/api/payments/create-order`, {
        booking_id: booking.id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const order = orderRes.data;

      // 3. Load Razorpay script and open checkout
      const res = await loadRazorpayScript();
      if (!res) {
        toast.error('Razorpay SDK failed to load');
        return;
      }

      const options = {
        key: 'your_razorpay_key_id', // Should come from config
        amount: order.amount,
        currency: order.currency,
        name: "EventEase",
        description: `Tickets for ${event.title}`,
        order_id: order.id,
        handler: async (response: any) => {
          try {
            await axios.post(`${API_BASE_URL}/api/payments/verify`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            }, {
              headers: { Authorization: `Bearer ${token}` }
            });
            
            toast.success('Payment Successful! Check your email for tickets.');
            navigate('/my-bookings');
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: { color: "#2563eb" },
      };

      const rzp = (window as any).Razorpay(options);
      rzp.open();

    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setIsBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  const startDate = new Date(event.start_datetime);
  const bannerUrl = event.banner_url?.startsWith('http') ? event.banner_url : `${API_BASE_URL}${event.banner_url}`;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Banner */}
      <div className="relative h-[400px] md:h-[500px]">
        <img
          src={bannerUrl || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80'}
          className="w-full h-full object-cover"
          alt={event.title}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/20 to-transparent"></div>
        
        <div className="absolute bottom-0 left-0 w-full p-8">
          <div className="max-w-7xl mx-auto">
            <button 
              onClick={() => navigate(-1)}
              className="bg-white/20 backdrop-blur-md text-white p-2 rounded-full mb-6 hover:bg-white/30 transition-all"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div>
                <span className="bg-blue-600 text-white text-xs font-bold px-4 py-1.5 rounded-full mb-4 inline-block uppercase tracking-wider">
                  {event.category?.name || 'Event'}
                </span>
                <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-2 leading-tight">
                  {event.title}
                </h1>
                <div className="flex flex-wrap gap-4 text-gray-200">
                  <div className="flex items-center"><Calendar className="h-5 w-5 mr-2" /> {startDate.toLocaleDateString()}</div>
                  <div className="flex items-center"><Clock className="h-5 w-5 mr-2" /> {startDate.toLocaleTimeString()}</div>
                  <div className="flex items-center"><MapPin className="h-5 w-5 mr-2" /> {event.venue_name}</div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/20 text-white hover:bg-white/20 transition-all">
                  <Heart className="h-6 w-6" />
                </button>
                <button className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/20 text-white hover:bg-white/20 transition-all">
                  <Share2 className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-12">
          {/* Description */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About the Event</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line text-lg">
              {event.description}
            </p>
          </section>

          {/* Location & Map */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Venue & Location</h2>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-start mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-4 shrink-0">
                  <MapPin className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{event.venue_name}</h3>
                  <p className="text-gray-500">{event.address}</p>
                </div>
              </div>
              
              {/* Map Placeholder */}
              <div className="h-64 bg-gray-200 rounded-xl overflow-hidden relative flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <MapPin className="h-10 w-10 mx-auto mb-2 opacity-20" />
                  <p>Interactive Map (Google Maps API)</p>
                </div>
              </div>
            </div>
          </section>

          {/* Weather (Feature) */}
          {weather && (
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Weather Forecast</h2>
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-8 rounded-2xl text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-8">
                  <div className="text-center border-r border-white/20">
                    <Thermometer className="h-8 w-8 mx-auto mb-3" />
                    <p className="text-3xl font-bold">{weather.temp}°C</p>
                    <p className="text-blue-100 text-sm">Temperature</p>
                  </div>
                  <div className="text-center border-r border-white/20">
                    <CloudRain className="h-8 w-8 mx-auto mb-3" />
                    <p className="text-xl font-bold">{weather.condition}</p>
                    <p className="text-blue-100 text-sm">Condition</p>
                  </div>
                  <div className="text-center border-r border-white/20">
                    <Users className="h-8 w-8 mx-auto mb-3" />
                    <p className="text-xl font-bold">{weather.humidity}%</p>
                    <p className="text-blue-100 text-sm">Humidity</p>
                  </div>
                  <div className="text-center">
                    <Wind className="h-8 w-8 mx-auto mb-3" />
                    <p className="text-xl font-bold">{weather.wind} km/h</p>
                    <p className="text-blue-100 text-sm">Wind Speed</p>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
              </div>
            </section>
          )}
        </div>

        {/* Sidebar / Booking Card */}
        <div className="lg:col-span-1">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-2xl sticky top-28">
            <div className="mb-6">
              <span className="text-gray-400 text-sm font-medium uppercase tracking-widest block mb-1">Ticket Price</span>
              <div className="flex items-baseline">
                <span className="text-4xl font-extrabold text-gray-900">₹{event.ticket_price}</span>
                <span className="text-gray-500 ml-2">/ per person</span>
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <label className="font-bold text-gray-700">Quantity</label>
                  <div className="flex items-center space-x-4">
                    <button 
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center font-bold hover:border-blue-500 transition-all active:scale-95 shadow-sm"
                    >
                      -
                    </button>
                    <span className="text-xl font-extrabold w-8 text-center">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(q => Math.min(event.available_seats, q + 1))}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center font-bold hover:border-blue-500 transition-all active:scale-95 shadow-sm"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex items-center text-xs text-gray-500">
                  <Ticket className="h-3 w-3 mr-1" />
                  {event.available_seats} tickets remaining
                </div>
              </div>

              <div className="flex items-center justify-between py-4 border-t border-b border-gray-100">
                <span className="text-gray-500 font-medium">Total Amount</span>
                <span className="text-2xl font-extrabold text-blue-600">₹{event.ticket_price * quantity}</span>
              </div>

              <button
                onClick={handleBooking}
                disabled={isBooking || event.available_seats <= 0}
                className="w-full bg-blue-600 text-white py-5 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isBooking ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : event.available_seats <= 0 ? (
                  'Sold Out'
                ) : (
                  'Book Now'
                )}
              </button>

              <div className="flex items-center justify-center text-gray-400 text-sm space-x-2">
                <ShieldCheck className="h-4 w-4" />
                <span>Secure payment by Razorpay</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
