import mongoose from "mongoose";

const rideSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  pickup: String,
  dropoff: String,
  service: String,
  ecoType: String,
  fare: Number,
  discountedFare: Number,
  discount: String,
  co2Emission: Number,
  travelTime: Number
}, { timestamps: true });

const Ride = mongoose.model("Ride", rideSchema);
export default Ride;