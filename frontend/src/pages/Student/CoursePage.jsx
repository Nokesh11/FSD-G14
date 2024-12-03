import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Calculator, Calendar, Book, GraduationCap, Award } from "lucide-react";

const courseData = {
  1: {
    title: "Math 101",
    description: "Basic Mathematics Course",
    content: "This course covers algebra, calculus, and trigonometry.",
    instructor: "Dr. Sarah Johnson",
    schedule: "Mon, Wed, Fri - 10:00 AM",
    credits: 3,
    quizMarks: [8, 7, 9],
    assignmentMarks: [7, 8, 9, 10],
    examMarks: [85, 90, 78],
    prerequisites: ["None"],
    learningOutcomes: [
      "Understanding of basic algebraic concepts",
      "Ability to solve calculus problems",
      "Knowledge of trigonometric functions",
    ],
  },
  2: {
    title: "Physics 101",
    description: "Introduction to Physics",
    content: "Learn the basics of mechanics, electromagnetism, and optics.",
    instructor: "Dr. Evelyn Cartwright",
    schedule: "Mon, Wed, Fri - 10:00 AM",
    credits: 3,
    quizMarks: [6, 9, 8],
    assignmentMarks: [9, 10, 8, 7],
    examMarks: [88, 92, 80],
    prerequisites: ["None"],
    learningOutcomes: [
      "Understanding of basic algebraic concepts",
      "Ability to solve calculus problems",
      "Knowledge of trigonometric functions",
    ],
  },
  3: {
    title: "Chemistry 101",
    description: "Basic Chemistry Concepts",
    content: "Understand atomic structure, bonding, and chemical reactions.",
    instructor: "Dr. Evelyn Cartwright",
    schedule: "Mon, Wed, Fri - 10:00 AM",
    credits: 3,
    quizMarks: [10, 8, 7],
    assignmentMarks: [8, 9, 7, 8],
    examMarks: [89, 85, 84],
    prerequisites: ["None"],
    learningOutcomes: [
      "Understanding of basic algebraic concepts",
      "Ability to solve calculus problems",
      "Knowledge of trigonometric functions",
    ],
  },
  4: {
    title: "Computer Science 101",
    description: "Intro to CS Concepts",
    content: "An introduction to programming, algorithms, and data structures.",
    instructor: "Dr. Evelyn Cartwright",
    schedule: "Mon, Wed, Fri - 10:00 AM",
    credits: 3,
    quizMarks: [7, 6, 9],
    assignmentMarks: [10, 9, 8, 7],
    examMarks: [90, 94, 88],
    prerequisites: ["None"],
    learningOutcomes: [
      "Understanding of basic algebraic concepts",
      "Ability to solve calculus problems",
      "Knowledge of trigonometric functions",
    ],
  },
};

