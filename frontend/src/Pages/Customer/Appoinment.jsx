import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter, Link, useLocation, useNavigate } from 'react-router-dom';

// --- ICONS ---
const UserProfileIcon = () => ( <svg className="h-8 w-8 text-gray-400 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zM12 21a9 9 0 100-18 9 9 0 000 18z" /></svg> );
const ConfirmationIcon = () => ( <svg className="h-16 w-16 text-white mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> );
const LoadingSpinner = () => ( <div className="h-full flex justify-center items-center"><svg className="animate-spin h-10 w-10 text-white" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"></circle><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" className="opacity-75"></path></svg></div> );

// --- NAVBAR ---
const CustomerNavbar = () => { /* ... Aapka Navbar Code Yahan ... */ };


// --- MAIN BOOKING PAGE ---
const AppointmentBookingPage = () => {
    const [step, setStep] = useState(1);
    const [today] = useState(new Date().toISOString().split('T')[0]);
    const navigate = useNavigate();
    
    // Data states
    const [employees, setEmployees] = useState([]);
    const [services, setServices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Selection states
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [selectedServices, setSelectedServices] = useState([]);
    const [selectedStartSlot, setSelectedStartSlot] = useState(null);

    // Initial data fetch
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [empRes, servRes] = await Promise.all([
                    fetch(`http://localhost:5000/api/schedule/${today}`),
                    fetch('http://localhost:5000/api/services')
                ]);
                const empData = await empRes.json();
                const servData = await servRes.json();
                setEmployees(empData);
                setServices(servData);
            } catch (error) {
                console.error("Failed to fetch initial data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [today]);

    // Service selection handler
    const handleServiceToggle = (service) => {
        setSelectedServices(prev => {
            const isSelected = prev.find(s => s.serviceid === service.serviceid);
            return isSelected ? prev.filter(s => s.serviceid !== service.serviceid) : [...prev, service];
        });
    };

    // Total duration calculation
    const totalDuration = useMemo(() => selectedServices.reduce((total, s) => total + s.durationminutes, 0), [selectedServices]);
    const requiredSlotsCount = totalDuration / 30;

    // Smart logic to find valid start slots
    const availableStartSlots = useMemo(() => {
        if (!selectedEmployee || requiredSlotsCount === 0) return [];
        const validStarts = [];
        const employeeSlots = selectedEmployee.slots;

        for (let i = 0; i <= employeeSlots.length - requiredSlotsCount; i++) {
            const potentialBlock = employeeSlots.slice(i, i + requiredSlotsCount);
            const isBlockAvailable = potentialBlock.every(slot => !slot.isbooked);
            // Check for continuity
            const isBlockContinuous = potentialBlock.every((slot, index) => index === 0 || slot.slotid === potentialBlock[index - 1].slotid + 1);

            if (isBlockAvailable && isBlockContinuous) {
                validStarts.push(employeeSlots[i].slotid);
            }
        }
        return validStarts;
    }, [selectedEmployee, requiredSlotsCount]);
    
    const handleConfirmBooking = async () => {
        setIsLoading(true);
        try {
            // NOTE: Real customerId should come from login context/localStorage
            const loggedInCustomer = JSON.parse(localStorage.getItem('user'));
            if (!loggedInCustomer || loggedInCustomer.role !== 'customer') {
                throw new Error("Customer not logged in.");
            }
            
            const startIndex = selectedEmployee.slots.findIndex(s => s.slotid === selectedStartSlot.slotid);
            const slotsToBook = selectedEmployee.slots.slice(startIndex, startIndex + requiredSlotsCount);

            const bookingData = {
                customerId: loggedInCustomer.id,
                employeeId: selectedEmployee.employeeid,
                serviceIds: selectedServices.map(s => s.serviceid),
                slotIds: slotsToBook.map(s => s.slotid),
            };

            const response = await fetch('http://localhost:5000/api/appointments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingData),
            });

            if (!response.ok) throw new Error("Booking failed. Please try again.");

            setStep(4); // Move to confirmation step

        } catch (error) {
            console.error("Booking failed:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // ----- RENDER LOGIC -----
    if (isLoading) return <div className="pt-20 h-screen bg-black"><LoadingSpinner /></div>;

    return (
        <div className="min-h-screen w-full bg-black text-white font-sans">
            <CustomerNavbar />
            <main className="pt-20 h-screen flex flex-col">
                <div className="flex-grow overflow-y-auto p-4 sm:p-8">
                    {/* Step 1: Select Employee */}
                    {step === 1 && ( <div><h2 className="text-3xl font-bold mb-6">Step 1: Choose Your Stylist</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-6">{employees.map(emp => (<button key={emp.employeeid} onClick={() => { setSelectedEmployee(emp); setStep(2); }} className="p-4 bg-gray-900 border border-gray-800 rounded-lg text-center hover:bg-gray-800 hover:border-white transition-colors"><h3 className="text-xl font-bold">{emp.name}</h3><p className="text-gray-400">{emp.speciality}</p></button>))}</div></div> )}
                    {/* Step 2: Select Services */}
                    {step === 2 && ( <div><button onClick={() => setStep(1)} className="mb-4 text-gray-400 hover:text-white">← Back to Stylists</button><h2 className="text-3xl font-bold mb-6">Step 2: Select Services</h2><div className="space-y-3">{services.map(service => (<button key={service.serviceid} onClick={() => handleServiceToggle(service)} className={`w-full text-left p-4 flex justify-between items-center rounded-lg border transition-colors ${selectedServices.find(s => s.serviceid === service.serviceid) ? 'bg-white text-black border-white' : 'bg-gray-900 border-gray-800 hover:bg-gray-800'}`}><div><h3 className="font-bold">{service.servicename}</h3><p className="text-sm opacity-70">{service.durationminutes} min</p></div><span className="font-bold text-lg">${service.charges}</span></button>))}</div></div> )}
                    {/* Step 3: Select Slot */}
                    {step === 3 && ( <div><button onClick={() => setStep(2)} className="mb-4 text-gray-400 hover:text-white">← Back to Services</button><h2 className="text-3xl font-bold mb-6">Step 3: Select a Start Time ({totalDuration} min)</h2><div className="space-y-2">{selectedEmployee.slots.map(slot => { const isSelected = selectedStartSlot?.slotid === slot.slotid; const isValidStart = availableStartSlots.includes(slot.slotid); return (<button key={slot.slotid} disabled={!isValidStart || slot.isbooked} onClick={() => setSelectedStartSlot(slot)} className={`w-full p-4 text-left rounded-md transition-colors font-mono flex justify-between items-center ${isSelected ? "bg-white text-black" : slot.isbooked ? "bg-gray-900 text-gray-700 cursor-not-allowed" : isValidStart ? "bg-gray-800 hover:bg-gray-700" : "bg-black text-gray-800 cursor-not-allowed"}`}>{slot.starttime.substring(0,5)} - {slot.endtime.substring(0,5)}<span>{slot.isbooked ? "Booked" : isValidStart ? "Available" : ""}</span></button>);})}</div></div> )}
                    {/* Step 4: Confirmation */}
                    {step === 4 && ( <div className="h-full flex flex-col items-center justify-center text-center"><ConfirmationIcon /><h1 className="text-4xl font-bold mt-4">Appointment Confirmed!</h1><p className="text-gray-400 mt-2">Your booking with {selectedEmployee.name} is set.</p><button onClick={() => navigate('/customer')} className="mt-8 py-3 px-6 bg-white text-black font-bold rounded-md">Back to Home</button></div> )}
                </div>

                {/* --- FOOTER --- */}
                {step === 2 && ( <footer className="flex-shrink-0 p-4 sm:p-6 bg-black border-t border-gray-800 flex items-center justify-between"><p className="text-2xl font-bold">{totalDuration > 0 ? `${Math.floor(totalDuration/60)}h ${totalDuration%60}m` : ''}</p><button onClick={() => setStep(3)} disabled={totalDuration === 0} className="py-3 px-6 bg-white text-black font-bold rounded-md disabled:opacity-30">Find Available Slots</button></footer> )}
                {step === 3 && ( <footer className="flex-shrink-0 p-4 sm:p-6 bg-black border-t border-gray-800"><button onClick={handleConfirmBooking} disabled={!selectedStartSlot} className="w-full py-4 bg-white text-black font-bold text-lg rounded-md disabled:opacity-30">Confirm Booking</button></footer> )}
            </main>
        </div>
    );
};


export default AppointmentBookingPage;

