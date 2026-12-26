import { makeFleet, reduce, clamp } from './fleet.js';
import MARK from './mark.json';
import { sendLead } from './leads.js';

// Page behaviour shared by every page. Handlers are delegated, so they keep working when the page content is swapped.
const $ = (id) => document.getElementById(id),
  $$ = (s, r = document) => [...r.querySelectorAll(s)],
  still = reduce;
let fleet = null,
  page = null,
  spots = [],
  shownAt = '',
  seen = false;

// ---------- header ----------
function menu(name) {
  $$('.panel').forEach((p) => {
    p.hidden = p.id !== 'panel-' + name;
  });
  $$('[data-panel]').forEach((b) => b.setAttribute('aria-expanded', b.dataset.panel === name));
  $('top').classList.toggle('lit', !!name);
  $('mbtn').textContent = name ? 'Close' : 'Menu';
  document.documentElement.style.overflow = name === 'all' ? 'hidden' : '';
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-panel]');
  if (b) menu(b.getAttribute('aria-expanded') === 'true' ? null : b.dataset.panel);
  else if ($('top')?.classList.contains('lit') && !e.target.closest('.panel,.top')) menu(null);
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const b = document.querySelector('[data-panel][aria-expanded=true]');
    if (b) {
      menu(null);
      b.focus();
    }
  }
});

// ---------- the fleet sits behind whichever section wants it ----------
// It fades out wherever that section has text, so nothing is ever read through moving boxes.
function shade(best, story, top, h) {
  const c = $('fleet'),
    wide = innerWidth > 860,
    rel = (r) => ({ l: r.left, r: r.right, t: r.top - top, b: r.bottom - top }),
    f = best.dataset.f;
  let g = '';
  if (f === 'piles') {
    const a = rel(best.querySelector('.top3').getBoundingClientRect()).b,
      p = best.querySelector('.plans'),
      q = rel(p.getBoundingClientRect()).t + parseFloat(getComputedStyle(p).paddingTop);
    g = `linear-gradient(transparent ${a + 6}px,#000 ${a + 60}px,#000 ${q - 14}px,transparent ${q - 2}px)`;
  } else if (f === 'line') g = `linear-gradient(transparent ${h - 190}px,#000 ${h - 150}px)`;
  else {
    // Text from the neighbouring chapter can be on screen too, so the scene makes room for every visible text block.
    const seenTxt = spots
      .filter((x) => {
        const q = x.getBoundingClientRect();
        return q.bottom > 0 && q.top < innerHeight;
      })
      .map((x) => $$('.txt>*', x).map((k) => rel(k.getBoundingClientRect())))
      .filter((k) => k.length);
    if (wide) {
      const R = Math.max(...seenTxt.flat().map((k) => k.r));
      g = `linear-gradient(90deg,transparent ${R + 4}px,#000 ${R + 110}px)`;
    } else
      g = seenTxt
        .map((k) => {
          const T = Math.min(...k.map((x) => x.t)),
            B = Math.max(...k.map((x) => x.b));
          return `linear-gradient(#000 ${T - 70}px,transparent ${T - 12}px,transparent ${B + 8}px,#000 ${B + 66}px)`;
        })
        .join(',');
  }
  const foot =
      story && !$('scene').classList.contains('end') ? '' : `,linear-gradient(#000 ${h - 120}px,transparent ${h}px)`,
    val = g + foot;
  if (c.dataset.m === val) return;
  c.dataset.m = val;
  c.style.maskImage = c.style.webkitMaskImage = val;
  c.style.maskComposite = 'intersect';
  c.style.webkitMaskComposite = 'source-in';
  const tg = $('tags');
  tg.style.maskImage = tg.style.webkitMaskImage = wide ? '' : val;
  tg.style.maskComposite = 'intersect';
  tg.style.webkitMaskComposite = 'source-in';
}
function onScroll() {
  const box = $('scene');
  if (!box || !page) return;
  $('top').classList.toggle('solid', scrollY > 30);
  if (!spots.length) {
    box.style.visibility = 'hidden';
    seen = false;
    return;
  }
  const vh = innerHeight;
  let best = null,
    area = 0;
  for (const s of spots) {
    const r = s.getBoundingClientRect(),
      a = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    if (a > area) {
      area = a;
      best = s;
    }
  }
  spots.forEach((s) => s.classList.toggle('live', s === best));
  seen = !!best;
  box.style.visibility = best ? 'visible' : 'hidden';
  if (!best) return;
  const story = best.closest('.story'),
    r = (story || best).getBoundingClientRect(),
    h = story ? vh : best.offsetHeight,
    y = story ? (r.top > 0 ? r.top : Math.min(0, r.bottom - vh)) : r.top;
  box.classList.toggle('end', !story || r.bottom <= vh + 2);
  box.style.height = h + 'px';
  box.style.transform = `translate3d(0,${y}px,0)`;
  shade(best, story, y, h);
  const f = best.dataset.f,
    key = page.dataset.p + f;
  if (fleet) {
    fleet.size(innerWidth, h, best.querySelector('.txt')?.getBoundingClientRect().right || 0);
    if (key !== shownAt) {
      shownAt = key;
      if (story) resetDemo();
      fleet.go(f, document.body.hasAttribute('data-night'));
      if (f === 'control') sendModes(best.querySelector('[data-dials]'));
      holdText();
    }
    if (f === 'piles') {
      const p = best.querySelector('.plans'),
        t = best.querySelector('.top3');
      fleet.bays(
        innerWidth > 860 ? (t.offsetTop + t.offsetHeight + p.offsetTop) / 2 + 20 : t.offsetTop + t.offsetHeight + 185,
      );
    }
  }
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
document.fonts?.ready.then(onScroll);
let last = 0;
function loop(n) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (n - (last || n)) / 1000);
  last = n;
  if (fleet && seen && !document.hidden && !self.manual) fleet.frame(dt);
}
requestAnimationFrame(loop);

