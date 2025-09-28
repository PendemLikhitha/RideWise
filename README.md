# RideWise – Fare Aggregator (Uber/Ola + ML + Coupons + Eco)

## Quick Start (Local Dev)

### 1) Prereqs
- Node.js 18+
- Python 3.10+
- MongoDB running locally (or update `backend/.env`)
- Google Maps API key (enable Maps JS + Distance Matrix)

### 2) Backend
```bash
cd backend
cp .env.example .env   # put your keys
npm install
node app.js
```

### 3) ML Service
```bash
cd ../ml-service
pip install -r requirements.txt
python app.py
```

### 4) Frontend
```bash
cd ../frontend
cp .env.example .env   # put your VITE_GOOGLE_MAPS_API_KEY
npm install
npm run dev
```

Open http://localhost:5173

## Docker (optional)
- Ensure `backend/.env` exists with valid `MONGO_URI` and `GOOGLE_MAPS_API_KEY`
```bash
docker compose up --build
```

## Features
- Maps Autocomplete + Route
- ML fare prediction (Flask)
- Discounts + Coupon codes
- Eco-friendly options (EV/Carpool) with CO₂
- Recommendation engine (cheapest/eco/time heuristic)
- Booking deep links for Uber/Ola

## Notes
- Uber/Ola official APIs may require partnerships; we simulate fares + deep-link for booking.
- Adjust discount rules/coupons in `backend/routes/rideRoutes.js`.