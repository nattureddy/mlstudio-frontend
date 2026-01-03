import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { supabase } from "../supabaseClient";
import { useUser } from "@supabase/auth-helpers-react";

const ProgressContext = createContext();

export function ProgressProvider({ children }) {
  const user = useUser();
  const [sessionChecked, setSessionChecked] = useState(false);
  const [progress, setProgress] = useState({
    overallPercent: 0,
    totalCompleted: 0,
    totalVideos: 0,
    completedVideos: {},
  });

  // Sync progress to Supabase
  const updateProgress = useCallback(
    async (updatedProgress) => {
      setProgress(updatedProgress);

      if (!user) {
        console.warn(
          "⚠️ User not logged in — progress saved locally only. Please log in to sync progress."
        );
        return;
      }

      console.log("🔄 Attempting to sync progress for user:", user.id);
      const { error } = await supabase.from("learning_progress").upsert(
        {
          user_id: user.id,
          completed_videos: updatedProgress.completedVideos,
          updated_at: new Date(),
        },
        { onConflict: ["user_id"] }
      );

      if (error) {
        console.error("❌ Error syncing progress:", error.message);
      } else {
        console.log("✅ Progress synced with Supabase");
      }
    },
    [user]
  );

  // Wait until Supabase restores the session before fetching progress
  useEffect(() => {
    const fetchSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        console.log("🚫 No active session found. Skipping progress fetch.");
        setSessionChecked(true);
        return;
      }

      setSessionChecked(true);
    };

    fetchSession();
  }, []);

  // Fetch progress only after session is checked
  useEffect(() => {
    if (!sessionChecked) return; // ⏳ Wait until session hydration is done
    if (!user) {
      console.log("🚫 No user found after session check. Skipping progress fetch.");
      return;
    }

    const fetchProgress = async () => {
      console.log("📥 Fetching progress for user:", user.id);
      const { data, error } = await supabase
        .from("learning_progress")
        .select("completed_videos")
        .eq("user_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") {
        console.error("❌ Error fetching progress:", error.message);
        return;
      }

      const completedVideos = (data && data.completed_videos) || {};
      const totalCompleted = Object.keys(completedVideos).length;
      const overallPercent = progress.totalVideos
        ? Math.round((totalCompleted / progress.totalVideos) * 100)
        : 0;

      setProgress((prev) => ({
        ...prev,
        completedVideos,
        totalCompleted,
        overallPercent,
      }));

      console.log("✅ Progress fetched successfully.");
    };

    fetchProgress();
  }, [user, sessionChecked, progress.totalVideos]);

  return (
    <ProgressContext.Provider
      value={{ progress, setProgress, updateProgress }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (context === undefined) {
    throw new Error("useProgress must be used within a ProgressProvider");
  }
  return context;
}