// ---------- demos ----------
const say = (k, t) =>
  $$(`[data-say=${k}]`).forEach((e) => {
    e.textContent = t;
  });
// A demo control is an icon beside the scene, never a .btn: name it, give it its icon, and switch it off when there is nothing left to do.
const icon = (k) => `<svg class="ic" aria-hidden="true"><use href="#ic-${k}"/></svg>`;
const btn = (k, name, ic, off) =>
  $$(`[data-do=${k}]`).forEach((b) => {
    b.setAttribute('aria-label', name);
    b.querySelector('use').setAttribute('href', '#ic-' + ic);
    off ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled');
  });
let removed = false,
  shown = 45050,
  anim = 0,
  packed = false,
  timers = [],
  pushed = 0;
function money(to, now) {
  const from = shown,
    t0 = performance.now();
  cancelAnimationFrame(anim);
  (function tick(t) {
    const k = still || now ? 1 : clamp((t - t0) / 1300);
    shown = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
    $$('[data-sum]').forEach((e) => {
      e.textContent = '$' + shown.toLocaleString('en-US');
    });
    if (k < 1) anim = requestAnimationFrame(tick);
  })(t0);
}
function resetDemo() {
  timers.forEach(clearTimeout);
  timers = [];
  removed = packed = false;
  pushed = 0;
  money(45050, true);
  btn('idle', 'Approve the cut', 'check');
  say('idle', 'Coral is billed and idle.');
  $$('[data-sumsay]').forEach((e) => {
    e.textContent = 'a month, in this example';
  });
  btn('roll', 'Approve rollback', 'check');
  say('roll', 'payments-api v2.41.0 is failing.');
  btn('approve', 'Approve for production', 'check');
  say('approve', 'The queue is waiting for you.');
  $$('[data-pols] button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  btn('gpu', 'Pack the jobs', 'pack');
  say('gpu', '32 GPUs, 18 busy, and idle ones on every node.');
  say('push', 'Add an app and watch it go through.');
  say('pick', 'All four clusters.');
  $$('[data-pick] button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.n === '-1'));
  btn('inc', 'Approve rollback', 'check');
  $$('[data-needs]').forEach((e) => {
    e.textContent = 'Needs approval';
  });
  say('inc', 'Atlas is waiting for you.');
  $$('[data-inc] .ln').forEach((x, i) => x.classList.toggle('wait', i > 3));
}
function holdText() {
  const h = fleet?.held();
  btn('hold', h ? 'Let them through' : 'Hold every release', h ? 'play' : 'pause');
  say('hold', h ? 'Held at the gate.' : 'Production is open.');
}
const GATE = [
  ['Vulnerability policy', '3 releases carry a critical CVE. They stop here, and the rest go through.', 0.32],
  ['Deployment window', 'It’s a no-deploy period until Monday, 9 am. Everything waits.', 1],
  ['Filter condition', 'Only release-* images from main may pass.', 0.55],
  ['Tags policy', '5 releases have no owner tag. They wait until someone adds one.', 0.42],
  ['Approval policy', 'Two people need to approve. The queue is waiting for you.', 1],
];
const DO = {
  hold() {
    fleet?.hold(fleet.held() ? 0 : 1);
    holdText();
  },
  push() {
    fleet?.push();
    pushed++;
    say('push', pushed === 1 ? 'Your app is the coral one. It’s on its way to the checks.' : `${pushed} apps set up.`);
  },
  approve() {
    fleet?.hold(0);
    btn('approve', 'Approved', 'check', true);
    say('approve', 'Approved by you, just now. The gate is open.');
  },
  idle() {
    removed = !removed;
    fleet?.set('cut', removed ? 1 : 0);
    btn('idle', removed ? 'Undo the cut' : 'Approve the cut', removed ? 'undo' : 'check');
    say('idle', removed ? 'The idle ones are switched off.' : 'Coral is billed and idle.');
    $$('[data-sumsay]').forEach((e) => {
      e.textContent = removed ? 'a month, after cutting $6,210 in this example' : 'a month, in this example';
    });
    money(removed ? 38840 : 45050);
  },
  roll() {
    fleet?.set('fix', 1);
    btn('roll', 'Rolling back', 'undo', true);
    say('roll', 'You approved the rollback.');
    timers.push(
      setTimeout(
        () => {
          btn('roll', 'Recovered', 'check', true);
          say('roll', 'Healthy again on v2.40.3. Your approval is in the audit trail.');
        },
        still ? 0 : 2600,
      ),
    );
  },
  inc() {
    btn('inc', 'Approved', 'check', true);
    $$('[data-needs]').forEach((e) => {
      e.textContent = 'Approved';
    });
    const l = $$('[data-inc] .ln').slice(4),
      t = ['Rolling back to v2.40.3.', 'Checking the error rate.', 'Recovered. The write-up is ready.'];
    l.forEach((x, i) =>
      timers.push(
        setTimeout(
          () => {
            x.classList.remove('wait');
            say('inc', t[i]);
          },
          still ? 0 : 500 + i * 1300,
        ),
      ),
    );
  },
  gpu() {
    packed = !packed;
    fleet?.set('pack', packed ? 1 : 0);
    btn('gpu', packed ? 'Scatter them again' : 'Pack the jobs', packed ? 'undo' : 'pack');
    say(
      'gpu',
      packed
        ? 'The same work on fewer nodes. One whole node is free to release.'
        : '32 GPUs, 18 busy, and idle ones on every node.',
    );
  },
};
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-do]');
  if (b && !b.getAttribute('aria-disabled')) DO[b.dataset.do]();
  const c = e.target.closest('[data-copy]');
  if (c) {
    const src = $(c.dataset.copy);
    try {
      await navigator.clipboard.writeText(src.textContent);
      c.textContent = 'Copied';
    } catch {
      const r = document.createRange();
      r.selectNodeContents(src);
      getSelection().removeAllRanges();
      getSelection().addRange(r);
      c.textContent = 'Selected, now copy';
    }
    setTimeout(() => {
      c.textContent = 'Copy commands';
    }, 2200);
  }
  const k = e.target.closest('[data-pick] button');
  if (k) {
    $$('button', k.parentNode).forEach((x) => x.setAttribute('aria-pressed', x === k));
    fleet?.focus(+k.dataset.n);
    say('pick', +k.dataset.n < 0 ? 'All four clusters.' : `${k.getAttribute('aria-label')} only.`);
  }
  const o = e.target.closest('[data-pols] button');
  if (o) {
    const g = GATE[+o.dataset.p];
    $$('[data-pols] button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.p === o.dataset.p));
    fleet?.gate(g[2], +o.dataset.p * 5);
    btn('approve', o.dataset.p === '4' ? 'Approve for production' : 'Clear and approve', 'check');
    say('approve', g[1]);
  }
  const film = e.target.closest('[data-film]');
  if (film && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault();
    const player = document.createElement('iframe');
    player.src = `https://player.vimeo.com/video/${film.dataset.film}?autoplay=1&dnt=1`;
    player.allow = 'autoplay; fullscreen; picture-in-picture';
    player.title = film.dataset.title;
    film.replaceWith(player);
    player.focus();
    track('video_play', { video: film.dataset.title });
  }
  const f = e.target.closest('[data-filter] button');
  if (f) {
    $$('button', f.parentNode).forEach((x) => x.setAttribute('aria-pressed', x === f));
    sift(f.parentNode);
  }
  const t = e.target.closest('[role=tab]');
  if (t) tab(t);
});
function tab(t, focus) {
  $$('[role=tab]', t.parentNode).forEach((x) => {
    const on = x === t;
    x.setAttribute('aria-selected', on);
    x.tabIndex = on ? 0 : -1;
    $(x.id + 'p').toggleAttribute('data-off', !on);
  });
  if (focus) t.focus();
}
document.addEventListener('mouseover', (e) => {
  const t = e.target.closest('[role=tab]');
  if (t && t.getAttribute('aria-selected') !== 'true') tab(t);
});
document.addEventListener('keydown', (e) => {
  const t = e.target.closest?.('[role=tab]'),
    d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (t && d) {
    e.preventDefault();
    const l = $$('[role=tab]', t.parentNode);
    tab(l[(l.indexOf(t) + d + l.length) % l.length], true);
  }
});
function sift(g) {
  const k = g.dataset.filter,
    v = g.querySelector('[aria-pressed=true]').dataset.v,
    q = k === 'tool' ? $('find').value.trim().toLowerCase().replace(/\s/g, '') : '';
  let n = 0;
  $$(`[data-${k}]`).forEach((x) => {
    x.hidden = !((v === 'all' || x.dataset[k] === v) && x.textContent.toLowerCase().replace(/\s/g, '').includes(q));
    n += !x.hidden;
  });
  if (k === 'tool') document.querySelector('[data-none]').hidden = n > 0;
  onScroll();
}
document.addEventListener('input', (e) => {
  if (e.target.id === 'find') sift(document.querySelector('[data-filter=tool]'));
  if (e.target.id === 's-v') fit();
});

