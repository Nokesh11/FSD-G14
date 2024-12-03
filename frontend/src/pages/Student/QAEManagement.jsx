import React, { useState, useEffect, useCallback } from "react";
import { CSVLink } from "react-csv";
import axios from "axios";

const QAEManagement = () => {
    const [course, setCourse] = useState({
        name: "",
        year: new Date().getFullYear(),
        section: ""
    });
    const [students, setStudents] = useState([]);
    const [quizzes, setQuizzes] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [exams, setExams] = useState([]);
    const [scores, setScores] = useState({});
    const [isDataLoaded, setIsDataLoaded] = useState(false);

    useEffect(() => {
        const fetchCourseData = async () => {
            try {
                // Assuming you have an endpoint to fetch course details
                const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/course-details`, {
                    params: {
                        courseName: course.name,
                        year: course.year,
                        section: course.section
                    }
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

        if (course.name && course.section) {
            fetchCourseData();
        }
    }, [course]);

    const saveScores = useCallback(async () => {
        if (!isDataLoaded) return;
        try {
            await axios.post(`${process.env.REACT_APP_BASE_URL}/update-scores`, {
                courseName: course.name,
                year: course.year,
                section: course.section,
                scores
            });
        } catch (error) {
            console.error("Error saving scores:", error.message);
        }
    }, [course, scores, isDataLoaded]);

    useEffect(() => {
        saveScores();
    }, [scores, saveScores]);

    const addQuiz = async () => {
        const quizName = prompt("Enter Quiz Name:");
        const maxMarks = prompt("Enter Maximum Marks:");

        if (quizName && maxMarks) {
            try {
                await axios.post(`${process.env.REACT_APP_BASE_URL}/add-quiz`, {
                    courseName: course.name,
                    year: course.year,
                    section: course.section,
                    quizName,
                    maxMarks: parseInt(maxMarks)
                });

                // Refresh course data after adding quiz
                const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/course-details`, {
                    params: {
                        courseName: course.name,
                        year: course.year,
                        section: course.section
                    }
                });

                setQuizzes(response.data.quizzes);
            } catch (error) {
                console.error("Error adding quiz:", error.message);
            }
        }
    };

    const addAssignment = async () => {
        const assignmentName = prompt("Enter Assignment Name:");
        const maxMarks = prompt("Enter Maximum Marks:");

        if (assignmentName && maxMarks) {
            try {
                await axios.post(`${process.env.REACT_APP_BASE_URL}/add-assignment`, {
                    courseName: course.name,
                    year: course.year,
                    section: course.section,
                    assignmentName,
                    maxMarks: parseInt(maxMarks)
                });

                // Refresh course data after adding assignment
                const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/course-details`, {
                    params: {
                        courseName: course.name,
                        year: course.year,
                        section: course.section
                    }
                });

                setAssignments(response.data.assignments);
            } catch (error) {
                console.error("Error adding assignment:", error.message);
            }
        }
    };

    const addExam = async () => {
        const examName = prompt("Enter Exam Name:");
        const maxMarks = prompt("Enter Maximum Marks:");

        if (examName && maxMarks) {
            try {
                await axios.post(`${process.env.REACT_APP_BASE_URL}/add-exam`, {
                    courseName: course.name,
                    year: course.year,
                    section: course.section,
                    examName,
                    maxMarks: parseInt(maxMarks)
                });

                // Refresh course data after adding exam
                const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/course-details`, {
                    params: {
                        courseName: course.name,
                        year: course.year,
                        section: course.section
                    }
                });

                setExams(response.data.exams);
            } catch (error) {
                console.error("Error adding exam:", error.message);
            }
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

            // Add quiz scores
            quizzes.forEach((quiz) => {
                row[`Quiz_${quiz.name}`] = scores[student.id]?.quizzes?.[quiz.name] || '';
            });

            // Add assignment scores
            assignments.forEach((assignment) => {
                row[`Assignment_${assignment.name}`] = scores[student.id]?.assignments?.[assignment.name] || '';
            });

            // Add exam scores
            exams.forEach((exam) => {
                row[`Exam_${exam.name}`] = scores[student.id]?.exams?.[exam.name] || '';
            });

            return row;
        });
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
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
                padding: '20px',
                marginBottom: '20px'
            }}>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '15px'
                }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <div style={{
                            display: 'flex',
                            gap: '10px'
                        }}>
                            <button
                                onClick={addQuiz}
                                style={{
                                    padding: '10px 15px',
                                    backgroundColor: '#4CAF50',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}
                            >
                                Add Quiz
                            </button>
                            <button
                                onClick={addAssignment}
                                style={{
                                    padding: '10px 15px',
                                    backgroundColor: '#2196F3',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}
                            >
                                Add Assignment
                            </button>
                            <button
                                onClick={addExam}
                                style={{
                                    padding: '10px 15px',
                                    backgroundColor: '#FF9800',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}
                            >
                                Add Exam
                            </button>
                            <CSVLink data={exportData()} filename="course_scores.csv">
                                <button
                                    style={{
                                        padding: '10px 15px',
                                        backgroundColor: '#9C27B0',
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
                    </div>

                    <div style={{
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'center'
                    }}>
                        <input
                            type="text"
                            placeholder="Course Name"
                            value={course.name}
                            onChange={(e) => setCourse({ ...course, name: e.target.value })}
                            style={{
                                padding: '10px',
                                borderRadius: '4px',
                                border: '1px solid #ddd',
                                flex: 1
                            }}
                        />
                        <input
                            type="text"
                            placeholder="Section"
                            value={course.section}
                            onChange={(e) => setCourse({ ...course, section: e.target.value })}
                            style={{
                                padding: '10px',
                                borderRadius: '4px',
                                border: '1px solid #ddd',
                                flex: 1
                            }}
                        />
                        <input
                            type="number"
                            placeholder="Year"
                            value={course.year}
                            onChange={(e) => setCourse({ ...course, year: parseInt(e.target.value) })}
                            style={{
                                padding: '10px',
                                borderRadius: '4px',
                                border: '1px solid #ddd',
                                flex: 1
                            }}
                        />
                    </div>
                </div>
            </div>

            {isDataLoaded && (
                <div style={{
                    overflowX: 'auto',
                    width: '100%'
                }}>
                    <table style={{
                        width: 'max-content',
                        minWidth: '100%',
                        borderCollapse: 'collapse',
                        marginTop: '10px'
                    }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa' }}>
                                <th style={tableHeaderStyle}>Student ID</th>
                                <th style={tableHeaderStyle}>Student Name</th>
                                {quizzes.map((quiz, index) => (
                                    <th key={`quiz-${index}`} style={tableHeaderStyle}>
                                        {quiz.name} (Max: {quiz.maxMarks})
                                    </th>
                                ))}
                                {assignments.map((assignment, index) => (
                                    <th key={`assignment-${index}`} style={tableHeaderStyle}>
                                        {assignment.name} (Max: {assignment.maxMarks})
                                    </th>
                                ))}
                                {exams.map((exam, index) => (
                                    <th key={`exam-${index}`} style={tableHeaderStyle}>
                                        {exam.name} (Max: {exam.maxMarks})
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((student, studentIndex) => (
                                <tr key={student.id} style={{ borderBottom: '1px solid #e0e0e0' }}>
                                    <td style={tableCellStyle}>{student.id}</td>
                                    <td style={tableCellStyle}>{student.name}</td>
                                    {quizzes.map((quiz, quizIndex) => (
                                        <td key={`quiz-${quizIndex}`} style={tableCellStyle}>
                                            <input
                                                type="number"
                                                value={scores[student.id]?.quizzes?.[quiz.name] || ''}
                                                onChange={(e) => updateScore(student.id, 'quizzes', quiz.name, e.target.value)}
                                                style={{
                                                    width: '100px',
                                                    padding: '8px',
                                                    border: '1px solid #ddd',
                                                    borderRadius: '4px'
                                                }}
                                            />
                                        </td>
                                    ))}
                                    {assignments.map((assignment, assignmentIndex) => (
                                        <td key={`assignment-${assignmentIndex}`} style={tableCellStyle}>
                                            <input
                                                type="number"
                                                value={scores[student.id]?.assignments?.[assignment.name] || ''}
                                                onChange={(e) => updateScore(student.id, 'assignments', assignment.name, e.target.value)}
                                                style={{
                                                    width: '100px',
                                                    padding: '8px',
                                                    border: '1px solid #ddd',
                                                    borderRadius: '4px'
                                                }}
                                            />
                                        </td>
                                    ))}
                                    {exams.map((exam, examIndex) => (
                                        <td key={`exam-${examIndex}`} style={tableCellStyle}>
                                            <input
                                                type="number"
                                                value={scores[student.id]?.exams?.[exam.name] || ''}
                                                onChange={(e) => updateScore(student.id, 'exams', exam.name, e.target.value)}
                                                style={{
                                                    width: '100px',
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
            )}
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
    whiteSpace: 'nowrap'
};

const tableCellStyle = {
    padding: '12px',
    borderBottom: '1px solid #e0e0e0',
    whiteSpace: 'nowrap'
};

export default QAEManagement;