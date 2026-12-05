# Prompts.md

AI prompts used while building this authentication system (Sprint 14), in order.

### Prompt 1
**Task:** Plan the project structure

**Prompt:** "My brief asks for a full-stack auth app: a Next.js 14 + TypeScript frontend with login, register, dashboard and profile pages, and an Express + MongoDB backend with JWT. The structure is given as frontend/ and backend/ folders with files like components/Navbar.tsx, components/ProtectedRoute.tsx, lib/auth.ts, routes/auth.js, middleware/auth.js and models/User.js. How should I split the work between the two sides?"

**AI Response Summary:** Suggested keeping all API calls in the frontend's lib/auth.ts, storing the JWT in localStorage, guarding pages with a ProtectedRoute client component, and keeping the backend routes thin with a separate auth middleware and a cached Mongoose connection so it also works as a serverless function.

**What I Changed:** I followed that split exactly as the brief's structure requires and wrote each file in a simple style I can explain.

### Prompt 2
**Task:** Password hashing and the register endpoint

**Prompt:** "How do I register a user safely in Express with Mongoose and bcryptjs? I need to check if the email already exists and return the error 'An account with this email already exists', hash the password, and respond 201 with a message and the user's id, name and email."

**AI Response Summary:** Showed the flow: findOne by lowercased email, return 400 with the exact message if found, bcrypt.genSalt(10) + bcrypt.hash, save the user, and shape the 201 response without the password field.

**What I Changed:** Used the flow as shown and made sure the password hash is never included in any response.

### Prompt 3
**Task:** Login endpoint and JWT

**Prompt:** "For login I need to compare the submitted password with the stored bcrypt hash and return 'Invalid email or password' for both a missing user and a wrong password. On success I return a signed JWT. How should the token payload and expiry look?"

**AI Response Summary:** Recommended returning the same error message in both failure cases, signing a token with only the user id in the payload, and setting an expiry of 7 days with jsonwebtoken.

**What I Changed:** Implemented it that way and kept the response shape exactly as the brief shows (message, token, user).

### Prompt 4
**Task:** Auth middleware for protected routes

**Prompt:** "How do I write Express middleware that reads the Authorization: Bearer token, verifies it with the JWT secret, attaches the user id to the request, and returns 401 when the token is missing or invalid?"

**AI Response Summary:** Gave a small middleware using jwt.verify inside try/catch, setting req.userId from the decoded payload and calling next() only on success.

**What I Changed:** Used it for the /me and /profile routes only; register and login stay public.

### Prompt 5
**Task:** Frontend validation rules for registration

**Prompt:** "The register form must validate: a valid email format, a password of at least 8 characters with at least one number and one special character, and a confirm password that matches. How do I write these checks in a React form and show one error message at a time?"

**AI Response Summary:** Suggested a small validateForm function returning the first error string (empty string when valid), using a simple email regex and character-class tests for the password rules.

**What I Changed:** Kept the checks in plain if statements so I can explain each rule, and showed the returned message in a red box above the form.

### Prompt 6
**Task:** Deploying the Express backend on Vercel

**Prompt:** "My Express backend needs to run on Vercel as a serverless function while still running locally with node server.js. The app is in src/app.js and the local entry is src/server.js. How do I structure the Vercel entry and rewrites, and how do I avoid opening a new MongoDB connection on every request?"

**AI Response Summary:** Recommended exporting the Express app without listening, adding api/index.js that re-exports it, a vercel.json rewrite of all paths to that file, and a cached connection flag in the db helper.

**What I Changed:** Set it up exactly like that; server.js only listens, and a small middleware in app.js awaits the cached database connection before the routes run.

## Sprint 15 — Tasks CRUD, Ownership and Stripe Checkout

