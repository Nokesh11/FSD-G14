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

import React, { useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Button, TextField } from '@mui/material';

function Attendance() {
  // Initial rows with basic student information
  const [rows, setRows] = useState([
    { id: 1, col1: 'Yojith', col2: 'S20220010201' },
    { id: 2, col1: 'Deepak', col2: 'S20220010059' },
    { id: 3, col1: 'Hruthik', col2: 'S20220010050' }
  ]);

  // Initial columns with Name and Roll No.
  const [columns, setColumns] = useState([
    { field: 'col1', headerName: 'Name', width: 150 },
    { field: 'col2', headerName: 'Roll No.', width: 150 }
  ]);

  // State to hold the new column name input (e.g., Quiz, Assignment)
  const [newColumnName, setNewColumnName] = useState('');

  // Function to handle text input changes in the custom columns
  const handleInputChange = (id, field, value) => {
    setRows((prevRows) =>
      prevRows.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      )
    );
  };

  // Function to add a new custom column based on user input
  const addColumn = () => {
    // If no name is provided, don't add the column
    if (!newColumnName.trim()) return;

    // Create a new column with user-defined header name
    const newCol = {
      field: newColumnName, // Use the input name as the field identifier
      headerName: newColumnName,
      width: 150,
      renderCell: (params) => (
        <TextField
          type="text"
          size="small"
          value={params.value || ''}
          onChange={(e) =>
            handleInputChange(params.id, newColumnName, e.target.value)
          }
          inputProps={{
            'aria-label': `input for ${newColumnName}`
          }}
          variant="outlined"
          style={{ width: '100%' }}
        />
      )
    };

    // Add the new column to the columns array
    setColumns([...columns, newCol]);

    // Update rows to include the new custom column with empty string values
    setRows((prevRows) =>
      prevRows.map((row) => ({
        ...row,
        [newColumnName]: '' // Initialize with empty string
      }))
    );

    // Clear the input field after adding the column
    setNewColumnName('');
  };

  return (
    <div style={{ height: 400, width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
        {/* TextField to take custom column name input */}
        <TextField
          label="New Column Name"
          variant="outlined"
          value={newColumnName}
          onChange={(e) => setNewColumnName(e.target.value)}
          style={{ marginRight: 10 }}
        />
        <Button onClick={addColumn} variant="contained" color="primary">
          Add Column
        </Button>
      </div>
      <DataGrid
        rows={rows}
        columns={columns}
        pageSize={5}
        getRowId={(row) => row.id}
      />
    </div>
  );
}

export default Attendance;