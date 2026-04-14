import { Route, Routes, Navigate } from "react-router-dom";
import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { BatchProvider } from "./context/BatchContext";

import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import Planning from "./Routes/Planning";




function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <AuthProvider>
      <BatchProvider>
        <div className="min-h-screen bg-gray-50">
          <TopBar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

          <div className="flex flex-col md:flex-row pt-16 w-full">
            <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
            <main className="flex-1 w-full md:ml-60 p-2">
              <Planning />
            </main>
          </div>
        </div>
      </BatchProvider>
    </AuthProvider>
  );
}

export default App;
