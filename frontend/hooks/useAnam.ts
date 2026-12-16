"use client";

import { useRef, useState, useCallback } from "react";

type AnamClient = {
  streamToVideoElement(videoElementId: string, stream?: MediaStream): Promise<void>;
  talk(content: string): Promise<void>;
  stopTalking?(): void;
};

const API   = process.env.NEXT_PUBLIC_API_URL;
const token = () => JSON.parse(localStorage.getItem("im-auth") || "{}").state?.token ?? "";

export function useAnam() {
  const clientRef = useRef<AnamClient | null>(null);
  const [ready,   setReady]   = useState(false);
  const [loading, setLoading] = useState(false);

  const initialize = useCallback(async (personaId: string, videoElementId: string) => {
    if (clientRef.current || loading) return;
    setLoading(true);
    try {
      // Get session token from backend
      const res = await fetch(`${API}/api/anam/session`, {
        method:  "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body:    JSON.stringify({ personaId }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.warn("[Anam] Session token failed:", res.status, err.message || err);
        return;
      }
      const data = await res.json();
      const { sessionToken } = data;
      if (!sessionToken) {
        console.warn("[Anam] No sessionToken in response:", data);
        return;
      }

      // Dynamically import to avoid SSR issues
      const { createClient } = await import("@anam-ai/js-sdk");
      const client = createClient(sessionToken, {
        disableInputAudio: true, // interview app handles its own mic
      });

      clientRef.current = client as unknown as AnamClient;
      await client.streamToVideoElement(videoElementId);
      setReady(true);
    } catch (e) {
      console.warn("Anam init failed:", e);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  /** Returns true if Anam spoke, false if caller should use fallback TTS */
  const talk = useCallback(async (text: string): Promise<boolean> => {
    if (!clientRef.current || !ready) return false;
    try {
      await clientRef.current.talk(text);
      return true;
    } catch {
      return false;
    }
  }, [ready]);

  const stop = useCallback(() => {
    clientRef.current?.stopTalking?.();
  }, []);

  const destroy = useCallback(() => {
    stop();
    clientRef.current = null;
    setReady(false);
  }, [stop]);

  return { initialize, talk, stop, destroy, ready, loading };
}
