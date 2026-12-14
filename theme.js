// Loaded in <head> before anything is drawn, so a saved theme never flashes. No saved theme = follow the system.
// A separate file, because the security policy blocks scripts written inside the page.
try {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
} catch {}
