import { useCallback, useEffect, useState } from 'react';

const DISMISS_KEY = 'parksmart-a2hs-dismissed';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

function readDismissed(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  try {
    return window.localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export function isStandaloneDisplayMode(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    nav.standalone === true
  );
}

export function isMobileInstallContext(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const ua = window.navigator.userAgent;
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) {
    return true;
  }
  return window.matchMedia('(max-width: 768px)').matches && window.navigator.maxTouchPoints > 1;
}

export function isIosHomeScreenCapable(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const ua = window.navigator.userAgent;
  if (!/iPhone|iPad|iPod/i.test(ua)) {
    return false;
  }
  return !/(CriOS|FxiOS|EdgiOS)/i.test(ua);
}

export function useAddToHomeScreen() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(() => readDismissed());
  const [showIosHint, setShowIosHint] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const canInstallNatively = deferredPrompt != null;
  const canShowIosFlow = isIosHomeScreenCapable();

  const eligible =
    isMobileInstallContext() &&
    !isStandaloneDisplayMode() &&
    !dismissed &&
    (canInstallNatively || canShowIosFlow);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* ignore */
    }
    setDismissed(true);
    setShowIosHint(false);
  }, []);

  const install = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (choice.outcome === 'accepted') {
        dismiss();
      }
      return;
    }
    if (canShowIosFlow) {
      setShowIosHint(true);
    }
  }, [canShowIosFlow, deferredPrompt, dismiss]);

  return {
    eligible,
    showIosHint,
    dismiss,
    install,
    canInstallNatively,
  };
}