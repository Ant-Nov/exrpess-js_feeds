**Live demo:** https://react-feeds.vercel.app/

> **Note:** the API is hosted on Render's free plan. The service goes to sleep after about 15 minutes without requests, so the first request after a pause (for example, signing up or logging in) can take up to a minute while the server wakes up. After that, responses are fast again. Please be patient on the first load.

# Feeds API

A backend for a simple social feed app, built as a learning project. Users can sign up, log in, and create, view, edit and delete their own posts with an image. The API is consumed by a React frontend (the live demo above).

The current implementation exposes a **GraphQL API**. The original **REST API** and **Socket.IO** code is kept in the repository for reference (see [Legacy code kept for reference](#legacy-code-kept-for-reference)).

## Tech stack

| Area | Technology |
|---|---|
| Language | TypeScript (strict mode) |
| Runtime | Node.js 24 (ES modules, runs `.ts` files directly) |
| Web framework | Express 5 |
| API | GraphQL via Apollo Server 5 (`@as-integrations/express5`), schemas merged with `@graphql-tools/merge` |
| Type generation | GraphQL Code Generator (`typescript`, `typescript-resolvers`) |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens (`jsonwebtoken`) |
| Password hashing | Argon2 (`argon2`) |
| Validation | Zod (GraphQL inputs), express-validator (legacy REST routes) |
| File uploads | Multer (images stored on local disk) |
| Security | Helmet, CORS |
| Real time (legacy) | Socket.IO |
| Testing | Vitest (with V8 coverage), Supertest, mongodb-memory-server |
| Dev tooling | TypeScript compiler (type checking), Nodemon |

Hosting: the API runs on Render, the database on MongoDB Atlas, and the frontend on Vercel.

## Features

- Sign up and log in with email and password (password hashed with Argon2)
- JWT-based authentication, with the token sent in the `Authorization: Bearer <token>` header
- Create, read, edit and delete posts, with pagination (2 posts per page)
- Image upload (JPEG, PNG, WebP, up to 5 MB) through a REST endpoint
- Users can only see and change their own posts
- A user status that can be read and edited
- Input validation and consistent GraphQL error formatting

## Project structure

```
app.ts                  Express app and middleware (no side effects, safe to import in tests)
server.ts               Entry point: DB connection, Apollo Server, app.listen
graphql/
  index.ts              Combines type definitions and resolvers
  base.type-defs.ts     Empty root Query and Mutation types
  type-defs/            GraphQL schemas (auth, post, user)
  resolvers/            Resolvers (auth, post, user)
  context.ts            Reads and verifies the JWT, puts userId into the context
  format-error.ts       Error formatting
  types.generated.ts    Types generated from the schema (do not edit by hand)
database/db.ts          MongoDB connection
models/                 Mongoose models (User, Post)
middleware/             CORS, image upload (Multer), REST auth check
controllers/upload.ts   Handler for the image upload endpoint
shared/env.ts           Reads environment variables
utils/                  Helpers (file removal, root directory, DNS fix, ...)
types/express.d.ts      Adds userId to the Express Request type
test/setup.ts           In-memory MongoDB setup for tests
images/                 Uploaded images (contents are git-ignored)
routes/, controllers/   Legacy REST code (see below)
utils/socket.ts         Legacy Socket.IO code (see below)
tsconfig.json           TypeScript settings
codegen.yml             GraphQL Code Generator settings
```

## TypeScript

Node.js 24 removes the types and runs the `.ts` files directly, so there is no build step. Node does **not** check the types, so run the check separately:

```bash
npx tsc --noEmit
```

The settings in [tsconfig.json](tsconfig.json) keep the code compatible with this:

- `erasableSyntaxOnly`: no syntax that needs compiling, such as `enum` or parameter properties
- `verbatimModuleSyntax`: types must be imported with `import type`
- `rewriteRelativeImportExtensions`: relative imports use the `.ts` extension

### GraphQL types

Resolver types in `graphql/types.generated.ts` are generated from the schemas. After changing a file in `graphql/type-defs/`, regenerate them:

```bash
npx graphql-codegen
```

The configuration is in [codegen.yml](codegen.yml).

## API overview

### GraphQL: `POST /graphql`

| Operation | Type | Auth | Description |
|---|---|---|---|
| `signup(name, email, password)` | Mutation | No | Create an account |
| `login(email, password)` | Mutation | No | Returns `token` and `userId` |
| `getPosts(page)` | Query | Yes | Current user's posts, paginated |
| `getPost(id)` | Query | Yes | A single post |
| `createPost(input)` | Mutation | Yes | Create a post |
| `editPost(id, input)` | Mutation | Yes | Edit your own post |
| `deletePost(id)` | Mutation | Yes | Delete your own post |
| `getUserStatus` | Query | Yes | Read your status |
| `editUserStatus(status)` | Mutation | Yes | Update your status |

### REST: `POST /upload-image`

Requires the `Authorization` header. Send `multipart/form-data` with a file in the field `image`. Returns the `imageUrl` to pass to `createPost` or `editPost`. Uploaded files are served from `/images/...`.

## Legacy code kept for reference

The project started as a REST API and was later migrated to GraphQL. The old implementation was intentionally **left in the repository as a reference for how a REST API is built** with Express:

- `routes/`: Express routers (`auth`, `feeds`, `user`)
- `controllers/`: REST controllers (`auth`, `feeds`, `user`)
- `utils/socket.ts`: Socket.IO setup for real-time updates

This code is **not active**. The routes and the socket initialisation are commented out in [app.ts](app.ts), so it is not used by the running application. Only `controllers/upload.ts` is still used, for the image upload endpoint.

## Known limitations

- **Token refresh and revocation are not implemented.** The JWT is a simple access token with a fixed lifetime (`JWT_EXPIRES_IN`, `1h` by default). There is no refresh-token flow, no token revocation and no logout on the server side. I am aware that a production application would need this. This project only shows a basic example of JWT authentication.
- **Uploaded images are not persistent on Render's free tier.** The filesystem is wiped on restart or redeploy. That is why `RESET_DB_ON_START` exists: it drops the database on startup so posts don't point to missing images. For real persistence, use object storage such as S3 or Cloudinary.
- The free Render instance sleeps when idle, so the first request after a pause can take about a minute.

## Getting started

### Requirements

- Node.js `^24.14.1`
- A MongoDB database (a free MongoDB Atlas cluster works)

### Install and run

```bash
npm install
npm run dev     # development, with nodemon
npm start       # production
```

### Environment variables

Create a `.env` file in the project root (it is git-ignored). On a hosting platform, set the same variables in its dashboard instead.

| Variable | Required | Description |
|---|---|---|
| `PORT` | Locally | Port to listen on. Hosting platforms like Render set it automatically |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_TOKEN_SECRET` | Yes | Secret used to sign JWTs. Use a long random string |
| `JWT_EXPIRES_IN` | No | Token lifetime, default `1h` |
| `CORS_ORIGIN` | Yes | Allowed frontend origin, **without a trailing slash** (e.g. `https://react-feeds.vercel.app`) |
| `RESET_DB_ON_START` | No | `true` drops the database on every start (see limitations) |

Example:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<database>
JWT_TOKEN_SECRET=change-me-to-a-long-random-string
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:5173
RESET_DB_ON_START=false
```

## Automated tests

The project includes tests for some key aspects, **just to show** how they can be tested. They are examples, not full coverage of the application.

| Test file | What it shows |
|---|---|
| [middleware/is-auth.test.ts](middleware/is-auth.test.ts) | Unit testing the REST auth middleware with mocks and spies |
| [models/user.test.ts](models/user.test.ts) | Mongoose model validation, default values and unique email |
| [routes/auth.test.ts](routes/auth.test.ts) | HTTP testing of the REST signup route with Supertest |
| [graphql/resolvers/auth.resolvers.test.ts](graphql/resolvers/auth.resolvers.test.ts) | Testing the GraphQL signup mutation with Apollo Server's `executeOperation` |

```bash
npm test         # Vitest with a coverage report (watch mode in an interactive terminal)
```

The tests in `routes/auth.test.ts` currently fail: the REST routes they call are commented out in [app.ts](app.ts).

Tests use an in-memory MongoDB (`mongodb-memory-server`), so your real database is not touched. The first run may take longer because it downloads a MongoDB binary.

## Testing the API without the frontend

Send a `POST` request to `/graphql` with a JSON body using Postman, Insomnia or curl:

```json
{ "query": "mutation { login(email: \"a@a.com\", password: \"12345678\") { token userId } }" }
```

Then add the returned token as the header `Authorization: Bearer <token>` for the protected operations.

## Deployment (Render)

1. Create a **Web Service** from the GitHub repository.
2. Build command: `npm install`. Start command: `npm start`.
3. Add the environment variables from the table above (set `NODE_VERSION` to `24`).
4. Deploy. The GraphQL endpoint is available at `/graphql`.
