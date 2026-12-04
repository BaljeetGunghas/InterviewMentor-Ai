"use client";

import { useRef, useState, useCallback, useEffect } from "react";

/** Wait for speechSynthesis voices to load (Chrome loads them async) */
function getVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise(resolve => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length) { resolve(voices); return; }
    const handler = () => { resolve(window.speechSynthesis.getVoices()); };
    window.speechSynthesis.addEventListener("voiceschanged", handler, { once: true });
    // Safety timeout — resolve with empty array after 2 s if event never fires
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 2000);
  });
}

/** Pick the best English voice available */
async function pickVoice(): Promise<SpeechSynthesisVoice | undefined> {
  const voices = await getVoices();
  // Priority: en-US, en-GB, en-AU, then any English
  return (
    voices.find(v => v.lang === "en-US" && v.localService) ||
    voices.find(v => v.lang === "en-GB" && v.localService) ||
    voices.find(v => v.lang.startsWith("en") && v.localService) ||
    voices.find(v => v.lang.startsWith("en")) ||
    voices[0]
  );
}

export function useTTS() {
  const [speaking, setSpeaking] = useState(false);
  const audioRef  = useRef<HTMLAudioElement | null>(null);
  const synthRef  = useRef<SpeechSynthesisUtterance | null>(null);

  const token = () =>
    JSON.parse(localStorage.getItem("im-auth") || "{}").state?.token ?? "";

  // Pre-warm voices on mount (Chrome needs a user gesture before first speak,
  // but loading voices early avoids the race condition)
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices(); // trigger load
    }
  }, []);

  const stopAll = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    synthRef.current = null;
    setSpeaking(false);
  }, []);

  const speakBrowser = useCallback(async (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    // Cancel any pending speech
    window.speechSynthesis.cancel();
    // Small pause to let cancel propagate (Chrome bug)
    await new Promise(r => setTimeout(r, 80));

    const utt  = new SpeechSynthesisUtterance(text);
    const voice = await pickVoice();
    if (voice) utt.voice = voice;

    utt.rate  = 0.92;
    utt.pitch = 1;
    utt.volume = 1;

    utt.onstart = () => setSpeaking(true);
    utt.onend   = () => { setSpeaking(false); synthRef.current = null; };
    utt.onerror = (e) => {
      // "interrupted" fires when we cancel intentionally — not a real error
      if (e.error !== "interrupted") setSpeaking(false);
      synthRef.current = null;
    };

    synthRef.current = utt;
    setSpeaking(true);
    window.speechSynthesis.speak(utt);

    // Chrome bug: on long text speechSynthesis pauses itself silently
    // Resume it every 10 s to prevent this
    const keepAlive = setInterval(() => {
      if (!window.speechSynthesis.speaking) { clearInterval(keepAlive); return; }
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    }, 10_000);

    utt.onend = () => {
      clearInterval(keepAlive);
      setSpeaking(false);
      synthRef.current = null;
    };
  }, []);

  const speak = useCallback(async (text: string, personaId?: string) => {
    stopAll();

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

      const contentType = res.headers.get("content-type") ?? "";

      // ElevenLabs disabled / unavailable / payment required → browser TTS
      if (!res.ok || contentType.includes("application/json")) {
        setSpeaking(false);
        await speakBrowser(text);
        return;
      }

      const blob  = await res.blob();
      if (!blob.size) { setSpeaking(false); await speakBrowser(text); return; }

      const url   = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        setSpeaking(false);
        URL.revokeObjectURL(url);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setSpeaking(false);
        URL.revokeObjectURL(url);
        audioRef.current = null;
        speakBrowser(text);
      };

      await audio.play().catch(() => {
        // Autoplay blocked — still set speaking false gracefully
        setSpeaking(false);
        URL.revokeObjectURL(url);
        audioRef.current = null;
        speakBrowser(text);
      });
    } catch {
      setSpeaking(false);
      await speakBrowser(text);
    }
  }, [stopAll, speakBrowser]);

  return { speak, stop: stopAll, speaking };
}
