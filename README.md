# Threadly

Threadly is a full-stack chat app. Sign in, add friends, and talk in a private chat or a group channel. Messages and typing indicators go over Socket.IO. Images upload to Cloudinary.

## Stack

- React, Redux Toolkit, and Tailwind in `client/`
- NestJS, JWT, and Socket.IO in `server/`
- PostgreSQL with Sequelize

## Local setup

PostgreSQL needs to be running, with a database that matches `DB_NAME`.

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env` and set `JWT_SECRET` to a long random string. Set the `DB_*` values to your local Postgres user, password, and database. Leave `DB_SSL=false` for a local server. `DB_SYNC=true` creates the tables on startup. Turn it off after the schema exists.

In `client/.env`, set `REACT_APP_CLOUD_NAME` and `REACT_APP_UPLOAD_PRESET` if you want image uploads. `REACT_APP_API_BASE_URL` should be the API origin, usually `http://localhost:5001`.

Install and run the API:

```bash
cd server
npm install
npm run start:dev
```

The API listens on `PORT`, which defaults to 5001.

In a second terminal:

```bash
cd client
npm install
npm start
```

The React app opens on `http://localhost:3000`. `CLIENT_BASE_URL` must be that origin, because the API only allows that origin for HTTP and Socket.IO.

## Tests

From `server/`:

```bash
npm test
```

The suite checks that one user cannot update another, that user search does not request the password column, and that a socket message is sent only to its channel room.
