# Future API Integrations - Fay Family Command Center

Research notes for potential integrations. Each rated 1-5 for implementation difficulty (1=easy, 5=hard).

---

## 1. GameChanger Baseball Stats

**Status:** Partially implemented (manual entry + display on TV)
**Difficulty:** 4/5 (no official API)

**What's available:**
- No official public API exists
- Unofficial Python client (`gamechanger-client`) requires manual JWT token extraction from browser DevTools
- Official scoreboard widget can be embedded (free, shows live scores + schedule)
- CSV export available from web.gc.com for full season stats

**Recommended approach:**
1. **Scoreboard widget** - Embed in TV display for live game scores during games
2. **Manual stats entry** - Use `/api/baseball-stats` endpoint to POST stats after games
3. **Google Sheets bridge** - Export CSV from GameChanger, paste into Google Sheet, pull via Sheets API

**Data available:** GP, AVG, OBP, SLG, OPS, HR, RBI, SB, ERA, WHIP, K, W-L, IP, pitching velocity (manual)

**Privacy:** Team data is semi-public. No personal data concerns beyond player performance.

---

## 2. Apple Health / HealthKit

**Difficulty:** 2/5
**Auth:** No API key needed - uses Apple Shortcuts or Health Auto Export app

**What's available:**
- Steps, active calories, exercise minutes, stand hours (Activity Rings)
- Weight, body fat %, BMI
- Heart rate, resting heart rate, HRV
- Sleep duration and quality
- Workouts (type, duration, calories)

**Recommended approach:**
- **Health Auto Export app** ($5.99 iOS) - Automatically POSTs health data to a webhook URL on a schedule
- **Apple Shortcuts** - Create a shortcut that runs daily, reads HealthKit data, POSTs to `/api/health-sync`
- Already have `/api/health-sync` endpoint built and ready

**Data format example:**
```json
{
  "user_id": "nate",
  "date": "2026-02-07",
  "move_calories": 523,
  "exercise_minutes": 32,
  "stand_hours": 10,
  "steps": 8500
}
```

**Privacy:** Health data stays on-device until explicitly shared. Only aggregate daily totals sent to our API.

---

## 3. Hume Health Scale (Weight Tracking)

**Difficulty:** 2/5
**Auth:** Syncs to Apple Health automatically

**What's available:**
- Daily weight measurements
- Body composition (if supported by scale model)
- Trends over time

**Recommended approach:**
- Hume scale syncs to Apple Health automatically
- Use the Apple Health integration (above) to pull weight data
- Apple Shortcut: Read weight from HealthKit, POST to `/api/health-sync` with weight field
- Display weight trend on TV dashboard (current + 30-day change)

**Privacy:** Weight data is sensitive. Consider showing only progress toward goal (e.g., "-2 lbs this month") rather than absolute values on the TV.

---

## 4. Spotify / Apple Music - Now Playing

**Difficulty:** 2/5 (Spotify) / 4/5 (Apple Music)
**Auth:** OAuth 2.0 (Spotify), no public API (Apple Music on-device)

**Spotify API:**
- Well-documented REST API at developer.spotify.com
- `/v1/me/player/currently-playing` - what's playing right now
- `/v1/me/player/recently-played` - last 50 tracks
- `/v1/me/top/artists` - top artists over time
- Requires OAuth2 with refresh tokens
- Free tier API access

**Apple Music:**
- MusicKit JS for web playback
- No "currently playing" API for what's on someone's phone
- Would need an iOS Shortcut to detect and POST current track

**Recommended approach:**
- Spotify is much easier - create an app at developer.spotify.com
- Store refresh token in env vars
- Create `/api/spotify` endpoint that returns currently playing
- Show on TV: "Now Playing: Song Title - Artist"

**Privacy:** Music listening is personal. Consider opt-in per family member.

---

## 5. School Grades (Canvas / PowerSchool / Skyward)

**Difficulty:** 3/5
**Auth:** Varies by platform - usually OAuth or session tokens

