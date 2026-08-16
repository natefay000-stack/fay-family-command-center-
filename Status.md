# Status - Fay Family Command Center

**Last Updated:** 2026-02-11
**Live URLs:**
- Original: https://2026-goal-calendar-4.vercel.app/demo/tv
- New (v2): https://2026-goal-calendar-4.vercel.app/demo2/tv
- Quick Add: https://2026-goal-calendar-4.vercel.app/quick
- Shortcut Setup: https://2026-goal-calendar-4.vercel.app/quick/setup
- Health Sync Setup: https://2026-goal-calendar-4.vercel.app/quick/health-setup

---

## Completed

### Google Calendar Integration
- All 6 calendars connected and returning events
  - Nate (personal) - working
  - Dalton (personal) - working
  - Mason (personal) - working
  - Dalton Baseball - working, 4 Raptors tournament games showing (Feb 13-15)
  - Mason Baseball - working, 4 real tournament games showing (Feb 14-15)
  - Fay Family - working (needs write access for event creation)
- **Bug fixed:** Build-time vs runtime env vars
- **Bug fixed:** TV page data format mismatch (flat array vs object)
- **Bug fixed:** GCAL_DALTON_BASEBALL env var on Vercel had trailing `\n` character — caused API to silently return 0 events
- **Test events cleaned up:** Deleted 3 test events (Mason baseball test, Mason Breathing Sesh, Mason baseball practice)

### Text-to-Calendar
- `/api/events/quick` - POST natural language text, creates Google Calendar event
- `/quick` - Mobile-friendly web page with chat-like interface
- `/quick/setup` - Siri Shortcut setup guide + downloadable .shortcut file
- Apple Shortcut generated and signed for one-tap install
- Natural language parsing: person, date, time, location, baseball detection
- Routes to correct calendar (personal vs baseball vs family)
- **Bug fixed:** Timezone issue (toISOString UTC → local time format)

### Twilio SMS — KILLED
- Abandoned due to toll-free verification requirements and complexity
- All Twilio env vars removed from Vercel
- Replaced with Siri Shortcut + web quick-add approach

### Supabase Connection - FIXED
- **Bug found:** Typo in `.env.production.local` — `rvjilsuiszdkuptohras` vs `rvjilsuiszdkuptohrsa` (letters "sa" swapped)
- Fixed in both `.env.production.local` and Vercel env vars
- Goals and Grocery APIs now return data (empty arrays — tables need data)

### Weather API
- Open-Meteo integration, no API key needed
- Multi-location support: Herriman, St. George, Mesquite, Las Vegas
- Smart rotation: destination weather when tournament within 7 days

### TV Display v1 (`/demo/tv`)
- Glass-morphism design with glow effects
- 3-column layout (20% left, 50% center, 30% right)
- Live data: weather, Google Calendar events, goals (mock fallback)
- Auto-refresh intervals

### TV Display v2 (`/demo2/tv`) - NEW
- Financial command center aesthetic
- Hero stats bar: Events Today, This Week, Goals Complete, Family Progress
- Green gradient accent line
- "Next Up" event card
- Left column: Weather, Countdowns, Sports events, Grocery list, Tournament alert
- Center column: Today events (with colored avatars), This Week grid, Month calendar
- Right column: Goals header with progress bar, person goal cards
- Tournament days highlighted in purple on calendar
- Live data integration (same APIs as v1)

### Health Data Integration (Hume Body Pod)
- `/api/health-sync` - POST/GET endpoint for body composition + Apple Health data
- Accepts: weight, body_fat_pct, muscle_mass, bmi, bmr, hydration_pct, visceral_fat, bone_mass, metabolic_age, health_score, steps, move_calories, exercise_minutes
- Upserts to Supabase `health_data` table (one row per person per day)
- Mock data fallback for all 3 family members when DB unavailable
- `/quick/health-setup` - Setup guide for syncing Hume Body Pod data
- Two sync options: Health Auto Export app ($5) or free Apple Shortcut
- `supabase/health_data.sql` - Standalone migration for health_data table
- TV display shows health cards in left column (health score, weight, body fat %, hydration)

### Documentation
- `docs/FUTURE_APIS.md` - 7 integration research reports
- `Architecture.md` - Key technical decisions
- `Status.md` - This file
- `Plans.md` - Prioritized roadmap

---

## Known Issues

1. **Dalton Baseball + Fay Family write access** — Service account needs "Make changes to events" permission for event creation via quick add.

2. **Supabase tables empty** — Goals and Grocery tables have no data yet. TV display uses mock data fallback for goals.

3. **"Mason Breathing Sesh" test event on Nate's calendar** — Service account only has read access to Nate's personal calendar, so can't delete programmatically. Nate needs to delete manually.

4. **Demo2/tv left column overflow** — Sports section + grocery + tournament alert may push below viewport on smaller screens.

---

## Next Steps (Priority Order)

1. **Run `supabase/health_data.sql`** in Supabase SQL Editor to create health_data table
2. **Set up Hume Body Pod sync** — Follow `/quick/health-setup` on each family member's phone
3. Populate Supabase goals table with real goal data
4. Share Dalton Baseball + Fay Family calendars with service account write access (for event creation via quick add)
5. Delete "Mason Breathing Sesh" test event from Nate's personal calendar
6. Embed GameChanger scoreboard widget for live game scores
7. Add Spotify Now Playing integration
