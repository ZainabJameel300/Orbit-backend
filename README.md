# Orbit Backend API

The Orbit backend is a REST API for the Orbit social media app. It handles authentication, user profiles, posts, comments, likes, bookmarks, follows, interest-based feeds, and admin statistics.

[Orbit frontend repository](https://github.com/ZainabJameel300/Orbit-frontend)

## Tech Stack

Node.js, Express, MongoDB, Mongoose, JSON Web Tokens (JWT), bcrypt, Nodemailer, Multer, Cloudinary, Morgan, CORS, dotenv, and express-rate-limit.

## Getting Started

Use Node.js 22.12 or later, npm, and a local MongoDB instance or MongoDB Atlas connection. Cloudinary credentials enable image uploads, and SMTP credentials enable password reset emails.

```bash
git clone https://github.com/ZainabJameel300/Orbit-backend.git
cd Orbit-backend
npm install
```

Create a `.env` file in the backend root and replace the example credentials with your own. Keep the file out of version control.

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/orbit
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
SMTP_FROM=your_verified_sender@example.com
```

Set `CLIENT_URL` to the URL where the frontend runs. The backend uses it for CORS and password reset links.

```bash
npm start
```

The API runs at `http://localhost:3000` by default. For a basic server check, open `http://localhost:3000/profile/test`.

## Authentication and Authorization

Sign in with `POST /auth/sign-in` to receive a JWT. Send the token with authenticated requests.

```http
Authorization: Bearer YOUR_TOKEN
```

The API checks ownership when users edit their profiles or modify their posts. Admin routes require the `admin` role. The password reset flow emails a token that expires after 15 minutes. A successful reset invalidates existing sessions, and both reset endpoints are rate-limited.

## Project Structure

| Path | Purpose |
| --- | --- |
| `server.js` | Configures Express, mounts routes, and starts the server |
| `config/` | MongoDB, Cloudinary, and SMTP configuration |
| `routes/` | Endpoint definitions and middleware |
| `controllers/` | Request handling and application logic |
| `middleware/` | Token verification, admin authorization, ID validation, rate limiting, and uploads |
| `models/` | Mongoose schemas and relationships |

## Database Models

| Model | Purpose and relationships |
| --- | --- |
| `User` | Account, password hash, role, profile details, and selected interests |
| `Post` | Post content, author, associated interest, and optional image |
| `Interest` | Named topic that users can select and posts can reference |
| `Comment` | Comment text linked to an author and a post |
| `Like` | Links a user to a liked post |
| `Bookmark` | Links a user to a saved post |
| `Following` | Links a user to another user they follow |

## API Endpoints

### Authentication

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/sign-up` | Public | Register an account |
| `POST` | `/auth/sign-in` | Public | Sign in and receive a JWT |
| `GET` | `/auth/me` | Signed-in users | Get the signed-in user |
| `POST` | `/auth/forgot-password` | Public | Request a password reset email |
| `POST` | `/auth/reset-password` | Public | Set a new password using a reset token |

### Posts and Interests

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/post` | Public | List or search posts |
| `POST` | `/post` | Signed-in users | Create a post |
| `GET` | `/post/for-you` | Signed-in users | List posts matching selected interests |
| `GET` | `/post/following` | Signed-in users | List posts from followed accounts |
| `GET` | `/post/my-posts` | Signed-in users | List your posts |
| `GET` | `/post/user/:userId` | Signed-in users | List posts by a user |
| `GET` | `/post/:postId` | Signed-in users | Get a post |
| `PUT` | `/post/:postId` | Post owner | Edit a post |
| `DELETE` | `/post/:postId` | Post owner | Delete a post |
| `GET` | `/post/intrests` | Signed-in users | List available interests |
| `POST` | `/post/intrests/create` | Admin only | Create an interest |

The API spells these paths `intrests`. On a fresh database, create interests as an admin to populate the frontend's interest picker. The feed endpoints support text search through the `content` query parameter.

### Profiles and Follows

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/profile` | Public | List profiles |
| `GET` | `/profile/:userId` | Public | Get a profile |
| `PUT` | `/profile/:userId` | Profile owner | Update profile details or selected interests |
| `POST` | `/profile/:userId/profile-image` | Profile owner | Upload a profile image |
| `POST` | `/profile/:userId/cover-image` | Profile owner | Upload a cover image |
| `POST` | `/profile/:userId/follow` | Signed-in users | Follow a user |
| `POST` | `/profile/:userId/unfollow` | Signed-in users | Unfollow a user |
| `GET` | `/profile/:userId/following` | Public | List the accounts a user follows |
| `GET` | `/profile/:userId/followers` | Public | List a user's followers |

For uploads, send `multipart/form-data` with the file field `image` for posts, `profileImage` for profile pictures, or `coverImage` for cover pictures.

### Comments

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/comment/my-comments` | Signed-in users | List your comments |
| `GET` | `/comment/:postId` | Signed-in users | List comments on a post |
| `POST` | `/comment/:postId` | Signed-in users | Add a comment |
| `DELETE` | `/comment/:commentId` | Comment owner | Delete a comment |

### Likes

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/like/:postId` | Public | Get likes on a post |
| `GET` | `/like/user/:userId` | Signed-in users | List a user's likes |
| `POST` | `/like/:postId` | Signed-in users | Like a post |
| `DELETE` | `/like/:postId` | Signed-in users | Remove your like |

### Bookmarks

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/bookmark` | Signed-in users | List your bookmarks |
| `GET` | `/bookmark/user/:userId` | Signed-in users | Get bookmarks by user ID |
| `POST` | `/bookmark/:postId` | Signed-in users | Bookmark a post |
| `DELETE` | `/bookmark/:postId` | Signed-in users | Remove a bookmark |

### Admin

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/admin/dashboard` | Admin only | Get user, post, and interest totals plus the five most recent posts |
| `GET` | `/admin/example` | Admin only | Check admin route access |

## Manual Testing

With the backend and frontend running, register an account, sign in, create a post, and verify that it appears in the feed. Then request a password reset and check that the emailed link opens the frontend reset page. Sign in with a regular account to verify that the admin dashboard is restricted.