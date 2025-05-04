import axios from "axios";
import { useReducer, useEffect, useState } from "react";

const ACTIONS = {
  SELECT_FOLDER: "select-folder",
  UPDATE_FOLDER: "update-folder",
  SET_CHILD_FOLDERS: "set-child-folders",
  SET_CHILD_FILES: "set-child-files",
  SET_LOADING: "set-loading",
};

const ROOT_FOLDER = {
  name: "Root",
  path: "", // Empty string for root folder
  userId: "abcd",
  childFolders: [], // Initially empty, will be populated
  childFiles: [], // Initially empty, will be populated
};

const reducer = (state, { type, payload }) => {
  switch (type) {
    case ACTIONS.SELECT_FOLDER:
      return {
        ...state,
        folderPath: payload.folderPath,
        folder: null,
        childFolders: [],
        childFiles: [],
        loading: true, // Set loading true when selecting a folder
      };
    case ACTIONS.UPDATE_FOLDER:
      return {
        ...state,
        folder: payload.folder,
        loading: false, // Data fetched, set loading to false
      };
    case ACTIONS.SET_CHILD_FOLDERS:
      return {
        ...state,
        childFolders: payload.childFolders,
        loading: false, // All data fetched, set loading to false
      };
    case ACTIONS.SET_CHILD_FILES:
      return {
        ...state,
        childFiles: payload.childFiles,
        loading: false, // All data fetched, set loading to false
      };
    case ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: payload.loading,
      };
    default:
      return state;
  }
};

const fetchFolderData = async (userID) => {
  try {
    const response = await axios.post(
      `${process.env.REACT_APP_BASE_URL}/doc-vault/get-structure`,
      { userID },
      { withCredentials: true }
    );

    if (response.status === 200) {
      return response.data.structure;
    } else {
      console.warn("Non-200 response:", response.data.message);
      return null;
    }
  } catch (error) {
    console.error("Error fetching folder structure:", error);
    return null;
  }
};


// // Mock Nested Folder Data
// const mockData = [
//     {
//       name: "Documents",
//       path: "Documents",
//       userId: "abcd",
//       childFolders: [
//         {
//           name: "Work",
//           path: "Documents/Work",
//           userId: "abcd",
//           childFolders: [
//             {
//               name: "Projects",
//               path: "Documents/Work/Projects",
//               userId: "abcd",
//               childFolders: [],
//               childFiles: [
//                 {
//                   fileName: "project_plan.docx",
//                   filePath: "Documents/Work/Projects/project_plan.docx",
//                   fileUrl: "https://example-files.s3.amazonaws.com/Documents/Work/Projects/project_plan.docx",
//                 },
//                 {
//                   fileName: "requirements.xlsx",
//                   filePath: "Documents/Work/Projects/requirements.xlsx",
//                   fileUrl: "https://example-files.s3.amazonaws.com/Documents/Work/Projects/requirements.xlsx",
//                 },
//               ],
//             },
//             {
//               name: "Reports",
//               path: "Documents/Work/Reports",
//               userId: "abcd",
//               childFolders: [],
//               childFiles: [
//                 {
//                   fileName: "financial_report.pdf",
//                   filePath: "Documents/Work/Reports/financial_report.pdf",
//                   fileUrl: "https://example-files.s3.amazonaws.com/Documents/Work/Reports/financial_report.pdf",
//                 },
//                 {
//                   fileName: "summary.docx",
//                   filePath: "Documents/Work/Reports/summary.docx",
//                   fileUrl: "https://example-files.s3.amazonaws.com/Documents/Work/Reports/summary.docx",
//                 },
//               ],
//             },
//           ],
//           childFiles: [
//             {
//               fileName: "work_overview.txt",
//               filePath: "Documents/Work/work_overview.txt",
//               fileUrl: "https://example-files.s3.amazonaws.com/Documents/Work/work_overview.txt",
//             },
//           ],
//         },
//         {
//           name: "Personal",
//           path: "Documents/Personal",
//           userId: "abcd",
//           childFolders: [],
//           childFiles: [
//             {
//               fileName: "resume.pdf",
//               filePath: "Documents/Personal/resume.pdf",
//               fileUrl: "https://example-files.s3.amazonaws.com/Documents/Personal/resume.pdf",
//             },
//             {
//               fileName: "cover_letter.docx",
//               filePath: "Documents/Personal/cover_letter.docx",
//               fileUrl: "https://example-files.s3.amazonaws.com/Documents/Personal/cover_letter.docx",
//             },
//           ],
//         },
//       ],
//       childFiles: [
//         {
//           fileName: "readme.txt",
//           filePath: "Documents/readme.txt",
//           fileUrl: "https://example-files.s3.amazonaws.com/Documents/readme.txt",
//         },
//         {
//           fileName: "project_ideas.pdf",
//           filePath: "Documents/project_ideas.pdf",
//           fileUrl: "https://example-files.s3.amazonaws.com/Documents/project_ideas.pdf",
//         },
//       ],
//     },
//     {
//       name: "Pictures",
//       path: "Pictures",
//       userId: "abcd",
//       childFolders: [],
//       childFiles: [
//         {
//           fileName: "vacation_photo.jpg",
//           filePath: "Pictures/vacation_photo.jpg",
//           fileUrl: "https://example-files.s3.amazonaws.com/Pictures/vacation_photo.jpg",
//         },
//         {
//           fileName: "family_portrait.png",
//           filePath: "Pictures/family_portrait.png",
//           fileUrl: "https://example-files.s3.amazonaws.com/Pictures/family_portrait.png",
//         },
//       ],
//     },
//   ];
  

