// src/pages/Home.jsx
import React from "react";
import { FaCube, FaUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/bg.png"; 

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-black min-h-screen flex flex-col text-white">
      {/* Navbar */}
      <nav className="bg-gray-900 p-4">
        <div className="container mx-auto flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <FaCube className="text-yellow-400 text-2xl" />
            <a href="/" className="text-xl font-bold">
              RideWise
            </a>
          </div>

          {/* Links */}
          <ul className="flex items-center space-x-6">
            <li>
              <a href="/" className="hover:text-yellow-400">
                Home
              </a>
            </li>
            <li>
              <a href="/about" className="hover:text-yellow-400">
                About
              </a>
            </li>
            <li>
              <a href="/login" className="hover:text-yellow-400">
                Login
              </a>{" "}
              |{" "}
              <a href="/signup" className="hover:text-yellow-400">
                Signup
              </a>
            </li>
            <div className="cursor-pointer">
              <FaUser className="text-lg hover:text-yellow-400" />
            </div>
          </ul>
        </div>
      </nav>

      {/* Hero Section */}
      <div
        className="flex flex-col items-center justify-center flex-grow text-center bg-cover bg-center"
        style={{
        backgroundImage: `url(${bgImage})`,
      }}

      >
        <h1 className="text-3xl md:text-5xl font-extrabold mb-6 drop-shadow-lg">
          A Unified Fare Comparison Platform
        </h1>
        <p className="text-lg mb-8 max-w-2xl drop-shadow-lg">
          Compare fares, travel time, and CO₂ emissions across Uber, Ola, Rapido
          and more — all in one place!
        </p>
        <button
          onClick={() => navigate("/about")}
          className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 rounded-lg font-semibold transition"
        >
          Learn More
        </button>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-center p-4">
        <p className="text-sm">
          © 2025 RideWise | Developed by Pendem Likhitha & Team
        </p>
      </footer>
    </div>
  );
};

export default Home;
