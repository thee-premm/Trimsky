import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Homepage from "./Pages/Homepage";
import Login from "./Pages/LoginPage"
import RegisterPage from "./Pages/Register"
import Customer from "./Pages/Customer/Customer"
import AppointmentBookingPage from "./Pages/Customer/Appoinment"
import ServicesPage from "./Pages/Customer/Services"
import EmployeeDashboard from "./Pages/Employee/Dashboard"
import AdminDashboard from "./Pages/Admin/Dashboard"

function App() {
  return (
    <Router>
      <Routes>

        {/* Public Routing */}
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Customer Routing */}
        <Route path="/customer" element={<Customer />} />
        <Route path="/customer/appointment" element={<AppointmentBookingPage/>} />
        <Route path="/customer/services" element={<AppointmentBookingPage/>} />

        {/* Employee Routing */}
        <Route path="/employee" element = {<EmployeeDashboard/>} />

        {/* Admin Routing */}
        <Route path="/admin" element = {<AdminDashboard/>} />




      </Routes>
    </Router>
  );
}

export default App;
