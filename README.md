## Kakanj Eko Monitor

IoT web panel for monitoring real-world environmental data collected by an ESP-based microcontroller connected to local Wi‑Fi. The ESP streams live readings (temperature, humidity, MQ-2 gas data, and status flags) into Firebase Realtime Database, while this Next.js dashboard visualizes current values, historical trends, and alert states in real time.

![Screenshot](public/preview.png) <!-- optional: add file later if desired -->

### Key Features

- Real-time sync from Firebase Realtime Database with graceful fallback when data is missing.
- Sparkline visualizations for temperature, humidity, and gas sensor values to highlight short-term trends.
- Alert pill that color-codes the current status (safe/warn/danger) reported by the ESP station.
- Recent history log with timestamps to see how readings evolve over the last few updates.
- Dark, glassmorphic UI optimized for on-site monitoring displays.

### Technology Stack

- **IoT hardware**: ESP microcontroller (ESP8266/ESP32) connected to Wi‑Fi, wired to DHT sensor (temp/humidity) + MQ-2 gas sensor. Device publishes JSON payloads to Firebase.
- **Frontend**: Next.js 16 (App Router) with React client components, custom CSS, and lightweight SVG sparkline renderer.
- **Backend / data layer**: Firebase Realtime Database, accessed via the Firebase JS SDK.
- **Styling**: Custom CSS with gradients, glass panels, and Space Grotesk typography; Tailwind reset available via `@import "tailwindcss"` for utility extensions if needed.

### Project Structure

```
app/
	layout.tsx        # Root layout, global providers, metadata
	page.tsx          # Main dashboard view + hook logic + visualization helpers
	globals.css       # Dark theme, layout grids, sparkline + panel styles
firebase-config.js  # Firebase client initialization
public/             # Static assets (favicons, preview images)
```

### Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Configure Firebase**
   - Copy your Firebase project credentials into `firebase-config.js`.
   - Ensure the ESP publishes under the `Kakanj` path with properties:
     ```json
     {
       "temperatura": 0,
       "vlaznost": 0,
       "plin_raw": 0,
       "status": "Učitavanje..."
     }
     ```
3. **Run locally**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000` to view the dashboard.

### Deployment

- Recommended: [Vercel](https://vercel.com/) for seamless Next.js hosting.
- Set Firebase environment variables via project settings or include `firebase-config.js` at build time.

### Data Flow Overview

1. ESP microcontroller gathers sensor values and connects to Wi‑Fi.
2. Device pushes measurement payloads to Firebase Realtime Database.
3. `app/page.tsx` subscribes to the `Kakanj` node using `onValue`, updating local state on every change.
4. Historical array maintains up to 24 recent samples to feed sparklines and the recent-events list.

### Roadmap / Ideas

- Long-term data persistence for daily/monthly charts.
- Threshold configuration UI controlling ESP behavior.
- Progressive Web App mode for kiosk displays.

### License

MIT (or specify the license you prefer).
