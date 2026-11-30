import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiGetCached } from '@/lib/api/client';

const PublicSettingsContext = createContext<Record<string, string>>({});

export function PublicSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    apiGetCached<Record<string, string>>('/settings/public', 900_000, {
      staleWhileRevalidate: true,
      persistPublic: true,
    })
      .then((res) => {
        if (res.success && res.data) setSettings(res.data);
      })
      .catch(() => {});
  }, []);

  return (
    <PublicSettingsContext.Provider value={settings}>
      {children}
    </PublicSettingsContext.Provider>
  );
}

export function usePublicSettings(): Record<string, string> {
  return useContext(PublicSettingsContext);
}

