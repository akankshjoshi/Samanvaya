import { useState, useEffect, useRef } from 'react';

export const useAudioRecorder = () => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [duration, setDuration] = useState<number>(0);
  const [audioLevels, setAudioLevels] = useState<number[]>([]);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (isRecording) {
      setDuration(0);
      setAudioLevels(Array(15).fill(2));
      
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
        
        // Generate random simulated audio levels for the equalizer animation
        setAudioLevels(prev => {
          const nextLevels = [...prev.slice(1)];
          nextLevels.push(Math.floor(2 + Math.random() * 28)); // 2px to 30px heights
          return nextLevels;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const startRecording = () => {
    setIsRecording(true);
  };

  const stopRecording = () => {
    setIsRecording(false);
  };

  const formatDuration = (sec: number) => {
    const minutes = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return {
    isRecording,
    duration,
    audioLevels,
    startRecording,
    stopRecording,
    formatDuration
  };
};
