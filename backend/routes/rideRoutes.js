import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import Ride from "../models/Ride.js";
dotenv.config();

const router = express.Router();

// Built-in discount rules
const discounts = [
  { service: "Uber", type: "flat", value: 30, condition: fare => fare > 150 },
  { service: "Ola", type: "percent", value: 10, condition: fare => fare > 100 },
  { service: "Predicted", type: "flat", value: 20, condition: fare => true }
];

const couponsDB = {
  "OLA50": { service: "Ola", type: "flat", value: 50, condition: fare => fare > 200 },
  "UBER10": { service: "Uber", type: "percent", value: 10, condition: fare => fare > 100 },
  "ECO20": { service: "Predicted", type: "percent", value: 20, condition: fare => true }
};

function applyDiscount(fare, service, coupon) {
  let finalFare = fare;
  let appliedDiscount = null;

  discounts.forEach(d => {
    if (d.service === service && d.condition(fare)) {
      finalFare -= d.type === "flat" ? d.value : (fare * d.value) / 100;
      appliedDiscount = d.type === "flat" ? `₹${d.value} OFF` : `${d.value}% OFF`;
    }
  });

  if (coupon && couponsDB[coupon] && couponsDB[coupon].service === service) {
    const c = couponsDB[coupon];
    if (c.condition(fare)) {
      finalFare -= c.type === "flat" ? c.value : (fare * c.value) / 100;
      appliedDiscount = c.type === "flat" ? `Coupon: ₹${c.value} OFF` : `Coupon: ${c.value}% OFF`;
    }
  }
  return { finalFare: parseFloat(finalFare.toFixed(2)), appliedDiscount };
}

router.post("/estimate", async (req, res) => {
  const { pickup, dropoff, coupon } = req.body;
  try {
    // Distance & Time via Google Maps
    const g = await axios.get("https://maps.googleapis.com/maps/api/distancematrix/json", {
      params: { origins: pickup, destinations: dropoff, key: process.env.GOOGLE_MAPS_API_KEY }
    });

    const el = g.data?.rows?.[0]?.elements?.[0];
    if (!el || el.status !== "OK") return res.status(400).json({ error: "Invalid locations" });

    const distanceKm = el.distance.value / 1000;
    const timeMin = el.duration.value / 60;

    // ML service for base fare
    const ml = await axios.post("http://localhost:5001/predict", { distance_km: distanceKm, time_min: timeMin });
    const baseFare = ml.data.predicted_fare;

    // Construct service+eco options
    const options = [
      { service: "Uber", ecoType: "Standard", fare: baseFare },
      { service: "Ola", ecoType: "Standard", fare: baseFare * 1.05 },
      { service: "Predicted", ecoType: "EV", fare: baseFare * 1.1 },
      { service: "Predicted", ecoType: "Carpool", fare: baseFare * 0.8 }
    ].map(r => {
      const co2Factor = r.ecoType === "EV" ? 0.3 : r.ecoType === "Carpool" ? 0.6 : 1.0;
      const travelTime = Math.round(timeMin * (r.ecoType === "Carpool" ? 1.1 : 1));
      const co2Emission = Math.round(distanceKm * 120 * co2Factor);
      const { finalFare, appliedDiscount } = applyDiscount(r.fare, r.service, coupon);
      return {
        pickup, dropoff,
        service: r.service,
        ecoType: r.ecoType,
        fare: parseFloat(r.fare.toFixed(2)),
        discountedFare: finalFare,
        discount: appliedDiscount,
        co2Emission,
        travelTime
      };
    });

    // Recommendation: pick lowest discounted fare; tie-breaker by CO2 then time
    const bestOption = options.reduce((best, cur) => {
      if (cur.discountedFare !== best.discountedFare) return cur.discountedFare < best.discountedFare ? cur : best;
      if (cur.co2Emission !== best.co2Emission) return cur.co2Emission < best.co2Emission ? cur : best;
      return cur.travelTime < best.travelTime ? cur : best;
    }, options[0]);

    res.json({ rides: options, bestOption, distanceKm, timeMin });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to estimate fare" });
  }
});

export default router;