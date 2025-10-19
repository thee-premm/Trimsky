-- ========================
-- 0. ENUM TYPES
-- ========================
CREATE TYPE gender_enum AS ENUM ('Male', 'Female', 'Other');
CREATE TYPE service_category AS ENUM ('HalfHour', 'OneHour', 'Other');
CREATE TYPE appointment_status AS ENUM ('Booked', 'Completed', 'Cancelled');
CREATE TYPE payment_mode AS ENUM ('Cash', 'Card', 'UPI', 'Other');

-- ========================
-- 1. CUSTOMER
-- ========================
CREATE TABLE Customer (
    CustomerID SERIAL PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Contact VARCHAR(15) UNIQUE NOT NULL,
    Gender gender_enum,
    LoginID VARCHAR(50) UNIQUE NOT NULL,
    Password VARCHAR(255) NOT NULL
);

-- ========================
-- 2. EMPLOYEE
-- ========================
CREATE TABLE Employee (
    EmployeeID SERIAL PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Contact VARCHAR(15) UNIQUE NOT NULL,
    Gender gender_enum,
    Salary DECIMAL(10,2),
    Speciality VARCHAR(100),
    Rating DECIMAL(3,2),
    LoginID VARCHAR(50) UNIQUE NOT NULL,
    Password VARCHAR(255) NOT NULL
);

-- ========================
-- 3. ADMIN
-- ========================
CREATE TABLE Admin (
    AdminID SERIAL PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Contact VARCHAR(15) UNIQUE NOT NULL,
    Gender gender_enum,
    LoginID VARCHAR(50) UNIQUE NOT NULL,
    Password VARCHAR(255) NOT NULL
);

-- ========================
-- 4. SCHEDULE
-- ========================
CREATE TABLE Schedule (
    ScheduleID SERIAL PRIMARY KEY,
    AdminID INT NOT NULL,
    Date DATE NOT NULL,
    OpenTime TIME NOT NULL,
    CloseTime TIME NOT NULL,
    CONSTRAINT fk_schedule_admin FOREIGN KEY (AdminID) 
        REFERENCES Admin(AdminID) ON DELETE CASCADE
);

-- ========================
-- 5. SCHEDULE DETAILS
-- ========================
CREATE TABLE ScheduleDetails (
    DetailID SERIAL PRIMARY KEY,
    ScheduleID INT NOT NULL,
    EmployeeID INT NOT NULL,
    StartTime TIME NOT NULL,
    EndTime TIME NOT NULL,
    BreakStart TIME,
    BreakEnd TIME,
    CONSTRAINT fk_sched_details_schedule FOREIGN KEY (ScheduleID) 
        REFERENCES Schedule(ScheduleID) ON DELETE CASCADE,
    CONSTRAINT fk_sched_details_employee FOREIGN KEY (EmployeeID) 
        REFERENCES Employee(EmployeeID) ON DELETE CASCADE
);

-- ========================
-- 6. SLOTS
-- ========================
CREATE TABLE Slots (
    SlotID SERIAL PRIMARY KEY,
    DetailID INT NOT NULL,
    StartTime TIME NOT NULL,
    EndTime TIME NOT NULL,
    IsBooked BOOLEAN DEFAULT FALSE,
    CONSTRAINT fk_slots_detail FOREIGN KEY (DetailID) 
        REFERENCES ScheduleDetails(DetailID) ON DELETE CASCADE
);

-- ========================
-- 7. SERVICES
-- ========================
CREATE TABLE Services (
    ServiceID SERIAL PRIMARY KEY,
    ServiceName VARCHAR(100) NOT NULL,
    Charges DECIMAL(10,2) NOT NULL,
    DurationMinutes INT NOT NULL,
    Category service_category
);

-- ========================
-- 8. EMPLOYEE_SERVICES (Bridge for M:N)
-- ========================
CREATE TABLE Employee_Service (
    ESID SERIAL PRIMARY KEY,
    EmployeeID INT NOT NULL,
    ServiceID INT NOT NULL,
    CONSTRAINT fk_es_employee FOREIGN KEY (EmployeeID) 
        REFERENCES Employee(EmployeeID) ON DELETE CASCADE,
    CONSTRAINT fk_es_service FOREIGN KEY (ServiceID) 
        REFERENCES Services(ServiceID) ON DELETE CASCADE,
    UNIQUE(EmployeeID, ServiceID)
);

