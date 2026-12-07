import React, { useEffect, useState } from "react";
import API from "./services/api";

const App = () => {
  const [status, setStatus] = useState("Checking backend...");

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await API.get("/health");

        setStatus(response.data.status);
      } catch (error) {
        setStatus("Backend connection failed");

        console.error(error);
      }
    };

    checkBackend();
  }, []);
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-blue-500">HirePilot</h1>

        <p className="mt-4 text-slate-400">
          Intelligent Recruitment. Simplified Hiring.
        </p>

        <div className="mt-8 rounded-xl bg-slate-900 p-5">
          <p>Backend Status:</p>

          <p className="mt-2 text-green-400 font-semibold">{status}</p>
        </div>
      </div>
    </div>
  );
};

export default App;
