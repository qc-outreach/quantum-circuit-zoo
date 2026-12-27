(() => {
  const dialog = document.querySelector('#tour-dialog');
  const video = dialog.querySelector('video');
  const fallback = dialog.querySelector('.tour-fallback');
  const languages = [...dialog.querySelectorAll('.tour-languages button')];

  // Matching points in the English and Mandarin edits, in seconds.
  // The narration and the pauses for the website demos differ by up to 5.5s.
  const timings = [
    [0.0,0.0], [3.63,4.04], [7.27,7.37], [12.33,11.28], [17.77,14.91],
    [22.02,19.57], [27.79,24.64], [32.91,30.99], [35.79,33.2], [37.48,36.4],
    [38.06,37.2], [41.61,39.99], [45.64,43.89], [48.81,48.07], [52.9,52.05],
    [53.11,52.26], [58.16,57.58], [59.66,58.77], [63.17,60.49], [68.99,65.67],
    [70.11,66.96], [72.48,70.63], [73.53,71.96], [78.18,76.35], [82.86,79.8],
    [86.26,83.63], [88.23,86.24], [91.32,89.13], [95.15,93.6], [104.65,102.35],
    [109.36,107.59], [112.61,110.38], [116.6,113.23], [118.91,115.59], [125.26,120.62],
    [129.29,124.72], [132.01,128.1], [133.27,129.4], [135.22,131.2], [138.82,133.55],
    [141.86,136.79], [150.29,144.85], [150.42,144.97], [151.94,146.74], [157.04,151.72],
    [160.0,155.5], [162.77,158.12], [166.21,160.77], [171.41,166.09], [174.88,170.45],
    [175.22,171.06], [175.67,172.49], [176.19,173.19], [179.18,175.39], [182.94,179.15],
    [183.34,179.94], [184.24,182.46], [184.63,183.14], [188.26,186.09], [192.99,191.38],
    [195.29,194.34], [198.53,196.15], [200.07,198.37], [203.89,202.06], [206.34,205.32],
    [208.42,207.66], [212.1,210.55], [214.55,212.89], [220.23,219.89], [222.45,223.23],
    [223.84,224.85], [226.55,229.2], [230.64,233.25], [232.49,236.31], [234.18,237.72],
    [239.93,241.39], [243.49,244.95], [247.74,248.08], [251.09,251.49], [259.17,259.06],
    [262.5,262.5]
  ];
  function translateTime(time, from, to) {
    for (let i = 1; i < timings.length; i++) {
      const a = timings[i - 1], b = timings[i];
      if (time <= b[from]) {
        const fraction = (time - a[from]) / (b[from] - a[from]);
        return a[to] + fraction * (b[to] - a[to]);
      }
    }
    return timings[timings.length - 1][to];
  }

  let active = null;
  let pendingTime = null;

  function select(index) {
    if (active === index && !video.error) return;
    const button = languages[index];
    const play = active === null || !video.paused || !!video.error;
    const time = pendingTime ?? video.currentTime;
    const speed = video.playbackRate;
    pendingTime = active === null || video.ended ? 0 : translateTime(time, active, index);
    active = index;
    languages.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
    fallback.hidden = true;
    fallback.href = button.dataset.src;
    video.lang = button.lang;
    video.setAttribute('aria-label', button.dataset.label);
    // Keep a single player so a switch cannot leave a second voice playing.
    video.preload = 'auto';
    video.src = button.dataset.src;
    video.playbackRate = speed;
    // Keep play() in the click handler for mobile browsers.
    if (play) video.play().catch(() => {});
  }

  video.addEventListener('loadedmetadata', () => {
    if (pendingTime === null) return;
    if (pendingTime > 0) video.currentTime = pendingTime;
    pendingTime = null;
  });
  video.addEventListener('error', () => {
    if (active !== null) fallback.hidden = false;
  });
  document.querySelector('#watch-tour').addEventListener('click', () => {
    dialog.showModal();
    select(0);
  });
  languages.forEach((button, index) => {
    button.addEventListener('click', () => select(index));
  });

  dialog.querySelector('#tour-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === '/') event.stopPropagation();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    active = null;
    pendingTime = null;
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
  function dismissTour() {
    if (dialog.open) {
      video.pause();
      dialog.close();
    }
  }
  window.addEventListener('hashchange', dismissTour);
  window.addEventListener('pagehide', dismissTour);
})();
