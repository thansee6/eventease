import prisma from '../config/prisma.js';

export const createEvent = async (req, res) => {
  try {
    const {
      category_id, title, description, venue_name, address,
      latitude, longitude, start_datetime, end_datetime,
      ticket_price, total_seats
    } = req.body;

    const banner_url = req.file ? req.file.path : req.body.banner_url;

    const event = await prisma.event.create({
      data: {
        organizer_id: req.user.id,
        category_id: parseInt(category_id),
        title,
        description,
        venue_name,
        address,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        start_datetime: new Date(start_datetime),
        end_datetime: new Date(end_datetime),
        ticket_price: parseFloat(ticket_price),
        total_seats: parseInt(total_seats),
        available_seats: parseInt(total_seats),
        banner_url,
        status: 'DRAFT'
      }
    });

    res.status(201).json({ message: 'Event created successfully', event });
  } catch (error) {
    console.error('Create Event Error:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

export const getEvents = async (req, res) => {
  try {
    const { category, search, status } = req.query;

    const where = {};
    if (category) where.category_id = parseInt(category);
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { venue_name: { contains: search } }
      ];
    }

    const events = await prisma.event.findMany({
      where,
      include: {
        category: true,
        organizer: {
          select: { name: true, email: true }
        }
      },
      orderBy: { start_datetime: 'asc' }
    });

    res.json(events);
  } catch (error) {
    console.error('Get Events Error:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message, stack: error.stack });
  }
};

export const getEventById = async (req, res) => {
  try {
    const event = await prisma.event.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        category: true,
        organizer: {
          select: { name: true, email: true }
        }
      }
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error('Get Event Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const existingEvent = await prisma.event.findUnique({ where: { id: eventId } });

    if (!existingEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is the organizer or admin
    if (existingEvent.organizer_id !== req.user.id && req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ message: 'Not authorized to update this event' });
    }

    const updateData = { ...req.body };
    if (updateData.category_id) updateData.category_id = parseInt(updateData.category_id);
    if (updateData.start_datetime) updateData.start_datetime = new Date(updateData.start_datetime);
    if (updateData.end_datetime) updateData.end_datetime = new Date(updateData.end_datetime);
    if (updateData.ticket_price) updateData.ticket_price = parseFloat(updateData.ticket_price);
    if (updateData.total_seats) updateData.total_seats = parseInt(updateData.total_seats);

    const event = await prisma.event.update({
      where: { id: eventId },
      data: updateData
    });

    res.json({ message: 'Event updated successfully', event });
  } catch (error) {
    console.error('Update Event Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const existingEvent = await prisma.event.findUnique({ where: { id: eventId } });

    if (!existingEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (existingEvent.organizer_id !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await prisma.event.delete({ where: { id: eventId } });
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete Event Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const updateEventStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const event = await prisma.event.update({
      where: { id: parseInt(req.params.id) },
      data: { status }
    });
    res.json({ message: `Event status updated to ${status}`, event });
  } catch (error) {
    console.error('Update Status Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getCategories = async (req, res) => {
  try {
    const categories = await prisma.eventCategory.findMany({
      include: { _count: { select: { events: true } } }
    });
    res.json(categories);
  } catch (error) {
    console.error('Get Categories Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};
