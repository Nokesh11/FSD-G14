import React, { useRef } from "react";
import { Button, Tooltip } from "@mui/material";
import { FilePlus } from "lucide-react";
import axios from "axios";

const AddFileButton = ({ userID }) => {
  const fileInputRef = useRef(null);

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !userID) return;
  
    const fullUrl = window.location.href;
    console.log("Full URL:", fullUrl); 
  
    const urlPath = new URL(fullUrl).pathname;
    console.log("URL Path:", urlPath); 
  
    const path = urlPath.includes("/docvault/")
      ? decodeURIComponent(urlPath.split("/docvault/")[1] || "")
      : "";  
  
    console.log("Extracted Path:", path); 
  
    try {
      const formData = new FormData();
      formData.append("targetPath", path);
      formData.append("userID", userID);
      formData.append("file", file);
      
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}/doc-vault/upload-file`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );
  
      if (response.status === 200) {
        console.log("File uploaded:", response.data);
      }
    } catch (error) {
      console.error("Error uploading file:", error);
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
