# OmniLogistics Admin

> Admin dashboard for managing the OmniLogistics platform.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite)

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm 10+

### Installation

```bash
# From monorepo root
npm install

# Or specifically for admin
cd apps/admin
npm install
```

### Running

```bash
# Development server
npm run dev

# Production build
npm run build
npm run preview
```

## 📁 Project Structure

```
apps/admin/
├── index.html
├── app.js          # Main application logic
├── styles.css       # Styling
├── package.json
└── vite.config.js   # Vite configuration
```

## 🎯 Features

- **Dashboard Overview** - Platform statistics
- **Trip Management** - View and manage trips
- **User Management** - Manage passengers and drivers
- **Complaint Resolution** - Review and resolve complaints
- **Analytics** - Revenue and usage statistics

## 🔧 Configuration

### Environment Variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:3000
```

## 📡 API Integration

The admin dashboard connects to the API using `@omnilogistics/shared` types:

```javascript
import { API_ENDPOINTS } from '@omnilogistics/shared';

const response = await fetch(`${API_URL}${API_ENDPOINTS.TRIPS.BASE}`);
```

## 📦 Tech Stack

- **Framework**: React 19
- **Build Tool**: Vite 6
- **HTTP Client**: Axios
- **Types**: TypeScript via `@omnilogistics/shared`

## 🔐 Authentication

Admin routes require JWT authentication. Include the token in headers:

```javascript
const config = {
  headers: {
    Authorization: `Bearer ${token}`,
  },
};
```

## 🚢 Deployment

### Build

```bash
npm run build
```

Output is in the `dist/` directory.

### Deploy to Netlify/Vercel

```bash
# Netlify
netlify deploy --prod --dir=dist

# Vercel
vercel --prod
```

## 📝 Notes

This is a simple vanilla JS/React admin dashboard. For production use, consider upgrading to a full React framework like Next.js or Remix with proper routing and state management.
