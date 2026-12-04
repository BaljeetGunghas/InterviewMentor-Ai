"use client";

import { useEffect, useState } from "react";

interface FeatureFlags {
  anamEnabled:       boolean;
  elevenLabsEnabled: boolean;
}

const defaults: FeatureFlags = { anamEnabled: false, elevenLabsEnabled: false };

export function useFeatureFlags() {
  const [flags, setFlags] = useState<FeatureFlags>(defaults);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/config`)
      .then(r => r.json())
      .then(setFlags)
      .catch(() => setFlags(defaults))
      .finally(() => setLoading(false));
  }, []);

  return { ...flags, loading };
}
