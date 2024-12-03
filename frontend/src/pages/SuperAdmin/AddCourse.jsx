import React from "react";
import { useForm } from "react-hook-form";
import axios from "axios";

const AddCourse = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  axios.defaults.withCredentials = true;
  const onSubmit = async(data) => {
    try{
      const response = await axios.post(`${process.env.REACT_APP_BASE_URL}/course/add-course`, data);
      if(response.status === 200){
        alert("Course added successfully");
        document.getElementById("courseName").value = "";
        document.getElementById("section").value = "";
        document.getElementById("year").value = "";
      }
    }catch(err){
      console.error(err);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-md rounded-lg">
      <h1 className="text-xl font-bold text-center mb-6">Add Course</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Course Name */}
        <div>
          <label
            htmlFor="courseName"
            className="block text-gray-700 font-medium mb-1"
          >
            Course Name
          </label>
          <input
            id="courseName"
            type="text"
            {...register("courseName", {
              required: "Course name is required",
            })}
            placeholder="Enter course name"
            className={`w-full p-3 border ${
              errors.courseName ? "border-red-500" : "border-gray-300"
            } rounded-lg focus:outline-none focus:ring focus:ring-blue-300`}
          />
          {errors.courseName && (
            <p className="text-red-500 text-sm mt-1">
              {errors.courseName.message}
            </p>
          )}
        </div>

        {/* Section */}
        <div>
          <label
            htmlFor="section"
            className="block text-gray-700 font-medium mb-1"
          >
            Section
          </label>
          <input
            id="section"
            type="text"
            {...register("section", {
              required: "Section is required",
            })}
            placeholder="Enter section"
            className={`w-full p-3 border ${
              errors.section ? "border-red-500" : "border-gray-300"
            } rounded-lg focus:outline-none focus:ring focus:ring-blue-300`}
          />
          {errors.section && (
            <p className="text-red-500 text-sm mt-1">
              {errors.section.message}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="year"
            className="block text-gray-700 font-medium mb-1"
          >
            Year
          </label>
          <input
            id="year"
            type="number"
            {...register("year", {
              required: "Year is required",
              min: {
                value: 1900,
                message: "Year must be at least 1900",
              },
              max: {
                value: 2100,
                message: "Year cannot be more than 2100",
              },
            })}
            placeholder="Enter year"
            className={`w-full p-3 border ${
              errors.year ? "border-red-500" : "border-gray-300"
            } rounded-lg focus:outline-none focus:ring focus:ring-blue-300`}
          />
          {errors.year && (
            <p className="text-red-500 text-sm mt-1">{errors.year.message}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition duration-300"
        >
          Submit
        </button>
      </form>
    </div>
  );
};

export default AddCourse;
