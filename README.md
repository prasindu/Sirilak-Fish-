# Sirilak Sea Food, online store (front end demo)

React + Vite + Tailwind CSS v4 + Framer Motion. All data is dummy data kept in the browser (localStorage), so there is no backend yet.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## What is inside

Shop (customer side)
- Home is the shop: hero, delivery area and time slot picker, today's catch with filters, search and sort
- Product page: price per kg, harbour, landing day, fresh or frozen, cut options with net weight after cleaning
- Cart drawer, guest checkout with phone code (OTP), location pin, COD / PayHere / WEBXPAY (simulated)
- Order confirmation and order tracking with a timed status timeline
- Light, Dark and Sirilak brand themes, PDPA cookie banner and privacy page, company site entry page

Staff area (`#admin`, pick a demo user)
- Dashboard with live KPIs and charts
- Orders: confirm, assign rider (shows availability and workload), status flow with timestamps, Google Maps link
- Phone orders, riders, reports with date range and Excel export, users and roles, theme settings

## Where things are
- `src/lib/data.js` fish, cuts, areas, slots, riders, users and the demo order generator
- `src/lib/store.jsx` app state (swap these functions for API calls when the backend is ready)
- `src/pages/` shop pages, `src/admin/` staff pages, `src/components/` shared parts
- Fish pictures are SVG illustrations in `src/components/FishArt.jsx`, replace with real photos later
