# Law Firm AI Assistant - Frontend

A modern React + TypeScript + Vite frontend application for the Law Firm AI Assistant.

## Project Overview

**Firebase Project ID:** `laww-aecab`

### Technology Stack

- **React 19** - Latest React with modern features
- **TypeScript 5.7** - Type-safe development
- **Vite 6** - Lightning-fast build tool
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **React Router DOM 7** - Client-side routing
- **Firebase SDK 11** - Backend services (Auth, Firestore)

## Project Structure

```
laww-1/
├── src/
│   ├── components/     # Reusable React components
│   ├── pages/          # Page-level components
│   ├── hooks/          # Custom React hooks
│   ├── config/         # Configuration files (Firebase, etc.)
│   ├── App.tsx         # Root application component
│   ├── main.tsx        # Application entry point
│   ├── index.css       # Global styles with Tailwind
│   └── vite-env.d.ts   # TypeScript environment definitions
├── index.html          # HTML entry point
├── vite.config.ts      # Vite configuration
├── tailwind.config.ts  # Tailwind CSS configuration
├── tsconfig.json       # TypeScript configuration
└── package.json        # Project dependencies
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Firebase project credentials

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

3. Edit `.env` and add your Firebase configuration:
```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=laww-aecab.firebaseapp.com
VITE_FIREBASE_STORAGE_BUCKET=laww-aecab.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
VITE_FIREBASE_APP_ID=your_app_id_here
```

### Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## GGG-6 Acceptance Criteria

- [x] Vite project created with React 19, TypeScript
- [x] Tailwind CSS configured and working
- [x] Firebase SDK installed (@firebase/app, @firebase/auth, @firebase/firestore)
- [x] Project structure created: src/components/, src/pages/, src/hooks/
- [x] Configuration files: tailwind.config.ts, vite.config.ts, tsconfig.json
- [x] Dev server runs without errors (npm run dev)

## Next Steps

### GGG-7: Authentication Components (Morgan)
- User authentication UI
- Login/Signup forms
- Protected routes
- Auth state management

### GGG-8: Case Dashboard
- Case listing interface
- Case details view
- Case management features

### GGG-9: n8n Integration (Riley)
- Workflow integration
- AI assistant connectivity
- Backend communication

## Firebase Configuration

Firebase is configured in `src/config/firebase.ts` with:
- **Authentication** - Firebase Auth
- **Database** - Cloud Firestore
- **Project ID** - laww-aecab

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Contributing

This project follows the structure defined in GGG-6. Additional features will be added in subsequent tasks.
