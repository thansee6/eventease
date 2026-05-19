# Debugging Skill

## Steps
1. **Reproduce** - Get clear, repeatable steps
2. **Isolate** - Narrow down to specific component/endpoint
3. **Inspect** - Check logs, network tab, console errors
4. **Trace** - Follow data flow step by step
5. **Identify** - Find root cause
6. **Fix** - Apply minimal change
7. **Verify** - Confirm fix works

## Backend Debugging
- Check Express server logs (morgan)
- Use `console.log` / breakpoints in controllers
- Verify Prisma queries with `prisma.$on('query')`
- Check DB connection with `prisma.$connect()`
- Test endpoints with curl / Postman
- Verify JWT with jsonwebtoken.verify()

## Frontend Debugging
- Check browser console for errors
- Use React DevTools for component tree
- Check Network tab for API responses
- Verify React Hook Form errors
- Check Zustand/Context state changes

## Database Debugging
- Run `npx prisma studio` for data inspection
- Check migration status: `npx prisma migrate status`
- Verify schema matches DB: `npx prisma db push --dry-run`
