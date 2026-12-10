"use client";

import { useRef, useState, useCallback } from "react";

/* Minimal Speech Recognition types (not in all TS DOM versions) */
interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult:  ((e: { results: { [i: number]: { [i: number]: { transcript: string } }; length: number } }) => void) | null;
  onerror:   ((e: { error: string }) => void) | null;
  onend:     (() => void) | null;
}
interface ISpeechRecognitionCtor { new(): ISpeechRecognition; }

declare global {
  interface Window {
    SpeechRecognition?: ISpeechRecognitionCtor;
    webkitSpeechRecognition?: ISpeechRecognitionCtor;
  }
}

interface UseSpeechToTextOptions {
  onResult?: (transcript: string) => void;
  onError?:  (error: string) => void;
}

export function useSpeechToText({ onResult, onError }: UseSpeechToTextOptions = {}) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  const start = useCallback(() => {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      onError?.("Speech recognition not supported in this browser");
      return;
    }

    const recognition = new SR();
    recognition.continuous     = true;
    recognition.interimResults = true;
    recognition.lang           = "en-US";

    recognition.onresult = (e) => {
      let transcript = "";
      for (let i = 0; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }
      onResult?.(transcript);
    };

    recognition.onerror = (e) => {
      setListening(false);
      onError?.(e.error);
    };

    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }, [onResult, onError]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const toggle = useCallback(() => {
    listening ? stop() : start();
  }, [listening, start, stop]);

  return { listening, supported, start, stop, toggle };
}