### Prompt 7
**Task:** Add a Tasks resource to the Express backend with JWT protection and ownership validation.
**Prompt:** "Create a Task model with title, description, status and authorId. Add POST, GET, PUT and DELETE endpoints under /api/tasks. A user should only be able to read, update or delete their own tasks — if a task belongs to another user, reject the request with 403 Forbidden."
**AI Response Summary:** Created the Task model and a tasks router with a shared loadOwnTask helper that returns 404 for missing/invalid ids and 403 when authorId does not match the user id from the JWT.
**What I Changed:** Kept the code in the same simple style as the auth routes, with plain functions and short comments.

### Prompt 8
**Task:** Build the tasks page in the Next.js frontend.
**Prompt:** "Create a protected My Tasks page that loads the user's tasks, has an add-task form that updates the list without a refresh, an edit modal pre-filled with the task data, and a delete button that removes the task from the screen immediately (optimistic UI) and restores it if the API call fails."
**AI Response Summary:** Built the tasks page with local state updates for create/edit, an edit modal, and optimistic delete with rollback on error.
**What I Changed:** Matched the page design with the existing dashboard cards and buttons.

### Prompt 9
**Task:** Add a Stripe test-mode upgrade flow.
**Prompt:** "Add an Upgrade to Pro button. The backend should create a Stripe Checkout Session with the secret key (server side only) and return the hosted payment URL. After payment, a confirm endpoint should retrieve the session, check it is paid, and update the user's plan to Pro in the database."
**AI Response Summary:** Added payments routes (create-checkout-session and confirm), a plan field on the User model, the upgrade button on the dashboard, and a payment-success page that calls the confirm endpoint.
**What I Changed:** Used a fixed $9 Pro plan price with price_data so no Stripe product setup is needed, and verified the session's userId metadata before upgrading.

## Sprint 16 — AI Injection and Polish

### Prompt 10
**Task:** Add a backend AI route that summarizes a task using the Gemini API.
**Prompt:** "Create a protected POST /api/ai/summarize route. It should accept a text field, return 400 with a JSON message when the text is missing or empty, call the Gemini API with the key stored in a server environment variable, and return the summary as structured JSON. The key must never reach the frontend."
**AI Response Summary:** Added the AI route with input validation, a server-side Gemini call, and JSON responses for success and every failure case.
**What I Changed:** Kept the error messages in the same simple style as the other routes and used the flash-lite model that worked in my earlier testing.

### Prompt 11
**Task:** Polish the mobile experience.
**Prompt:** "Make the navbar responsive: on mobile show a hamburger button that opens a menu with the same links, and keep the inline links on larger screens. Also check that cards and forms do not overflow on small screens."
**AI Response Summary:** Rebuilt the navbar with a hamburger toggle for mobile and a dropdown panel, keeping the desktop layout unchanged.
**What I Changed:** Made the task-card buttons wrap on small screens so nothing overflows.

### Prompt 12
**Task:** Add toast notifications and skeleton loaders.
**Prompt:** "Integrate the sonner toast library: show success toasts when a task is created, updated or deleted, and error toasts on failures. Replace the plain Loading text on the tasks page and dashboard with skeleton cards using animate-pulse."
**AI Response Summary:** Added the Toaster to the root layout, toast calls in the task actions, and skeleton placeholders on both pages.
**What I Changed:** Kept the inline error messages as a backup alongside the toasts.

## Sprint 17 — Deployment and Go Live

### Prompt 13
**Task:** Prepare the Express backend for deployment on Render.
**Prompt:** "The backend needs a start script of node server.js for the cloud host, but my server file is inside src. Add a small entry file at the backend root that starts the real server, and update the start script."
**AI Response Summary:** Added a root server.js that loads src/server.js and set the package.json start script to "node server.js".
**What I Changed:** Nothing else in the server code was touched.

### Prompt 14
**Task:** Harden CORS for production.
**Prompt:** "Change the Express CORS setup from allowing every origin to only accepting requests from my live frontend URL. Localhost should be rejected."
**AI Response Summary:** Replaced cors() with cors({ origin: FRONTEND_URL }), where FRONTEND_URL comes from an environment variable with the live Vercel frontend as the default.
**What I Changed:** Verified the API still answers non-browser requests and the frontend origin is accepted.
