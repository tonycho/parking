import React, { useEffect, useMemo, useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { createParkSmartMuiTheme } from './parkSmartTheme';

type MuiAppProviderProps = {
  children: React.ReactNode;
};

function readDark(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  return document.documentElement.classList.contains('dark');
}

export function MuiAppProvider({ children }: MuiAppProviderProps) {
  const [dark, setDark] = useState(readDark);

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setDark(root.classList.contains('dark')));
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const theme = useMemo(() => createParkSmartMuiTheme(dark), [dark]);

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}