-- ========================
-- 9. PRODUCTS
-- ========================
CREATE TABLE Products (
    ProductID SERIAL PRIMARY KEY,
    ProductName VARCHAR(100) NOT NULL,
    Price DECIMAL(10,2) NOT NULL,
    StockQuantity INT NOT NULL
);

-- ========================
-- 10. SALES
-- ========================
CREATE TABLE Sales (
    SaleID SERIAL PRIMARY KEY,
    ProductID INT NOT NULL,
    CustomerID INT NOT NULL,
    Quantity INT NOT NULL,
    Date DATE NOT NULL,
    CONSTRAINT fk_sales_product FOREIGN KEY (ProductID) 
        REFERENCES Products(ProductID) ON DELETE CASCADE,
    CONSTRAINT fk_sales_customer FOREIGN KEY (CustomerID) 
        REFERENCES Customer(CustomerID) ON DELETE CASCADE
);

-- ========================
-- 11. APPOINTMENT
-- ========================
CREATE TABLE Appointment (
    AppointmentID SERIAL PRIMARY KEY,
    CustomerID INT NOT NULL,
    EmployeeID INT NOT NULL,
    SlotID INT NOT NULL,
    Status appointment_status DEFAULT 'Booked',
    CONSTRAINT fk_appointment_customer FOREIGN KEY (CustomerID) 
        REFERENCES Customer(CustomerID) ON DELETE CASCADE,
    CONSTRAINT fk_appointment_employee FOREIGN KEY (EmployeeID) 
        REFERENCES Employee(EmployeeID) ON DELETE CASCADE,
    CONSTRAINT fk_appointment_slot FOREIGN KEY (SlotID) 
        REFERENCES Slots(SlotID) ON DELETE CASCADE
);

-- ========================
-- 12. APPOINTMENT_SERVICES
-- ========================
CREATE TABLE Appointment_Services (
    AppServiceID SERIAL PRIMARY KEY,
    AppointmentID INT NOT NULL,
    ServiceID INT NOT NULL,
    CONSTRAINT fk_app_services_appointment FOREIGN KEY (AppointmentID) 
        REFERENCES Appointment(AppointmentID) ON DELETE CASCADE,
    CONSTRAINT fk_app_services_service FOREIGN KEY (ServiceID) 
        REFERENCES Services(ServiceID) ON DELETE CASCADE,
    UNIQUE(AppointmentID, ServiceID)
);

-- ========================
-- 13. PAYMENT
-- ========================
CREATE TABLE Payment (
    PaymentID SERIAL PRIMARY KEY,
    AppointmentID INT NOT NULL,
    CustomerID INT NOT NULL,
    Amount DECIMAL(10,2) NOT NULL,
    ModeOfPayment payment_mode NOT NULL,
    PaymentDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_appointment FOREIGN KEY (AppointmentID) 
        REFERENCES Appointment(AppointmentID) ON DELETE CASCADE,
    CONSTRAINT fk_payment_customer FOREIGN KEY (CustomerID) 
        REFERENCES Customer(CustomerID) ON DELETE CASCADE
);

-- ========================
-- 14. FEEDBACK
-- ========================
CREATE TABLE Feedback (
    FeedbackID SERIAL PRIMARY KEY,
    AppointmentID INT NOT NULL,
    CustomerID INT NOT NULL,
    EmployeeID INT NOT NULL,
    Review TEXT,
    Rating DECIMAL(2,1) CHECK (Rating BETWEEN 0 AND 5),
    CONSTRAINT fk_feedback_appointment FOREIGN KEY (AppointmentID) 
        REFERENCES Appointment(AppointmentID) ON DELETE CASCADE,
    CONSTRAINT fk_feedback_customer FOREIGN KEY (CustomerID) 
        REFERENCES Customer(CustomerID) ON DELETE CASCADE,
    CONSTRAINT fk_feedback_employee FOREIGN KEY (EmployeeID) 
        REFERENCES Employee(EmployeeID) ON DELETE CASCADE
);
    