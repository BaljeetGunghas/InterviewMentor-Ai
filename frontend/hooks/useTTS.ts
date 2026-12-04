"use client";

import { useRef, useState, useCallback } from "react";

export function useTTS() {
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const token = () =>
    JSON.parse(localStorage.getItem("im-auth") || "{}").state?.token ?? "";

  const stopAll = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, []);

  const speakBrowser = useCallback((text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate  = 0.95;
    utt.pitch = 1;
    utt.onstart = () => setSpeaking(true);
    utt.onend   = () => setSpeaking(false);
    utt.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utt);
  }, []);

  const speak = useCallback(async (text: string, personaId?: string) => {
    // Stop anything currently playing
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();

    setSpeaking(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tts/speak`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({ text, personaId }),
      });

      // ElevenLabs disabled / unavailable → browser TTS
      if (!res.ok || res.headers.get("content-type")?.includes("application/json")) {
        setSpeaking(false);
        speakBrowser(text);
        return;
      }

      const blob  = await res.blob();
      const url   = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => { setSpeaking(false); URL.revokeObjectURL(url); };
      audio.onerror = () => { setSpeaking(false); URL.revokeObjectURL(url); speakBrowser(text); };
      audio.play();
    } catch {
      setSpeaking(false);
      speakBrowser(text);
    }
  }, [speakBrowser]);

  return { speak, stop: stopAll, speaking };
}
