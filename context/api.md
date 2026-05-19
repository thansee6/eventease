# EventEase API

## Base URL
Development: `http://localhost:5000/api`

## Authentication
All protected routes require `Authorization: Bearer <JWT>` header.

### Auth Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /auth/register | No | Register new user |
| POST | /auth/login | No | Login, returns JWT |
| POST | /auth/verify-email | No | Verify email with token |
| POST | /auth/forgot-password | No | Send reset email |
| POST | /auth/reset-password | No | Reset password |

### Event Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /events | No | List published events (filters, pagination) |
| GET | /events/:id | No | Get event details |
| POST | /events | Yes | Create event (organizer) |
| PUT | /events/:id | Yes | Update event (owner/admin) |
| DELETE | /events/:id | Yes | Delete event (owner/admin) |
| GET | /events/categories | No | List categories |
| POST | /events/:id/banner | Yes | Upload banner image |

### Booking Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /bookings | Yes | Create booking |
| GET | /bookings | Yes | List user bookings |
| GET | /bookings/:id | Yes | Get booking details |
| POST | /bookings/:id/cancel | Yes | Cancel booking |
| GET | /bookings/:id/tickets | Yes | Get booking tickets |

### Payment Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /payments/create-order | Yes | Create Razorpay order |
| POST | /payments/verify | Yes | Verify payment signature |
| GET | /payments/:bookingId | Yes | Get payment status |

### Ticket Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /tickets/:code | Yes | Validate ticket (scan QR) |
| POST | /tickets/:code/check-in | Yes | Mark ticket checked in |

### Admin Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /admin/users | Admin | List all users |
| GET | /admin/events | Admin | List all events |
| GET | /admin/bookings | Admin | List all bookings |
| GET | /admin/reports | Admin | Dashboard stats |
| PUT | /admin/users/:id/role | Admin | Change user role |

## Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

## Success Response Format
```json
{
  "success": true,
  "data": {},
  "message": "Optional message"
}
```
