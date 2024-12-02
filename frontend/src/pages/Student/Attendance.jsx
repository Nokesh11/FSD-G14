import React, { useState, useEffect, useCallback } from "react";
import { CSVLink } from "react-csv";
import "./../../stylesheets/attendance.css";
import axios from "axios";

const Attendance = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [isDataLoaded, setIsDataLoaded] = useState(false); // To track initial fetch

  // Fetch attendance data from backend on first render
  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await axios.get("http://localhost:5000/attendance");
        const { students, classes, attendance } = response.data;
        setStudents(students || []);
        setClasses(classes || ["Class 1"]);
        setAttendance(attendance || {});
        setIsDataLoaded(true); // Mark initial load complete
      } catch (error) {
        console.error("Error fetching attendance data:", error.message);
      }
    };

    fetchAttendance();
  }, []);

  // Save data to backend
  const saveAttendance = useCallback(async () => {
    if (!isDataLoaded) return; // Skip saving during initial load
    try {
      await axios.post("http://localhost:5000/attendance", {
        students,
        classes,
        attendance,
      });
    } catch (error) {
      console.error("Error saving attendance data:", error.message);
    }
  }, [students, classes, attendance, isDataLoaded]);

  // Trigger save when students, classes, or attendance updates
  useEffect(() => {
    saveAttendance();
  }, [students, classes, attendance, saveAttendance]);

  // Add a new student
  const addStudent = () => {
    const rollNumber = prompt("Enter student roll number:");
    const name = prompt("Enter student name:");
    if (rollNumber && name) {
      setStudents([...students, { rollNumber, name }]);
    }
  };

  // Add a new class
  const addClass = () => {
    const className = prompt("Enter class name:");
    if (className) {
      setClasses([...classes, className]);
    }
  };

  // Toggle attendance
  const toggleAttendance = (rollNumber, className) => {
    const updatedAttendance = { ...attendance };
    updatedAttendance[rollNumber] = updatedAttendance[rollNumber] || {};
    updatedAttendance[rollNumber][className] =
      !updatedAttendance[rollNumber][className];
    setAttendance(updatedAttendance);
  };

  // Prepare data for CSV export
  const exportData = () => {
    return students.map((student) => {
      const row = { RollNumber: student.rollNumber, Name: student.name };
      classes.forEach((className) => {
        row[className] = attendance[student.rollNumber]?.[className]
          ? "Present"
          : "Absent";
      });
      return row;
    });
  };

  return (
    <div className="attendance-container">
      <h1>Attendance Sheet</h1>
      <div className="actions">
        <button onClick={addStudent}>Add Student</button>
        <button onClick={addClass}>Add Class</button>
        <CSVLink data={exportData()} filename="attendance.csv">
          <button>Export to CSV</button>
        </CSVLink>
      </div>
      <table className="attendance-table">
        <thead>
          <tr>
            <th>Roll Number</th>
            <th>Student Name</th>
            {classes.map((className, index) => (
              <th key={index}>{className}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map((student, index) => (
            <tr key={index}>
              <td>{student.rollNumber}</td>
              <td>{student.name}</td>
              {classes.map((className, classIndex) => (
                <td key={classIndex}>
                  <input
                    type="checkbox"
                    checked={
                      attendance[student.rollNumber]?.[className] || false
                    }
                    onChange={() =>
                      toggleAttendance(student.rollNumber, className)
                    }
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Attendance;
