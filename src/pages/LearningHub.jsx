import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useUser } from '@supabase/auth-helpers-react';
import { useProgress } from '../contexts/ProgressContext';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';

let youtubeApiReady = false;
let youtubeApiReadyCallbacks = [];

function loadYouTubeApi(onReady) {
  if (youtubeApiReady) {
    onReady();
  } else {
    youtubeApiReadyCallbacks.push(onReady);
    if (!document.getElementById('youtube-iframe-api')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.id = 'youtube-iframe-api';
      document.body.appendChild(tag);
    }
    window.onYouTubeIframeAPIReady = () => {
      youtubeApiReady = true;
      youtubeApiReadyCallbacks.forEach((cb) => cb());
      youtubeApiReadyCallbacks = [];
    };
  }
}

function VideoPlayer({ videoId, title, onComplete, completed }) {
  const playerRef = useRef(null);
  const pollRef = useRef(null);
  const [showPlayer, setShowPlayer] = useState(false);
  const [percentWatched, setPercentWatched] = useState(0);

  useEffect(() => {
    if (!showPlayer) return;

    loadYouTubeApi(() => {
      if (playerRef.current) playerRef.current.destroy();

      playerRef.current = new window.YT.Player(`player-${videoId}`, {
        videoId,
        width: '100%',
        height: '100%',
        events: {
          onStateChange: (event) => {
            if (pollRef.current) clearInterval(pollRef.current);

            if (event.data === window.YT.PlayerState.PLAYING) {
              pollRef.current = setInterval(() => {
                const duration = playerRef.current.getDuration();
                const currentTime = playerRef.current.getCurrentTime();

                if (duration > 0) {
                  const percent = (currentTime / duration) * 100;
                  setPercentWatched(Math.min(Math.round(percent), 100));

                  if (percent >= 80) {
                    onComplete(videoId);
                  }
                }
              }, 1000);
            }

            if (event.data === window.YT.PlayerState.ENDED) {
              onComplete(videoId);
            }
          },
        },
        playerVars: {
          modestbranding: 1,
          rel: 0,
          controls: 1,
        },
      });
    });

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [showPlayer, videoId, onComplete]);

  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

  return (
    <div
      className={`bg-gray-800 rounded-lg p-3 relative shadow-lg ${
        completed ? 'ring-4 ring-amber-400' : ''
      }`}
      style={{ height: '320px' }}
    >
      <div className="text-white font-semibold mb-2 truncate">{title}</div>
      <div
        className="relative w-full h-[240px] rounded-md overflow-hidden cursor-pointer bg-black"
        onClick={() => setShowPlayer(true)}
      >
        {!showPlayer ? (
          <>
            <img
              src={thumbnailUrl}
              alt={`Thumbnail for ${title}`}
              className="absolute top-0 left-0 w-full h-full object-cover"
              draggable={false}
            />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-orange-500 text-7xl select-none">
              ▶
            </div>
          </>
        ) : (
          <div id={`player-${videoId}`} className="w-full h-full" />
        )}
      </div>
      <div className="mt-2 text-sm text-gray-300">Watched: {percentWatched}%</div>
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden mb-2">
        <div
          className="bg-amber-400 h-full transition-all duration-300"
          style={{ width: `${percentWatched}%` }}
        />
      </div>
      {completed && (
        <div className="absolute top-2 right-2 text-amber-400 text-3xl font-bold select-none" title="Completed">
          ✓
        </div>
      )}
    </div>
  );
}

const topics = [
  {
    id: 'foundations',
    name: 'Foundations',
    videos: [
      { id: 'ukzFI9rgwfU', title: 'What is Machine Learning?' },
      { id: 'vNc2z2u_nh0', title: 'AI vs ML vs DL vs Data Science' },
      { id: 'CczL0lb670I', title: 'Real-world Applications of ML' },
      { id: '82P5N2m41jE', title: 'Setting up your ML Environment' },
    ],
  },
    {
    id: 'data-preparation',
    name: 'Data Preparation',
    videos: [
      { id: "DUcXZ08IdMo", title: "Understanding Data Types" },
      { id: "P_iMSYQnqac", title: "Handling Missing Values" },
      { id: "7sJaRHF03K8", title: "Outlier Detection & Treatment" },
      { id: "KFuEAGR3HS4", title: "Outlier Detection & Treatment" },
      { id: "OTPz5plKb40", title: "Feature Encoding" },
      { id: "mnKm3YP56PY", title: "Feature Scaling" },
      { id: "SjOfbbfI2qY", title: "Train-Test Split" },
      { id: "fSytzGwwBVw", title: "Cross Validation" },
      { id: "LZzq1zSL1bs", title: "Data Summary Statistics" },
      { id: "UZDP9IPMqcs", title: "Data Visualization" },
      { id: "1fFVt4tQjRE", title: "Correlation Matrix" },
      { id: "J7cd1-g1O7A", title: "Heatmaps" },
      { id: "CfNQA5YV2U4", title: "Identifying Patterns" },
    ],
  },
 {
    id: 'supervised-learning',
    name: 'Supervised Learning',
    videos: [
      { id: "8jazNUpO3lQ", title: "Linear Regression with Gradient Descent" },
      { id: "BNWLf3cKdbQ", title: "Polynomial Regression Explained" },
      { id: "aEow1QoTLo0", title: "Ridge Regression Part 1(L2 Regularization)" },
      { id: "oDlZBQjk_3A", title: "Ridge Regression Part 2(L2 Regularization)" },
      { id: "HLF4bFbBgwk", title: "Lasso Regression (L1 Regularization)" },
    ],
  },
  {
    id: 'classification',
    name: 'Classification',
    videos: [
      { id: "zM4VZR0px8E", title: "Logistic Regression" },
      { id: "CQveSaMyEwM", title: "k-Nearest Neighbors (kNN)" },
      { id: "PHxYNGo8NcI", title: "Decision Trees" },
      { id: "ok2s1vV9XW0", title: "Random Forests" },
      { id: "H9yACitf-KM", title: "Support Vector Machines (SVM part 1)" },
      { id: "Js3GLb1xPhc", title: "Support Vector Machines (SVM part 2)" },
      { id: "8bFKyb77vp0", title: "Support Vector Machines (SVM part 3)" },
      { id: "dl_ZsuHSIFE", title: "Support Vector Machines (SVM part 4)" },
      { id: "GBMMtXRiQX0", title: "Naive Bayes" },
      { id: "Nol1hVtLOSg", title: "Gradient Boosting Part 1" },
      { id: "Oo9q6YtGzvc", title: "Gradient Boosting Part 2" },
      { id: "gPciUPwWJQQ", title: "XGboost Part 1" },
      { id: "w-_vmVfpssg", title: "XGboost Part 2" },
    ],
  },
  {
    id: 'neural-networks',
    name: 'Neural Networks',
    videos: [
      { id: "BPOl4_vN3IM", title: "Perceptron & MLP Explained" },
      { id: "Y9qdKsOHRjA", title: "Activation Functions: ReLU, Sigmoid, Tanh" },
      { id: "odlgtjXduVg", title: "Backpropagation & Gradient Descent" },
      { id: "tPYj3fFJGjk", title: "Intro to TensorFlow/Keras & PyTorch" },
    ],
  },
  {
    id: 'feature-engineering',
    name: 'Feature Engineering',
    videos: [
      { id: "4w-S6Hi1mA4", title: "Creating New Features from Existing Data" },
      { id: "GJnSBhxWEEg", title: "Feature Selection Techniques (Filter, Wrapper, Embedded)" },
      { id: "gh5JzALBQvU", title: "Handling Multicollinearity" },
    ],
  },
  {
    id: 'model-evaluation',
    name: 'Model Evaluation',
    videos: [
      { id: "Kdsp6soqA7o", title: "Confusion Matrix" },
      { id: "2osIZ-dSPGE", title: "Precision, Recall, F1-Score" },
      { id: "Ti7c-Hz7GSM", title: "Regression Metrics: MAE, MSE, RMSE, R²" },
      { id: "7062skdX05Y", title: "Cross Validation Techniques (k-Fold, Stratified)" },
      { id: "82fPl5l0vXY", title: "Hyperparameter Tuning (GridSearchCV, RandomizedSearchCV)" },
      { id: "74DU02Fyrhk", title: "Bias-Variance Tradeoff" },
    ],
  },
  {
    id: 'advanced-topics',
    name: 'Advanced Topics',
    videos: [
      { id: "RtrBtAKwcxQ", title: "Ensemble Learning: Bagging" },
      { id: "NLRO1-jp5F8", title: "Ensemble Learning: Boosting" },
      { id: "sN5ZcJLDMaE", title: "Ensemble Learning: Boosting, Bagging and Stacking" },
      { id: "Wr1JjhTt1Xg", title: "Flask vs FastAPI" },
      { id: "b5F667g1yCk", title: "Deploying ML Models with FastAPI" },
      { id: "xOccYkgRV4Q", title: "ML Pipelines using Scikit-learn" },
      { id: "yh2AKoJCV3k", title: "Handling Imbalanced Data (SMOTE, UNDERSAMPLING, OVERSAMPLING)" },
    ],
  },
  {
    id: 'end-to-end',
    name: 'End to End Workflow',
    videos: [
      { id: "bDhvCp3_lYw", title: "Data Cleaning & Analysis" },
      { id: "NQifPki6tGE", title: "Train-Test Split" },
      { id: "iUUSamG4P80", title: "Model Selection" },
      { id: "qS78U0ErvN8", title: "Model Evaluation & Retraining" },
      { id: "_exn_pMJwzM", title: "Saving Model with Pickle/Joblib" },
      { id: "5XnHlluw-Eo", title: "Deploying Model with UI (Streamlit)" },
      { id: "UbCWoMf80PY", title: "Deploying Model with UI (Flask)" },
    ],
  },
  {
    id: 'real-world-projects',
    name: 'Real World Projects',
    videos: [
      { id: "XckM1pFgZmg", title: "Loan Status Prediction" },
      { id: "fATVVQfFyU0", title: "Titanic Survival Prediction" },
      { id: "Wqmtf9SA_kk", title: "House Price Prediction" },
      { id: "qNglJgNOb7A", title: "Customer Churn Prediction" },
      { id: "1O_BenficgE", title: "Stock Market Trend Classification" },
      { id: "U6ieiJAhXQ4", title: "Fake News Detection" },
      { id: "20fbgWm5M2o", title: "Sales Forecasting" },
      { id: "jCoF1rMs_0s", title: "Credit Card Fraud Detection" },
    ],
  },
  {
    id: 'unsupervised-learning',
    name: 'Unsupervised Learning',
    videos: [
      { id: "5shTLzwAdEc", title: "Clustering: K-Means Explained" },
      { id: "Ka5i9TVUT-E", title: "Hierarchical Clustering" },
      { id: "1_bLnsNmhCI", title: "DBSCAN Clustering" },
      { id: "8klqIM9UvAc", title: "Dimensionality Reduction with PCA" },
      { id: "NEaUSP4YerM", title: "t-SNE Intuition and Use Case" },
      { id: "guVvtZ7ZClw", title: "Association Rules (Apriori Algorithm)" },
      { id: "kN--TRv1UDY", title: "Anomaly Detection with Isolation Forest" },
    ],
  },
];



export default function LearningHub() {
  const user = useUser();
  const navigate = useNavigate();
  const { progress, setProgress, updateProgress } = useProgress();

  const [loading, setLoading] = useState(true);
  const [selectedTopicId, setSelectedTopicId] = useState(topics[0]?.id);

  useEffect(() => {
    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        console.log('🚫 No active session, redirecting to login');
        navigate('/');
      } else {
        const totalVideos = topics.reduce((acc, t) => acc + t.videos.length, 0);
        setProgress((prev) => ({ ...prev, totalVideos }));
        setLoading(false);
      }
    }
    checkSession();
  }, [navigate, setProgress]);

  const handleComplete = useCallback(
    async (videoId) => {
      if (!user) {
        console.warn('⚠️ Cannot mark as complete — user not logged in');
        return;
      }

      if (progress.completedVideos[videoId]) return;

      const updatedCompletedVideos = { ...progress.completedVideos, [videoId]: true };
      const totalCompleted = Object.keys(updatedCompletedVideos).length;
      const overallPercent = Math.round((totalCompleted / progress.totalVideos) * 100);

      const updatedProgress = {
        ...progress,
        completedVideos: updatedCompletedVideos,
        totalCompleted,
        overallPercent,
      };

      await updateProgress(updatedProgress);
    },
    [progress, updateProgress, user]
  );

  if (loading) {
    return <div className="text-white text-center mt-10">Loading...</div>;
  }

  const selectedTopic = topics.find((t) => t.id === selectedTopicId);

  return (
    <div className="min-h-screen p-8 bg-gradient-to-b from-black to-gray-900 text-white max-w-7xl mx-auto flex flex-col space-y-10">
      <h1 className="text-4xl font-bold">Learning Hub</h1>

      <section>
        <h2 className="text-xl font-semibold mb-3">Overall Progress</h2>
        <div className="w-full bg-gray-700 rounded-full h-5 overflow-hidden">
          <div
            className="bg-amber-400 h-5 transition-all"
            style={{ width: `${progress.overallPercent}%` }}
          />
        </div>
        <p className="mt-2">
          {progress.totalCompleted} / {progress.totalVideos} videos completed ({progress.overallPercent}%)
        </p>
      </section>

      <nav className="flex flex-wrap gap-3 border-b border-gray-700 pb-4">
        {topics.map(({ id, name }) => (
          <button
            key={id}
            onClick={() => setSelectedTopicId(id)}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap ${
              selectedTopicId === id ? 'bg-orange-600 text-black' : 'bg-gray-800 hover:bg-gray-700'
            }`}
          >
            {name}
          </button>
        ))}
      </nav>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 overflow-y-auto max-h-[720px]">
        {selectedTopic?.videos.map(({ id, title }) => (
          <VideoPlayer
            key={id}
            videoId={id}
            title={title}
            onComplete={handleComplete}
            completed={!!progress.completedVideos[id]}
          />
        ))}
      </section>
    </div>
  );
}
