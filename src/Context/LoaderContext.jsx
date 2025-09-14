// src/Context/LoaderContext.jsx
import { createContext, useState, useEffect } from 'react';

export const LoaderContext = createContext();

export const LoaderProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);

  // Run loader only once on full refresh
  useEffect(() => {
    setIsLoading(true);
  }, []);

  return (
    <LoaderContext.Provider value={{ isLoading, setIsLoading }}>
      {children}
    </LoaderContext.Provider>
  );
};