**What's available:**
- Current course grades (A, B, C or percentage)
- Assignment scores
- Missing assignments
- GPA

**Canvas LMS:**
- Has a documented REST API
- Students can generate personal API tokens in settings
- `/api/v1/courses` - list courses
- `/api/v1/courses/:id/enrollments` - grades
- Well-documented at canvas.instructure.com/doc/api

**PowerSchool:**
- Has API but requires district-level access
- Individual access is very limited
- Better to scrape the parent portal

**Skyward:**
- No public API
- Would need to scrape the parent portal with session cookies

**Recommended approach:**
- Determine which system the boys' school uses
- If Canvas: use the API with student-generated tokens
- If PowerSchool/Skyward: consider a simple manual entry form
- Display on TV: "Dalton: 3.8 GPA | Mason: 3.5 GPA" with per-class breakdown

**Privacy:** Grades are sensitive. Consider showing only GPA or a "green/yellow/red" status indicator on the shared TV.

---

## 6. Smart Home (Home Assistant / SmartThings)

**Difficulty:** 2/5 (Home Assistant) / 3/5 (SmartThings)
**Auth:** Long-lived access tokens (HA) / OAuth (SmartThings)

**Home Assistant:**
- Full REST API at `http://homeassistant.local:8123/api/`
- `/api/states` - all sensor values
- `/api/states/sensor.temperature` - specific sensor
- Long-lived access tokens (never expire)
- Can expose via Nabu Casa for remote access

**SmartThings:**
- OAuth2 API
- Device status, automations, scenes
- Samsung account required

**Data available:**
- Indoor/outdoor temperature
- Thermostat status and setpoint
- Door lock status
- Security system armed/disarmed
- Light status
- Energy usage (if smart meter connected)
- Garage door open/closed

**Recommended approach:**
- If using Home Assistant: create a long-lived token, add to env vars
- Create `/api/home` endpoint that proxies to HA API
- Show on TV: indoor temp, thermostat mode, any alerts (garage open, door unlocked)

**Privacy:** Home status is family-internal. No external sharing concerns.

---

## 7. Vehicle & Family Location (Tesla API / Life360 / AirTags)

**Difficulty:** 3/5 (Tesla) / 4/5 (Life360) / 5/5 (AirTags)
**Auth:** OAuth (Tesla), unofficial API (Life360), no API (AirTags)

**Tesla API:**
- Official Fleet API launched 2024
- Vehicle location, charge level, range, climate status
- Requires app registration with Tesla
- OAuth2 with PKCE flow
- Rate limited

**Life360:**
- No official API
- Unofficial APIs exist but break frequently
- Shows family member locations on a map
- Better to use as-is in the Life360 app

**AirTags:**
- No API whatsoever
- Apple Find My is completely locked down
- Cannot programmatically access AirTag locations

**Recommended approach:**
- Tesla: Use official Fleet API if you have a Tesla. Show charge level and range on TV
- Location tracking: Skip programmatic integration. Privacy concerns outweigh benefits
- Alternative: Simple "check in" system where family members tap a button when arriving/leaving

**Privacy:** Location tracking is highly sensitive. Recommend NOT showing real-time locations on a TV visible to visitors. Instead, use opt-in check-ins.

---

## Priority Ranking

| # | Integration | Difficulty | Impact | Recommended Priority |
|---|---|---|---|---|
| 1 | Apple Health | 2/5 | High | Do first - endpoint already exists |
| 2 | GameChanger Widget | 2/5 | High | Embed scoreboard for live games |
| 3 | Spotify | 2/5 | Medium | Fun addition, easy to implement |
| 4 | Smart Home | 2/5 | Medium | Useful if already using HA |
| 5 | School Grades | 3/5 | High | Important but platform-dependent |
| 6 | Hume Scale | 2/5 | Low | Covered by Apple Health integration |
| 7 | Tesla/Location | 3-5/5 | Low | Privacy concerns, skip for now |
