'use client';

import { PropsWithChildren, createContext, useEffect, useState } from 'react';

interface AdsContextProps {
  preference: boolean;
  setPreference: (p: boolean) => void;
}

export const AdsContext = createContext<AdsContextProps | null>(null);
const LOCAL_STORAGE_KEY = 'eden_heardle_ads_preference';

export const AdsProvider = (props: PropsWithChildren) => {
  const [prefersAds, setPrefersAds] = useState(false);

  useEffect(() => {
    setPrefersAds(window.localStorage.getItem(LOCAL_STORAGE_KEY) === 'true');
  }, []);

  const setPreference = (preference: boolean) => {
    setPrefersAds(preference);
    window.localStorage.setItem(LOCAL_STORAGE_KEY, `${preference}`);
  };

  return <AdsContext.Provider value={{ preference: prefersAds, setPreference }}>{props.children}</AdsContext.Provider>;
};
