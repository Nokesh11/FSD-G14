import React from "react";
import { Link } from "react-router-dom";
import { Book, Clock, GraduationCap, TrendingUp } from "lucide-react";

const courseData = {
  1: {
    title: "Math 101",
    description: "Basic Mathematics Course",
    instructor: "Dr. Sarah Johnson",
    schedule: "Mon, Wed, Fri - 10:00 AM",
    credits: 3,
    progress: 85,
    totalAssignments: 4,
    totalQuizzes: 3,
    totalExams: 3
  },
  2: {
    title: "Physics 101",
    description: "Introduction to Physics",
    instructor: "Dr. Evelyn Cartwright",
    schedule: "Tue, Thu - 11:00 AM",
    credits: 3,
    progress: 78,
    totalAssignments: 4,
    totalQuizzes: 3,
    totalExams: 3
  },
  3: {
    title: "Chemistry 101",
    description: "Basic Chemistry Concepts",
    instructor: "Dr. Michael Brown",
    schedule: "Mon, Wed - 2:00 PM",
    credits: 3,
    progress: 92,
    totalAssignments: 4,
    totalQuizzes: 3,
    totalExams: 3
  },
  4: {
    title: "Computer Science 101",
    description: "Intro to CS Concepts",
    instructor: "Dr. James Wilson",
    schedule: "Tue, Thu - 9:00 AM",
    credits: 3,
    progress: 88,
    totalAssignments: 4,
    totalQuizzes: 3,
    totalExams: 3
  }
};

const CoursesList = () => {
  const getProgressColor = (progress) => {
    if (progress >= 90) return 'bg-green-100 text-green-800';
    if (progress >= 75) return 'bg-blue-100 text-blue-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md border-t-4 border-blue-500 mb-6">
        <div className="p-6">
          <h1 className="text-2xl font-bold">Course Performance Dashboard</h1>
          <p className="text-gray-600 mt-2">Track your academic progress across all courses</p>
        </div>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(courseData).map(([id, course]) => (
          <Link to={`${id}`} key={id}>
            <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="p-6">
                {/* Course Header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold">{course.title}</h2>
                    <p className="text-gray-600 text-sm">{course.description}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getProgressColor(course.progress)}`}>
                    {course.progress}%
                  </span>
                </div>

                {/* Course Details */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-gray-600">
                    <GraduationCap className="w-4 h-4" />
                    <span>{course.instructor}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{course.schedule}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Book className="w-4 h-4" />
                    <span>{course.credits} Credits</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${course.progress}%` }}
                    />
                  </div>
                </div>

                {/* Assessment Summary */}
                <div className="grid grid-cols-3 gap-4 mt-4 text-center text-sm">
                  <div className="bg-gray-50 p-2 rounded">
                    <div className="font-semibold">{course.totalQuizzes}</div>
                    <div className="text-gray-600">Quizzes</div>
                  </div>
                  <div className="bg-gray-50 p-2 rounded">
                    <div className="font-semibold">{course.totalAssignments}</div>
                    <div className="text-gray-600">Assignments</div>
                  </div>
                  <div className="bg-gray-50 p-2 rounded">
                    <div className="font-semibold">{course.totalExams}</div>
                    <div className="text-gray-600">Exams</div>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CoursesList;