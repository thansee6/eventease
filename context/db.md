# EventEase Database

## Technology
- MySQL via Prisma ORM
- Connection URL: `mysql://root:password@localhost:3306/eventease`

## Enums

### Role
USER, ADMIN, SUPER_ADMIN

### BookingStatus
PENDING, CONFIRMED, CANCELLED, FAILED

### PaymentStatus
PENDING, PAID, FAILED, REFUNDED

### EventStatus
DRAFT, PUBLISHED, CANCELLED

## Models

### User
| Field | Type | Notes |
|---|---|---|
| id | Int (PK, auto) | |
| name | String | |
| email | String | Unique |
| phone | String? | |
| password_hash | String | Bcrypt hashed |
| role | Role | Default: USER |
| is_verified | Boolean | Default: false |
| created_at | DateTime | |
| updated_at | DateTime | |
| Rel: events | Event[] | As organizer |
| Rel: bookings | Booking[] | |

### EventCategory
| Field | Type | Notes |
|---|---|---|
| id | Int (PK) | |
| name | String | Unique |
| Rel: events | Event[] | |

### Event
| Field | Type | Notes |
|---|---|---|
| id | Int (PK) | |
| organizer_id | Int | FK -> User |
| category_id | Int | FK -> EventCategory |
| title | String | |
| description | Text | |
| venue_name | String | |
| address | String | |
| latitude | Float? | For maps |
| longitude | Float? | For maps |
| start_datetime | DateTime | |
| end_datetime | DateTime | |
| ticket_price | Decimal(10,2) | |
| total_seats | Int | |
| available_seats | Int | |
| banner_url | String? | Cloudinary |
| status | EventStatus | Default: DRAFT |
| created_at | DateTime | |
| updated_at | DateTime | |

### Booking
| Field | Type | Notes |
|---|---|---|
| id | Int (PK) | |
| booking_code | String | Unique, human-readable |
| user_id | Int | FK -> User |
| event_id | Int | FK -> Event |
| quantity | Int | Tickets count |
| total_amount | Decimal(10,2) | |
| booking_status | BookingStatus | Default: PENDING |
| payment_status | PaymentStatus | Default: PENDING |
| created_at | DateTime | |
| updated_at | DateTime | |

### BookingTicket
| Field | Type | Notes |
|---|---|---|
| id | Int (PK) | |
| booking_id | Int | FK -> Booking |
| ticket_code | String | Unique |
| qr_code | Text | QR data |
| is_checked_in | Boolean | Default: false |
| checked_in_at | DateTime? | |
| created_at | DateTime | |

### Payment
| Field | Type | Notes |
|---|---|---|
| id | Int (PK) | |
| booking_id | Int | FK -> Booking |
| gateway | String | Default: razorpay |
| gateway_order_id | String? | Razorpay order ID |
| gateway_payment_id | String? | Razorpay payment ID |
| gateway_signature | String? | Razorpay signature |
| amount | Decimal(10,2) | |
| currency | String | Default: INR |
| status | PaymentStatus | Default: PENDING |
| paid_at | DateTime? | |
| created_at | DateTime | |

## Key Relationships
- User 1--N Event (as organizer)
- User 1--N Booking
- EventCategory 1--N Event
- Event 1--N Booking
- Booking 1--N BookingTicket
- Booking 1--N Payment
