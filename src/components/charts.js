/**
 * SoybeanAdmin-inspired lightweight SVG charting primitives
 */

function smoothPath(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export function renderSparkline(values, color = '#5B5CE6', secondaryValues = null) {
  const w = 96;
  const h = 44;
  const pad = 4;
  const all = secondaryValues ? [...values, ...secondaryValues] : values;
  const min = Math.min(...all);
  const max = Math.max(...all);
  const range = Math.max(1, max - min);

  const toPts = arr => arr.map((v, i) => [
    pad + (i / (arr.length - 1)) * (w - pad * 2),
    h - pad - ((v - min) / range) * (h - pad * 2 - 4)
  ]);

  const pts1 = toPts(values);
  const path1 = smoothPath(pts1);
  const area1 = `${path1} L ${pts1[pts1.length - 1][0]} ${h} L ${pts1[0][0]} ${h} Z`;
  const gradId = 'sp-' + Math.random().toString(36).slice(2, 8);

  let secMarkup = '';
  if (secondaryValues) {
    const pts2 = toPts(secondaryValues);
    const path2 = smoothPath(pts2);
    secMarkup = `<path d="${path2}" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" />`;
  }

  return `
    <svg class="kpi-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="${area1}" fill="url(#${gradId})" />
      <path d="${path1}" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round" />
      ${secMarkup}
    </svg>
  `;
}

export function renderDualAreaChart(data, seriesAName, seriesBName) {
  const w = 680;
  const h = 232;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxVal = Math.ceil(Math.max(...data.questions, ...data.papers) / 100) * 100 || 100;
  const yTicks = [0, Math.round(maxVal / 3), Math.round((maxVal * 2) / 3), maxVal];

  const toPts = arr => arr.map((v, i) => [
    padL + (i / Math.max(1, arr.length - 1)) * plotW,
    padT + plotH - (v / maxVal) * plotH
  ]);

  const ptsA = toPts(data.questions);
  const ptsB = toPts(data.papers);
  const pathA = smoothPath(ptsA);
  const pathB = smoothPath(ptsB);
  const areaA = `${pathA} L ${ptsA[ptsA.length - 1][0]} ${padT + plotH} L ${ptsA[0][0]} ${padT + plotH} Z`;
  const areaB = `${pathB} L ${ptsB[ptsB.length - 1][0]} ${padT + plotH} L ${ptsB[0][0]} ${padT + plotH} Z`;

  // Highlight penultimate peak index like SoybeanAdmin screenshot
  const focusIdx = Math.max(0, data.labels.length - 3);
  const fx = ptsA[focusIdx][0];

  return `
    <div class="chart-box" data-dual-chart>
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;overflow:visible;">
        <defs>
          <linearGradient id="areaIndigo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#5B5CE6" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#5B5CE6" stop-opacity="0.01"/>
          </linearGradient>
          <linearGradient id="areaTeal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10B981" stop-opacity="0.20"/>
            <stop offset="100%" stop-color="#10B981" stop-opacity="0.01"/>
          </linearGradient>
        </defs>

        ${yTicks.map(tv => {
          const y = padT + plotH - (tv / maxVal) * plotH;
          return `
            <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3" />
            <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--text-subtle)">${tv}</text>
          `;
        }).join('')}

        <line x1="${fx}" y1="${padT}" x2="${fx}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1" />

        <path d="${areaA}" fill="url(#areaIndigo)" />
        <path d="${areaB}" fill="url(#areaTeal)" />
        <path d="${pathA}" fill="none" stroke="#5B5CE6" stroke-width="2.4" stroke-linecap="round" />
        <path d="${pathB}" fill="none" stroke="#10B981" stroke-width="2.2" stroke-linecap="round" />

        <circle cx="${ptsA[focusIdx][0]}" cy="${ptsA[focusIdx][1]}" r="4.5" fill="#5B5CE6" stroke="var(--bg-surface)" stroke-width="2" />
        <circle cx="${ptsB[focusIdx][0]}" cy="${ptsB[focusIdx][1]}" r="4.5" fill="#10B981" stroke="var(--bg-surface)" stroke-width="2" />

        ${data.labels.map((lbl, i) => {
          const x = ptsA[i][0];
          return `
            <text x="${x}" y="${h - 6}" text-anchor="middle" font-size="11" fill="var(--text-subtle)">${lbl}</text>
            <rect class="chart-hit" data-idx="${i}" data-label="${lbl}" data-a="${data.questions[i]}" data-b="${data.papers[i]}" data-aname="${seriesAName}" data-bname="${seriesBName}"
              x="${x - plotW / (data.labels.length * 2)}" y="${padT}" width="${plotW / data.labels.length}" height="${plotH}" fill="transparent" style="cursor:pointer;" />
          `;
        }).join('')}
      </svg>
      <div class="chart-tooltip" data-tooltip></div>
    </div>
  `;
}

export function renderGradientBarChart(items) {
  const w = 340;
  const h = 232;
  const padT = 26;
  const padB = 34;
  const plotH = h - padT - padB;
  const maxPct = Math.max(...items.map(i => i.pct), 50);
  const gap = 18;
  const barW = (w - gap * (items.length + 1)) / items.length;

  return `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
      <defs>
        <linearGradient id="barIndigo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4F46E5"/>
          <stop offset="100%" stop-color="#7C7FF2"/>
        </linearGradient>
        <linearGradient id="barTeal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#10B981"/>
          <stop offset="100%" stop-color="#2DD4BF"/>
        </linearGradient>
      </defs>
      ${items.map((item, idx) => {
        const bh = Math.max(16, (item.pct / maxPct) * plotH);
        const x = gap + idx * (barW + gap);
        const y = padT + plotH - bh;
        const fill = idx % 2 === 0 ? 'url(#barIndigo)' : 'url(#barTeal)';
        return `
          <text x="${x + barW / 2}" y="${y - 8}" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--text-primary)">${item.pct}%</text>
          <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="6" fill="${fill}">
            <title>${item.label}: ${item.count} 题 (${item.pct}%)</title>
          </rect>
          <text x="${x + barW / 2}" y="${h - 10}" text-anchor="middle" font-size="11.5" fill="var(--text-muted)">${item.label}</text>
        `;
      }).join('')}
    </svg>
  `;
}
