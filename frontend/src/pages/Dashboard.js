import React, { useState } from "react";
import axios from "axios";

function Dashboard() {
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [rides, setRides] = useState([]);
  const [best, setBest] = useState(null);

  const getEstimate = async () => {
    const res = await axios.post("http://localhost:5000/api/rides/estimate", { pickup, dropoff });
    setRides(res.data.rides);
    setBest(res.data.bestOption);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold text-center text-blue-600 mb-4">🚖 RideWise Aggregator</h1>

      {/* Input fields */}
      <div className="flex justify-center space-x-2 mb-4">
        <input
          className="border p-2 rounded"
          placeholder="Pickup"
          value={pickup}
          onChange={(e) => setPickup(e.target.value)}
        />
        <input
          className="border p-2 rounded"
          placeholder="Dropoff"
          value={dropoff}
          onChange={(e) => setDropoff(e.target.value)}
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded"
          onClick={getEstimate}
        >
          Get Options
        </button>
      </div>

      {/* Recommended option */}
      {best && (
        <div className="bg-green-100 border-l-4 border-green-600 p-4 text-center mb-4">
          ✅ Recommended: {best.service} - {best.ecoType} @ ₹{best.discountedFare}
        </div>
      )}

      {/* Ride options grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {rides.map((r, i) => (
          <div key={i} className="bg-white p-4 rounded shadow">
            <h2 className="text-lg font-bold">{r.service} - {r.ecoType}</h2>
            <p>Fare: ₹{r.discountedFare} ({r.discount})</p>
            <a
              href={
                r.service === "Uber"
                  ? `https://m.uber.com/ul/?action=setPickup&pickup[formatted_address]=${encodeURIComponent(
                      r.pickup
                    )}&dropoff[formatted_address]=${encodeURIComponent(r.dropoff)}`
                  : r.service === "Ola"
                  ? `https://book.olacabs.com/?pickup=${encodeURIComponent(
                      r.pickup
                    )}&drop=${encodeURIComponent(r.dropoff)}`
                  : "#"
              }
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline"
            >
              🚖 Book Ride
            </a>
          </div>
        ))}
      </div>

      {/* ✅ Logout button (inside same root div) */}
      <div className="flex justify-center mt-6">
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

export default Dashboard;
