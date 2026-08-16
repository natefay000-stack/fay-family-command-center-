# Architecture - Fay Family Command Center

## Stack
- **Framework:** Next.js 16 (App Router, Turbopack)
- **Hosting:** Vercel (Production)
- **Database:** Supabase (PostgreSQL)
- **Calendar:** Google Calendar API (service account)
- **Weather:** Open-Meteo (free, no key)
- **Package Manager:** pnpm

## Key Architecture Decisions

### 1. Runtime vs Build-Time Environment Variables
Server-side env vars (without `NEXT_PUBLIC_` prefix) are NOT available during Vercel build. All `process.env.GCAL_*` reads must happen inside functions called at request time, not at module-level `const` declarations.

**Pattern to follow:**
```typescript
// BAD - reads at build time, always undefined on Vercel
const CALENDAR_IDS = { nate: process.env.GCAL_NATE || '' }

// GOOD - reads at runtime
function getCalendarIds() {
  return { nate: process.env.GCAL_NATE || '' }
}
```

### 2. Google Calendar Service Account
- Service account: `fay-goals-calendar@project-a16b99a1-066a-44a9-a7d.iam.gserviceaccount.com`
- Full JSON stored in `GOOGLE_SERVICE_ACCOUNT_JSON` env var
- Read scope for fetching events, write scope for creating events
- Each family calendar must be explicitly shared with this email

### 3. TV Display is Static + Client-Side Fetching
The `/demo/tv` page is statically rendered at build time (`○ Static`), then hydrates on the client and uses `fetch()` + `setInterval()` to pull live data. This means:
- Initial page load is fast (static HTML)
- Data appears after first client-side fetch
- No server-side rendering overhead per request

### 4. Timezone Handling
- All times stored/transmitted as ISO 8601 with offset (e.g., `2026-02-07T14:00:00-07:00`)
- Quick add/SMS endpoints format dates as local time strings (no Z suffix) with `timeZone: 'America/Denver'`
- TV display filters events using the local date portion of the ISO string, not UTC conversion
- Family is in Mountain Time (America/Denver)

### 5. Data Sources & Fallbacks
| Data | Primary Source | Fallback |
|------|---------------|----------|
| Calendar Events | Google Calendar API | Empty array |
| Weather | Open-Meteo API | Hardcoded 32F |
| Goals | Supabase `goals` table | Mock data in component |
| Grocery | Supabase `grocery_items` | Empty array |
| Health | Supabase `health_data` | Mock data |

### 6. API Route Structure
```
/api/google-calendar     - GET: Read events from all calendars
/api/events/quick        - POST: Natural language event creation
/api/events/sms          - POST: Twilio SMS webhook
/api/weather             - GET: Weather for location
/api/goals               - GET/POST: Goals CRUD
/api/grocery             - GET/POST/DELETE: Grocery list
/api/health-sync         - GET/POST: Apple Health data
```

## Environment Variables

### Required (set in Vercel)
- `GOOGLE_SERVICE_ACCOUNT_JSON` - Full service account JSON
- `GCAL_NATE` - natefay000@gmail.com
- `GCAL_DALTON` - daltonfay08@gmail.com
- `GCAL_MASON` - Masefay1@gmail.com
- `GCAL_DALTON_BASEBALL` - group calendar ID
- `GCAL_MASON_BASEBALL` - group calendar ID
- `GCAL_FAY_FAMILY` - group calendar ID
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anon key

### Optional (for future features)
- `SUPABASE_SERVICE_ROLE_KEY` - For server-side Supabase access
- `TWILIO_ACCOUNT_SID` - For SMS integration
- `TWILIO_AUTH_TOKEN` - For SMS integration
- `TWILIO_PHONE_NUMBER` - For SMS integration
