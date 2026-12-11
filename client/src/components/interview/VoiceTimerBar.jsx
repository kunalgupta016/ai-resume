import { useState, useEffect, useRef, useCallback } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Timer, Play, Pause, RotateCcw, Loader2 } from 'lucide-react';

const INITIAL_SECONDS = 120;

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function VoiceTimerBar({
  onTranscript,
  onTranscribeAudio,
  disabled = false,
}) {
  // 2:00 Interview Timer state
  const [showTimer, setShowTimer] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState('');

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  // Countdown effect for the 2:00 Interview Timer
  useEffect(() => {
    if (!timerRunning) return undefined;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timerRunning]);

  // Live recording duration counter
  useEffect(() => {
    if (!isRecording) {
      setRecordingSeconds(0);
      return undefined;
    }

    const interval = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRecording]);

  // Cleanup media stream on unmount
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore cleanup errors
        }
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const handleToggleTimerPanel = () => {
    setShowTimer((prev) => !prev);
  };

  const handleToggleTimerRunning = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(INITIAL_SECONDS);
      setTimerRunning(true);
      return;
    }
    setTimerRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setSecondsLeft(INITIAL_SECONDS);
  };

  const getTimerColorStyle = () => {
    if (secondsLeft === 0) return { color: '#B91C1C' };
    if (secondsLeft < 30) return { color: '#B45309' };
    return undefined;
  };

  const startRecording = async () => {
    setError('');

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Voice recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
      ];
      const mimeType = preferredTypes.find((type) =>
        MediaRecorder.isTypeSupported?.(type)
      );

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stopStream();
        setIsRecording(false);

        const blobType = recorder.mimeType || mimeType || 'audio/webm';
        const audioBlob = new Blob(chunksRef.current, { type: blobType });
        chunksRef.current = [];

        if (!audioBlob.size || !onTranscribeAudio) return;

        setIsTranscribing(true);
        try {
          const res = await onTranscribeAudio(audioBlob);
          const transcript = res?.text?.trim();
          if (transcript) {
            onTranscript?.(transcript);
          } else {
            setError('No speech detected. Please try again.');
          }
        } catch (err) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              'Failed to transcribe audio.'
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.onerror = () => {
        stopStream();
        setIsRecording(false);
        setError('Microphone recording failed.');
      };

      recorder.start(250);
      setIsRecording(true);
    } catch (err) {
      stopStream();
      setIsRecording(false);
      setError(
        err?.name === 'NotAllowedError'
          ? 'Microphone permission denied.'
          : 'Could not access microphone.'
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div className="rounded-xl border border-[#E5E2DC] dark:border-[#292524] bg-[#FAF9F6] dark:bg-[#1C1917] px-3.5 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Voice recording controls + live indicator */}
        <div className="flex items-center gap-2.5">
          {!isRecording ? (
            <button
              type="button"
              onClick={startRecording}
              disabled={disabled || isTranscribing}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {isTranscribing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Transcribing...</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" />
                  <span>Record Voice</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-white bg-[#B91C1C] hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Stop Recording</span>
            </button>
          )}

          <AnimatePresence>
            {isRecording && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.16 }}
                className="inline-flex items-center gap-2 rounded-full border border-[#B91C1C]/30 bg-[#B91C1C]/10 px-2.5 py-1 text-xs font-mono text-[#B91C1C]"
              >
                <motion.span
                  animate={{ opacity: [1, 0.25, 1] }}
                  transition={{ repeat: Infinity, duration: 1.1 }}
                  className="w-2 h-2 rounded-full bg-[#B91C1C]"
                />
                <span>REC {formatTime(recordingSeconds)}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Toggleable 2:00 Interview Timer */}
        <div className="flex items-center gap-2">
          <AnimatePresence initial={false}>
            {showTimer && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-2 overflow-hidden"
              >
                <span
                  style={getTimerColorStyle()}
                  className="font-mono text-sm font-semibold tabular-nums text-[#1C1917] dark:text-white px-2 py-0.5 rounded-md bg-white dark:bg-[#292524] border border-[#E5E2DC] dark:border-[#44403C]"
                >
                  {formatTime(secondsLeft)}
                </span>

                <button
                  type="button"
                  onClick={handleToggleTimerRunning}
                  disabled={disabled}
                  title={timerRunning ? 'Pause timer' : 'Start timer'}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#E5E2DC] dark:border-[#44403C] bg-white dark:bg-[#292524] text-[#1C1917] dark:text-white hover:border-[#C2410C] hover:text-[#C2410C] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {timerRunning ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResetTimer}
                  disabled={disabled}
                  title="Reset 2:00 timer"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#E5E2DC] dark:border-[#44403C] bg-white dark:bg-[#292524] text-[#57534E] dark:text-[#A8A29E] hover:border-[#C2410C] hover:text-[#C2410C] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={handleToggleTimerPanel}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
              showTimer
                ? 'border-[#C2410C]/40 bg-[#C2410C]/10 text-[#C2410C]'
                : 'border-[#E5E2DC] dark:border-[#44403C] bg-white dark:bg-[#292524] text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-white'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            <span>2:00 Timer</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 text-xs text-[#B91C1C]"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
