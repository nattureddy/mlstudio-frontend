import React, { useEffect, useRef, useState } from 'react';

export default function VideoCard({ videoId, title, onProgressComplete }) {
  const playerRef = useRef(null);
  const pollInterval = useRef(null);

  const [completed, setCompleted] = useState(false);
  const [percentWatched, setPercentWatched] = useState(0);

  // Load YouTube iframe API
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(tag);
    } else {
      loadPlayer();
    }

    window.onYouTubeIframeAPIReady = () => {
      loadPlayer();
    };

    return () => {
      if (pollInterval.current) clearInterval(pollInterval.current);
    };
  }, [videoId]);

  const loadPlayer = () => {
    // Prevent duplicate player on same videoId
    if (playerRef.current) {
      playerRef.current.destroy();
      playerRef.current = null;
    }

    playerRef.current = new window.YT.Player(`player-${videoId}`, {
      videoId,
      events: {
        onStateChange: onPlayerStateChange,
      },
      playerVars: {
        modestbranding: 1,
        rel: 0,
        controls: 1,
      },
    });
  };

  // Poll video progress every second, mark complete on 80%
  const onPlayerStateChange = (event) => {
    if (pollInterval.current) clearInterval(pollInterval.current);

    if (event.data === window.YT.PlayerState.PLAYING) {
      pollInterval.current = setInterval(() => {
        try {
          const player = playerRef.current;
          if (!player || typeof player.getDuration !== 'function') return;

          const duration = player.getDuration();
          const current = player.getCurrentTime();
          if (duration > 0) {
            const percent = (current / duration) * 100;
            setPercentWatched(Math.min(Math.round(percent), 100));

            if (percent >= 80 && !completed) {
              setCompleted(true);
              if (onProgressComplete) onProgressComplete(videoId);
            }
          }
        } catch {
          // Ignore errors silently if any
        }
      }, 1000);
    } else {
      // Stop polling on pause, ended, buffering, etc.
      clearInterval(pollInterval.current);
    }

    // Mark as complete if video ended
    if (event.data === window.YT.PlayerState.ENDED && !completed) {
      setCompleted(true);
      if (onProgressComplete) onProgressComplete(videoId);
    }
  };

  return (
    <div className={`bg-gray-800 rounded-lg shadow-lg p-4 relative ${completed ? 'ring-4 ring-amber-400' : ''}`}>
      <div className="font-semibold text-lg mb-2">{title}</div>
      <div className="aspect-w-16 aspect-h-9 mb-3">
        <div id={`player-${videoId}`} />
      </div>
      <div className="text-sm mb-2">Watched: {percentWatched}%</div>
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="bg-amber-400 h-full transition-all duration-300"
          style={{ width: `${percentWatched}%` }}
        />
      </div>
      {completed && (
        <div className="absolute top-2 right-2 text-amber-400 text-xl font-bold" title="Completed">
          ✓
        </div>
      )}
    </div>
  );
}
