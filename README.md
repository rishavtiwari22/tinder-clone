# Tinder Clone

A full-stack Tinder clone application built with React (frontend) and Node.js/Express (backend).

## Quick Start

### Install Dependencies for All Projects
```bash
npm run install:all
```

### Development Mode (Both Frontend & Backend)
```bash
npm run dev
```
This will start both the backend server and frontend development server concurrently.

### Production Mode
```bash
npm run build    # Build frontend for production
npm start        # Start both backend and frontend in production mode
```

## Available Scripts

- `npm run dev` - Run both frontend and backend in development mode
- `npm run dev:backend` - Run only the backend in development mode
- `npm run dev:frontend` - Run only the frontend in development mode
- `npm start` - Run both frontend and backend in production mode
- `npm run start:backend` - Run only the backend in production mode
- `npm run start:frontend` - Run only the frontend in production mode
- `npm run install:all` - Install dependencies for root, backend, and frontend
- `npm run build` - Build the frontend for production
- `npm run lint` - Run linting on the frontend
- `npm run clean` - Remove all node_modules directories
- `npm run reset` - Clean and reinstall all dependencies

## Project Structure

```
├── package.json          # Root package with scripts to manage both apps
├── frontend/             # React frontend application
│   ├── package.json
│   └── ...
└── backend/              # Node.js/Express backend application
    ├── package.json
    └── ...
```

## Development

1. Clone the repository
2. Run `npm run install:all` to install all dependencies
3. Set up your environment variables in the backend
4. Run `npm run dev` to start both applications
5. Frontend will be available at `http://localhost:5173`
6. Backend will be available at `http://localhost:3000`

## Technologies Used

### Frontend
- React 19
- Vite
- TailwindCSS
- Framer Motion
- React Router DOM
- Axios
- Lucide React Icons

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- Socket.io
- JWT Authentication
- Cloudinary (Image uploads)
- bcryptjs
