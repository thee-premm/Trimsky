    import React, { useState, useEffect, useRef } from "react";
    import { Link, useLocation } from 'react-router-dom'; // Added for the Navbar
    import CustNav from "../../components/CustNav";


    // 🔹 Typing effect for story
    const TypingStory = ({ story }) => {
    const [typedStory, setTypedStory] = useState("");

    useEffect(() => {
        let index = 0;
        setTypedStory("");
        const intervalId = setInterval(() => {
        if (index < story.length) {
            setTypedStory((prev) => prev + story.charAt(index));
            index++;
        } else {
            clearInterval(intervalId);
        }
        }, 35);

        return () => clearInterval(intervalId);
    }, [story]);

    return (
        <p className="text-lg text-gray-300 font-mono leading-relaxed">
        {typedStory}
        <span className="animate-blink">|</span>
        </p>
    );
    };

    // 🔹 Main Dashboard Page
    const CustomerDashboard = () => {
    const trimskyyStory =
        "Trimskyy began not just as a business, but as a philosophy. We believe that true style is a form of self-expression — a quiet confidence that radiates from within. Our mission is to provide more than just a service; we offer an experience — a moment of calm, precision, and artistry in a fast-paced world. Every detail is crafted, every product is selected, and every client is valued. This is our promise. This is Trimskyy. Our mission is to provide more than just a service; we offer an experience — a moment of calm, precision, and artistry in a fast-paced world. Every detail is crafted, every product is selected, and every client is valued. This is our promise. This is Trimskyy.";

    return (
        <div className="min-h-screen w-full bg-black text-white font-sans">
        {/* 🔹 Custom CSS for animations */}
        <style>{`
            @keyframes blink { 50% { opacity: 0; } }
            .animate-blink { animation: blink 1s step-end infinite; }

            @keyframes fadeInFast {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
            }
            .animate-fade-in-fast {
            animation: fadeInFast 0.3s ease-out forwards;
            }
        `}</style>

        {/* 🔹 Navbar */}
        <CustNav />

        {/* 🔹 Body */}
        <main className="pt-20 h-screen flex flex-col md:flex-row items-stretch">
            {/* Video Section */}
        <section className="w-full md:w-3/5 h-1/2 md:h-full p-4 md:p-8 flex items-center justify-center">
          <div className="relative w-full h-full bg-black rounded-xl shadow-2xl overflow-hidden">
            {/* UPDATED: Replaced local video with YouTube embed iframe */}
            <iframe
              className="absolute top-0 left-0 w-full h-full"
              src="https://www.youtube.com/embed/Hf6abfL1la4?autoplay=1&loop=1&playlist=Hf6abfL1la4&mute=1&controls=0"
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </section>

            {/* Story Section */}
            <section className="w-full md:w-2/5 h-1/2 md:h-full p-4 md:p-8 flex items-center justify-center">
            <div className="w-full h-full bg-gray-900/50 border border-gray-800 rounded-xl shadow-xl p-8 overflow-y-auto">
                <h2 className="text-3xl font-bold mb-6 text-white border-b-2 border-gray-700 pb-3">
                Our Story
                </h2>
                <TypingStory story={trimskyyStory} />
            </div>
            </section>
        </main>
        </div>
    );
    };



    export default CustomerDashboard;

