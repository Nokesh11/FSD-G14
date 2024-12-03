import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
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

const Quizzes = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { courseId } = useParams(); 
  const courseID = courseId;
  const [students, setStudents] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [scores, setScores] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [newQuiz, setNewQuiz] = useState({ name: "", maxMarks: "" });

  useEffect(() => {
    const fetchQuizData = async () => {
      try {
        const response = await axios.post(
          `${process.env.REACT_APP_BASE_URL}/course/get-all-quiz-ids-of-a-course`,
          { courseID: courseID },
          { withCredentials: true }
        );
        console.log(response.data);
        // setStudents(response.data.students || []);
        // setQuizzes(response.data.quizzes || []);
        // setScores(response.data.scores || {});
      } catch (error) {
        console.error("Error fetching quiz data:", error);
      }
    };
    if (courseID) {
      fetchQuizData();
    }
  }, [courseID]);

  const handleAddQuiz = async () => {
    if (!newQuiz.name || !newQuiz.maxMarks) return;
    try {
      await axios.post(`${process.env.REACT_APP_BASE_URL}/add-quiz`, {
        courseID: courseID,
        quizName: newQuiz.name,
        maxMarks: parseInt(newQuiz.maxMarks),
      });
      setQuizzes([...quizzes, newQuiz]);
      setOpenDialog(false);
      setNewQuiz({ name: "", maxMarks: "" });
    } catch (error) {
      console.error("Error adding quiz:", error);
    }
  };

  const updateScore = (studentId, quizName, score) => {
    setScores((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [quizName]: parseFloat(score),
      },
    }));
  };

  const exportData = () => {
    return students.map((student) => ({
      StudentID: student.id,
      Name: student.name,
      ...quizzes.reduce(
        (acc, quiz) => ({
          ...acc,
          [`Quiz_${quiz.name}`]: scores[student.id]?.[quiz.name] || "",
        }),
        {}
      ),
    }));
  };

  return (
    <Paper elevation={3} sx={{ p: 3, m: 2, backgroundColor: "#fff" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Typography variant="h4" sx={{ color: "#4CAF50" }}>
            {courseID} - Quizzes
            <Typography
              component="span"
              variant="h6"
              sx={{ ml: 2, color: "#666" }}
            >
              Section {courseID?.split('-')[2]} | {courseID?.split('-')[1]}
            </Typography>
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => setOpenDialog(true)}
            sx={{
              backgroundColor: "#4CAF50",
              "&:hover": { backgroundColor: "#45a049" },
            }}
          >
            Add Quiz
          </Button>
          <CSVLink
            data={exportData()}
            filename={`${courseID}_quizzes.csv`}
            style={{ textDecoration: "none" }}
          >
            <Button
              startIcon={<FileDownloadIcon />}
              variant="contained"
              sx={{
                backgroundColor: "#4CAF50",
                "&:hover": { backgroundColor: "#45a049" },
              }}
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
              <TableCell
                sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}
              >
                Student ID
              </TableCell>
              <TableCell
                sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}
              >
                Name
              </TableCell>
              {quizzes.map((quiz, index) => (
                <TableCell
                  key={index}
                  sx={{ backgroundColor: "#f5f5f5", fontWeight: "bold" }}
                >
                  {quiz.name} (Max: {quiz.maxMarks})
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
                      value={scores[student.id]?.[quiz.name] || ""}
                      onChange={(e) =>
                        updateScore(student.id, quiz.name, e.target.value)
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

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Add New Quiz</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Quiz Name"
            fullWidth
            value={newQuiz.name}
            onChange={(e) => setNewQuiz({ ...newQuiz, name: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Maximum Marks"
            type="number"
            fullWidth
            value={newQuiz.maxMarks}
            onChange={(e) =>
              setNewQuiz({ ...newQuiz, maxMarks: e.target.value })
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleAddQuiz}
            variant="contained"
            sx={{ backgroundColor: "#4CAF50" }}
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default Quizzes;
