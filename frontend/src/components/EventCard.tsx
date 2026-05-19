import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, Ticket } from 'lucide-react';
import { motion } from 'framer-motion';
import API_BASE_URL from '../config/api';

interface Event {
  id: number;
  title: string;
  banner_url: string;
  venue_name: string;
  start_datetime: string;
  ticket_price: number;
  available_seats: number;
  category?: { name: string };
}

const EventCard: React.FC<{ event: Event }> = ({ event }) => {
  const date = new Date(event.start_datetime);
  const bannerUrl = event.banner_url?.startsWith('http') ? event.banner_url : `${API_BASE_URL}${event.banner_url}`;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all group"
    >
      <Link to={`/events/${event.id}`}>
        <div className="relative h-48 overflow-hidden">
          <img
            src={bannerUrl || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80'}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute top-4 left-4">
            <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
              {event.category?.name || 'Event'}
            </span>
          </div>
        </div>

        <div className="p-5">
          <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
            {event.title}
          </h3>
          
          <div className="space-y-2 mb-4">
            <div className="flex items-center text-gray-500 text-sm">
              <Calendar className="h-4 w-4 mr-2 text-blue-500" />
              <span>{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
            <div className="flex items-center text-gray-500 text-sm">
              <Clock className="h-4 w-4 mr-2 text-blue-500" />
              <span>{date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex items-center text-gray-500 text-sm">
              <MapPin className="h-4 w-4 mr-2 text-blue-500" />
              <span className="line-clamp-1">{event.venue_name}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-50">
            <div className="flex flex-col">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Starting from</span>
              <span className="text-lg font-bold text-gray-900">₹{event.ticket_price}</span>
            </div>
            <div className="flex items-center text-green-600 bg-green-50 px-3 py-1 rounded-lg text-xs font-bold">
              <Ticket className="h-3 w-3 mr-1" />
              {event.available_seats} left
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default EventCard;
