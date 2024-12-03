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

const Exams = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { courseName, section, year } = location.state || {};

  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [scores, setScores] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [newExam, setNewExam] = useState({ name: "", maxMarks: "" });

  useEffect(() => {
    const fetchExamData = async () => {
      try {
        const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/exam-details`, {
          params: { courseName, year, section }
        });
        setStudents(response.data.students || []);
        setExams(response.data.exams || []);
        setScores(response.data.scores || {});
      } catch (error) {
        console.error("Error fetching exam data:", error);
      }
    };
    if (courseName && section) {
      fetchExamData();
    }
  }, [courseName, section, year]);

  const handleAddExam = async () => {
    if (!newExam.name || !newExam.maxMarks) return;
    try {
      await axios.post(`${process.env.REACT_APP_BASE_URL}/add-exam`, {
        courseName,
        year,
        section,
        examName: newExam.name,
        maxMarks: parseInt(newExam.maxMarks)
      });
      setExams([...exams, newExam]);
      setOpenDialog(false);
      setNewExam({ name: "", maxMarks: "" });
    } catch (error) {
      console.error("Error adding exam:", error);
    }
  };

  const updateScore = (studentId, examName, score) => {
    setScores(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [examName]: parseFloat(score)
      }
    }));
  };

  const exportData = () => {
    return students.map(student => ({
      StudentID: student.id,
      Name: student.name,
      ...exams.reduce((acc, exam) => ({
        ...acc,
        [`Exam_${exam.name}`]: scores[student.id]?.[exam.name] || ''
      }), {})
    }));
  };

  return (
    <Paper elevation={3} sx={{ p: 3, m: 2, backgroundColor: "#fff" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Typography variant="h4" sx={{ color: "#FF9800" }}>
            {courseName} - Exams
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
            sx={{ backgroundColor: "#FF9800" }}
          >
            Add Exam
          </Button>
          <CSVLink data={exportData()} filename={`${courseName}_exams.csv`}>
            <Button
              startIcon={<FileDownloadIcon />}
              variant="contained"
              sx={{ backgroundColor: "#FF9800" }}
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
              {exams.map((exam, index) => (
                <TableCell key={index} sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}>
                  {exam.name} (Max: {exam.maxMarks})
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id} hover>
                <TableCell>{student.id}</TableCell>
                <TableCell>{student.name}</TableCell>
                {exams.map((exam, index) => (
                  <TableCell key={index}>
                    <TextField
                      type="number"
                      size="small"
                      value={scores[student.id]?.[exam.name] || ""}
                      onChange={(e) => updateScore(student.id, exam.name, e.target.value)}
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
        <DialogTitle>Add New Exam</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Exam Name"
            fullWidth
            value={newExam.name}
            onChange={(e) => setNewExam({ ...newExam, name: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Maximum Marks"
            type="number"
            fullWidth
            value={newExam.maxMarks}
            onChange={(e) => setNewExam({ ...newExam, maxMarks: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAddExam} variant="contained" sx={{ backgroundColor: "#FF9800" }}>
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default Exams;