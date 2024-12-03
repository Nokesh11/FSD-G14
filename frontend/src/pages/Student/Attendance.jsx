import React, { useState, useEffect, useCallback } from "react";
import { CSVLink } from "react-csv";
import axios from "axios";

const Attendance = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Previous logic remains the same (fetchAttendance, saveAttendance, etc.)
  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/attendance`);
        const { students, classes, attendance } = response.data;
        setStudents(students || []);
        setClasses(classes || []);
        setAttendance(attendance || {});
        setIsDataLoaded(true);
      } catch (error) {
        console.error("Error fetching attendance data:", error.message);
      }
    };

    fetchAttendance();
  }, []);

  const saveAttendance = useCallback(async () => {
    if (!isDataLoaded) return;
    try {
      await axios.post(`${process.env.REACT_APP_BASE_URL}/attendance`, {
        students,
        classes,
        attendance,
      });
    } catch (error) {
      console.error("Error saving attendance data:", error.message);
    }
  }, [students, classes, attendance, isDataLoaded]);

  useEffect(() => {
    saveAttendance();
  }, [students, classes, attendance, saveAttendance]);

  const addStudent = () => {
    const rollNumber = prompt("Enter student roll number:");
    const name = prompt("Enter student name:");
    if (rollNumber && name) {
      setStudents([...students, { rollNumber, name }]);
    }
  };

  const addClass = () => {
    const className = prompt("Enter class name:");
    if (className) {
      setClasses([...classes, className]);
    }
  };

  const updateAttendance = (rollNumber, className, value) => {
    const updatedAttendance = { ...attendance };
    updatedAttendance[rollNumber] = updatedAttendance[rollNumber] || {};
    updatedAttendance[rollNumber][className] = value;
    setAttendance(updatedAttendance);
  };

  const exportData = () => {
    return students.map((student) => {
      const row = { RollNumber: student.rollNumber, Name: student.name };
      classes.forEach((className) => {
        row[className] = attendance[student.rollNumber]?.[className] || '';
      });
      return row;
    });
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'end',
      padding: '20px',
      backgroundColor: '#f0f2f5',
      width: '100%',
      overflow: 'hidden'
    }}>
      <div style={{
        width: '100%',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        padding: '20px'
      }}>
        <h1 style={{
          textAlign: 'center',
          color: '#333',
          marginBottom: '20px',
          borderBottom: '2px solid #f0f0f0',
          paddingBottom: '10px'
        }}>
          Attendance Sheet
        </h1>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '20px'
        }}>
          <button
            onClick={addStudent}
            style={{
              padding: '10px 15px',
              backgroundColor: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Add Student
          </button>
          <button
            onClick={addClass}
            style={{
              padding: '10px 15px',
              backgroundColor: '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Add Class
          </button>
          <CSVLink data={exportData()} filename="attendance.csv">
            <button
              style={{
                padding: '10px 15px',
                backgroundColor: '#FF9800',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Export to CSV
            </button>
          </CSVLink>
        </div>
        <div style={{
          overflowX: 'auto',  // This ensures horizontal scrolling
          width: '100%'
        }}>
          <table style={{
            width: 'max-content',  // Makes table wider than container
            minWidth: '100%',      // Ensures it takes full width of container
            borderCollapse: 'collapse',
            marginTop: '10px'
          }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa' }}>
                <th style={tableHeaderStyle}>Roll Number</th>
                <th style={tableHeaderStyle}>Student Name</th>
                {classes.map((className, index) => (
                  <th key={index} style={tableHeaderStyle}>{className}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #e0e0e0' }}>
                  <td style={tableCellStyle}>{student.rollNumber}</td>
                  <td style={tableCellStyle}>{student.name}</td>
                  {classes.map((className, classIndex) => (
                    <td key={classIndex} style={tableCellStyle}>
                      <input
                        type="text"
                        value={
                          attendance[student.rollNumber]?.[className] || ''
                        }
                        onChange={(e) =>
                          updateAttendance(
                            student.rollNumber,
                            className,
                            e.target.value
                          )
                        }
                        style={{
                          width: '150px',  // Fixed width for input
                          padding: '8px',
                          border: '1px solid #ddd',
                          borderRadius: '4px'
                        }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Styles for table headers and cells
const tableHeaderStyle = {
  padding: '12px',
  textAlign: 'left',
  backgroundColor: '#f8f9fa',
  borderBottom: '2px solid #dee2e6',
  color: '#495057',
  whiteSpace: 'nowrap'  // Prevent header text from wrapping
};

const tableCellStyle = {
  padding: '12px',
  borderBottom: '1px solid #e0e0e0',
  whiteSpace: 'nowrap'  // Prevent cell content from wrapping
};
// import React, { useState } from 'react';
// import { DataGrid } from '@mui/x-data-grid';
// import { Button } from '@mui/material';
// import Checkbox from '@mui/material/Checkbox';
// import dayjs from 'dayjs';

// function Attendance() {
//   // Initial rows data with default attendance fields
//   const [rows, setRows] = useState([
//     { id: 1, col1: 'Yojith', col2: 'S20220010201' },
//     { id: 2, col1: 'Deepak', col2: 'S20220010059' },
//     { id: 3, col1: 'Hruthik', col2: 'S20220010050' }
//   ]);

//   // Initial columns setup for Name and Roll No.
//   const [columns, setColumns] = useState([
//     { field: 'col1', headerName: 'Name', width: 150 },
//     { field: 'col2', headerName: 'Roll No.', width: 150 }
//   ]);

//   // Function to handle checkbox change for specific dates
//   const handleCheckboxChange = (id, field) => {
//     setRows((prevRows) =>
//       prevRows.map((row) =>
//         row.id === id ? { ...row, [field]: !row[field] } : row
//       )
//     );
//   };

//   // Function to add a new column with the current date
//   const addColumn = () => {
//     // Get the current date in DD-MM-YYYY format
//     const currentDate = dayjs().format('DD-MM-YYYY');

//     // Create a new column with the date as the header
//     const newCol = {
//       field: currentDate, // Use date as the unique field identifier
//       headerName: currentDate,
//       width: 150,
//       renderCell: (params) => (
//         <Checkbox
//           checked={!!params.value} // Display the checkbox checked state
//           onChange={() => handleCheckboxChange(params.id, currentDate)} // Handle change for this column
//           inputProps={{ 'aria-label': attendance checkbox for ${currentDate} }}
//         />
//       )
//     };

//     // Add the new column to columns array
//     setColumns([...columns, newCol]);

//     // Update rows to include the new date field for all entries, defaulted to false
//     setRows((prevRows) =>
//       prevRows.map((row) => ({
//         ...row,
//         [currentDate]: false // Initialize with false (unchecked) for new date column
//       }))
//     );
//   };

//   return (
//     <div style={{ height: 400, width: '100%' }}>
//       <Button
//         onClick={addColumn}
//         variant="contained"
//         color="primary"
//         style={{ marginBottom: 20 }}
//       >
//         Add Today's Attendance Column
//       </Button>
//       <DataGrid
//         rows={rows}
//         columns={columns}
//         pageSize={5}
//         getRowId={(row) => row.id}
//       />
//     </div>
//   );
// }

// export default Attendance;


export default Attendance;