const JOBS = [
  ['Restart a crashing pod', 2],
  ['Resize an idle workload', 2],
  ['Roll back a bad release', 1],
  ['Change a ConfigMap', 1],
  ['Deploy to production', 1],
];
const MODES = [
  ['Suggest only', 'idea'],
  ['Ask me first', 'pause'],
  ['Go ahead', 'play'],
];
const read = (d) => JOBS.map((_, i) => +d.querySelector(`[name=${d.dataset.dials}${i}]:checked`).value);
function sendModes(d) {
  fleet?.modes(read(d));
}
function dialsIn(root) {
  $$('[data-dials]', root).forEach((d) => {
    const k = d.dataset.dials,
      tally = () => {
        const v = read(d);
        $$('.is', d).forEach((e, i) => {
          e.textContent = MODES[v[i]][0];
        });
        const c = (n) => v.filter((x) => x === n).length,
          W = ['none', 'one', 'two', 'three', 'four', 'all five'],
          g = c(2),
          a = c(1),
          s = c(0),
          cap = (t) => t[0].toUpperCase() + t.slice(1);
        document.querySelector(`[data-tally=${k}]`).textContent =
          g === 5
            ? 'Agents handle all five on their own. You read the log.'
            : [
                g ? `Agents handle ${W[g]} of these on their own.` : 'Agents do nothing on their own.',
                a ? `${cap(W[a])} ${a === 1 ? 'waits' : 'wait'} for your approval.` : '',
                s ? `${cap(W[s])} ${s === 1 ? 'stays' : 'stay'} a suggestion.` : '',
              ]
                .filter(Boolean)
                .join(' ');
      };
    d.innerHTML = JOBS.map(
      ([n, x], i) =>
        `<fieldset class="rule"><legend>${n}</legend><span class="is" aria-hidden="true"></span><div class="dial">${MODES.map(([t, ic], j) => `<label title="${t}"><input type="radio" id="${k}${i}-${j}" name="${k}${i}" value="${j}" aria-label="${t}"${j === x ? ' checked' : ''}>${icon(ic)}</label>`).join('')}</div></fieldset>`,
    ).join('');
    d.onchange = () => {
      tally();
      sendModes(d);
    };
    tally();
  });
}
const SIZES = [
  [500, '$999', 5, 50],
  [1500, '$2,000', 10, 75],
  [2500, '$2,500–3,500', 15, 125],
  [5000, '$4,000–6,000', 25, 200],
];
function fit() {
  if (!$('s-v')) return;
  const v = +$('s-v').value,
    s = SIZES.find((q) => v <= q[0]);
  document.querySelector('[data-out]').textContent = s ? `${v.toLocaleString('en-US')} vCPUs` : 'over 5,000 vCPUs';
  document.querySelector('[data-fit]').textContent = s ? `${s[1]} a month` : 'Custom';
  document.querySelector('[data-size]').textContent = s
    ? `Covers up to ${s[0].toLocaleString('en-US')} vCPUs, ${s[2]} clusters and ${s[3]} users, with SLA support.`
    : 'Any number of clusters and users, with support agreed with you.';
  fleet?.set('fit', s ? v / 50 : 150);
}

