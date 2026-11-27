import React, { createContext, useContext } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';

interface MapsContextValue {
  hasMapsKey: boolean;
  quotaExceeded: boolean;
}

const MapsContext = createContext<MapsContextValue>({
  hasMapsKey: false,
  quotaExceeded: false,
});

export function useMapsStatus() {
  return useContext(MapsContext);
}

interface MapsProviderProps {
  apiKey: string;
  quotaExceeded: boolean;
  children: React.ReactNode;
}

const MAPS_LIBRARIES: ('marker' | 'places' | 'routes')[] = ['marker', 'places', 'routes'];

export const MapsProvider: React.FC<MapsProviderProps> = ({
  apiKey,
  quotaExceeded,
  children,
}) => {
  const cleanKey = apiKey.trim();
  const hasMapsKey = Boolean(cleanKey);

  if (!hasMapsKey) {
    return (
      <MapsContext.Provider value={{ hasMapsKey: false, quotaExceeded }}>
        {children}
      </MapsContext.Provider>
    );
  }

  return (
    <MapsContext.Provider value={{ hasMapsKey: true, quotaExceeded }}>
      <APIProvider
        apiKey={cleanKey}
        language="en"
        region="BD"
        libraries={MAPS_LIBRARIES}
      >
        {children}
      </APIProvider>
    </MapsContext.Provider>
  );
};
