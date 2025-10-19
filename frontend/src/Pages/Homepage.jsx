import React from 'react';
import { useNavigate } from "react-router-dom";

const Homepage = () => {
  const navigate = useNavigate(); // ✅ lowercase

  return (
    <>
      <style>
        {`
          @keyframes fadeInDown {
            0% { opacity: 0; transform: translateY(-30px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          @keyframes fadeInUp {
            0% { opacity: 0; transform: translateY(30px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-down { animation: fadeInDown 1s ease-out forwards; }
          .animate-fade-in-up { animation: fadeInUp 1s ease-out forwards; animation-delay: 0.5s; opacity: 0; }
        `}
      </style>

      <div className="relative flex items-center justify-center h-screen w-screen overflow-hidden bg-gray-900">
        {/* Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute z-0 w-auto min-w-full min-h-full max-w-none"
        >
          <source
            src="https://assets.mixkit.co/videos/preview/mixkit-wavy-abstract-pattern-33156-large.mp4"
            type="video/mp4"
          />
          Your browser does not support the video tag.
        </video>

        {/* Dark Overlay */}
        <div className="absolute top-0 left-0 w-full h-full bg-black opacity-60 z-10"></div>

        {/* Hero Content */}
        <div className="relative z-20 flex flex-col items-center text-center p-4">
          <h1 
            className="text-6xl md:text-8xl lg:text-9xl font-extrabold text-white leading-tight animate-fade-in-down"
            style={{ textShadow: '0 4px 15px rgba(0, 0, 0, 0.5)' }}
          >
            Trimskyy
          </h1>
          <p 
            className="text-lg md:text-xl text-gray-200 mt-4 mb-8 max-w-2xl animate-fade-in-down"
            style={{ animationDelay: '0.2s', opacity: 0 }}
          >
            Welcome to the future. Your journey starts now.
          </p>

          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 animate-fade-in-up">
            <button 
              onClick={() => navigate("/login")} // ✅ use lowercase navigate
              className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75 transition-transform transform hover:scale-105 duration-300"
            >
              Login
            </button>
            <button 
              onClick={() => navigate("/register")} // ✅ use lowercase navigate
              className="px-8 py-3 bg-transparent border-2 border-white text-white font-semibold rounded-lg shadow-lg hover:bg-white hover:text-black focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-75 transition-all duration-300 transform hover:scale-105"
            >
              Register
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Homepage;
