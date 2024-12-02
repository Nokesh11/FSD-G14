import React from "react";
import { Folder as FolderIcon } from "lucide-react";
import { Link } from "react-router-dom";

const Folder = ({ folder, parentPath }) => {
  const role = localStorage.getItem("type");
  const fullPath = parentPath ? `${parentPath}/${folder.name}` : folder.name;

  return (
    <Link
      to={`/${role}/docvault/${fullPath}`}
      className="block relative rounded-xl p-5 
        bg-gray-50 
        hover:bg-blue-50 
        border border-gray-200 hover:border-blue-200
        shadow-sm hover:shadow-md
        transition-all duration-300 ease-in-out 
        transform hover:-translate-y-1 
        focus:outline-none focus:ring-2 focus:ring-blue-300
        group"
    >
      <div className="flex flex-col items-center justify-center text-center">
        <div className="mb-3 p-3">
          <FolderIcon 
            className="w-8 h-8 text-blue-600 
            group-hover:text-blue-700 
            transition-colors duration-200"
          />
        </div>
        <span 
          className="text-sm font-medium text-gray-800 
          group-hover:text-blue-700 
          truncate max-w-full 
          transition-colors duration-200"
        >
          {folder.name}
        </span>
      </div>
    </Link>
  );
};

export default Folder;