// Page entry. Text and pictures work without this file; it brings the still views to life one by one, when they come near.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const find = selector => document.querySelector(selector);
const decimal = (value, digits = 2) => String(Number(value.toFixed(digits))).replace('.', ',');

document.documentElement.classList.add('js');

function hasWebGl() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** Runs `start` once, when the view is less than a screen away. */
function whenNear(name, start) {
  const holder = find(`[data-stage="${name}"]`);
  const canvas = holder.querySelector('canvas');
  const observer = new IntersectionObserver(
    async entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      try {
        await start(canvas, () => {
          holder.dataset.live = 'true';
        });
      } catch (error) {
        // The still picture stays: nothing on the page depends on the live view.
        console.warn(`3D view "${name}" did not start`, error);
        hideControls(name);
      }
    },
    { rootMargin: '70% 0px' },
  );
  observer.observe(holder);
}

function hideControls(name) {
  find(`[data-stage="${name}"]`).closest('section').classList.add('is-still');
}

/** Play and pause button of a view. */
function connectToggle(name, player) {
  const button = find(`[data-toggle="${name}"]`);
  const show = () => {
    button.textContent = player.isPlaying() ? 'Durdur' : 'Oynat';
  };
  button.addEventListener('click', () => {
    if (player.isPlaying()) player.pause();
    else player.play();
    show();
  });
  show();
  return show;
}
const stagePlayer = stage => ({ isPlaying: () => stage.playing, play: () => stage.play(), pause: () => stage.pause() });

function startViews() {
  whenNear('hero', async (canvas, ready) => {
    const { startHero } = await import('./hero.js');
    const stage = await startHero(canvas, { onReady: ready });
    connectToggle('hero', stagePlayer(stage));
  });

  whenNear('sequence', async (canvas, ready) => {
    const { startSequence, STEPS } = await import('./sequence.js');
    const buttons = [...document.querySelectorAll('[data-timeline] button')];
    const starts = STEPS.map((step, i) => STEPS.slice(0, i).reduce((sum, earlier) => sum + earlier.seconds, 0));
    const showTime = time =>
      buttons.forEach((button, i) => {
        const share = Math.min(1, Math.max(0, (time - starts[i]) / STEPS[i].seconds));
        button.style.setProperty('--progress', share.toFixed(3));
        const current = time >= starts[i] && (share < 1 || i === buttons.length - 1);
        if (current) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
    const film = await startSequence(canvas, { onReady: ready, onTime: showTime });
    const showToggle = connectToggle('sequence', { ...stagePlayer(film.stage), play: film.play });
    buttons.forEach((button, i) =>
      button.addEventListener('click', () => {
        // With reduced motion a step shows its result, otherwise it plays from its start.
        if (reducedMotion.matches) film.seek(starts[i] + STEPS[i].seconds - 0.001);
        else {
          film.seek(starts[i] + 0.001);
          film.play();
        }
        showToggle();
      }),
    );
    if (!reducedMotion.matches) film.play();
    showToggle();
  });

  whenNear('gears', startGears);

  whenNear('pump', async (canvas, ready) => {
    const { startPump } = await import('./pump.js');
    const pump = await startPump(canvas, { onReady: ready });
    connectToggle('pump', stagePlayer(pump.stage));
    if (reducedMotion.matches) return;
    // Wide screens pin the whole section, narrow ones only the 3D view.
    const track = find('.assembly-track');
    const follow = () => {
      const pinsView = getComputedStyle(track).display !== 'contents';
      const outer = (pinsView ? track : find('.assembly')).getBoundingClientRect();
      const pinned = (pinsView ? canvas.parentElement : find('.assembly-pin')).getBoundingClientRect();
      const share = (pinned.top - outer.top) / (outer.height - pinned.height);
      pump.setProgress(Math.min(1, Math.max(0, share)));
    };
    addEventListener('scroll', follow, { passive: true });
    follow();
  });
}

async function startGears(canvas, ready) {
  const { startGearLab } = await import('./gear-lab.js');
  const form = find('[data-gear-form]');
  const facts = Object.fromEntries(
    [...document.querySelectorAll('[data-fact]')].map(node => [node.dataset.fact, node]),
  );
  const readSizes = () =>
    Object.fromEntries([...form.elements].filter(field => field.name).map(field => [field.name, Number(field.value)]));
  const showSizes = () =>
    [...form.elements]
      .filter(field => field.name)
      .forEach(field => {
        const text = `${decimal(Number(field.value))} ${field.dataset.unit}`;
        field.closest('label').querySelector('output').textContent = text;
        field.setAttribute('aria-valuetext', text);
      });
  const showFacts = result => {
    facts.ratio.textContent = `${decimal(result.ratio)}:1`;
    facts.centerDistance.textContent = decimal(result.centerDistance);
    facts.diameters.textContent = `${decimal(result.driverDiameter)} / ${decimal(result.drivenDiameter)}`;
    facts.milliseconds.textContent = Math.max(1, Math.round(result.milliseconds));
  };
  const lab = await startGearLab(canvas, { sizes: readSizes(), onReady: ready, onResult: showFacts });
  connectToggle('gears', stagePlayer(lab.stage));
  showSizes();
  let pending = 0;
  form.addEventListener('input', () => {
    showSizes();
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => lab.change(readSizes()));
  });
  form.addEventListener('submit', event => event.preventDefault());
  document.querySelectorAll('[data-stl]').forEach(button =>
    button.addEventListener('click', () => {
      const index = Number(button.dataset.stl);
      const sizes = readSizes();
      const teeth = index ? sizes.drivenTeeth : sizes.driverTeeth;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([lab.stlOf(index)], { type: 'model/stl' }));
      link.download = `disli-${teeth}-dis-modul-${decimal(sizes.module)}.stl`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }),
  );
}

function startStrip() {
  const strip = find('.strip');
  document.querySelectorAll('[data-strip]').forEach(button =>
    button.addEventListener('click', () => {
      const step = strip.firstElementChild.offsetWidth + 24;
      strip.scrollBy({
        left: Number(button.dataset.strip) * step,
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
      });
    }),
  );
}

startStrip();
if (hasWebGl()) {
  startViews();
} else {
  ['hero', 'sequence', 'gears', 'pump'].forEach(hideControls);
}
