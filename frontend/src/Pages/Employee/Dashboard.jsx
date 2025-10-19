import React, { useState, useEffect } from 'react';
import { BrowserRouter, Link } from 'react-router-dom';

// --- ICONS ---
const UserProfileIcon = () => ( <svg className="h-8 w-8 text-gray-400 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zM12 21a9 9 0 100-18 9 9 0 000 18z" /></svg> );
const ClockIcon = () => <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const CheckIcon = () => <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>;
const LoadingSpinner = () => ( <div className="h-full flex justify-center items-center"><svg className="animate-spin h-10 w-10 text-white" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"></circle><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" className="opacity-75"></path></svg></div> );

// --- EMPLOYEE NAVBAR ---
const EmployeeNavbar = () => (
    <header className="fixed top-0 left-0 w-full z-50 bg-black/80 backdrop-blur-lg border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
                <Link to="/employee" className="text-2xl font-bold text-white tracking-wider">Trimskyy</Link>
                <nav className="flex items-center space-x-8"><Link to="/employee" className="text-sm font-medium text-white">My Schedule</Link></nav>
                <div className="relative"><button className="group rounded-full p-1 border-2 border-gray-700 hover:border-white"><UserProfileIcon /></button></div>
            </div>
        </div>
    </header>
);

// --- MAIN EMPLOYEE DASHBOARD ---
const EmployeeDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [employee, setEmployee] = useState(null);
    const [today] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        // 1. Logged-in employee ki details localStorage se nikalna
        const loggedInUser = JSON.parse(localStorage.getItem('user'));
        if (loggedInUser && loggedInUser.role === 'employee') {
            setEmployee(loggedInUser);
        } else {
            setError("No employee is logged in.");
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!employee) return;

        // 2. Backend se employee ke appointments fetch karna
        const fetchAppointments = async () => {
            setIsLoading(true);
            try {
                const response = await fetch(`http://localhost:5000/api/appointments/employee/${employee.id}/${today}`);
                if (!response.ok) throw new Error("Could not fetch appointments.");
                const data = await response.json();
                setAppointments(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAppointments();
    }, [employee, today]);

    const handleMarkAsDone = async (appointmentId) => {
        // Optimistic UI update: Turant UI update karna
        setAppointments(prev => prev.map(app => app.appointmentid === appointmentId ? { ...app, status: 'Completed' } : app));

        try {
            await fetch(`http://localhost:5000/api/appointments/${appointmentId}/complete`, { method: 'PUT' });
        } catch (err) {
            console.error("Failed to update status:", err);
            // Agar API call fail ho jaye, to UI ko wapas purani state par le aana
            setError("Failed to update status. Please try again.");
            setAppointments(prev => prev.map(app => app.appointmentid === appointmentId ? { ...app, status: 'Booked' } : app));
        }
    };

    return (
        <div className="min-h-screen w-full bg-black text-white font-sans">
            <EmployeeNavbar />
            <main className="pt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <header className="mb-8">
                        <h1 className="text-4xl font-bold">Today's Schedule</h1>
                        <p className="text-gray-400 mt-1">Hello, {employee?.name || 'Employee'}. Here are your appointments for today.</p>
                    </header>

                    {isLoading ? <LoadingSpinner /> : error ? <div className="text-red-500">{error}</div> : 
                    appointments.length === 0 ? <p className="text-gray-500">You have no appointments scheduled for today.</p> :
                    (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {appointments.map(app => (
                                <div key={app.appointmentid} className={`bg-gray-900 border border-gray-800 rounded-xl shadow-lg flex flex-col transition-opacity duration-500 ${app.status.toLowerCase() === 'completed' ? 'opacity-50' : ''}`}>
                                    <div className="p-6 border-b border-gray-800">
                                        <div className="flex items-center justify-between">
                                            <h2 className="text-2xl font-bold">{app.customername}</h2>
                                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${app.status.toLowerCase() === 'completed' ? 'bg-green-800 text-green-200' : 'bg-blue-800 text-blue-200'}`}>{app.status.toUpperCase()}</span>
                                        </div>
                                        <div className="flex items-center text-gray-400 mt-2"><ClockIcon /><p className="ml-2">{app.starttime.substring(0,5)} - {app.endtime.substring(0,5)}</p></div>
                                    </div>
                                    <div className="p-6 flex-grow">
                                        <h3 className="text-sm font-semibold text-gray-400 mb-3">Services:</h3>
                                        <ul className="space-y-2 list-disc list-inside">
                                            {app.services?.map((service, index) => (<li key={index} className="text-gray-300">{service.name}</li>))}
                                        </ul>
                                    </div>
                                    <div className="p-6 bg-black/30 rounded-b-xl">
                                        <button onClick={() => handleMarkAsDone(app.appointmentid)} disabled={app.status.toLowerCase() === 'completed'} className="w-full py-3 flex items-center justify-center bg-white text-black font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200">
                                            {app.status.toLowerCase() === 'completed' ? <><CheckIcon /><span className="ml-2">Done</span></> : 'Mark as Done'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default EmployeeDashboard;
