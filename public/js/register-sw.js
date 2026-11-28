if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      console.log('[SW] зарегистрирован, scope =', reg.scope);
    } catch (err) {
      console.error('[SW] ошибка регистрации:', err);
    }
  });
} else {
  console.warn('Service Worker не поддерживается этим браузером');
}