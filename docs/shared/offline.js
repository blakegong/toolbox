if ('serviceWorker' in navigator) {
  const worker = new URL('../sw.js', import.meta.url);
  navigator.serviceWorker.register(worker, { updateViaCache: 'none' })
    .catch(error => console.warn('Toolbox offline access unavailable', error));
}
