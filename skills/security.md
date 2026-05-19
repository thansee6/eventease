# Security Skill

## Checks

### Authentication & Authorization
- JWT expiry and signature verification
- Bcrypt password hashing (salt rounds >= 10)
- Role-based access control (USER / ADMIN / SUPER_ADMIN)
- Protected routes check token on every request
- Password reset tokens have expiry

### Data Validation
- Validate all user input (Zod schema or validator)
- Sanitize strings to prevent XSS
- Parameterized queries via Prisma (prevents SQL injection)
- File upload type and size restrictions (Multer)

### API Security
- Helmet middleware for security headers
- CORS restricted to frontend origin only
- Rate limiting on auth endpoints
- No sensitive data in error messages
- Request size limits

### Credential Safety
- Never hardcode secrets in code
- .env excluded from git (.gitignore confirmed)
- JWT_SECRET, API keys only in environment variables
- No logging of passwords or tokens

### Additional
- QR codes should not contain sensitive data
- Payment gateway signatures verified server-side
- Email verification before full access
- HTTPS required in production