// ---------- leads and measurement ----------
const track = (event, data = {}) => {
  (self.dataLayer = self.dataLayer || []).push({ event, page: location.pathname + location.hash, ...data });
};
const store = {
  get(k) {
    try {
      return JSON.parse(sessionStorage.getItem(k));
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      sessionStorage.setItem(k, JSON.stringify(v));
    } catch {
      /* private mode */
    }
  },
};
if (!store.get('dt_first'))
  store.set('dt_first', {
    landing: location.href,
    referrer: document.referrer,
    ...Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => /^(utm_|gclid|li_fat_id)/.test(k))),
  });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a,button');
  if (!a) return;
  const h = a.getAttribute('href') || '';
  if (a.matches('[data-size-cta]'))
    store.set('dt_size', `We run about ${document.querySelector('[data-out]').textContent}.`);
  if (/demo$/.test(h)) track('cta_demo', { label: a.textContent.trim() });
  else if (/license\.devtron\.ai/.test(h)) track('cta_start_free', { label: a.textContent.trim() });
  else if (/github\.com/.test(h)) track('cta_github');
  else if (a.matches('[data-copy]')) track('copy_install');
  else if (a.matches('[data-do]')) track('demo_interaction', { name: a.dataset.do });
});
const THANKS = {
  demo: 'Thanks. We’ll email you to agree a time.',
  ebook: 'Thanks. We’ll email you the ebook.',
  aws: 'Thanks. We’ll email you how to get started.',
};
document.addEventListener('submit', async (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  const out = f.querySelector('[data-sent]'),
    b = f.querySelector('[type=submit]'),
    label = b.textContent;
  if (b.disabled) return;
  const show = (t, bad) => {
    out.hidden = false;
    out.textContent = t;
    out.toggleAttribute('data-bad', !!bad);
  };
  if (f.elements.website?.value) return show('Thanks. We’ll be in touch.');
  const data = { form: f.dataset.form, page: location.pathname };
  $$('input,select,textarea', f).forEach((x) => {
    if (x.name && x.name !== 'website') data[x.name] = x.value.trim();
  });
  b.disabled = true;
  b.textContent = 'Sending';
  const r = await sendLead({ ...data, ...store.get('dt_first') }).catch(() => 'fail');
  b.disabled = false;
  b.textContent = label;
  if (r === 'ok') {
    track('generate_lead', { form: f.dataset.form });
    f.reset();
    show(THANKS[f.dataset.form] ?? 'Thanks. We’ll reply by email.');
  } else if (r === 'preview') show('This is a preview, so nothing was sent.');
  else show('That didn’t send. Please try again, or write to contact@devtron.ai.', true);
});

