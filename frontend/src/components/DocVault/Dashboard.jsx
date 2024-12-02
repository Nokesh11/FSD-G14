import React from "react";
import Navbar from "./Navbar";
import AddFolderButton from "./AddFolderButton";
import useFolder from "../../hooks/useFolder";
import Folder from "./Folder";
import FolderBreadCrumbs from "./FolderBreadCrumbs";
import AddFileButton from "./AddFileButton";
import File from "./File";
import { FolderIcon, FileIcon, PlusIcon } from "lucide-react";

const Dashboard = () => {
  const fullUrl = window.location.href;
  const urlPath = new URL(fullUrl).pathname;
  const folderPath = urlPath.split("/docvault/")[1] || "";
  const { folder, childFolders, childFiles, loading } = useFolder(folderPath);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="flex items-center space-x-4 bg-white p-6 rounded-xl shadow-lg">
          <div className="w-4 h-4 bg-blue-500 rounded-full animate-pulse"></div>
          <div className="w-4 h-4 bg-blue-500 rounded-full animate-pulse delay-100"></div>
          <div className="w-4 h-4 bg-blue-500 rounded-full animate-pulse delay-200"></div>
          <span className="text-gray-600 ml-2">Loading your documents...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Folder Navigation and Actions */}
        <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 p-5 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <FolderBreadCrumbs currentFolder={folder} path={folderPath} />
            <div className="flex items-center space-x-4">
              <AddFileButton
                currentFolder={folder}
                className="transition-all duration-300 hover:scale-105 active:scale-95"
              />
              <AddFolderButton className="transition-all duration-300 hover:scale-105 active:scale-95" />
            </div>
          </div>
        </div>

        {/* Content Sections */}
        <div className="space-y-8">
          {/* Folders Section */}
          {childFolders?.length > 0 && (
            <section className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <FolderIcon className="w-6 h-6 mr-3 text-blue-600" />
                Folders
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {childFolders.map((childFolder) => (
                  <div key={childFolder.path} className="group">
                    <Folder folder={childFolder} parentPath={folderPath} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Files Section */}
          {childFiles?.length > 0 && (
            <section className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <FileIcon className="w-6 h-6 mr-3 text-green-600" />
                Files
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {childFiles.map((file) => (
                  <div key={file.filePath} className="group">
                    <File file={file} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Empty State */}
          {!childFolders?.length && !childFiles?.length && (
            <div className="text-center py-12">
              <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 p-10 max-w-md mx-auto">
                <div
                  className="mb-6 flex justify-center items-center 
                  w-24 h-24 mx-auto bg-blue-50 rounded-full"
                >
                  <PlusIcon className="w-12 h-12 text-blue-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  No items found
                </h3>
                <p className="text-gray-600 mb-6">
                  Start by creating a new folder or uploading files.
                </p>
                <div className="flex justify-center space-x-4">
                  <AddFolderButton
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg 
                    hover:bg-blue-600 transition-colors duration-300"
                  >
                    <FolderIcon className="w-5 h-5 mr-2" />
                    New Folder
                  </AddFolderButton>
                  <AddFileButton
                    currentFolder={folder}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg 
                    hover:bg-green-600 transition-colors duration-300"
                  >
                    <FileIcon className="w-5 h-5 mr-2" />
                    Upload File
                  </AddFileButton>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
