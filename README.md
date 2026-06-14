# SANKALP — Smart Agricultural Decision Portal

SANKALP is a premium, full-stack digital companion built to empower Indian farmers with localized, real-time insights, smart cultivation planning, crop disease diagnostics, and peer-to-peer intelligence. Designed with accessibility in mind, it features multi-lingual support and a voice-interactive assistant to bridge the digital divide in agriculture.

![SANKALP Dashboard Mockup](assets/sankalp_dashboard.png)

---

## 🌾 Key Features & Workflow

SANKALP organizes critical agricultural workflows into a unified, responsive dashboard:

### 👤 1. Secure Profile Registration & Personalization
* **Registration**: Farmers sign up using their Government ID (Aadhaar / Farmer ID) and a secure Security PIN.
* **Personalization**: Profiles capture location (e.g., Mandya, Karnataka), soil type (Red Soil, Clay, Sandy, Black Soil), land size (in acres), and primary crop preference.
* **Multi-Lingual support**: Dynamic translation across **Kannada, Hindi, Telugu, Tamil, Marathi, and English**.

### 🌤️ 2. Weather Advisory & Alerts
* Real-time temperature, condition, humidity, and rainfall forecasts.
* **Smart Alerts**: Warnings for specific weather events (e.g., high wind risks for sugarcane, pre-monsoon harvesting warnings).

### 📈 3. APMC Market Price Tracker
* Real-time price tracking from local APMC markets.
* Displays price trends (up, down, stable) and historical price charts over time.
* High/Medium demand forecasts for upcoming crop cycles.

### 🎙️ 4. Multi-Lingual Voice Assistant
* Interactive assistant supporting voice queries and text inputs.
* Uses modern audio synthesis to speak responses back to farmers in their selected language.

### 🔍 5. Agri-Vision Disease Diagnostics
* Specimen image uploader for diseased crop leaves.
* Analyzes visual leaf structures to identify pests, diseases, or deficiencies.
* Generates severity reports (`Healthy`, `Minor`, `Moderate`, `Critical`), biological/ecological treatment steps, and recommended safe pesticides.

### 📅 6. Personalized Crop Planner
* Creates week-by-week cultivation timetables based on crop type, budget, season, and duration.
* Calculates estimated costs, expected revenues, and net margins.

### 🏛️ 7. Government Schemes & Benefits
* Curated index of key central and state schemes (e.g., PM-KISAN, PM Fasal Bima Yojana, PMKSY, Soil Health Card).
* Displays benefit descriptions, subsidy percentages, eligibility criteria, and direct application links.

### 🤝 8. Peer-to-Peer Community Portal
* Platform for farmers to share success stories, crop yields, and net profits.
* Interactive features including upvotes and peer comments to foster community learning.

---

## 🛠️ Project Structure

```
├── assets/                  # Static assets and images
├── src/
│   ├── components/          # Reusable React components
│   │   ├── CropPlanner.tsx     # Timetable generator
│   │   ├── DiseaseVision.tsx   # Fungal/pest diagnostics
│   │   ├── GovSchemes.tsx      # Schemes library
│   │   ├── KnowledgeHub.tsx    # Technical resource database
│   │   ├── LanguageSelector.tsx# Language toggler
│   │   ├── LoginRegister.tsx   # User authorization
│   │   ├── MarketTracker.tsx   # Price graphs & APMC tracker
│   │   ├── SettingsSection.tsx # Farmer profile settings
│   │   ├── Sidebar.tsx         # Dashboard sidebar navigation
│   │   ├── VoiceAssistant.tsx  # Voice input/synthesis helper
│   │   └── WeatherWidget.tsx   # Climate tracker
│   ├── lib/
│   │   └── translations.ts  # Multi-lingual translation strings
│   ├── App.tsx              # Main dashboard assembly
│   ├── main.tsx             # Application entry point
│   ├── index.css            # Global Tailwind/CSS style tokens
│   └── types.ts             # TypeScript definitions
├── server.ts                # Express backend routing & API mock service
├── package.json             # Build commands & library dependencies
├── tsconfig.json            # TypeScript configuration
└── vite.config.ts           # Vite development server settings
```

---

## 🚀 Setup & Installation

### Prerequisites
* **Node.js** (v18.0.0 or higher recommended)
* **npm** (comes packaged with Node.js)

### Local Development Setup

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/suhaasvrgowda17/SANKALPH.git
   cd SANKALPH
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and specify your parameters:
   ```env
   # Set to production when deploying
   NODE_ENV=development
   
   # Optional: Add key for real-time live AI integrations (falls back to mock mode if left blank)
   GEMINI_API_KEY=your_google_gemini_api_key
   ```

4. **Launch the Development Server**:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:3000`.

---

## 📦 Building for Production

To compile both the React frontend and bundle the Express backend for production:

```bash
npm run build
```

The output will be generated inside the `dist/` directory:
* Static assets and React frontend: `dist/`
* Bundled server: `dist/server.cjs`

To run the production build locally:
```bash
npm start
```

---

## 🌐 Deployment Guidelines

### Option A: Monolithic Host (Render / Railway) — *Simplest*
Since SANKALP is built as a unified full-stack App (Express serving Vite static assets), you can host it as a single web service:
1. Connect your repository to **Render** or **Railway**.
2. Configure build settings:
   * **Build Command**: `npm run build`
   * **Start Command**: `npm start`
3. Add your environment variables (`GEMINI_API_KEY` and `NODE_ENV=production`) in their settings panel.

### Option B: Netlify (Static Frontend) + External Backend Proxy
To host the frontend on Netlify while routing APIs to an external Node.js server:
1. Deploy the Express server backend to Render/Railway.
2. In your local codebase, create a `netlify.toml` in the root folder:
   ```toml
   [[redirects]]
     from = "/api/*"
     to = "https://your-backend-url.com/api/:splat"
     status = 200
     force = true

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```
3. Connect the repo to Netlify, set **Publish Directory** to `dist`, and set **Build Command** to `npx vite build`.