// ---------- called for the first page and after every page change ----------
function mount(main) {
  page = main;
  spots = $$('.stage,.chap', main);
  // A table wider than the text scrolls sideways, so the keyboard must reach it.
  $$('.prose table', main).forEach((t) => t.scrollWidth > t.clientWidth && (t.tabIndex = 0));
  dialsIn(main);
  resetDemo();
  fit();
  shownAt = '';
  const s = store.get('dt_size'),
    m = $('dm-m');
  if (s && m && main.contains(m) && !m.value) m.value = s;
  onScroll();
}
async function launch(load) {
  if (navigator.connection?.saveData) return noFleet();
  try {
    const T = await load();
    fleet = makeFleet(T, $('fleet'), $('tags'), MARK);
    self.fleetApi = fleet;
    shownAt = '';
    onScroll();
    fit();
  } catch (err) {
    console.warn('3D view unavailable', err);
    noFleet();
  }
}
function noFleet() {
  document.documentElement.classList.add('flat');
}

// Astro swaps the page content and keeps this script and the 3D scene running, so the containers move from one page to the next.
document.addEventListener('astro:before-swap', () => menu(null));
document.addEventListener('astro:page-load', () => mount(document.querySelector('main')));
const start = () => launch(() => import('./three.js'));
'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 200);
