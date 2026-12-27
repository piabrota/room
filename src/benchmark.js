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
  const max = Math.max(...config.builds.map(({ median }) => median));
  const buttons = [];
  for (const build of config.builds) {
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
  const report = node('a', config.reportLabel);
  report.href = config.report;
  report.target = '_blank';
  report.rel = 'noopener';
  const panel = node('div', '', 'benchmark-panel');
  panel.append(header, node('p', config.setup), node('p', config.machine), node('p', config.metric),
    list, detail, node('p', config.equality), node('p', config.comparison), report);
  dialog.append(panel);
  dialog.addEventListener('close', () => {
    detail.textContent = '';
    for (const button of buttons) button.setAttribute('aria-pressed', 'false');
  });
  document.body.append(dialog);
  return dialog;
}
