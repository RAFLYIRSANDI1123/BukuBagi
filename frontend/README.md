# BukuBagi Frontend

Next.js frontend for the BukuBagi book-donation platform.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in development. The project is normally run on port 3001 locally when the Express backend occupies port 3000.

Set `API_BACKEND_URL` to the Express backend URL when running outside local development.

## Deploy on Vercel

Deploy the `frontend` directory as the Vercel project root.

Required environment variables:

```env
API_BACKEND_URL=https://your-express-backend.example.com
NEXT_PUBLIC_SITE_URL=https://your-vercel-domain.example.com
```

The Express backend must be deployed separately on a Node.js host such as Render. See the repository root `README.md` for the complete deployment guide.
