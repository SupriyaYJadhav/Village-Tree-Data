# Village Tree Register (MERN + QR codes)

Store details of every tree in your village, give each tree a QR code, and let anyone
scan the QR code with a phone to see that tree's full details. The website also shows
the total tree count, with breakdowns by health and species.

## Stack
- **MongoDB** + **Express** + **Node** in `server/` (REST API)
- **React** (Vite) in `client/` (website, forms, QR generation, printable labels)

## Setup

### 1. Server
```bash
cd server
cp .env.example .env     # then edit ADMIN_KEY and MONGO_URI
npm install
npm run dev              # http://localhost:5000
```
You need MongoDB running locally, or use a free MongoDB Atlas URI in `MONGO_URI`.

### 2. Client
```bash
cd client
npm install
npm run dev              # http://localhost:5173
```

### 3. Use it
1. Open the site -> **Admin key** -> enter the `ADMIN_KEY` from `.env`.
2. **Add tree** -> fill in details. Each tree gets a code like `TREE-0001`.
3. Open a tree page to see/download its QR code, or use **Print QR codes** to print
   labels for all trees and attach them to the trees.
4. Scanning a QR opens `/tree/<id>` with all the details. Reading is public, so no login is needed to scan.

## API
| Method | Route | Purpose | Admin key |
|---|---|---|---|
| GET | `/api/trees` | List (`?search=`, `?health=`) | no |
| GET | `/api/trees/stats` | Total count + by species/health | no |
| GET | `/api/trees/:id` | One tree (`_id` or `TREE-0001`) | no |
| POST | `/api/trees` | Add tree | yes |
| PUT | `/api/trees/:id` | Update tree | yes |
| DELETE | `/api/trees/:id` | Delete tree | yes |

Write requests need the header `x-admin-key: <ADMIN_KEY>` (the React app sends it automatically).

## Important: QR codes and your website address
The QR code contains the **site address you were on when you generated it**.
If you print QR codes while on `localhost`, they will NOT work for villagers' phones.
Deploy first (e.g. client on Vercel/Netlify, server on Render/Railway, database on MongoDB Atlas),
then open the deployed site and print the QR codes from there.

For production, build the client with `VITE_API_URL=https://your-api-domain/api npm run build`,
and make sure unknown routes on the host fall back to `index.html` (needed for `/tree/<id>` links).

## Ideas for later
- Photo upload (Cloudinary / multer) instead of a photo URL
- Real user login (JWT) instead of one shared admin key
- Map view of all trees (Leaflet) using the saved latitude/longitude
- Export tree list to Excel/CSV
