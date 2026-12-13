import React, { useEffect, useState } from 'react';
import { App } from 'konsta/react';

type KonstaRootProps = {
  children: React.ReactNode;
};

function readDark(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  return document.documentElement.classList.contains('dark');
}

export function KonstaRoot({ children }: KonstaRootProps) {
  const [dark, setDark] = useState(readDark);

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setDark(root.classList.contains('dark')));
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return (
    <App theme="material" safeAreas dark={dark} materialTouchRipple>
      {children}
    </App>
  );
}