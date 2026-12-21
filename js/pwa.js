// PWA installation and basic connection feedback.
let deferredInstallPrompt = null;
const installButton = document.getElementById('installBtn');

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (installButton) installButton.classList.remove('hidden');
});

if (installButton) {
  installButton.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.classList.add('hidden');
  });
}

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if (installButton) installButton.classList.add('hidden');
  if (typeof toast === 'function') toast('Task Log installed successfully');
});

window.addEventListener('online', () => {
  if (typeof toast === 'function') toast('You are back online');
});
window.addEventListener('offline', () => {
  if (typeof toast === 'function') toast('You are offline. Changes cannot sync until you reconnect.');
});

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(error => console.warn('Task Log service worker registration failed:', error));
  });
}
