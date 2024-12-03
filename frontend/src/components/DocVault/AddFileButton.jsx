import React, { useRef } from "react";
import { Button, Tooltip } from "@mui/material";
import { FilePlus } from "lucide-react";
import axios from "axios";

const AddFileButton = ({ currentFolder }) => {
  const fileInputRef = useRef(null);

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    console.log(file);

    // Check if there's a valid file and current folder
    if (currentFolder == null || file == null) return;

    try {
      // Prepare the form data
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", currentFolder);
      console.log(file);

      // Send file to the server
    //   const response = await axios.post("/api/upload", formData, {
    //     headers: {
    //       "Content-Type": "multipart/form-data",
    //     },
    //   });

    //   console.log("File uploaded successfully:", response.data);
      // Optionally, handle the success (e.g., update UI, show message)
    } catch (error) {
      console.error("Error uploading file:", error);
      // Optionally, handle the error (e.g., show an error message)
    }
  };

  return (
    <div>
      <Tooltip title="Add File" arrow>
        <Button
          variant="outlined"
          color="success"
          size="small"
          sx={{ marginRight: 2 }}
          onClick={handleButtonClick} 
        >
          <FilePlus size={25} />
        </Button>
      </Tooltip>
      <input
        type="file"
        onChange={handleUpload}
        ref={fileInputRef} 
        className="opacity-0 absolute left-[-10000px]"
      />
    </div>
  );
};

export default AddFileButton;
