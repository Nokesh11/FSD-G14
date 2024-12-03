import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CSVLink } from "react-csv";
import axios from "axios";
import {
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const Assignments = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { courseName, section, year } = location.state || {};

  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [scores, setScores] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [newAssignment, setNewAssignment] = useState({ name: "", maxMarks: "" });

  useEffect(() => {
    const fetchAssignmentData = async () => {
      try {
        const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/assignment-details`, {
          params: { courseName, year, section }
        });
        setStudents(response.data.students || []);
        setAssignments(response.data.assignments || []);
        setScores(response.data.scores || {});
      } catch (error) {
        console.error("Error fetching assignment data:", error);
      }
    };
    if (courseName && section) {
      fetchAssignmentData();
    }
  }, [courseName, section, year]);

  const handleAddAssignment = async () => {
    if (!newAssignment.name || !newAssignment.maxMarks) return;
    try {
      await axios.post(`${process.env.REACT_APP_BASE_URL}/add-assignment`, {
        courseName,
        year,
        section,
        assignmentName: newAssignment.name,
        maxMarks: parseInt(newAssignment.maxMarks)
      });
      setAssignments([...assignments, newAssignment]);
      setOpenDialog(false);
      setNewAssignment({ name: "", maxMarks: "" });
    } catch (error) {
      console.error("Error adding assignment:", error);
    }
  };

  const updateScore = (studentId, assignmentName, score) => {
    setScores(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [assignmentName]: parseFloat(score)
      }
    }));
  };

  const exportData = () => {
    return students.map(student => ({
      StudentID: student.id,
      Name: student.name,
      ...assignments.reduce((acc, assignment) => ({
        ...acc,
        [`Assignment_${assignment.name}`]: scores[student.id]?.[assignment.name] || ''
      }), {})
    }));
  };

  return (
    <Paper elevation={3} sx={{ p: 3, m: 2, backgroundColor: "#fff" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Typography variant="h4" sx={{ color: "#2196F3" }}>
            {courseName} - Assignments
            <Typography component="span" variant="h6" sx={{ ml: 2, color: "#666" }}>
              Section {section} | {year}
            </Typography>
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => setOpenDialog(true)}
            sx={{ backgroundColor: "#2196F3" }}
          >
            Add Assignment
          </Button>
          <CSVLink data={exportData()} filename={`${courseName}_assignments.csv`}>
            <Button
              startIcon={<FileDownloadIcon />}
              variant="contained"
              sx={{ backgroundColor: "#2196F3" }}
            >
              Export CSV
            </Button>
          </CSVLink>
        </Box>
      </Box>

      <TableContainer sx={{ maxHeight: "70vh" }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}>Student ID</TableCell>
              <TableCell sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}>Name</TableCell>
              {assignments.map((assignment, index) => (
                <TableCell key={index} sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}>
                  {assignment.name} (Max: {assignment.maxMarks})
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id} hover>
                <TableCell>{student.id}</TableCell>
                <TableCell>{student.name}</TableCell>
                {assignments.map((assignment, index) => (
                  <TableCell key={index}>
                    <TextField
                      type="number"
                      size="small"
                      value={scores[student.id]?.[assignment.name] || ""}
                      onChange={(e) => updateScore(student.id, assignment.name, e.target.value)}
                      sx={{ width: "100px" }}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Add New Assignment</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Assignment Name"
            fullWidth
            value={newAssignment.name}
            onChange={(e) => setNewAssignment({ ...newAssignment, name: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Maximum Marks"
            type="number"
            fullWidth
            value={newAssignment.maxMarks}
            onChange={(e) => setNewAssignment({ ...newAssignment, maxMarks: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAddAssignment} variant="contained" sx={{ backgroundColor: "#2196F3" }}>
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default Assignments;