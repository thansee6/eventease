# EventEase Agent System

## Auto-Load Context
- context/architecture.md
- context/api.md
- context/db.md

## Commands

### /plan
- Analyze task requirements
- Identify affected files across backend/frontend
- Create step-by-step implementation plan
- NO code changes

### /build
- Execute approved plan
- Apply minimal, focused changes
- Show diff before finalizing (always)
- Never modify code without approval

### /review
- Validate all changes
- Check: security, performance, breaking changes, edge cases
- Output APPROVED / REJECTED with reason

### /debug
- Find root cause of issue
- Reproduce the problem
- Suggest minimal fix

## Routing

| Task Type | Agent | Skills | Context |
|---|---|---|---|
| APIs, DB, auth, payments | backend | security, testing | api.md, db.md |
| UI components, pages, routing | frontend | testing, refactor | architecture.md |
| Infra, deploy, CI/CD | devops | security | architecture.md |
| Bug investigation | debugger | debugging | api.md, db.md |
| Performance issues | optimizer | debugging, refactor | api.md, db.md |
| Final validation | reviewer | security, testing | all |

## Workflow (Strict)
/plan -> /build -> /review

## Global Rules
- Never modify code without approval
- Always show diff before applying changes
- Prefer minimal, safe edits
- Never expose secrets or credentials
- Prefer existing patterns and conventions
