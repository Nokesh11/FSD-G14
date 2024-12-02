import React, { useState } from "react";
import {
  Button,
  Modal,
  Box,
  Typography,
  TextField,
  Stack,
  Tooltip,
} from "@mui/material";
import { FolderPlus } from "lucide-react";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 500,
  height: "auto",
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
};

const AddFolderButton = () => {
  const [open, setOpen] = useState(false);
  const [folderName, setFolderName] = useState("");

  const openModal = () => {
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    setFolderName(""); // Reset the form on close
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    console.log("New folder created:", folderName); // Replace this with your folder creation logic
    closeModal();
  };

  return (
    <>
      <Tooltip title="Add Folder" arrow>
        <Button
          onClick={openModal}
          variant="outlined"
          color="success"
          size="small"
        >
          <FolderPlus size={"25"} />
        </Button>
      </Tooltip>
      <Modal
        open={open}
        onClose={closeModal}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <Typography
            id="modal-modal-title"
            variant="h6"
            component="h2"
            gutterBottom
          >
            Create a New Folder
          </Typography>
          <form onSubmit={handleFormSubmit}>
            <Stack spacing={2}>
              <TextField
                label="Folder Name"
                variant="outlined"
                fullWidth
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                required
              />
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button variant="outlined" color="error" onClick={closeModal}>
                  Cancel
                </Button>
                <Button variant="contained" color="success" type="submit">
                  Add Folder
                </Button>
              </Stack>
            </Stack>
          </form>
        </Box>
      </Modal>
    </>
  );
};

export default AddFolderButton;
