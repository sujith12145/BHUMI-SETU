/**
 * BHUMI-SETU Service Worker Registration Helper
 */

export function registerServiceWorker(): void {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('[PWA] Service Worker registered with scope:', registration.scope);

          // Background Sync registration if available
          if ('sync' in registration) {
            (registration as any).sync.register('sync-field-submissions').catch((err: any) => {
              console.warn('[PWA] Background Sync registration failed:', err);
            });
          }
        })
        .catch((err) => {
          console.warn('[PWA] Service Worker registration failed:', err);
        });
    });
  }
}
