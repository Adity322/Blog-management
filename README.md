# Blog Management

A full-stack blogging platform. Anyone can read posts; registered users can write, edit and delete **their own** posts. Built with a Next.js frontend, an Express REST API and a MySQL database, with images stored on Cloudinary.

- **Live site**: https://blog-management-dun.vercel.app
- **API**: https://blog-management-ppnv.onrender.com/api/health
- **Reference video**: [Watch on Google Drive](https://drive.google.com/file/d/185goENDXXvBLy6K0L3EB7ogRfRPa9IHZ/view)
## Features

**For readers (no account needed)**
- Animated-free, fast landing page with the latest story, freshly written posts and a top-4 preview of all stories.
- Public `/stories` page that loads 10 posts at a time and fetches the next 10 as you scroll.
- Full post pages with cover image, author, publish date and formatted body.

**For registered users**
- Register and log in (session kept in a secure, `httpOnly` cookie).
- Write posts with a rich-text editor (bold, italic, headings, lists, quotes, links, code) and a required cover image with live preview.
- Edit and delete **only your own** posts, enforced on the server.
- "My posts" dashboard and a `/read` page showing other authors' posts with the same scroll-to-load behaviour.

**General**
- Client-side and server-side validation with clear, field-level error messages.
- Image upload with type and size checks; images are stored on Cloudinary and removed from Cloudinary when a post is deleted or its image is replaced.
- Post bodies are sanitised on the server before they are saved.

---

## How the assignment requirements are met

| Requirement | Where it is implemented |
|---|---|
| Add new blog posts | `POST /api/blogs`, form at `/blogs/new` |
| Edit existing posts | `PUT /api/blogs/:id`, form at `/blogs/[id]/edit` |
| Delete posts | `DELETE /api/blogs/:id`, delete dialog on the post page and dashboard |
| Display all posts on the homepage | Landing page (`/`) shows the latest posts; the full list is at `/stories` and `/read` |
| View individual post details | `/blogs/[id]` |
| Title, description, image, publish date | `blogs` table columns `title`, `description` (rich text), `image` (Cloudinary URL), `publish_date` (set by the server on creation) |
| Image upload | `multer` (memory storage) → Cloudinary; JPG/PNG/WEBP up to 10 MB |
| Form validation | Same rules in the browser (`BlogForm`, `AuthForm`) and on the server (`blogController`, `authController`) |
| Next.js frontend | `client/` (Next.js App Router, TypeScript, Tailwind CSS) |
| Node.js + Express backend | `server/` (Express 5, TypeScript) |
| MySQL database (mandatory) | `mysql2` with raw SQL; schema in `server/schema.sql` |
| REST APIs for blog operations | See [API reference](#api-reference) |
| Frontend connected to backend | Next.js proxies `/api/*` to Express; see [Architecture](#architecture) |
| CRUD reflected in MySQL | Every create, update and delete runs SQL against the `blogs` table |

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Tiptap (rich-text editor) |
| Backend | Node.js, Express 5, TypeScript |
| Database | MySQL (accessed with `mysql2`, raw SQL, no ORM) |
| Auth | JSON Web Tokens in an `httpOnly` cookie, passwords hashed with `bcryptjs` |
| Uploads | `multer` (in-memory) → Cloudinary |
| Sanitising | `sanitize-html` (post bodies) |


## Project structure

```
Blog-management/
├── package.json                 Root scripts: one command to run both apps
├── README.md
├── .gitignore                   Single ignore file for the whole repo
│
├── server/                      Express + TypeScript REST API
│   ├── package.json
│   ├── tsconfig.json
│   ├── schema.sql               Creates the database and both tables
│   ├── .env.example             Template for server/.env
│   └── src/
│       ├── index.ts             App setup: CORS, cookies, routes, error handler
│       ├── config/
│       │   ├── db.ts            MySQL connection pool
│       │   └── cloudinary.ts    Cloudinary client
│       ├── middleware/
│       │   ├── auth.ts          requireAuth: verifies the JWT cookie
│       │   └── upload.ts        multer: memory storage, type and size limits
│       ├── controllers/
│       │   ├── authController.ts    register, login, logout, me
│       │   └── blogController.ts    list, get, create, update, delete
│       ├── routes/
│       │   ├── authRoutes.ts
│       │   └── blogRoutes.ts
│       └── utils/
│           └── sanitize.ts      Cleans post HTML before saving
│
└── client/                      Next.js + TypeScript + Tailwind frontend
    ├── package.json
    ├── next.config.ts           Cloudinary image domain + /api proxy rewrite
    ├── postcss.config.mjs       Tailwind CSS plugin
    ├── tsconfig.json
    ├── .env.local.example       Template for client/.env.local
    ├── public/
    │   └── reader.jpg           Landing-page and auth-page photo
    └── src/
        ├── app/                 Routes (see "Frontend pages")
        │   ├── layout.tsx       Root layout, providers, fonts
        │   ├── globals.css      Design tokens (colours, fonts) and prose styles
        │   ├── page.tsx         Landing page
        │   ├── stories/         Public list with scroll-to-load
        │   ├── read/            Logged-in list (other authors) with scroll-to-load
        │   ├── login/  register/
        │   ├── dashboard/       "My posts"
        │   └── blogs/
        │       ├── new/         Write a post
        │       └── [id]/        Post page, and edit/ for editing
        ├── components/
        │   ├── AppShell.tsx         Navbar layout for visitors, sidebar for members
        │   ├── Navbar.tsx  Sidebar.tsx  Footer.tsx
        │   ├── AuthForm.tsx         Shared login/register form
        │   ├── BlogCard.tsx         Post card used in every list
        │   ├── BlogForm.tsx         Create/edit form with validation
        │   ├── RichTextEditor.tsx   Tiptap editor and toolbar
        │   ├── CoverImageField.tsx  Image picker with preview
        │   ├── InfiniteBlogList.tsx Scroll-to-load list (10 per page)
        │   ├── MoreBlogsButton.tsx  Routes to /read or /stories by login state
        │   ├── OwnerActions.tsx     Edit/Delete buttons, shown to the author only
        │   ├── DeleteDialog.tsx  BackLink.tsx
        ├── context/
        │   ├── AuthContext.tsx      Current user, login, register, logout
        │   └── ToastContext.tsx     Success/error toasts
        ├── lib/
        │   ├── api.ts               Server-side data fetching
        │   ├── format.ts            Date formatting
        │   └── html.ts              Strip/convert post HTML
        └── types/blog.ts            Blog and page types
```

---

## Getting started (local setup)

### Prerequisites

| Tool | Version |
|---|---|
| Node.js | 20.9 or newer (developed on Node 22) |
| npm | comes with Node |
| MySQL | 8.0 or newer, running locally |
| Cloudinary account | free tier is enough |

### 1. Clone and install

```bash
git clone https://github.com/Adity322/Blog-management.git
cd Blog-management

npm install            # root: installs the tool that runs both apps together
npm run install:all    # installs server/ and client/ dependencies
```

### 2. Create the database

Make sure MySQL is running, then load the schema (it creates the `blog_app` database and both tables):

```bash
mysql -u root -p < server/schema.sql
```

(On a fresh Homebrew install with no root password, use `mysql -u root < server/schema.sql`.)

Check it worked:

```bash
mysql -u root -p -e "USE blog_app; SHOW TABLES;"
```

You should see `blogs` and `users`.

### 3. Get Cloudinary keys

Create a free account at cloudinary.com. On the dashboard copy the **Cloud name**, **API key** and **API secret**.

### 4. Configure the environment files

```bash
cp server/.env.example server/.env
cp client/.env.local.example client/.env.local
```

Edit `server/.env`:

- `DB_PASSWORD`: your MySQL password
- `CLOUDINARY_*`: the three values from step 3
- `JWT_SECRET`: a long random string. Generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`client/.env.local` only needs `API_URL=http://localhost:5001` and normally does not need changes. See [Environment variables](#environment-variables) for every setting.

### 5. Run the app

```bash
npm run dev
```

This starts both apps in one terminal:

| App | URL |
|---|---|
| Frontend | http://localhost:3000 |
| API | http://localhost:5001 |
| API health check | http://localhost:5001/api/health → `{"status":"ok","database":"connected"}` |

Open http://localhost:3000, register an account, and write your first post.

> **macOS note:** port 5000 is used by the AirPlay Receiver, which is why this project uses **5001** for the API.

---

## Environment variables

Real `.env` files are git-ignored. Only the `*.example` templates are committed.

### `server/.env`

| Variable | Required | Example | Purpose |
|---|---|---|---|
| `PORT` | no (default `5001`) | `5001` | Port the API listens on. Hosts like Render set this for you |
| `CLIENT_URL` | yes | `http://localhost:3000` | Allowed CORS origin (the frontend URL) |
| `JWT_SECRET` | **yes** | _64+ random chars_ | Signs login tokens. The server refuses to start without it |
| `DB_HOST` | yes | `localhost` | MySQL host |
| `DB_USER` | yes | `root` | MySQL user |
| `DB_PASSWORD` | yes | | MySQL password |
| `DB_NAME` | yes | `blog_app` | Database name |
| `CLOUDINARY_CLOUD_NAME` | yes | | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | yes | | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | yes | | Cloudinary API secret (never expose) |
| `NODE_ENV` | production only | `production` | Makes the login cookie `Secure` (HTTPS only) |

### `client/.env.local`

| Variable | Required | Example | Purpose |
|---|---|---|---|
| `API_URL` | yes | `http://localhost:5001` | Where Next.js forwards `/api/*` and fetches data on the server. No trailing slash |

> The browser never sees `API_URL` or any secret. Nothing in the client uses a `NEXT_PUBLIC_` variable. Next.js reads `API_URL` when it builds the proxy rewrite, so set it **before** building or deploying.


## API reference

Base URL: `http://localhost:5001` locally. The frontend calls the same paths through its own origin (`/api/...`).

Request bodies are JSON for auth routes and `multipart/form-data` for creating or editing posts. Authenticated routes need the `token` cookie that login and registration set.

### Health

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | no | Checks the server and the database connection |

### Auth

| Method | Route | Auth | Body | Success |
|---|---|---|---|---|
| POST | `/api/auth/register` | no | `{ name, email, password }` | `201` `{ id, name, email }` + sets cookie |
| POST | `/api/auth/login` | no | `{ email, password }` | `200` `{ id, name, email }` + sets cookie |
| POST | `/api/auth/logout` | no | none | `200` `{ message }` + clears cookie |
| GET | `/api/auth/me` | yes | none | `200` `{ id, name, email }` |

### Blogs

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/blogs` | no | Paginated list, newest first (see below) |
| GET | `/api/blogs/mine` | yes | The logged-in user's own posts |
| GET | `/api/blogs/:id` | no | One post, including `author_name` |
| POST | `/api/blogs` | yes | Create a post. Fields: `title`, `description`, `image` (file). `publish_date` is set automatically |
| PUT | `/api/blogs/:id` | yes, **owner only** | Update a post. `image` is optional (keeps the current one if omitted) |
| DELETE | `/api/blogs/:id` | yes, **owner only** | Delete the post and its Cloudinary image |

**`GET /api/blogs` query parameters**

| Parameter | Default | Description |
|---|---|---|
| `limit` | `10` | Posts per page, 1 to 50 |
| `cursor` | none | `nextCursor` from the previous response. Omit for the first page |
| `exclude_user` | none | Hide posts by this user id (used by the logged-in "Read articles" page) |

---

## Frontend pages

| Route | Access | Description |
|---|---|---|
| `/` | public | Landing page: hero, latest story, freshly written, top-4 "All stories" and a **More blogs** button |
| `/stories` | public | All posts, 10 at a time with scroll-to-load. The target of **More blogs** for visitors |
| `/read` | logged in | Posts from other authors with scroll-to-load. The target of **More blogs** for members |
| `/blogs/[id]` | public | Full post. The author also sees Edit and Delete |
| `/login`, `/register` | public | Authentication |
| `/dashboard` | logged in | The user's own posts with Edit and Delete |
| `/blogs/new` | logged in | Write a post |
| `/blogs/[id]/edit` | logged in, owner | Edit a post |
| `/blogs` | public | Redirects to `/` |

Logged-out users who open a protected page are redirected to `/login`. The API enforces the same rules, so hiding a page is only a convenience.

---

## Authentication and security

- **Passwords** are hashed with bcrypt and never returned by any endpoint.
- **Sessions** use a JWT (7-day expiry) stored in an `httpOnly` cookie, so page scripts cannot read it. The cookie is `SameSite=Lax`, and `Secure` when `NODE_ENV=production`.
- **Ownership** is enforced in the API: the post author always comes from the verified token, never from the request body, and edit/delete return `403` for anyone else.
- **Same-origin API:** the browser talks only to the Next.js origin, which proxies to Express.
- **Login errors** are generic ("Invalid email or password") so the API does not reveal which emails exist.
- **Post bodies** are sanitised with `sanitize-html` using an allow-list of tags (paragraphs, headings, lists, quotes, code, links). Links get `rel="noopener noreferrer nofollow"`.
- **Uploads** are limited to JPG, PNG and WEBP up to 10 MB and are checked by the server, not just the browser.
- **SQL** always uses parameterised queries.
- **Secrets** live only in `.env` files that are git-ignored.

## Pagination and performance

The lists use **keyset (cursor) pagination** rather than `OFFSET`:

- Posts are ordered by `id DESC`, and each request asks for rows with `id < cursor`, so the database reads the primary key from the newest row and stops after `limit` rows.
- The cost of a page stays flat no matter how deep the reader scrolls, and new posts arriving mid-scroll never cause duplicates or skipped posts.
- The server fetches `limit + 1` rows to know whether another page exists, which avoids a separate `COUNT` query.
- The list query uses `STRAIGHT_JOIN` so MySQL always reads `blogs` first by primary key. In a test with 50,000 posts, letting the planner choose took about 111 ms for the first page, while the forced order took about 0.5 ms.
- The landing page requests only the 4 newest posts; the post page requests only a handful of suggestions.

On the frontend, `InfiniteBlogList` uses an `IntersectionObserver` to request the next page about 400px before the reader reaches the bottom. It shows a loading message, a "Try again" button if a request fails, and an end-of-list message.

---