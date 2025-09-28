import React, { useState } from "react";
import axios from "axios";
import { GoogleMap, LoadScript, Autocomplete, DirectionsRenderer } from "@react-google-maps/api";

const containerStyle = { width: "100%", height: "420px" };
const center = { lat: 17.385044, lng: 78.486671 };

export default function Dashboard() {
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [coupon, setCoupon] = useState("");
  const [rides, setRides] = useState([]);
  const [best, setBest] = useState(null);
  const [directions, setDirections] = useState(null);
  const [pickupRef, setPickupRef] = useState(null);
  const [dropoffRef, setDropoffRef] = useState(null);

  const getEstimate = async () => {
    if (!pickup || !dropoff) return;
    const res = await axios.post("http://localhost:5000/api/rides/estimate", { pickup, dropoff, coupon });
    setRides(res.data.rides);
    setBest(res.data.bestOption);

    const ds = new window.google.maps.DirectionsService();
    ds.route(
      { origin: pickup, destination: dropoff, travelMode: window.google.maps.TravelMode.DRIVING },
      (result, status) => status === "OK" && setDirections(result)
    );
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-extrabold mb-6 text-center text-blue-700">🚖 RideWise Aggregator</h1>

      <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY} libraries={["places"]}>
        <div className="flex flex-wrap justify-center gap-3 mb-4">
          <Autocomplete onLoad={ref => setPickupRef(ref)} onPlaceChanged={() => setPickup(pickupRef.getPlace().formatted_address)}>
            <input className="border p-2 w-72 rounded" placeholder="Pickup" />
          </Autocomplete>
          <Autocomplete onLoad={ref => setDropoffRef(ref)} onPlaceChanged={() => setDropoff(dropoffRef.getPlace().formatted_address)}>
            <input className="border p-2 w-72 rounded" placeholder="Dropoff" />
          </Autocomplete>
          <input className="border p-2 w-48 rounded" placeholder="Coupon Code" value={coupon} onChange={e => setCoupon(e.target.value)} />
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded shadow" onClick={getEstimate}>Get Options</button>
        </div>

        <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={12}>
          {directions && <DirectionsRenderer directions={directions} />}
        </GoogleMap>
      </LoadScript>

      {best && (
        <div className="mt-6 bg-green-100 border-l-4 border-green-600 p-4 rounded shadow-md text-center">
          <h2 className="text-lg font-bold text-green-700">✅ Recommended</h2>
          <p>{best.service} – {best.ecoType} | ₹{best.discountedFare} | {best.co2Emission}g CO₂ | {best.travelTime} min</p>
        </div>
      )}

      {rides.length > 0 && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rides.map((r, i) => (
            <div key={i} className="bg-white p-6 rounded-xl shadow hover:shadow-xl transition">
              <h3 className="text-xl font-bold mb-2">{r.service} – {r.ecoType}</h3>
              <p className="text-gray-600">💰 Base Fare: ₹{r.fare}</p>
              {r.discount && <p className="text-green-600 font-semibold">🎁 {r.discount}</p>}
              <p className="text-blue-600 font-bold text-lg">Final Fare: ₹{r.discountedFare}</p>
              <p className="text-gray-600">🌱 CO₂: {r.co2Emission}g</p>
              <p className="text-gray-600">⏱ {r.travelTime} min</p>

              <a
                href={
                  r.service === "Uber"
                    ? `https://m.uber.com/ul/?action=setPickup&pickup[formatted_address]=${encodeURIComponent(r.pickup)}&dropoff[formatted_address]=${encodeURIComponent(r.dropoff)}`
                    : r.service === "Ola"
                    ? `https://book.olacabs.com/?pickup=${encodeURIComponent(r.pickup)}&drop=${encodeURIComponent(r.dropoff)}`
                    : "#"
                }
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-3 inline-block ${r.service === "Predicted" ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"} text-white px-3 py-2 rounded text-sm`}
                onClick={(e) => { if (r.service === "Predicted") e.preventDefault(); }}
              >
                🚖 Book Ride
              </a>

              {best?.service === r.service && best?.ecoType === r.ecoType && (
                <span className="mt-3 ml-2 inline-block bg-green-500 text-white px-3 py-1 rounded text-sm">Recommended</span>
              )}
            </div>
          ))}
        </div>
      )}
      <div className="flex justify-end mb-4">
  <button
    className="bg-red-500 text-white px-4 py-2 rounded"
    onClick={() => {
      localStorage.removeItem("token"); // clear JWT
      window.location.href = "/login"; // redirect
    }}
  >
    Logout
  </button>
</div>

      
    </div>
    
    
    
  );
}