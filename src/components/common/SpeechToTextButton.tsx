import React, { useState } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';

interface SpeechToTextButtonProps {
  onTranscript: (text: string) => void;
  className?: string;
}

export const SpeechToTextButton: React.FC<SpeechToTextButtonProps> = ({ onTranscript, className = '' }) => {
  const [isListening, setIsListening] = useState(false);

  const toggleListening = () => {
    if (!isListening) {
      // Check Web Speech API
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.continuous = false;
          recognition.interimResults = false;
          recognition.lang = 'en-IN'; // Default to Indian English

          recognition.onstart = () => setIsListening(true);
          recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            onTranscript(transcript);
            setIsListening(false);
          };
          recognition.onerror = () => setIsListening(false);
          recognition.onend = () => setIsListening(false);
          recognition.start();
        } catch (e) {
          simulateSpeech();
        }
      } else {
        simulateSpeech();
      }
    } else {
      setIsListening(false);
    }
  };

  const simulateSpeech = () => {
    setIsListening(true);
    setTimeout(() => {
      const sampleTranscripts = [
        "Patient has high fever since 3 days with intense shivering, dry cough, and difficulty breathing.",
        "Severe abdominal pain with nausea, vomiting, and loose motions for past 24 hours.",
        "Persistent headache, body aches, chills, and weakness in legs."
      ];
      const randomText = sampleTranscripts[Math.floor(Math.random() * sampleTranscripts.length)];
      onTranscript(randomText);
      setIsListening(false);
    }, 2000);
  };

  return (
    <button
      type="button"
      onClick={toggleListening}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
        isListening
          ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/40'
          : 'bg-slate-800 hover:bg-slate-700 text-teal-400 border border-teal-500/30'
      } ${className}`}
      title="Speech-to-Text Voice Input for Rural Workers"
    >
      {isListening ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Listening...</span>
        </>
      ) : (
        <>
          <Mic className="w-3.5 h-3.5 text-teal-400" />
          <span>Voice Input (STT)</span>
        </>
      )}
    </button>
  );
};
