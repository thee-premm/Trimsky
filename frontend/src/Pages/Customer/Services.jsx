import React, { useState, useEffect, useMemo, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import CustNav from '../../components/CustNav';

// --- ICONS (for Navbar and Services) ---
const UserProfileIcon = () => ( <svg className="h-8 w-8 text-gray-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 21a9 9 0 100-18 9 9 0 000 18z" /></svg> );
const MenuIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 12h16" /></svg> );
const CloseIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg> );

// Service-specific icons
const HaircutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.828 2.828M3 3l7.071 7.071" /></svg>;
const ShaveIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" /></svg>; // Simplified razor
const MassageIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m12.728 0l-.707.707M12 21v-1m-6.657-3.343l.707-.707m12.728 0l.707.707" /></svg>;

const CheckCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;


// --- NAVBAR COMPONENT ---
const CustomerNavbar = () => {
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const navLinks = [ { name: 'Home', path: '/customer' }, { name: 'Book Services', path: '/customer/services' }];
    useEffect(() => {
        const handleClickOutside = (event) => { if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setIsDropdownOpen(false); };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);
    return (
        <header className="fixed top-0 left-0 w-full z-50 bg-black/80 backdrop-blur-lg border-b border-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    <Link to="/customer" className="text-2xl font-bold text-white tracking-wider">Trimskyy</Link>
                    <nav className="hidden md:flex items-center space-x-8">
                        {navLinks.map(link => (
                            <div key={link.name} className="relative group">
                                <Link to={link.path} className={`text-sm font-medium transition-colors ${location.pathname.startsWith(link.path) ? 'text-white' : 'text-gray-400 hover:text-white'}`}>{link.name}</Link>
                                <span className={`absolute -bottom-1 left-0 w-full h-0.5 bg-white transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ${location.pathname.startsWith(link.path) ? 'scale-x-100' : ''}`} />
                            </div>
                        ))}
                    </nav>
                    <div className="hidden md:block relative" ref={dropdownRef}><button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="group rounded-full p-1 border-2 border-gray-700 hover:border-white transition-colors"><UserProfileIcon /></button>
                        {isDropdownOpen && (<div className="absolute right-0 mt-3 w-48 bg-gray-900 border border-gray-800 rounded-lg shadow-lg py-2"><Link to="#" className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white">Settings</Link><Link to="#" className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white">Logout</Link></div>)}
                    </div>
                    <div className="md:hidden"><button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-400 hover:text-white">{isMenuOpen ? <CloseIcon /> : <MenuIcon />}</button></div>
                </div>
            </div>
            {isMenuOpen && (<div className="md:hidden bg-black border-t border-gray-800"><nav className="px-4 pt-2 pb-4 space-y-2">{navLinks.map(link => (<Link key={link.name} to={link.path} className="block text-center py-2 text-gray-300 hover:bg-gray-800 hover:text-white rounded-md">{link.name}</Link>))}</nav></div>)}
        </header>
    );
};


// --- SERVICES PAGE ---
const ServicesPage = () => {
    const navigate = useNavigate(); // Hook for navigation
    const servicesData = useMemo(() => [
        { id: 'haircut', name: 'Precision Haircut', description: 'Classic & modern styles, tailored to you.', duration: 60, icon: <HaircutIcon /> },
        { id: 'shave', name: 'Hot Towel Shave', description: 'A traditional straight-razor shave.', duration: 30, icon: <ShaveIcon /> },
        { id: 'facial', name: 'Revitalizing Facial', description: 'Cleanse, exfoliate, and hydrate.', duration: 30, icon: <MassageIcon /> },
        { id: 'facemassage', name: 'Face Massage', description: 'Relaxing massage to relieve tension.', duration: 30, icon: <MassageIcon /> },
        { id: 'headmassage', name: 'Head Massage', description: 'Invigorating scalp massage.', duration: 30, icon: <MassageIcon /> },
    ], []);

    const [selectedServices, setSelectedServices] = useState([]);

    const handleServiceClick = (serviceId) => {
        setSelectedServices(prev => {
            if (prev.includes(serviceId)) {
                return prev.filter(id => id !== serviceId);
            } else {
                return [...prev, serviceId];
            }
        });
    };
    
    const totalDuration = useMemo(() => {
        return selectedServices.reduce((total, id) => {
            const service = servicesData.find(s => s.id === id);
            return total + (service ? service.duration : 0);
        }, 0);
    }, [selectedServices, servicesData]);

    const handleProceed = () => {
        // Here you could pass state with the navigation if needed
        // For example: navigate('/customer/appointment', { state: { duration: totalDuration } });
        navigate('/customer/appointment');
    };

    const hours = Math.floor(totalDuration / 60);
    const minutes = totalDuration % 60;

    return (
        <div className="min-h-screen w-full bg-black text-white font-sans">
            <CustNav />
            <main className="pt-20 h-screen flex flex-col">
                <header className="px-4 sm:px-8 py-4 flex-shrink-0 flex items-center justify-between border-b border-gray-800">
                    <div>
                        <h1 className="text-3xl font-bold">Select Your Services</h1>
                        <p className="text-gray-400 mt-1">Choose one or more services for your visit.</p>
                    </div>
                    <div className="flex items-center space-x-6">
                         <div className="text-right">
                            <p className="text-gray-400">Total Duration</p>
                            <p className="text-2xl font-bold">{hours > 0 && `${hours}h `}{minutes > 0 && `${minutes}m`}</p>
                        </div>
                        <button 
                            onClick={handleProceed}
                            disabled={selectedServices.length === 0} 
                            className="py-3 px-6 bg-white text-black font-bold text-base rounded-md disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 hover:bg-gray-200"
                        >
                            Proceed to Book
                        </button>
                    </div>
                </header>

                <div className="flex-grow overflow-y-auto">
                    {servicesData.map(service => {
                        const isSelected = selectedServices.includes(service.id);
                        return (
                            <button
                                key={service.id}
                                onClick={() => handleServiceClick(service.id)}
                                // EDITED: Removed 'scale-105' from the selected style for a smoother transition
                                className={`w-full text-left p-8 flex items-center border-b border-gray-800 transition-all duration-300 ease-in-out ${isSelected ? 'bg-white text-black shadow-lg' : 'bg-black hover:bg-gray-900'}`}
                            >
                                <div className={`mr-6 transition-colors duration-300 ${isSelected ? 'text-black' : 'text-gray-400'}`}>
                                    {service.icon}
                                </div>
                                <div className="flex-grow">
                                    <h2 className="text-xl font-bold">{service.name}</h2>
                                    <p className={`transition-colors duration-300 ${isSelected ? 'text-gray-700' : 'text-gray-500'}`}>{service.description}</p>
                                </div>
                                <div className="text-right ml-6">
                                    <p className="text-lg font-mono font-semibold">{service.duration} min</p>
                                    {isSelected && <div className="mt-2 flex justify-end"><CheckCircleIcon /></div>}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </main>
        </div>
    );
};


export default ServicesPage;

