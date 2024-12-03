import React, { useState } from "react";
import axios from "axios";

function AddUserCurr({type}) {
  // State to store form input values
  const [userID, setUserID] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  // Handle form submission for single user
  axios.defaults.withCredentials = true;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(""); // Clear any previous messages

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}/admin/create-user`,
        {
          userID,
          password,
          type,
        }
      );
      setMessage(response.data.message); // Success message
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "An error occurred.";
      setMessage(errorMessage); // Display error message
    }finally{
      setUserID("");
      setPassword("");
    }
  };

  // // Handle file input change
  // const handleFileChange = (e) => {
  //   const selectedFile = e.target.files[0];
  //   setFile(selectedFile); // Update the file state
  // };

  // // Handle form submission for multiple users from Excel file
  // const handleFileSubmit = async (e) => {
  //   e.preventDefault();
  //   if (!file) {
  //     setMessage("Please upload an Excel file.");
  //     return;
  //   }

  //   const reader = new FileReader();
  //   reader.onload = async (event) => {
  //     const data = new Uint8Array(event.target.result);
  //     const workbook = XLSX.read(data, { type: "array" });
  //     const sheet = workbook.Sheets[workbook.SheetNames[0]]; 
  //     const jsonData = XLSX.utils.sheet_to_json(sheet); 

  //     try {
  //       const response = await axios.post(
  //         `${process.env.REACT_APP_BASE_URL}/create-multiple-users`,
  //         jsonData
  //       );
  //       setMessage(response.data.message); 
  //     } catch (error) {
  //       const errorMessage =
  //         error.response?.data?.message || "An error occurred.";
  //       setMessage(errorMessage); 
  //     }
  //   };

  //   reader.readAsArrayBuffer(file); 
  // };

  return (
    <div className="max-w-md mx-auto p-6 border border-gray-300 rounded-lg shadow-md bg-white">
      <h1 className="text-2xl font-bold text-center text-gray-800 mb-4">
        Add {type}
      </h1>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label
            htmlFor="userID"
            className="block mb-1 text-gray-700 font-semibold"
          >
            {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()} ID:
          </label>
          <input
            type="text"
            id="userID"
            value={userID}
            onChange={(e) => setUserID(e.target.value)}
            required
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="mb-4">
          <label
            htmlFor="password"
            className="block mb-1 text-gray-700 font-semibold"
          >
            Password:
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          type="submit"
          className="w-full py-2 bg-blue-500 text-white font-semibold rounded-md hover:bg-blue-600 transition duration-200"
        >
          Create User
        </button>
      </form>

      {message && <p className="mt-4 text-center text-red-500">{message}</p>}
    </div>
  );
}

export default AddUserCurr;
