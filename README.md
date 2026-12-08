# FinalAWDF

A full-stack starter with a Vite frontend, Express API, and MongoDB connection through Mongoose.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB running locally, or a MongoDB Atlas cluster

## Setup

1. Install dependencies: `npm run install:all`
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `MONGODB_URI` in `backend/.env` (examples below).
4. Copy `frontend/.env.example` to `frontend/.env` if the API URL differs from the default.
5. Start the API with `npm run dev:backend` and the frontend in another terminal with `npm run dev:frontend`.
6. Open the URL Vite prints (normally http://localhost:5173).

### Local MongoDB

Start your local MongoDB service, then keep this URI in `backend/.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/finalawdf
```

MongoDB creates the `finalawdf` database when the app first writes data to it.

### MongoDB Atlas

Create a cluster and a database user in Atlas, allow your current IP in Network Access, and copy the driver's connection string. Put it in `backend/.env` and replace the placeholders with your database username, password, and database name:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/finalawdf?retryWrites=true&w=majority
```

If your password contains characters such as `@`, `:`, `/`, `#`, or `%`, URL-encode those characters before putting it in the URI. Keep credentials in `backend/.env`; never commit that file or put database credentials in frontend env variables.

The API listens on port 3000 by default and only starts after it connects to MongoDB. Check `http://localhost:3000/api/health` for API and database status.