const useFolder = (folderPath = "") => {
  const [state, dispatch] = useReducer(reducer, {
    folderPath: typeof folderPath === "string" ? folderPath : "",
    folder: null,
    childFolders: [],
    childFiles: [],
    loading: true, // Start with loading set to true
  });

  const [fullStructure, setFullStructure] = useState([]); 
  const userID = localStorage.getItem("userID");

  useEffect(() => {
    const loadStructure = async () => {
      if (!userID) return;
      dispatch({ type: ACTIONS.SET_LOADING, payload: { loading: true } });

      const structure = await fetchFolderData(userID);
      if (structure) {
        setFullStructure(structure);
      }

      dispatch({ type: ACTIONS.SET_LOADING, payload: { loading: false } });
    };

    loadStructure();
  }, [userID]);

  // Fetch folder data when folderPath changes
  useEffect(() => {
    dispatch({ type: ACTIONS.SELECT_FOLDER, payload: { folderPath } });

    if (folderPath === "") {
      // Set loading to true when fetching root folder
      dispatch({ type: ACTIONS.SET_LOADING, payload: { loading: true } });

      // Simulate setting the root folder
      dispatch({
        type: ACTIONS.UPDATE_FOLDER,
        payload: { folder: ROOT_FOLDER },
      });
      dispatch({
        type: ACTIONS.SET_CHILD_FOLDERS,
        payload: { childFolders: fullStructure }, // Set mock data for root folder
      });
    } else {
      // Fetch selected folder by path string
      const getFolderByPath = (folders, path) => {
        const pathSegments = path.split("/");
        let currentFolder = folders.find((folder) => folder.path === pathSegments[0]);

        for (let i = 1; i < pathSegments.length; i++) {
          if (currentFolder) {
            currentFolder = currentFolder.childFolders.find(
              (folder) => folder.name === pathSegments[i]
            );
          }
        }
        
        return currentFolder || null;
      };

      const selectedFolder = getFolderByPath(fullStructure, folderPath);
      if (selectedFolder) {
        dispatch({
          type: ACTIONS.UPDATE_FOLDER,
          payload: { folder: selectedFolder },
        });

        dispatch({
            type: ACTIONS.SET_CHILD_FOLDERS,
            payload: { childFolders: selectedFolder.childFolders },
        });
      }
    }
  }, [folderPath]);

  // Fetch child folders when folderPath changes
  useEffect(() => {
    if (folderPath === "") return; // Avoid fetching child folders if it's the root

    // Recursive function to find the correct folder and its children
    const getChildFolders = (folders, path) => {
      const pathSegments = path.split("/");
      let currentFolder = folders.find((folder) => folder.path === pathSegments[0]);

      for (let i = 1; i < pathSegments.length; i++) {
        if (currentFolder) {
          currentFolder = currentFolder.childFolders.find(
            (folder) => folder.name === pathSegments[i]
          );
        }
      }

      return currentFolder ? currentFolder.childFolders : [];
    };

    const childFolders = getChildFolders(fullStructure, folderPath);
    dispatch({
      type: ACTIONS.SET_CHILD_FOLDERS,
      payload: { childFolders },
    });
  }, [folderPath]);

  useEffect(()=>{
    if (folderPath === "") return; 

    const getChildFiles = (folders, path) => {
      const pathSegments = path.split("/");
      let currentFolder = folders.find((folder) => folder.path === pathSegments[0]);

      for (let i = 1; i < pathSegments.length; i++) {
        if (currentFolder) {
          currentFolder = currentFolder.childFolders.find(
            (folder) => folder.name === pathSegments[i]
          );
        }
      }
    console.log(currentFolder);
      return currentFolder ? currentFolder?.childFiles : [];
    };

    const childFiles = getChildFiles(fullStructure, folderPath);
    dispatch({
      type: ACTIONS.SET_CHILD_FILES,
      payload: { childFiles },
    });
  }, [folderPath])

  return state;
};

export default useFolder;
