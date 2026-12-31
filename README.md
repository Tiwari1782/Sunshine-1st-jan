# Midnight Post

## Deploy (free)
1. Create a project at neon.tech and copy the connection string.
2. Push this folder to a new GitHub repo.
3. On vercel.com: Add New > Project > import the repo (Vite is detected).
4. Add environment variable DATABASE_URL = your Neon connection string, then Deploy.
5. Open the site, write the letter, Seal, Copy link, send.

The table is created automatically on first use.

## Test before sending
- "Preview the opening" plays the reveal without saving anything.
- To test the real countdown, temporarily change 2027-01-01T00:00:00 in src/App.jsx to a time
  two minutes from now, deploy, check, then change it back and create the real letter.
