// The wall print opens this chart. Each bar exposes the measured runs on hover, focus or tap.
export function createBenchmark(config) {
  const node = (tag, text, className) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  };

  const dialog = node('dialog', '', 'benchmark');
  const title = node('h2', config.title);
  title.id = 'benchmark-title';
  dialog.setAttribute('aria-labelledby', title.id);

  const header = node('header');
  const close = node('button', config.close);
  close.autofocus = true;
  close.onclick = () => dialog.close();
  header.append(title, close);
  const list = node('div', '', 'benchmark-bars');
  const detail = node('p', '', 'benchmark-detail');
  detail.id = 'benchmark-detail';
  detail.setAttribute('aria-live', 'polite');
  const controls = node('div', '', 'benchmark-controls');
  const setup = node('p');
  const result = node('p');
  const metric = node('p');
  const ratio = node('strong');
  const link = ([label, url]) => {
    const a = node('a', label);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  };
  const source = link(['Raw trials', config.views[0].source]);
  const options = config.views.map(view => {
    const button = node('button', view.label);
    button.onclick = () => select(view);
    controls.append(button);
    return button;
  });
  function select(view) {
    options.forEach((button, i) => button.setAttribute('aria-pressed', String(config.views[i] === view)));
    ratio.textContent = view.ratio;
    setup.textContent = view.setup;
    metric.textContent = view.metric;
    result.textContent = view.result;
    source.href = view.source;
    list.replaceChildren();
    detail.textContent = '';
    const max = Math.max(...view.rows.map(({ median }) => median));
    const buttons = [];
    for (const build of view.rows) {
      const bar = node('button', '', 'benchmark-bar');
      const value = node('span', `${build.median.toFixed(3)} s`, 'benchmark-value');
      const track = node('span', '', 'benchmark-track');
      const fill = node('span', '', 'benchmark-fill');
      fill.style.width = `${100 * build.median / max}%`;
      track.setAttribute('aria-hidden', 'true');
      track.append(fill);
      bar.append(node('span', build.name), value, track);
      bar.setAttribute('aria-describedby', detail.id);
      const reveal = () => {
        for (const button of buttons) button.setAttribute('aria-pressed', String(button === bar));
        detail.textContent = `${build.name} · ${build.workers} · Runs: ${build.runs.map((n) => n.toFixed(3)).join(', ')} s`;
      };
      bar.addEventListener('pointerenter', reveal);
      bar.addEventListener('focus', reveal);
      bar.addEventListener('click', reveal);
      bar.setAttribute('aria-pressed', 'false');
      buttons.push(bar);
      list.append(bar);
    }
  }
  const links = node('footer');
  links.append(source, ...config.links.map(link));
  const panel = node('div', '', 'benchmark-panel');
  title.append(ratio);
  panel.append(header, node('p', config.project), node('p', config.version + ' · ' + config.machine),
    controls, setup, metric, list, detail, result, links);
  dialog.append(panel);
  select(config.views[0]);
  dialog.addEventListener('close', () => select(config.views[0]));
  document.body.append(dialog);
  return dialog;
}
