# DocShare Frontend

Frontend React application for DocShare - Document sharing platform with credit-based system.

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router v6
- TanStack Query (React Query)
- Zustand (State Management)
- Axios

## Prerequisites

- Node.js 18+
- npm or yarn
- Spring Boot backend running on `http://localhost:8080`

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file in the root directory:

```
VITE_API_URL=http://localhost:8080/api
```

## Development

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Build

```bash
npm run build
```

## Features

### User Features
- Authentication (Login/Register)
- Browse and search documents
- Upload documents
- Download documents (requires credits)
- Library management
- Wallet and credits system
- Transaction history
- Report documents

### Admin Features
- User management
- Document approval/rejection
- Report management
- Platform statistics

## Project Structure

```
src/
├── api/              # API client functions
├── auth/             # Authentication components
├── components/       # Reusable UI components
├── pages/            # Page components
├── store/            # Zustand stores
├── types/            # TypeScript types
└── App.tsx           # Main application component
```

## API Integration

The frontend consumes the following Spring Boot endpoints:

- `/api/auth/*` - Authentication
- `/api/users/*` - User management
- `/api/documents/*` - Document operations
- `/api/library/*` - User library
- `/api/wallet/*` - Wallet operations
- `/api/transactions/*` - Transaction history
- `/api/reports/*` - Report management
- `/api/admin/*` - Admin operations

## Authentication

JWT-based authentication with Bearer token stored in localStorage.

## Routes

- `/login` - Login page
- `/register` - Registration page
- `/dashboard` - Main dashboard (protected)
- `/upload` - Upload document (protected)
- `/library` - User library (protected)
- `/wallet` - Wallet management (protected)
- `/reports` - User reports (protected)
- `/admin` - Admin panel (protected, admin only)
# DocShare
# DocShare
# DocShare
