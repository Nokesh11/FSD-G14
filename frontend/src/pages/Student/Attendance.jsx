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
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const Attendance = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { courseName, section, year } = location.state || {};

  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [openAddStudentDialog, setOpenAddStudentDialog] = useState(false);
  const [openAddClassDialog, setOpenAddClassDialog] = useState(false);
  const [newStudent, setNewStudent] = useState({ rollNumber: "", name: "" });
  const [newClass, setNewClass] = useState("");

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/attendance`, {
          params: { courseName, section, year }
        });
        const { students, classes, attendance } = response.data;
        setStudents(students || []);
        setClasses(classes || []);
        setAttendance(attendance || {});
        setIsDataLoaded(true);
      } catch (error) {
        console.error("Error fetching attendance data:", error.message);
      }
    };
    if (courseName && section) {
      fetchAttendance();
    }
  }, [courseName, section, year]);

  const saveAttendance = useCallback(async () => {
    if (!isDataLoaded) return;
    try {
      await axios.post(`${process.env.REACT_APP_BASE_URL}/attendance`, {
        courseName,
        section,
        year,
        students,
        classes,
        attendance,
      });
    } catch (error) {
      console.error("Error saving attendance data:", error.message);
    }
  }, [courseName, section, year, students, classes, attendance, isDataLoaded]);

  useEffect(() => {
    saveAttendance();
  }, [students, classes, attendance, saveAttendance]);

  const handleAddStudent = () => {
    if (newStudent.rollNumber && newStudent.name) {
      setStudents([...students, newStudent]);
      setNewStudent({ rollNumber: "", name: "" });
      setOpenAddStudentDialog(false);
    }
  };

  const handleAddClass = () => {
    if (newClass) {
      setClasses([...classes, newClass]);
      setNewClass("");
      setOpenAddClassDialog(false);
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
        row[className] = attendance[student.rollNumber]?.[className] || "";
      });
      return row;
    });
  };

  return (
    <Paper elevation={3} sx={{ p: 3, m: 2, backgroundColor: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <IconButton 
            onClick={() => navigate("/attendance")}
            sx={{ color: "#904dd3", mr: 2 }}
          >
            <ArrowBackIcon />
          </IconButton>
          <h2 style={{ color: "#904dd3", margin: 0 }}>
            {courseName} - Section {section} ({year}) Attendance
          </h2>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => setOpenAddStudentDialog(true)}
            sx={{ backgroundColor: "#904dd3", "&:hover": { backgroundColor: "#7c40b5" } }}
          >
            Add Student
          </Button>
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => setOpenAddClassDialog(true)}
            sx={{ backgroundColor: "#904dd3", "&:hover": { backgroundColor: "#7c40b5" } }}
          >
            Add Class
          </Button>
          <CSVLink data={exportData()} filename="attendance.csv" style={{ textDecoration: "none" }}>
            <Button
              startIcon={<FileDownloadIcon />}
              variant="contained"
              sx={{ backgroundColor: "#904dd3", "&:hover": { backgroundColor: "#7c40b5" } }}
            >
              Export CSV
            </Button>
          </CSVLink>
        </div>
      </div>

      <TableContainer sx={{ maxHeight: "70vh" }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}>Roll Number</TableCell>
              <TableCell sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}>Name</TableCell>
              {classes.map((className, index) => (
                <TableCell key={index} sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}>
                  {className}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {students.map((student, index) => (
              <TableRow key={index} hover>
                <TableCell>{student.rollNumber}</TableCell>
                <TableCell>{student.name}</TableCell>
                {classes.map((className, classIndex) => (
                  <TableCell key={classIndex}>
                    <TextField
                      size="small"
                      value={attendance[student.rollNumber]?.[className] || ""}
                      onChange={(e) =>
                        updateAttendance(student.rollNumber, className, e.target.value)
                      }
                      sx={{ width: "100px" }}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openAddStudentDialog} onClose={() => setOpenAddStudentDialog(false)}>
        <DialogTitle>Add New Student</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Roll Number"
            fullWidth
            value={newStudent.rollNumber}
            onChange={(e) => setNewStudent({ ...newStudent, rollNumber: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Name"
            fullWidth
            value={newStudent.name}
            onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddStudentDialog(false)}>Cancel</Button>
          <Button onClick={handleAddStudent} variant="contained" sx={{ backgroundColor: "#904dd3" }}>
            Add
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openAddClassDialog} onClose={() => setOpenAddClassDialog(false)}>
        <DialogTitle>Add New Class</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Class Name"
            fullWidth
            value={newClass}
            onChange={(e) => setNewClass(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddClassDialog(false)}>Cancel</Button>
          <Button onClick={handleAddClass} variant="contained" sx={{ backgroundColor: "#904dd3" }}>
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default Attendance;