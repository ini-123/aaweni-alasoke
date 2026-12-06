# Aweni Alasoke - backend (MongoDB + Cloudinary)

```
aweni-alasoke/
  frontend/   the website (admin UI goes in frontend/admin/)
  backend/    this server
```

## Run it
1. In `backend/`: `npm install express cors dotenv jsonwebtoken bcryptjs multer cloudinary mongoose helmet compression express-rate-limit`
2. Copy `.env.example` to `.env` and fill it in (`npm run secret` makes the JWT secret, `npm run hash` makes the password hash)
3. `npm run dev`, then open http://localhost:3000
4. Optional sample data: `npm run seed` (remove later with `npm run unseed`)

## Where do I edit what?
```
backend/
  server.js            starts everything (connect to MongoDB, listen)
  app.js               puts the middleware and routes together
  config/
    env.js             reads .env, checks it is complete and safe
    db.js              MongoDB connection
  models/              WHAT the data looks like (MongoDB schemas)
    Product.js  GalleryImage.js  Review.js  Settings.js
    base.js            fields shared by all (visible, order, isSeed)
  services/            WHAT the app does (the real logic)
    contentService.js  list / create / edit / delete / reorder products, gallery, reviews
    settingsService.js promo banner text + social links
    authService.js     check the admin login, make and check tokens
    cloudinaryService.js  upload / delete photos, make small + large copies
  routes/              WHICH URL calls WHICH service
    public.routes.js   what visitors can see
    auth.routes.js     admin login
    admin.routes.js    what only the owner can do
  middleware/          checks that run before a route
    auth.js            "is this the owner?"
    security.js        security headers, CORS, rate limits
    upload.js          accepts one photo (JPG/PNG/WEBP, max 8 MB)
    cache.js           caching rules
    errorHandler.js    turns errors into clean replies
  utils/               small helpers with no side effects
    validate.js        what each field may contain (add a field here)
    serialize.js       what a visitor is allowed to see of an item
    httpError.js  asyncHandler.js  ids.js  safeEqual.js
  scripts/             one-off commands: seed, unseed, hash-password
  seed/                the sample data
```

Quick guide: change what a field allows -> `utils/validate.js` (+ `models/`).
Change what happens when something is saved -> `services/`. Add a URL -> `routes/`.
Change security -> `middleware/security.js`. Change a setting from .env -> `config/env.js`.

## Endpoints
Public (visitors): visible items only
- GET /api/products, /api/gallery, /api/reviews
- GET /api/settings  -> promoText, instagramUrl, tiktokUrl
- GET /api/health

Admin (header `Authorization: Bearer <token>`)
- POST /api/admin/login  `{username, password}` -> `{token}`  (5 failed tries / 15 min per IP)
- GET  /api/admin/me
- GET  /api/admin/products | gallery | reviews  (everything, incl. hidden)
- POST /api/admin/products | gallery  (multipart form: `image` file + fields)
- POST /api/admin/reviews  (JSON)
- PUT  /api/admin/<name>/:id  (edit; send a new `image` to replace the photo)
- PUT  /api/admin/<name>/reorder  `{ids: [first, second, ...]}`
- DELETE /api/admin/<name>/:id  (also deletes the photo from Cloudinary)
- GET/PUT /api/admin/settings  (empty value clears a link)

## Fields (* required when creating)
- products: name*, price*, description, badge (sale / featured / empty), visible, order, image*
- gallery: caption, visible, order, image*
- reviews: name*, city, text*, visible, order

## Going live checklist
- `NODE_ENV=production`; `TRUST_PROXY=1` on hosts like Render/Railway
- `CORS_ORIGIN` only if the website is on a different address than this server
- Run `npm run unseed` to remove the sample items
- Set the env variables in the host's dashboard (never upload `.env`)
- In Atlas > Network Access, allow the host's IP; special characters in the DB password must be URL-encoded
- Images may only come from this site, Cloudinary, Unsplash and pravatar (`middleware/security.js`)
