# SurakshaSetu — सुरक्षा सेतु

**AI-Powered Border & Public Surveillance System**  
React 18 · Vite 5 · React Router 6 · WebSocket · FastAPI backend · Bilingual EN/हिं

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Environment Configuration

Update `frontend/.env` with your backend URL:

```env
VITE_API_URL=https://<your-tunnel-url>.loca.lt
VITE_WS_URL=wss://<your-tunnel-url>.loca.lt/ws
```

For local backend:
```env
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000/ws
```

> **Important**: When using localtunnel/ngrok, the URL changes on restart. Update `.env` and restart Vite (`npm run dev`).

### Troubleshooting Connection Issues

**CORS Errors / WebSocket Failed:**
1. Check if backend is running: `curl http://localhost:8000/`
2. Verify tunnel URL is active: Open URL in browser
3. Update `.env` with correct URL
4. Restart Vite dev server
5. Clear browser cache if needed

**Backend Not Running:**
- Frontend will show "WS OFF" indicator
- API calls will fail silently
- App will work with demo/cached data

---

## Demo Login

| Portal   | Field     | Value     |
|----------|-----------|-----------|
| Defense  | Badge ID  | Any value |
| Defense  | Password  | Any value |
| Civilian | Email     | Any email |
| Civilian | Password  | Any value |

---

## Routes

```
/                          → /defense-login

/defense-login             → Defense portal login
/civilian-login            → Civilian portal login

/defense/live              → Live Surveillance  — real camera feeds + WS alerts
/defense/threats           → Threat Detection   — primary feed + threat gauge from real alerts
/defense/zones             → Zone Management    — camera zones from API + breach history
/defense/alerts            → Alert Center       — filterable table + CSV export
/defense/cameras           → Camera Management  — full control panel (5 tabs)
/defense/settings          → Camera Controls    — per-camera start/stop

/civilian/live             → Live Monitoring
/civilian/alerts           → Safety Alerts
/civilian/zones            → Zone View
/civilian/reports          → Incident Reports
```

---

## Camera Management (`/defense/cameras`)

| Tab | What it does |
|-----|-------------|
| Cameras | Register (camera_id, source, location, type) · List · Test · Delete |
| Live Feed | Camera switcher · MJPEG stream from `/api/stream/video_feed/{id}` |
| Zones | Draw rectangle on live feed · Canvas overlay · Save to `/api/zones` · List + delete |
| Control | Start/Stop detection · Confidence slider · Cooldown slider · Apply settings |
| Alerts | Real-time cards (WS + history) · Image · Risk score color coded · Timestamp |

**Camera source format for IP Webcam app:**
```
http://192.168.x.x:8080/videofeed
```

---

## Project Structure

```
frontend/
├── .env                                 # VITE_API_URL + VITE_WS_URL
├── index.html
├── vite.config.js
├── package.json
├── API_REFERENCE.md
├── FRONTEND_INTEGRATION.md
└── src/
    ├── main.jsx
    ├── App.jsx                          # Router + route guards
    ├── index.css                        # All styles + design tokens
    ├── context/
    │   └── SurveillanceContext.jsx      # Global state (empty by default, filled from API)
    ├── services/
    │   ├── api.js                       # All fetch calls + URL helpers
    │   └── socket.js                    # WebSocket singleton + auto-reconnect
    ├── components/
    │   ├── TopBar.jsx
    │   ├── DetectionOverlay.jsx         # FeedCell + DetectionBox
    │   ├── CameraFeed.jsx               # MJPEG stream with poll fallback
    │   ├── AlertPanel.jsx               # Real-time alert cards
    │   ├── CameraControls.jsx           # Start/Stop per camera
    │   └── ZoneDrawer.jsx               # Canvas zone drawing on live feed
    └── pages/
        ├── DefenseLogin.jsx
        ├── CivilianLogin.jsx
        ├── defense/
        │   ├── Layout.jsx
        │   ├── LiveSurveillance.jsx     # Real cameras from API, no hardcoded data
        │   ├── ThreatDetection.jsx      # Real alerts from WS/API
        │   ├── ZoneManagement.jsx       # Real zones + alerts from API
        │   ├── AlertCenter.jsx          # Paginated + filterable, CSV export
        │   ├── CameraManagement.jsx     # Full 5-tab control panel
        │   └── Settings.jsx
        └── civilian/
            ├── Layout.jsx
            ├── LiveMonitoring.jsx
            ├── SafetyAlerts.jsx
            ├── ZoneView.jsx
            └── IncidentReports.jsx
```

---

## Backend API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| POST | `/api/cameras` | Register camera |
| GET | `/api/cameras` | List cameras |
| DELETE | `/api/cameras/{id}` | Delete camera |
| POST | `/api/stream/test` | Test camera source `{ source }` |
| GET | `/api/stream/video_feed/{id}` | MJPEG live stream |
| POST | `/api/zones` | Add zone `{ camera_id, x1, y1, x2, y2 }` |
| GET | `/api/zones/{camera_id}` | Get zones for camera |
| DELETE | `/api/zones/{zone_id}` | Delete zone |
| POST | `/api/control/start/{id}` | Start detection |
| POST | `/api/control/stop/{id}` | Stop detection |
| GET | `/api/control/active` | Active cameras |
| POST | `/api/settings` | Update `{ camera_id, confidence, cooldown }` |
| GET | `/api/alerts?limit=N` | Alert history |
| GET | `/images/{filename}` | Alert image |
| WS | `/ws` | Real-time alert stream |

---

## WebSocket Alert Shape

```json
{
  "type": "alert",
  "camera_id": "mobile_cam",
  "location": "Mobile Gate",
  "risk": 87,
  "risk_level": "high",
  "confidence": 0.92,
  "image": "mobile_cam_20260410_143022.jpg",
  "message": "Intrusion detected at Mobile Gate",
  "timestamp": "2026-04-10T14:30:22.123456"
}
```

Risk color: `< 40` → green · `40–69` → yellow · `≥ 70` → red

---

## Tech Stack

| Package | Version |
|---------|---------|
| react | 18.2.0 |
| react-dom | 18.2.0 |
| react-router-dom | 6.x |
| vite | 5.2.0 |
| @vitejs/plugin-react | 4.2.1 |

Fonts: Poppins · Inter · JetBrains Mono · Noto Sans Devanagari
