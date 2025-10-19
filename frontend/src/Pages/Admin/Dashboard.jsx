import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter, Link } from 'react-router-dom'; // Dummy router ke liye

// --- ICONS ---
const PlusIcon = () => <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;
const UserProfileIcon = () => ( <svg className="h-8 w-8 text-gray-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 21a9 9 0 100-18 9 9 0 000 18z" /></svg> );
const CalendarIcon = () => <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;

// --- ADMIN NAVBAR ---
const AdminNavbar = () => (
    <header className="fixed top-0 left-0 w-full z-50 bg-black/80 backdrop-blur-lg border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
                <Link to="/admin" className="text-2xl font-bold text-white tracking-wider">Trimskyy [Admin]</Link>
                <nav className="flex items-center space-x-8">
                    <Link to="/admin" className="text-sm font-medium text-white">Dashboard</Link>
                </nav>
                <div className="relative"><button className="group rounded-full p-1 border-2 border-gray-700 hover:border-white transition-colors"><UserProfileIcon /></button></div>
            </div>
        </div>
    </header>
);

// --- MAIN ADMIN DASHBOARD ---
const AdminDashboard = () => {
    // States for UI
    const [employees, setEmployees] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // State for Add Employee Form
    const [addEmployeeForm, setAddEmployeeForm] = useState({ name: '', contact: '', loginId: '', password: '', speciality: '' });
    
    // State for Set Schedule Form
    const [scheduleForm, setScheduleForm] = useState({
        employeeId: '',
        date: new Date().toISOString().split('T')[0], // Aaj ki date default
        startTime: '09:00',
        endTime: '18:00',
        breakStart: '13:00'
    });

    // Time options for dropdowns
    const timeOptions = useMemo(() => {
        const options = [];
        for (let i = 8; i < 21; i++) { // 8 AM to 8 PM
            options.push(`${i.toString().padStart(2, '0')}:00`);
        }
        return options;
    }, []);

    // Initial data fetch
    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/employees');
            const data = await response.json();
            if (!response.ok) throw new Error(data.msg || 'Failed to fetch employees');
            setEmployees(data);
        } catch (err) {
            setError(err.message);
        }
    };

    // --- FORM HANDLERS ---
    const handleAddEmployeeInputChange = (e) => { setAddEmployeeForm({ ...addEmployeeForm, [e.target.name]: e.target.value }); };
    const handleScheduleInputChange = (e) => { setScheduleForm({ ...scheduleForm, [e.target.name]: e.target.value }); };

    const handleAddEmployee = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        try {
            const response = await fetch('http://localhost:5000/api/employees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(addEmployeeForm),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.msg || 'Failed to add employee');
            setSuccess(`Employee "${data.name}" added successfully!`);
            fetchEmployees();
            setAddEmployeeForm({ name: '', contact: '', loginId: '', password: '', speciality: '' });
        } catch (err) {
            setError(err.message);
        }
    };

    const handleSetSchedule = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        if (!scheduleForm.employeeId || !scheduleForm.date) {
            return setError('Please select an employee and a date.');
        }
        try {
            const response = await fetch('http://localhost:5000/api/schedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(scheduleForm),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.msg || 'Failed to set schedule.');
            setSuccess(data.msg);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen w-full bg-black text-white font-sans">
            <AdminNavbar />
            <main className="pt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <header className="mb-8"><h1 className="text-4xl font-bold">Admin Dashboard</h1><p className="text-gray-400 mt-1">Manage employees and their daily schedules.</p></header>
                    {error && <div className="mb-4 p-3 bg-red-800 text-red-200 border border-red-600 rounded-md">{error}</div>}
                    {success && <div className="mb-4 p-3 bg-green-800 text-green-200 border border-green-600 rounded-md">{success}</div>}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                        {/* Left Panel: Forms */}
                        <div className="lg:col-span-1 space-y-8">
                            {/* Add Employee Form */}
                            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                                <h2 className="text-2xl font-bold mb-6">Add New Employee</h2>
                                <form onSubmit={handleAddEmployee} className="space-y-4">
                                    <input type="text" name="name" value={addEmployeeForm.name} onChange={handleAddEmployeeInputChange} placeholder="Full Name" required className="w-full p-3 bg-gray-800 rounded-md" />
                                    <input type="text" name="contact" value={addEmployeeForm.contact} onChange={handleAddEmployeeInputChange} placeholder="Contact Number" required className="w-full p-3 bg-gray-800 rounded-md" />
                                    <input type="text" name="loginId" value={addEmployeeForm.loginId} onChange={handleAddEmployeeInputChange} placeholder="Login ID" required className="w-full p-3 bg-gray-800 rounded-md" />
                                    <input type="password" name="password" value={addEmployeeForm.password} onChange={handleAddEmployeeInputChange} placeholder="Password" required className="w-full p-3 bg-gray-800 rounded-md" />
                                    <input type="text" name="speciality" value={addEmployeeForm.speciality} onChange={handleAddEmployeeInputChange} placeholder="Speciality" className="w-full p-3 bg-gray-800 rounded-md" />
                                    <button type="submit" className="w-full mt-2 py-3 flex items-center justify-center bg-white text-black font-bold rounded-lg hover:bg-gray-200"><PlusIcon /> Add Employee</button>
                                </form>
                            </div>

                            {/* Set Schedule Form */}
                            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                                <h2 className="text-2xl font-bold mb-6">Set Daily Schedule</h2>
                                <form onSubmit={handleSetSchedule} className="space-y-4">
                                    <div><label className="text-sm font-medium text-gray-400">Select Employee</label><select name="employeeId" value={scheduleForm.employeeId} onChange={handleScheduleInputChange} required className="w-full mt-1 p-3 bg-gray-800 rounded-md"><option value="">-- Choose Employee --</option>{employees.map(emp => <option key={emp.employeeid} value={emp.employeeid}>{emp.name}</option>)}</select></div>
                                    <div><label className="text-sm font-medium text-gray-400">Date</label><input type="date" name="date" value={scheduleForm.date} onChange={handleScheduleInputChange} required className="w-full mt-1 p-3 bg-gray-800 rounded-md" /></div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><label className="text-sm text-gray-400">Start Time</label><select name="startTime" value={scheduleForm.startTime} onChange={handleScheduleInputChange} className="w-full mt-1 p-3 bg-gray-800 rounded-md">{timeOptions.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                                        <div><label className="text-sm text-gray-400">End Time</label><select name="endTime" value={scheduleForm.endTime} onChange={handleScheduleInputChange} className="w-full mt-1 p-3 bg-gray-800 rounded-md">{timeOptions.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                                    </div>
                                    <div><label className="text-sm text-gray-400">Lunch Break (1hr)</label><select name="breakStart" value={scheduleForm.breakStart} onChange={handleScheduleInputChange} className="w-full mt-1 p-3 bg-gray-800 rounded-md">{timeOptions.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                                    <button type="submit" className="w-full mt-2 py-3 flex items-center justify-center bg-white text-black font-bold rounded-lg hover:bg-gray-200"><CalendarIcon /> Generate Slots</button>
                                </form>
                            </div>
                        </div>

                        {/* Right Panel: Employee List */}
                        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-6">
                            <h2 className="text-2xl font-bold mb-6">Current Employees</h2>
                            <div className="space-y-3 h-[calc(100vh-15rem)] overflow-y-auto">
                                {employees.length > 0 ? employees.map(emp => (
                                    <div key={emp.employeeid} className="p-4 bg-gray-800 rounded-lg flex justify-between items-center">
                                        <div><h3 className="font-bold text-white">{emp.name}</h3><p className="text-sm text-gray-400">{emp.speciality || 'N/A'}</p></div>
                                        <p className="text-sm text-gray-500">ID: {emp.employeeid}</p>
                                    </div>
                                )) : <p className="text-gray-500">No employees found.</p>}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;

