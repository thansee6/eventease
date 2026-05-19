import prisma from '../config/prisma.js';

export const getDashboardSummary = async (req, res) => {
  try {
    const totalEvents = await prisma.event.count();
    const totalBookings = await prisma.booking.count({
      where: { booking_status: 'CONFIRMED' }
    });
    
    const revenueResult = await prisma.booking.aggregate({
      where: { payment_status: 'PAID' },
      _sum: { total_amount: true }
    });

    const failedPayments = await prisma.payment.count({
      where: { status: 'FAILED' }
    });

    const recentFailedPayments = await prisma.payment.findMany({
      where: { status: 'FAILED' },
      take: 5,
      include: { 
        booking: { 
          include: { 
            user: { select: { name: true, email: true } },
            event: { select: { title: true } }
          } 
        } 
      },
      orderBy: { created_at: 'desc' }
    });

    // Simple daily revenue for last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyRevenue = await prisma.booking.groupBy({
      by: ['created_at'],
      where: { 
        payment_status: 'PAID',
        created_at: { gte: sevenDaysAgo }
      },
      _sum: { total_amount: true }
    });

    const upcomingEvents = await prisma.event.findMany({
      where: { 
        start_datetime: { gt: new Date() },
        status: 'PUBLISHED'
      },
      take: 5,
      orderBy: { start_datetime: 'asc' }
    });

    res.json({
      totalEvents,
      totalBookings,
      totalRevenue: revenueResult._sum.total_amount || 0,
      failedPaymentsCount: failedPayments,
      recentFailedPayments,
      dailyRevenue,
      upcomingEvents
    });
  } catch (error) {
    console.error('Dashboard Summary Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getRevenueReport = async (req, res) => {
  try {
    // Basic grouping by event
    const revenueByEvent = await prisma.booking.groupBy({
      by: ['event_id'],
      where: { payment_status: 'PAID' },
      _sum: { total_amount: true },
      _count: { id: true }
    });

    // Enrich with event titles
    const enrichedReport = await Promise.all(revenueByEvent.map(async (item) => {
      const event = await prisma.event.findUnique({
        where: { id: item.event_id },
        select: { title: true }
      });
      return {
        event_id: item.event_id,
        title: event?.title || 'Unknown',
        total_revenue: item._sum.total_amount,
        booking_count: item._count.id
      };
    }));

    res.json(enrichedReport);
  } catch (error) {
    console.error('Revenue Report Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getEventBookings = async (req, res) => {
  try {
    const { eventId } = req.params;
    const bookings = await prisma.booking.findMany({
      where: { event_id: parseInt(eventId) },
      include: { 
        user: { select: { name: true, email: true, phone: true } },
        tickets: true,
        payments: true
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(bookings);
  } catch (error) {
    console.error('Get Event Bookings Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getPaymentReport = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        booking: {
          include: {
            user: { select: { name: true, email: true } },
            event: { select: { title: true } }
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(payments);
  } catch (error) {
    console.error('Get Payment Report Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const verifyTicket = async (req, res) => {
  try {
    const { ticket_code } = req.body;

    const ticket = await prisma.bookingTicket.findUnique({
      where: { ticket_code },
      include: {
        booking: {
          include: {
            event: true,
            user: { select: { name: true, email: true } }
          }
        }
      }
    });

    if (!ticket) {
      return res.status(404).json({ message: 'Invalid Ticket' });
    }

    res.json({
      message: 'Ticket valid',
      ticket
    });
  } catch (error) {
    console.error('Verify Ticket Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const checkInTicket = async (req, res) => {
  try {
    const { ticket_code } = req.body;

    const ticket = await prisma.bookingTicket.findUnique({
      where: { ticket_code }
    });

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    if (ticket.is_checked_in) {
      return res.status(400).json({ message: 'Ticket already checked in', checked_in_at: ticket.checked_in_at });
    }

    const updatedTicket = await prisma.bookingTicket.update({
      where: { ticket_code },
      data: {
        is_checked_in: true,
        checked_in_at: new Date()
      }
    });

    res.json({ message: 'Check-in successful', ticket: updatedTicket });
  } catch (error) {
    console.error('Check-in Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        is_verified: true,
        created_at: true
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(users);
  } catch (error) {
    console.error('Get All Users Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, role, is_verified } = req.body;

    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        name,
        email,
        phone,
        role,
        is_verified
      }
    });

    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    console.error('Update User Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.user.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete User Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};
