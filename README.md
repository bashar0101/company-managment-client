# Company Management Client

Frontend application for the Company Management system, built with React, Vite, and modern CSS.

## 🌟 Key Features

- **Multi-language Support**: Fully localized in **English**, **Arabic**, and **Turkish**.
- **RTL (Right-to-Left)**: Dynamic layout support for Arabic, with automatic direction switching.
- **Dynamic Dashboard**: Personalized view for Managers and Employees.
- **Join/Search System**: Explore companies, send join requests, or join via invite codes.
- **Financial Visualizations**: Track department budgets, earnings, and expenses with a premium UI.
- **Responsive Design**: Mobile-friendly interface with glassmorphism aesthetics.

## 🛠️ Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router Dom
- **Internationalization**: i18next & react-i18next
- **Styling**: Vanilla CSS (Premium design system)
- **HTTP Client**: Axios

## ⚙️ Setup & Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```

3. **Build for Production**:
   ```bash
   npm run build
   ```

## 🌍 Localization

The application uses `i18next` for translations. Locale files are located in `src/locales/`.
- **English**: `en/translation.json`
- **Arabic**: `ar/translation.json` (Triggers RTL mode)
- **Turkish**: `tr/translation.json`

Directionality is handled via `document.documentElement.dir` which is updated automatically when the language changes.
