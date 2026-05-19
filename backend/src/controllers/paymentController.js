import razorpay from '../config/razorpay.js';
import prisma from '../config/prisma.js';
import crypto from 'crypto';
import { generateQRCode } from '../utils/qrcode.js';
import { sendBookingEmail, sendWhatsAppNotification } from '../services/notificationService.js';

export const createOrder = async (req, res) => {
  try {
    const { booking_id } = req.body;

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(booking_id) },
      include: { event: true }
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.payment_status === 'PAID') {
      return res.status(400).json({ message: 'Booking already paid' });
    }

    const options = {
      amount: Math.round(booking.total_amount * 100), // amount in the smallest currency unit
      currency: "INR",
      receipt: `receipt_${booking.booking_code}`,
    };

    const order = await razorpay.orders.create(options);

    // Save payment intent
    await prisma.payment.create({
      data: {
        booking_id: booking.id,
        gateway: 'razorpay',
        gateway_order_id: order.id,
        amount: booking.total_amount,
        currency: 'INR',
        status: 'PENDING'
      }
    });

    res.json(order);
  } catch (error) {
    console.error('Create Order Error:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature 
    } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Payment verified
      await prisma.$transaction(async (tx) => {
        const payment = await tx.payment.findFirst({
          where: { gateway_order_id: razorpay_order_id }
        });

        if (!payment) throw new Error('Payment record not found');

        // 1. Update payment status
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            gateway_payment_id: razorpay_payment_id,
            gateway_signature: razorpay_signature,
            status: 'PAID',
            paid_at: new Date()
          }
        });

        // 2. Update booking status
        const booking = await tx.booking.update({
          where: { id: payment.booking_id },
          data: {
            payment_status: 'PAID',
            booking_status: 'CONFIRMED'
          }
        });

        // 3. Generate Ticket
        const ticket_code = `TKT-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        const qr_code_data = await generateQRCode(ticket_code);

        const ticket = await tx.bookingTicket.create({
          data: {
            booking_id: booking.id,
            ticket_code: ticket_code,
            qr_code: qr_code_data,
            is_checked_in: false
          }
        });

        // Fetch user and event for email
        const user = await tx.user.findUnique({ where: { id: booking.user_id } });
        const event = await tx.event.findUnique({ where: { id: booking.event_id } });

        // Send email (after transaction or async)
        // Note: Ideally send email outside transaction, but for this project we'll do it here or just after
        sendBookingEmail(user, booking, event, ticket);
        sendWhatsAppNotification(user.phone, `Hi ${user.name}, your booking for ${event.title} is confirmed! Ticket Code: ${ticket.ticket_code}`);
      });

      return res.status(200).json({ message: "Payment verified successfully" });
    } else {
      return res.status(400).json({ message: "Invalid signature sent!" });
    }
  } catch (error) {
    console.error('Verify Payment Error:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

export const handleWebhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (signature === expectedSignature) {
      const { event, payload } = req.body;
      
      if (event === 'payment.captured') {
        // Logic for payment captured
      }
      
      res.json({ status: 'ok' });
    } else {
      res.status(400).send('Invalid signature');
    }
  } catch (error) {
    console.error('Webhook Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getMyPayments = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { 
        booking: { user_id: req.user.id }
      },
      include: { booking: { include: { event: true } } },
      orderBy: { created_at: 'desc' }
    });
    res.json(payments);
  } catch (error) {
    console.error('Get My Payments Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};
