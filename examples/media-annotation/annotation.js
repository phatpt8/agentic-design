// Progressive enhancement: if the player is ready, keep the user on this page.
const video = document.querySelector('#sample-video');
for (const link of document.querySelectorAll('a[data-seek]')) {
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || video.readyState < 1 || !Number.isFinite(video.duration)) return;
    const time = Number(link.dataset.seek);
    if (!Number.isFinite(time) || time < 0 || time > video.duration) return;
    try {
      video.currentTime = time;
      event.preventDefault();
      video.focus();
    } catch { /* Let the native media-fragment link navigate. */ }
  });
}
