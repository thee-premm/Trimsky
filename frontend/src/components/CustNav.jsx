import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom'; // Assuming react-router-dom is used for navigation

// --- ICONS (Monochrome & Professional) ---
const UserProfileIcon = () => ( <svg className="h-8 w-8 text-gray-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 21a9 9 0 100-18 9 9 0 000 18z" /></svg> );
const MenuIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 12h16" /></svg> );
const CloseIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg> );

// --- NAVBAR COMPONENT ---
const CustNav = () => {
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    
    // EDITED: Updated the "Appointment" link to "Book Services"
    const navLinks = [ 
        { name: 'Home', path: '/customer' }, 
        { name: 'Book Services', path: '/customer/services' }, // This line is changed
        { name: 'Products', path: '/customer/products' }, 
        { name: 'History', path: '/customer/history' }, 
        { name: 'About', path: '/customer/about' } 
    ];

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
                    <div className="hidden md:block relative" ref={dropdownRef}>
                        <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="group rounded-full p-1 border-2 border-gray-700 hover:border-white transition-colors"><UserProfileIcon /></button>
                        {isDropdownOpen && (
                            <div className="absolute right-0 mt-3 w-48 bg-gray-900 border border-gray-800 rounded-lg shadow-lg py-2">
                                <Link to="#" className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white">Settings</Link>
                                <Link to="#" className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white">Logout</Link>
                            </div>
                        )}
                    </div>
                    <div className="md:hidden"><button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-400 hover:text-white">{isMenuOpen ? <CloseIcon /> : <MenuIcon />}</button></div>
                </div>
            </div>
            {isMenuOpen && (<div className="md:hidden bg-black border-t border-gray-800"><nav className="px-4 pt-2 pb-4 space-y-2">{navLinks.map(link => (<Link key={link.name} to={link.path} className="block text-center py-2 text-gray-300 hover:bg-gray-800 hover:text-white rounded-md">{link.name}</Link>))}</nav></div>)}
        </header>
    );
};

export default CustNav;
