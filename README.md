# ANOKHI — Dynamic Demo Site

A women's clothing brand demo site where every section (hero text, products,
photos, philosophy copy, testimonials) is editable from a built-in admin
dashboard — no code changes needed to update content.

## What's inside

- **Public site** (`/`) — the storefront. Loads all content from `/api/site`.
- **Admin dashboard** (`/admin`) — login-protected page to edit every section
  and upload images. Click **Save All Changes** to publish.
- **Backend** — Node.js + Express. Content is stored in `data.json` on disk
  (no database setup required for this demo).

## Running it

```bash
npm install
npm start
```

Then open:
- Public site: **http://localhost:3000**
- Admin dashboard: **http://localhost:3000/admin**

### Default admin login
- Username: `admin`
- Password: `anokhi123`

You can override these before starting the server:

```bash
ADMIN_USERNAME=youruser ADMIN_PASSWORD=yourpassword JWT_SECRET=some-long-random-string npm start
```

**Change the default password before showing this to a client or putting it
anywhere public** — it's set to something easy to type for a demo, not for
production use.

## What the admin can edit

- **Hero** — eyebrow tag, headline, paragraph, button labels, hero image
- **Ticker Tags** — the scrolling word strip (add/remove/reorder by editing)
- **Products** — name, fabric code, price, image (upload or paste a URL),
  and whether it's the large "featured" card
- **Philosophy** — heading, paragraphs, stats, image
- **Lookbook** — photos and captions
- **Testimonials** — quote and name
- **Newsletter** and **Footer** text

Images can either be uploaded directly (stored in `public/uploads/`) or set
by pasting an image URL — both work in the same field.

## How content is stored

All editable content lives in `data.json` at the project root. The admin
dashboard reads it via `GET /api/site` and writes it back via
`PUT /api/site` (this route requires a valid login token). There's no
database — this keeps the demo simple to run anywhere. If you want to move
this to Welco's stack later, `data.json` maps cleanly onto a `site_content`
table in Supabase, keyed by hotel/brand the same way Welco's hotel_code
pattern works.

## Notes on moving this toward production

- Swap the JSON-file storage for a real database (Supabase, same as Welco)
  once more than one admin might edit at the same time.
- Move the admin password into an environment variable / secrets manager
  and rotate it.
- Add HTTPS (this demo assumes local/plain HTTP).
- The newsletter form on the public site is currently cosmetic — it doesn't
  send or store anything. Wire it to an email service if you want it live.
