import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";

// --- ICONS ---
const UserIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> );
const PhoneIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg> );
const LockIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg> );
const LoadingSpinner = () => ( <div className="flex justify-center items-center"><svg className="animate-spin h-10 w-10 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg></div> );


// --- REGISTER PAGE COMPONENT ---
const RegisterPage = () => {
    // State for form fields
    const [fullName, setFullName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loginId, setLoginId] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    // State for UI feedback
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            return setError('Passwords do not match. Please try again.');
        }
        
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    // UPDATED: Role is now hardcoded to 'Customer'
                    role: 'Customer',
                    fullName,
                    contact: phoneNumber,
                    loginId,
                    password,
                }),
            });

            const data = await response.json();
            setIsLoading(false);

            if (!response.ok) {
                throw new Error(data.msg || 'Registration failed.');
            }

            alert(`Registration successful for ${fullName}! Please log in.`);
            navigate("/login");

        } catch (err) {
            setIsLoading(false);
            setError(err.message);
        }
    };

    return (
        <main className="flex items-center justify-center min-h-screen w-screen bg-black text-white font-sans py-12">
            {isLoading ? (
                <LoadingSpinner />
            ) : (
                <div className="w-full max-w-md p-8 space-y-6 bg-gray-900/50 rounded-xl shadow-2xl border border-gray-700 animate-fade-in">
                    <div className="text-center">
                        <h1 className="text-3xl font-bold">Create Your Account</h1>
                        <p className="text-gray-400 mt-2">Join the Trimskyy community.</p>
                    </div>
                    
                    {/* REMOVED: Role selection UI has been removed for security */}

                    <form onSubmit={handleRegister} className="space-y-5 pt-4">
                        <div className="relative"><span className="absolute inset-y-0 left-0 flex items-center pl-3"><UserIcon /></span><input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-md placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white" placeholder="Full Name" /></div>
                        <div className="relative"><span className="absolute inset-y-0 left-0 flex items-center pl-3"><PhoneIcon /></span><input type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-md placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white" placeholder="Contact Number" /></div>
                        <div className="relative"><span className="absolute inset-y-0 left-0 flex items-center pl-3"><UserIcon /></span><input type="text" value={loginId} onChange={(e) => setLoginId(e.target.value)} required className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-md placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white" placeholder="Create Login ID" /></div>
                        <div className="relative"><span className="absolute inset-y-0 left-0 flex items-center pl-3"><LockIcon /></span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-md placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white" placeholder="Create Password" /></div>
                        <div className="relative"><span className="absolute inset-y-0 left-0 flex items-center pl-3"><LockIcon /></span><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-md placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white" placeholder="Confirm Password" /></div>
                        {error && (<p className="text-sm text-center text-red-500">{error}</p>)}
                        <button type="submit" className="w-full py-3 px-4 bg-white hover:bg-gray-200 rounded-md text-black text-lg font-semibold shadow-lg">Create Account</button>
                    </form>
                </div>
            )}
            <style>{`.animate-fade-in { animation: fadeIn 0.5s ease-out forwards; } @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }`}</style>
        </main>
    );
};

export default RegisterPage;

