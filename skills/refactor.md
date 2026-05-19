# Refactoring Skill

## Principles
- Keep the same external behavior
- Make minimal, focused changes
- Follow existing code patterns
- Improve readability and maintainability
- Extract reusable logic where beneficial

## Patterns

### Backend Refactoring
- Extract inline logic into service functions
- Move repeated code into utility functions
- Replace magic strings with constants/enums
- Split large controllers into focused ones
- Add proper error handling middleware

### Frontend Refactoring
- Extract repeated JSX into components
- Move API calls to service modules
- Extract form logic into custom hooks
- Replace inline Tailwind with shared component classes
- Split large pages into smaller components

## Process
1. Identify code smell or duplication
2. Write the refactored version
3. Compare diff to ensure behavior preserved
4. Run tests to verify nothing broken
