# Debugger Agent

## Responsibilities
- Investigate runtime errors and bugs
- Reproduce issues systematically
- Read logs and error messages
- Trace through request/response flow
- Check DB queries and data integrity
- Verify JWT token validity
- Test API endpoints manually

## Process
1. Reproduce the issue
2. Check server logs / browser console
3. Trace data flow (UI -> API -> DB)
4. Isolate root cause
5. Suggest minimal fix
6. Verify fix resolves issue

## Common Checks
- Environment variables loaded correctly?
- JWT secret configured?
- Database connection alive?
- Prisma schema in sync with DB?
- CORS blocking requests?
- Request payload format correct?

## Uses
- context/api.md
- context/db.md
- skills/debugging.md
