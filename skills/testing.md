# Testing Skill

## Strategy

### Backend Testing
- Unit tests for services and utilities
- Integration tests for API endpoints
- Use a test database or mock Prisma
- Test auth middleware with mock JWT tokens

### Frontend Testing
- Component tests (React Testing Library)
- Hook tests (renderHook)
- Form validation tests (React Hook Form + Zod)
- Page-level integration tests

## Test Types to Consider

### API Tests
- [ ] 200 success response
- [ ] 400 validation error
- [ ] 401 unauthorized
- [ ] 403 forbidden (role check)
- [ ] 404 not found
- [ ] Edge cases (empty data, large payloads)

### Component Tests
- [ ] Renders expected content
- [ ] Handles loading state
- [ ] Handles error state
- [ ] Handles empty state
- [ ] User interactions work (click, submit)

## Notes
- Follow existing test patterns if present
- No test framework is yet configured (project is Phase 1)