const CoursePage = () => {
  const { courseid } = useParams();
  const [course, setCourse] = useState(null);
  const [overallProgress, setOverallProgress] = useState(0);
  const [activeChart, setActiveChart] = useState("line");
  const [flippedCard, setFlippedCard] = useState(null);

  // Add this function to generate individual performance data
  const getIndividualPerformanceData = (type) => {
    const data = [];
    let marks;
    switch (type) {
      case "quiz":
        marks = course.quizMarks;
        break;
      case "assignment":
        marks = course.assignmentMarks;
        break;
      case "exam":
        marks = course.examMarks;
        break;
      default:
        marks = [];
    }

    marks.forEach((mark, index) => {
      data.push({
        name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${index + 1}`,
        value: type === "exam" ? mark : mark * 10,
      });
    });
    return data;
  };

  useEffect(() => {
    const fetchCourseData = () => {
      const data = courseData[courseid];
      setCourse(data);
      if (data) {
        const quizAvg = average(data.quizMarks) * 10;
        const assignmentAvg = average(data.assignmentMarks) * 10;
        const examAvg = average(data.examMarks);
        const overall = quizAvg * 0.2 + assignmentAvg * 0.3 + examAvg * 0.5;
        setOverallProgress(Math.round(overall));
      }
    };
    fetchCourseData();
  }, [courseid]);

  const average = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;

  if (!course) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const performanceData = course.quizMarks.map((_, index) => ({
    name: `Week ${index + 1}`,
    Quiz: course.quizMarks[index] * 10,
    Assignment: course.assignmentMarks[index] * 10,
    Exam: course.examMarks[index],
  }));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Course Header */}
      <div className="bg-white rounded-lg shadow-md border-t-4 border-t-blue-500">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{course.title}</h1>
              <p className="text-gray-600">{course.description}</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                <span>{course.credits} Credits</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Detailed Performance Scores */}
        <div className="bg-white rounded-lg shadow-md col-span-2">
          <div className="p-6">
            <h2 className="text-xl font-semibold flex items-center gap-2 mb-6">
              <Award className="w-5 h-5" />
              Detailed Performance Scores
            </h2>

            <div className="grid md:grid-cols-3 gap-6">
              {/* Quizzes Card */}
              <div
                className={`relative h-[300px] cursor-pointer perspective-1000`}
                onClick={() =>
                  setFlippedCard(flippedCard === "quiz" ? null : "quiz")
                }
              >
                <div
                  className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                    flippedCard === "quiz" ? "rotate-y-180" : ""
                  }`}
                >
                  {/* Front of Card */}
                  <div className="absolute w-full h-full bg-blue-50 rounded-lg p-4 backface-hidden flex flex-col">
                    <h3 className="text-lg font-semibold text-blue-700 mb-4">
                      Quizzes
                    </h3>
                    <div className="flex-grow">
                      {course.quizMarks.map((mark, index) => (
                        <div
                          key={`quiz-${index}`}
                          className="flex justify-between items-center mb-3"
                        >
                          <span className="text-gray-600">
                            Quiz {index + 1}
                          </span>
                          <span className="font-medium">{mark}/10</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-auto pt-4 border-t border-blue-200 text-center">
                      <div className="text-sm text-gray-600 mb-1">
                        Average Score
                      </div>
                      <div className="text-2xl font-bold text-blue-700">
                        {(average(course.quizMarks) * 10).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  {/* Back of Card */}
                  <div className="absolute w-full h-full bg-blue-50 rounded-lg p-4 rotate-y-180 backface-hidden">
                    <h3 className="text-lg font-semibold text-blue-700 mb-4">
                      Quiz Performance Trend
                    </h3>
                    <div className="h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={getIndividualPerformanceData("quiz")}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                          <YAxis />
                          <Tooltip />
                          <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#2563eb"
                            strokeWidth={2}
                            dot={{ fill: "#2563eb" }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>

              {/* Assignments Card */}
              <div
                className={`relative h-[300px] cursor-pointer perspective-1000`}
                onClick={() =>
                  setFlippedCard(
                    flippedCard === "assignment" ? null : "assignment"
                  )
                }
              >
                <div
                  className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                    flippedCard === "assignment" ? "rotate-y-180" : ""
                  }`}
                >
                  {/* Front of Card */}
                  <div className="absolute w-full h-full bg-green-50 rounded-lg p-4 backface-hidden flex flex-col">
                    <h3 className="text-lg font-semibold text-green-700 mb-4">
                      Assignments
                    </h3>
                    <div className="flex-grow">
                      {course.assignmentMarks.map((mark, index) => (
                        <div
                          key={`assignment-${index}`}
                          className="flex justify-between items-center mb-3"
                        >
                          <span className="text-gray-600">
                            Assignment {index + 1}
                          </span>
                          <span className="font-medium">{mark}/10</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-auto pt-4 border-t border-green-200 text-center">
                      <div className="text-sm text-gray-600 mb-1">
                        Average Score
                      </div>
                      <div className="text-2xl font-bold text-green-700">
                        {(average(course.assignmentMarks) * 10).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  {/* Back of Card */}
                  <div className="absolute w-full h-full bg-green-50 rounded-lg p-4 rotate-y-180 backface-hidden">
                    <h3 className="text-lg font-semibold text-green-700 mb-4">
                      Assignment Performance Trend
                    </h3>
                    <div className="h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={getIndividualPerformanceData("assignment")}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                          <YAxis />
                          <Tooltip />
                          <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#16a34a"
                            strokeWidth={2}
                            dot={{ fill: "#16a34a" }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>

              {/* Exams Card */}
              <div
                className={`relative h-[300px] cursor-pointer perspective-1000`}
                onClick={() =>
                  setFlippedCard(flippedCard === "exam" ? null : "exam")
                }
              >
                <div
                  className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                    flippedCard === "exam" ? "rotate-y-180" : ""
                  }`}
                >
                  {/* Front of Card */}
                  <div className="absolute w-full h-full bg-red-50 rounded-lg p-4 backface-hidden flex flex-col">
                    <h3 className="text-lg font-semibold text-red-700 mb-4">
                      Exams
                    </h3>
                    <div className="flex-grow">
                      {course.examMarks.map((mark, index) => (
                        <div
                          key={`exam-${index}`}
                          className="flex justify-between items-center mb-3"
                        >
                          <span className="text-gray-600">
                            Exam {index + 1}
                          </span>
                          <span className="font-medium">{mark}%</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-auto pt-4 border-t border-red-200 text-center">
                      <div className="text-sm text-gray-600 mb-1">
                        Average Score
                      </div>
                      <div className="text-2xl font-bold text-red-700">
                        {average(course.examMarks).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  {/* Back of Card */}
                  <div className="absolute w-full h-full bg-red-50 rounded-lg p-4 rotate-y-180 backface-hidden">
                    <h3 className="text-lg font-semibold text-red-700 mb-4">
                      Exam Performance Trend
                    </h3>
                    <div className="h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={getIndividualPerformanceData("exam")}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                          <YAxis />
                          <Tooltip />
                          <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#dc2626"
                            strokeWidth={2}
                            dot={{ fill: "#dc2626" }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePage;
