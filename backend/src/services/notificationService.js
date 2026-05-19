import nodemailer from 'nodemailer';
import axios from 'axios';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendBookingEmail = async (user, booking, event, ticket) => {
  try {
    const mailOptions = {
      from: '"EventEase" <noreply@eventease.com>',
      to: user.email,
      subject: `Booking Confirmed: ${event.title}`,
      html: `
        <h1>Booking Confirmed!</h1>
        <p>Hi ${user.name},</p>
        <p>Your booking for <strong>${event.title}</strong> has been confirmed.</p>
        <p><strong>Booking Code:</strong> ${booking.booking_code}</p>
        <p><strong>Quantity:</strong> ${booking.quantity}</p>
        <p><strong>Total Amount:</strong> ₹${booking.total_amount}</p>
        <p><strong>Ticket Code:</strong> ${ticket.ticket_code}</p>
        <p>Show your QR code at the venue for check-in.</p>
      `,
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Email Notification Error:', error);
  }
};

export const sendWhatsAppNotification = async (phone, message) => {
  try {
    const token = process.env.WHATSAPP_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    
    if (!token || !phoneId) {
      console.log('WhatsApp API credentials missing, skipping...');
      return;
    }

    const url = `https://graph.facebook.com/v17.0/${phoneId}/messages`;
    
    const data = {
      messaging_product: "whatsapp",
      to: phone,
      type: "text",
      text: { body: message }
    };

    await axios.post(url, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`WhatsApp sent to ${phone}`);
  } catch (error) {
    console.error('WhatsApp Notification Error:', error.response?.data || error.message);
  }
};
