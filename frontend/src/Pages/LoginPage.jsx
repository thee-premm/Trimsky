import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Redirection ke liye zaroori

// Icons (Aapke code se)
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
);

const LoadingSpinner = () => (
  <div className="flex justify-center items-center">
    <svg className="animate-spin h-10 w-10 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  </div>
);

const LoginPage = () => {
  const [selectedRole, setSelectedRole] = useState('Customer');
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false); // Initial loading ko false kar diya
  const [error, setError] = useState(''); // Error message ke liye state
  const navigate = useNavigate(); // Hook ko initialize karna

  // ### UPDATED: handleLogin function ###
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                loginId,
                password,
                role: selectedRole,
            }),
        });

        const data = await response.json();
        setIsLoading(false);

        if (!response.ok) {
            throw new Error(data.msg || 'Login failed. Please check your credentials.');
        }

        // --- LOGIN SUCCESSFUL ---
        console.log('Login successful:', data);

        // Token aur user info ko browser ki localStorage mein save karna
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        // User ko uske role ke hisab se sahi dashboard par redirect karna
        switch (data.user.role) {
            case 'customer':
                navigate('/customer');
                break;
            case 'employee':
                navigate('/employee');
                break;
            case 'admin':
                navigate('/admin');
                break;
            default:
                navigate('/'); // Fallback
        }

    } catch (err) {
        setIsLoading(false);
        setError(err.message);
    }
  };

  const roles = ['Admin', 'Customer', 'Employee'];

  return (
    <main className="flex items-center justify-center h-screen w-screen bg-black text-white font-sans">
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="w-full max-w-md p-8 space-y-8 bg-gray-900/50 rounded-xl shadow-2xl border border-gray-700 animate-fade-in">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-white">Welcome Back</h1>
            <p className="text-gray-400 mt-2">Select your role to sign in</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-400">I am a...</label>
            <div className="grid grid-cols-3 gap-4 mt-2">
              {roles.map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`p-4 text-center font-semibold rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black
                    ${selectedRole === role 
                      ? 'bg-white text-black shadow-lg ring-2 ring-white' 
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3"><UserIcon /></span>
              <input type="text" id="loginId" value={loginId} onChange={(e) => setLoginId(e.target.value)} required className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white" placeholder="Login ID" />
            </div>

            <div className="relative">
               <span className="absolute inset-y-0 left-0 flex items-center pl-3"><LockIcon /></span>
              <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white" placeholder="Password"/>
            </div>

            {/* Error message display */}
            {error && (
              <p className="text-sm text-center text-red-500">{error}</p>
            )}

            <button type="submit" className="w-full py-3 px-4 bg-white hover:bg-gray-200 rounded-md text-black text-lg font-semibold shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black focus:ring-white transition-all duration-300">
              Sign In
            </button>
          </form>
        </div>
      )}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>
    </main>
  );
};

export default LoginPage;

