import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProgressProvider } from "./contexts/ProgressContext";
import { SessionContextProvider } from "@supabase/auth-helpers-react";
import { supabase } from "./supabaseClient";
import { AuthProvider } from "./contexts/AuthContext"; // ✅ Import AuthProvider

import LandingPage from "./LandingPage";
import Dashboard from "./pages/Dashboard";
import MainLayout from "./components/MainLayout";
import ResourceManager from "./pages/ResourceManager";
import EDAStudio from "./pages/EDAStudio";
import ModelBuilder from "./pages/ModelBuilder";
import PredictionStudio from "./pages/PredictionStudio";
import LearningHub from "./pages/LearningHub";
import Feedback from "./pages/Feedback";
import Profile from "./pages/Profile";

function App() {
  return (
    <SessionContextProvider supabaseClient={supabase}>
      {/* ✅ Wrap entire app with AuthProvider */}
      <AuthProvider>
        <BrowserRouter>
          <ProgressProvider>
            <Routes>
              {/* Public route */}
              <Route path="/" element={<LandingPage />} />

              {/* Protected routes */}
              <Route element={<MainLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/resource-manager" element={<ResourceManager />} />
                <Route path="/eda-studio" element={<EDAStudio />} />
                <Route path="/Model-Builder" element={<ModelBuilder />} />
                <Route path="/Prediction-Studio" element={<PredictionStudio />} />
                <Route path="/Learning-Hub" element={<LearningHub />} />
                <Route path="/feedback" element={<Feedback />} />
                <Route path="/profile" element={<Profile/>} />
              </Route>
            </Routes>
          </ProgressProvider>
        </BrowserRouter>
      </AuthProvider>
    </SessionContextProvider>
  );
}

export default App;
