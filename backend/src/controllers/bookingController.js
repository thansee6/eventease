import prisma from '../config/prisma.js';
import { v4 as uuidv4 } from 'uuid';

export const createBooking = async (req, res) => {
  try {
    const { event_id, quantity } = req.body;
    const userId = req.user.id;

    if (!event_id || !quantity) {
      return res.status(400).json({ message: 'Event ID and quantity are required' });
    }

    // Start a transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Check event existence and availability
      const event = await tx.event.findUnique({
        where: { id: parseInt(event_id) }
      });

      if (!event) {
        throw new Error('Event not found');
      }

      if (event.status !== 'PUBLISHED') {
        throw new Error('Event is not available for booking');
      }

      if (event.available_seats < quantity) {
        throw new Error('Not enough seats available');
      }

      // 2. Calculate total amount
      const total_amount = parseFloat(event.ticket_price) * parseInt(quantity);

      // 3. Create booking
      const booking = await tx.booking.create({
        data: {
          booking_code: `BK-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          user_id: userId,
          event_id: parseInt(event_id),
          quantity: parseInt(quantity),
          total_amount: total_amount,
          booking_status: 'PENDING',
          payment_status: 'PENDING'
        }
      });

      // 4. Reduce available seats
      await tx.event.update({
        where: { id: event.id },
        data: {
          available_seats: { decrement: parseInt(quantity) }
        }
      });

      return booking;
    });

    res.status(201).json({
      message: 'Booking created successfully. Please complete the payment.',
      booking: result
    });
  } catch (error) {
    console.error('Booking Creation Error:', error);
    res.status(400).json({ message: error.message });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { user_id: req.user.id },
      include: {
        event: true,
        tickets: true,
        payments: true
      },
      orderBy: { created_at: 'desc' }
    });

    res.json(bookings);
  } catch (error) {
    console.error('Get My Bookings Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getBookingById = async (req, res) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        event: true,
        tickets: true,
        payments: true,
        user: { select: { name: true, email: true } }
      }
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user_id !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Get Booking Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};
export const cancelBooking = async (req, res) => {
  try {
    const bookingId = parseInt(req.params.id);
    const userId = req.user.id;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { event: true }
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user_id !== userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (booking.booking_status === 'CANCELLED') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    await prisma.$transaction(async (tx) => {
      // 1. Update booking status
      await tx.booking.update({
        where: { id: bookingId },
        data: { booking_status: 'CANCELLED' }
      });

      // 2. Increase available seats back
      await tx.event.update({
        where: { id: booking.event_id },
        data: {
          available_seats: { increment: booking.quantity }
        }
      });
    });

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('Cancel Booking Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};
