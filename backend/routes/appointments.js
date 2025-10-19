// backend/routes/appointments.js
const express = require('express');
const pool = require('../db');
const router = express.Router();

// === GET APPOINTMENTS FOR A SPECIFIC EMPLOYEE ON A SPECIFIC DATE ===
// @route   GET /api/appointments/employee/:employeeId/:date
router.get('/employee/:employeeId/:date', async (req, res) => {
    const { employeeId, date } = req.params;

    try {
        // Yeh ek advanced SQL query hai jo kai tables ko join karti hai.
        // Iska kaam hai ek employee ke liye uski saari appointments, customer ke naam,
        // time, aur services ke saath laana.
        const appointmentsQuery = `
            SELECT
                a.AppointmentID,
                a.Status,
                c.Name AS CustomerName,
                s.StartTime,
                (SELECT MAX(s2.EndTime) FROM Slots s2 WHERE s2.SlotID IN (
                    SELECT SlotID FROM Appointment_Slots WHERE AppointmentID = a.AppointmentID
                )) AS EndTime,
                json_agg(
                    json_build_object(
                        'name', serv.ServiceName,
                        'duration', serv.DurationMinutes
                    )
                ) AS services
            FROM Appointment a
            JOIN Customer c ON a.CustomerID = c.CustomerID
            JOIN Slots s ON a.SlotID = s.SlotID -- Assuming SlotID in Appointment is the start slot
            JOIN ScheduleDetails sd ON s.DetailID = sd.DetailID
            JOIN Schedule sch ON sd.ScheduleID = sch.ScheduleID
            LEFT JOIN Appointment_Services "as" ON a.AppointmentID = "as".AppointmentID
            LEFT JOIN Services serv ON "as".ServiceID = serv.ServiceID
            WHERE a.EmployeeID = $1 AND sch.Date = $2
            GROUP BY a.AppointmentID, c.Name, s.StartTime
            ORDER BY s.StartTime;
        `;
        
        // Note: The above query assumes a helper table "Appointment_Slots" might be needed for multi-slot appointments.
        // For now, let's simplify for the current schema.

        const simplifiedQuery = `
            SELECT 
                a.AppointmentID, a.Status,
                c.Name as CustomerName,
                s.StartTime, s.EndTime,
                (SELECT json_agg(json_build_object('name', serv.ServiceName)) FROM Services serv JOIN Appointment_Services "as" ON serv.ServiceID = "as".ServiceID WHERE "as".AppointmentID = a.AppointmentID) as services
            FROM Appointment a
            JOIN Customer c ON a.CustomerID = c.CustomerID
            JOIN Slots s ON a.SlotID = s.SlotID
            JOIN ScheduleDetails sd ON s.DetailID = sd.DetailID
            JOIN Schedule sch ON sd.ScheduleID = sch.ScheduleID
            WHERE a.EmployeeID = $1 AND sch.Date = $2
            ORDER BY s.StartTime;
        `;

        const appointments = await pool.query(simplifiedQuery, [employeeId, date]);
        res.json(appointments.rows);

    } catch (err) {
        console.error("Fetch Employee Appointments Error:", err.message);
        res.status(500).send('Server Error');
    }
});


// === Naya appointment book karna (Updated to handle multi-slot) ===
router.post('/', async (req, res) => {
    const { customerId, employeeId, serviceIds, slotIds } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const newAppointment = await client.query(
            "INSERT INTO Appointment (CustomerID, EmployeeID, SlotID, Status) VALUES ($1, $2, $3, 'Booked') RETURNING AppointmentID",
            [customerId, employeeId, slotIds[0]] // Assuming the first slot is the main reference
        );
        const appointmentId = newAppointment.rows[0].appointmentid;
        for (const serviceId of serviceIds) {
            await client.query("INSERT INTO Appointment_Services (AppointmentID, ServiceID) VALUES ($1, $2)",[appointmentId, serviceId]);
        }
        await client.query("UPDATE Slots SET IsBooked = TRUE WHERE SlotID = ANY($1::int[])", [slotIds]);
        await client.query('COMMIT');
        res.status(201).json({ msg: 'Appointment booked successfully!', appointmentId });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error("Booking Error:", err.message);
        res.status(500).send('Server Error');
    } finally {
        client.release();
    }
});


// === Mark an appointment as completed ===
router.put('/:id/complete', async (req, res) => {
    const { id } = req.params;
    try {
        const updatedAppointment = await pool.query(
            "UPDATE Appointment SET Status = 'Completed' WHERE AppointmentID = $1 RETURNING *",
            [id]
        );
        if (updatedAppointment.rows.length === 0) {
            return res.status(404).json({ msg: "Appointment not found." });
        }
        res.json(updatedAppointment.rows[0]);
    } catch (err) {
        console.error("Update Status Error:", err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

