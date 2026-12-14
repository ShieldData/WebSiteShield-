// Runs first on every locked page. If this tab is already logged in, it opens the real page straight away.
(async () => {
  const { page } = document.currentScript.dataset;
  const key = sessionStorage.getItem('key');
  if (!key) return; // not logged in: show "under construction"

  // Turns the rest of this page into hidden plain text, so its scripts never start.
  document.write('<plaintext hidden>');
  const loaded = new Promise((done) => document.addEventListener('DOMContentLoaded', done));

  const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

  try {
    const data = bytes(page);
    const aes = await crypto.subtle.importKey('raw', bytes(key), 'AES-GCM', false, ['decrypt']);
    const html = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: data.slice(0, 12) },
      aes,
      data.slice(12),
    );
    await loaded;

    // Swap this page for the real one.
    const real = new DOMParser().parseFromString(new TextDecoder().decode(html), 'text/html');
    document.replaceChild(document.adoptNode(real.documentElement), document.documentElement);

    // Scripts that arrive this way don't start by themselves, so put in a fresh copy of each.
    for (const old of document.querySelectorAll('script[src]')) {
      const script = document.createElement('script');
      for (const { name, value } of old.attributes) script.setAttribute(name, value);
      script.async = false; // keep their order
      old.replaceWith(script);
    }
  } catch {
    sessionStorage.removeItem('key'); // the password was changed: ask again
    location.reload();
  }
})();
