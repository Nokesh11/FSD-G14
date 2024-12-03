import React, { useState, useEffect, useCallback } from "react";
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
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import { useNavigate, useLocation } from "react-router-dom";

const ScoresManagement = () => {
  const [students, setStudents] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState([]);
  const [scores, setScores] = useState({});
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState("");
  const [newItem, setNewItem] = useState({ name: "", maxMarks: "" });

  const location = useLocation();
  const navigate = useNavigate();
  const { courseName, section, year } = location.state || {};

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/course-details`, {
          params: { courseName, year, section }
        });
        const { students, quizzes, assignments, exams, scores } = response.data;
        setStudents(students || []);
        setQuizzes(quizzes || []);
        setAssignments(assignments || []);
        setExams(exams || []);
        setScores(scores || {});
        setIsDataLoaded(true);
      } catch (error) {
        console.error("Error fetching course data:", error.message);
      }
    };
    if (courseName && section) {
      fetchCourseData();
    }
  }, [courseName, section, year]);

  const saveScores = useCallback(async () => {
    if (!isDataLoaded) return;
    try {
      await axios.post(`${process.env.REACT_APP_BASE_URL}/update-scores`, {
        courseName,
        year,
        section,
        scores
      });
    } catch (error) {
      console.error("Error saving scores:", error.message);
    }
  }, [courseName, section, year, scores, isDataLoaded]);

  useEffect(() => {
    saveScores();
  }, [scores, saveScores]);

  const handleOpenDialog = (type) => {
    setDialogType(type);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setNewItem({ name: "", maxMarks: "" });
  };

  const handleAddItem = async () => {
    if (!newItem.name || !newItem.maxMarks) return;

    try {
      const endpoint = `${process.env.REACT_APP_BASE_URL}/course/add-${dialogType.toLowerCase()}`;
      const courseID = `${courseName}-${year}-${section}`;
      const addData = await axios.post(endpoint, {
        courseID: courseID, 
        [`${dialogType.toLowerCase()}Name`]: newItem.name,
        maxMarks: parseInt(newItem.maxMarks)
      });

      if (addData.status !== 200) {
        alert(`Error adding ${dialogType}`);
        return;
      }

      const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/course/`, {
        params: { courseName, year, section }
      });

      switch (dialogType) {
        case "Quiz": setQuizzes(response.data.quizzes); break;
        case "Assignment": setAssignments(response.data.assignments); break;
        case "Exam": setExams(response.data.exams); break;
        default: break;
      }

      handleCloseDialog();
    } catch (error) {
      console.error(`Error adding ${dialogType}:`, error.message);
    }
  };

  const updateScore = (studentId, type, itemName, score) => {
    const updatedScores = { ...scores };
    if (!updatedScores[studentId]) {
      updatedScores[studentId] = {};
    }
    if (!updatedScores[studentId][type]) {
      updatedScores[studentId][type] = {};
    }
    updatedScores[studentId][type][itemName] = parseFloat(score);
    setScores(updatedScores);
  };

  const exportData = () => {
    return students.map((student) => {
      const row = {
        StudentID: student.id,
        Name: student.name
      };
      quizzes.forEach((quiz) => {
        row[`Quiz_${quiz.name}`] = scores[student.id]?.quizzes?.[quiz.name] || '';
      });
      assignments.forEach((assignment) => {
        row[`Assignment_${assignment.name}`] = scores[student.id]?.assignments?.[assignment.name] || '';
      });
      exams.forEach((exam) => {
        row[`Exam_${exam.name}`] = scores[student.id]?.exams?.[exam.name] || '';
      });
      return row;
    });
  };

  return (
    <Paper elevation={3} sx={{ p: 3, m: 2, backgroundColor: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2 style={{ color: "#904dd3", margin: 0 }}>
          {courseName} - Section {section} ({year})
        </h2>
        <div style={{ display: "flex", gap: "10px" }}>
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => handleOpenDialog("Quiz")}
            sx={{ backgroundColor: "#4CAF50", "&:hover": { backgroundColor: "#45a049" } }}
          >
            Add Quiz
          </Button>
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => handleOpenDialog("Assignment")}
            sx={{ backgroundColor: "#2196F3", "&:hover": { backgroundColor: "#1976d2" } }}
          >
            Add Assignment
          </Button>
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => handleOpenDialog("Exam")}
            sx={{ backgroundColor: "#FF9800", "&:hover": { backgroundColor: "#f57c00" } }}
          >
            Add Exam
          </Button>
          <CSVLink data={exportData()} filename="course_scores.csv" style={{ textDecoration: "none" }}>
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
              <TableCell sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}>Student ID</TableCell>
              <TableCell sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}>Name</TableCell>
              {quizzes.map((quiz, index) => (
                <TableCell key={index} sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}>
                  {quiz.name} (Max: {quiz.maxMarks})
                </TableCell>
              ))}
              {assignments.map((assignment, index) => (
                <TableCell key={index} sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}>
                  {assignment.name} (Max: {assignment.maxMarks})
                </TableCell>
              ))}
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
                {quizzes.map((quiz, index) => (
                  <TableCell key={index}>
                    <TextField
                      type="number"
                      size="small"
                      value={scores[student.id]?.quizzes?.[quiz.name] || ""}
                      onChange={(e) => updateScore(student.id, "quizzes", quiz.name, e.target.value)}
                      sx={{ width: "100px" }}
                    />
                  </TableCell>
                ))}
                {assignments.map((assignment, index) => (
                  <TableCell key={index}>
                    <TextField
                      type="number"
                      size="small"
                      value={scores[student.id]?.assignments?.[assignment.name] || ""}
                      onChange={(e) => updateScore(student.id, "assignments", assignment.name, e.target.value)}
                      sx={{ width: "100px" }}
                    />
                  </TableCell>
                ))}
                {exams.map((exam, index) => (
                  <TableCell key={index}>
                    <TextField
                      type="number"
                      size="small"
                      value={scores[student.id]?.exams?.[exam.name] || ""}
                      onChange={(e) => updateScore(student.id, "exams", exam.name, e.target.value)}
                      sx={{ width: "100px" }}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>Add New {dialogType}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label={`${dialogType} Name`}
            fullWidth
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Maximum Marks"
            type="number"
            fullWidth
            value={newItem.maxMarks}
            onChange={(e) => setNewItem({ ...newItem, maxMarks: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleAddItem} variant="contained" sx={{ backgroundColor: "#904dd3" }}>
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default ScoresManagement;