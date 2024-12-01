import React, { useState, useEffect } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Button, TextField, Box } from '@mui/material';
import Checkbox from '@mui/material/Checkbox';
import dayjs from 'dayjs';

function Attendance() {
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([
    { field: 'col1', headerName: 'Name', width: 150 },
    { field: 'col2', headerName: 'Roll No.', width: 150 }
  ]);
  const [newRow, setNewRow] = useState({ col1: '', col2: '' });
  const [sessionLabel, setSessionLabel] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/attendance')
      .then((res) => res.json())
      .then((data) => {
        setRows(data.rows || []);
        setColumns(data.columns || [
          { field: 'col1', headerName: 'Name', width: 150 },
          { field: 'col2', headerName: 'Roll No.', width: 150 }
        ]);
      })
      .catch((err) => console.error('Error fetching attendance:', err));
  }, []);

  const saveData = (updatedRows, updatedColumns) => {
    const dataToSave = { rows: updatedRows, columns: updatedColumns };
    fetch('http://localhost:5000/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dataToSave)
    }).catch((err) => console.error('Error saving attendance:', err));
  };

  const handleCheckboxChange = (id, field) => {
    const updatedRows = rows.map((row) =>
      row.id === id ? { ...row, [field]: !row[field] } : row
    );
    setRows(updatedRows);
    saveData(updatedRows, columns);
  };

  const addColumn = () => {
    if (!sessionLabel.trim()) {
      alert('Please specify a session label (e.g., Morning, Class 2).');
      return;
    }

    const currentDate = dayjs().format('DD-MM-YYYY');
    const columnHeader = `${currentDate} (${sessionLabel})`;

    const newCol = {
      field: columnHeader,
      headerName: columnHeader,
      width: 200,
      renderCell: (params) => (
        <Checkbox
          checked={!!params.value}
          onChange={() => handleCheckboxChange(params.id, columnHeader)}
          inputProps={{ 'aria-label': `attendance checkbox for ${columnHeader}` }}
        />
      )
    };

    const updatedColumns = [...columns, newCol];
    setColumns(updatedColumns);

    const updatedRows = rows.map((row) => ({
      ...row,
      [columnHeader]: false
    }));
    setRows(updatedRows);
    saveData(updatedRows, updatedColumns);

    // Clear session label input
    setSessionLabel('');
  };

  const addRow = () => {
    if (!newRow.col1 || !newRow.col2) {
      alert('Please fill out both Name and Roll No.');
      return;
    }

    const newRowData = {
      id: rows.length + 1,
      col1: newRow.col1,
      col2: newRow.col2
    };

    const updatedRows = [...rows, newRowData];
    setRows(updatedRows);
    saveData(updatedRows, columns);

    setNewRow({ col1: '', col2: '' });
  };

  return (
    <div style={{ height: 500, width: '100%' }}>
      <Box style={{ marginBottom: 20, display: 'flex', gap: '10px' }}>
        <TextField
          label="Session Label"
          value={sessionLabel}
          onChange={(e) => setSessionLabel(e.target.value)}
          placeholder="E.g., Morning, Afternoon"
        />
        <Button onClick={addColumn} variant="contained" color="primary">
          Add Attendance Column
        </Button>
      </Box>
      <Box style={{ marginBottom: 20, display: 'flex', gap: '10px' }}>
        <TextField
          label="Name"
          value={newRow.col1}
          onChange={(e) => setNewRow({ ...newRow, col1: e.target.value })}
        />
        <TextField
          label="Roll No."
          value={newRow.col2}
          onChange={(e) => setNewRow({ ...newRow, col2: e.target.value })}
        />
        <Button onClick={addRow} variant="contained" color="secondary">
          Add Row
        </Button>
      </Box>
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