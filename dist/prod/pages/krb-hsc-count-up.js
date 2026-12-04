(() => {
const DURATION = 1500;
const COUNTER_SELECTOR = '[data-hsc-count-up] [data-statistic-value]';

function startCounter(number             , end        , decimals        , motion                ) {
  const source = document.createElement('span');
  source.setAttribute('data-hsc-counter-source', '');
  source.append(...number.childNodes);

  const display = document.createElement('span');
  display.setAttribute('data-hsc-counter-display', '');
  display.setAttribute('aria-hidden', 'true');
  display.textContent = (0).toFixed(decimals);

  number.setAttribute('data-hsc-counter-running', '');
  number.append(source, display);

  let startedAt                    ;

  function tick(now        ) {
    startedAt ??= now;
    const progress = Math.min((now - startedAt) / DURATION, 1);
    if (progress === 1 || motion.matches) {
      number.replaceChildren(...source.childNodes);
      number.removeAttribute('data-hsc-counter-running');
      return;
    }

    const easedProgress = 1 - (1 - progress) ** 3;
    display.textContent = (end * easedProgress).toFixed(decimals);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

function initCounters() {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || typeof IntersectionObserver !== 'function') return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.25) continue;

        observer.unobserve(entry.target);
        if (motion.matches) continue;

        const number = entry.target.firstElementChild;
        if (!(number instanceof HTMLElement)) continue;

        const value = number.textContent?.trim().match(/^\d+(?:\.(\d+))?$/);
        if (value) startCounter(number, Number(value[0]), value[1]?.length ?? 0, motion);
      }
    },
    { rootMargin: '0px 0px -64px 0px', threshold: 0.25 },
  );

  document.querySelectorAll(COUNTER_SELECTOR).forEach((element) => observer.observe(element));
}

initCounters();

})();
