/** Drop stale production SW so localhost does not serve mixed old/new JS (breaks React hooks). */
export function unregisterServiceWorkersInDev(): void {
  if (!import.meta.env.DEV) {
    return;
  }
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }
  void navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((reg) => void reg.unregister());
  });
}