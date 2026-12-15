# Web Technology Lab – Experiments 8 to 12

This repository contains five separate Express.js laboratory experiments:

1. **Experiment 8:** Authentication API using Express, MongoDB and bcrypt.
2. **Experiment 9:** Passport.js Local Strategy authentication with sessions.
3. **Experiment 10:** Role-based access control using Passport and middleware.
4. **Experiment 11:** Traditional server-side session management.
5. **Experiment 12:** JWT authentication and protected routes.

## Requirements

- Node.js and npm
- MongoDB running locally for Experiments 8, 9 and 10

## Running an experiment

Open a terminal in the experiment's folder, then run:

```bash
npm install
npm start
```

For Experiments 8, 9 and 10, make sure MongoDB is running locally.

## Notes

- Each experiment has its own `package.json` and dependencies.
- Experiments 9 and 10 use cookie-based sessions. For production, use a persistent session store and a strong `SESSION_SECRET`.
- Experiment 10's public registration endpoint intentionally assigns the `user` role. Create/administer an admin account through a trusted, private setup process; do not allow public users to choose their own role.
- Experiment 11 uses the requested demonstration credentials `admin` / `1234`. This is for classroom demonstration only.
- Experiment 12 stores users in an in-memory array, as in the original experiment. Registered users are lost when the server restarts. Set a strong `JWT_SECRET` outside the source code for real deployments.
- The fallback secrets in the code are development placeholders and must be replaced for real deployments.
