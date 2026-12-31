'use strict';
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const projects = [
  { name: 'Roblox • Melhores momentos', time: '12:55', detail: 'Gameplay e memes', type: 'video' },
  { name: 'Duelo PvP', time: '08:08', detail: 'Combate e placar animado', type: 'video' },
  { name: 'Blox Fruits', time: '08:09', detail: 'Gameplay comentada', type: 'video' },
  { name: 'React em live', time: '00:44', detail: 'Reações e zoom', type: 'short' },
  { name: 'E o Pix?', time: '00:57', detail: 'Terror e humor', type: 'short' },
  { name: 'Minecraft em live', time: '00:48', detail: 'Legendas e recortes', type: 'short' },
  { name: 'Mensagem do chat', time: '00:02', detail: 'Animação de texto', type: 'motion' },
  { name: 'Vinheta de abertura', time: '00:04', detail: 'Animação de logo', type: 'motion' },
];
const viewer = $('#viewer'),
  planner = $('#planner'),
  form = $('#plan'),
  fan = $('#fan'),
  gallery = $('#gallery');
const motion = matchMedia('(prefers-reduced-motion:no-preference)');
const allowMotion = () => motion.matches && !navigator.connection?.saveData;
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
function resetVideo(v) {
  if (!v) return;
  v.onplaying = null;
  v.onerror = null;
  v.onended = null;
  v.pause();
  v.classList.remove('playing');
  if (v.hasAttribute('src')) {
    v.removeAttribute('src');
    v.load();
  }
}
function preview(box) {
  if (!allowMotion() || viewer.open || planner.open) return;
  const n = Number(box.dataset.n),
    v = box.querySelector('video');
  if (v.hasAttribute('src')) return;
  v.loop = true;
  v.src = (n < 7 ? 'previas/' : '') + n + '.mp4';
  v.muted = true;
  v.onplaying = () => v.classList.add('playing');
  v.play().catch(() => {});
}
function leave(box) {
  box.classList.remove('focus');
  resetVideo(box.querySelector('video'));
}
function stopAll() {
  $('#monitor video').pause();
  all('.focus,.slide').forEach(leave);
}
function attachPreview(box) {
  const start = () => {
    if (viewer.open || planner.open || (box.classList.contains('slide') && !box.classList.contains('center')))
      return;
    all('.focus')
      .filter((b) => b !== box)
      .forEach(leave);
    box.classList.add('focus');
    preview(box);
  };
  box.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') start();
  };
  box.onfocus = () => {
    if (box.matches(':focus-visible')) start();
  };
  box.onblur = box.onpointerleave = () => leave(box);
}
const slides = all('.slide'),
  dots = all('.dots button');
let featured = 0,
  startX = 0,
  startY = 0,
  dragged = false;
function feature(index) {
  featured = (index + 3) % 3;
  slides.forEach((slide, i) => {
    leave(slide);
    otherSide(slide, i);
    dots[i].setAttribute('aria-pressed', i === featured);
  });
  function otherSide(slide, i) {
    slide.className = 'slide ' + ['center', 'left', 'right'][(i - featured + 3) % 3];
    slide.setAttribute('aria-label', (i === featured ? 'Assistir a ' : 'Destacar ') + projects[i + 3].name);
  }
}
slides.forEach((slide, i) => {
  attachPreview(slide);
  slide.onclick = () => {
    if (!dragged) i === featured ? show(i + 4) : feature(i);
  };
  dots[i].onclick = () => feature(i);
});
$('#back').onclick = () => feature(featured + 1);
$('#forward').onclick = () => feature(featured - 1);
fan.onpointerdown = (e) => {
  dragged = false;
  startX = e.clientX;
  startY = e.clientY;
};
fan.onpointerup = (e) => {
  const dx = e.clientX - startX;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - startY)) {
    dragged = true;
    feature(featured + (dx > 0 ? 1 : -1));
    setTimeout(() => (dragged = false), 200);
  }
};
fan.ondragstart = (e) => e.preventDefault();
const hero = $('.hero');
hero.onpointermove = (e) => {
  if (!allowMotion() || e.pointerType !== 'mouse') return;
  const r = hero.getBoundingClientRect();
  const x = e.clientX / r.width - 0.5,
    y = (e.clientY - r.top) / r.height - 0.5;
  hero.style.setProperty('--rx', -y * 8 + 'deg');
  hero.style.setProperty('--ry', x * 9 + 'deg');
  hero.style.setProperty('--mx', x * 26 + 'px');
  hero.style.setProperty('--my', y * 22 + 'px');
};
hero.onpointerleave = () => ['--rx', '--ry', '--mx', '--my'].forEach((p) => hero.style.removeProperty(p));
const shorts = document.createElement('div');
shorts.className = 'shorts';
projects.forEach((p, i) => {
  const n = i + 1,
    c = document.createElement('button');
  c.className = 'card ' + p.type;
  c.dataset.n = n;
  c.setAttribute('aria-label', 'Assistir a ' + p.name + ', ' + p.time);
  c.innerHTML =
    '<span class="frame"><img alt="" loading="lazy" src="capas/' +
    n +
    '.webp"><video loop muted playsinline preload="none"></video><b>' +
    icon('play') +
    '</b><small>' +
    p.time +
    '</small></span><strong>' +
    p.name +
    icon('arrow') +
    '</strong><small>' +
    p.detail +
    '</small>';
  c.onclick = () => show(n);
  if (n === 4) gallery.append(shorts);
  (p.type === 'short' ? shorts : gallery).append(c);
  attachPreview(c);
  form.elements.ref.add(new Option(p.name, n));
});
form.elements.ref.add(new Option('Reel • PX. EDITS', 'reel'));
let current = 0,
  order = [];
function filter(type) {
  stopAll();
  order = [];
  shorts.hidden = !['all', 'short'].includes(type);
  all('.filters button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.type === type));
  all('.card').forEach((c) => {
    c.hidden = type !== 'all' && !c.classList.contains(type);
    if (c.hidden) return;
    order.push(Number(c.dataset.n));
    if (motion.matches && c.animate)
      c.animate(
        [
          { opacity: 0.2, translate: '0 12px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 320, delay: (order.length - 1) * 35, fill: 'backwards' },
      );
  });
}
all('.filters button').forEach((b) => (b.onclick = () => filter(b.dataset.type)));
filter('all');
const player = $('#player');
function clearMedia() {
  $('#finished').hidden = true;
  $('#toast').hidden = true;
  resetVideo(player.querySelector('video'));
  player.replaceChildren();
  $('#fail').hidden = true;
}
let sequence = [];
function show(n, keep = false, at = 0, autoplay = true) {
  stopAll();
  clearMedia();
  current = n;
  if (!keep) sequence = n && order.includes(n) ? order : projects.map((_, i) => i + 1);
  const p = projects[n - 1],
    isShort = p?.type === 'short';
  viewer.classList.toggle('vertical', isShort);
  $('#title').textContent = n ? p.name : 'PX. EDITS • Reel';
  $('#count').textContent = n
    ? String(sequence.indexOf(n) + 1).padStart(2, '0') + ' / ' + String(sequence.length).padStart(2, '0')
    : '00:26';
  $('#quality').textContent = '1080p' + (isShort ? '' : n === 7 ? ' • 120 fps' : ' • 60 fps');
  const v = document.createElement('video');
  v.controls = true;
  v.playsInline = true;
  v.loop = n >= 7;
  v.preload = 'metadata';
  v.poster = 'capas/' + (n || 'reel') + '.webp';
  v.setAttribute('aria-label', $('#title').textContent);
  v.onerror = () => ($('#fail').hidden = false);
  v.onended = () => {
    if (!document.fullscreenElement) $('#finished').hidden = false;
  };
  v.onplay = () => ($('#finished').hidden = true);
  v.src = n === 0 ? 'reel.mp4' : (n <= 6 ? 'videos/' : '') + n + '.mp4';
  player.append(v);
  if (at) v.currentTime = at;
  if (!viewer.open) viewer.showModal();
  if (autoplay) v.play().catch(() => {});
}
$('#reel').onclick = () => show(0);
all('[data-example]').forEach((b) => (b.onclick = () => show(+b.dataset.example)));
function step(d) {
  const i = current ? sequence.indexOf(current) : d > 0 ? -1 : 0;
  show(sequence[(i + d + sequence.length) % sequence.length], true);
}
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
$('#retry').onclick = () => show(current, true);
viewer.onclose = () => {
  if (!viewer.open) {
    clearMedia();
    if (/^#(reel|projeto-[1-8])$/.test(location.hash))
      history.replaceState(null, '', location.pathname + location.search);
  }
};
all('dialog').forEach((dialog) => {
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  };
});
const channels = [];
function channel(name, base, compose) {
  channels.push({ name, base, compose });
  const link = document.createElement('a');
  link.href = base;
  link.textContent = name + ' ↗';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  $('#channels').append(link);
  $('#channels').hidden = false;
}
const mail = contato.email.trim(),
  phone = contato.whatsapp.replace(/\D/g, ''),
  discord = contato.discord.trim();
if (phone)
  channel(
    'WhatsApp',
    'https://wa.me/' + phone,
    (t) => 'https://wa.me/' + phone + '?text=' + encodeURIComponent(t),
  );
if (mail)
  channel(
    'E-mail',
    'mailto:' + mail,
    (t) => 'mailto:' + mail + '?subject=Orçamento%20de%20edição&body=' + encodeURIComponent(t),
  );
if (discord) channel('Discord', 'https://discord.com/users/' + discord);
if (channels.length) {
  $('[data-action]').textContent = 'Orçamento';
  $('#lastAction').textContent = 'Pedir orçamento';
  $('#finishPlan').innerHTML = 'Pedir orçamento ' + icon('arrow');
  $('#planTitle').textContent = 'Pedido de orçamento';
}
const formats = { video: 'Vídeo horizontal', short: 'Short vertical', motion: 'Motion design' };
function fillReference() {
  const p = projects[+form.elements.ref.value - 1];
  if (p) form.elements.format.value = formats[p.type];
}
form.elements.ref.onchange = fillReference;
form.onchange = (e) => {
  if (e.target.name === 'format') {
    const p = projects[+form.elements.ref.value - 1];
    if (p && formats[p.type] !== e.target.value) form.elements.ref.value = '';
  }
};
function editPlan() {
  form.hidden = false;
  $('#result').hidden = true;
  $('#notice').textContent = '';
  planner.scrollTop = 0;
}
function plan(n = null) {
  stopAll();
  setMenu(false);
  if (n !== null) {
    form.elements.ref.value = n || 'reel';
    fillReference();
  }
  editPlan();
  planner.showModal();
}
all('[data-start]').forEach((b) => (b.onclick = () => plan()));
$('#finishPlan').onclick = $('#reference').onclick = () => {
  viewer.close();
  clearMedia();
  plan(current);
};
$('#edit').onclick = () => {
  editPlan();
  form.querySelector(':checked').focus();
};
form.onsubmit = (e) => {
  e.preventDefault();
  const f = new FormData(form),
    p = projects[+f.get('ref') - 1];
  const text = [
    'Oi, PX! Quero um orçamento para edição.',
    '',
    'Formato: ' + f.get('format'),
    'Quantidade: ' + f.get('amount'),
    f.get('ref')
      ? 'Referência: ' +
        (p?.name || 'Reel • PX. EDITS') +
        (publicSite ? ' • ' + projectLink(+f.get('ref') || 0) : '')
      : '',
    'Prazo: ' + (f.get('deadline').trim() || 'a combinar'),
    f.get('notes').trim(),
  ]
    .filter((s, i) => i === 1 || s)
    .join('\n');
  $('#summary').value = text;
  $('#hint').textContent = channels.length
    ? 'Confira o pedido antes de enviar.' +
      (discord ? ' No Discord, copie a mensagem e cole na conversa.' : '')
    : 'Copie o briefing para compartilhar com o editor. Nada foi enviado.';
  $('#destinations').replaceChildren();
  channels.forEach((c) => {
    const a = document.createElement('a');
    a.href = c.compose ? c.compose(text) : c.base;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = c.name + ' ↗';
    $('#destinations').append(a);
  });
  form.hidden = true;
  $('#result').hidden = false;
  $('#copy').focus();
  planner.scrollTop = 0;
};
$('#copy').onclick = async () => {
  const summary = $('#summary');
  try {
    await navigator.clipboard.writeText(summary.value);
    $('#notice').textContent = 'Mensagem copiada.';
  } catch {
    summary.focus();
    summary.select();
    $('#notice').textContent = document.execCommand('copy')
      ? 'Mensagem copiada.'
      : 'Selecione e copie a mensagem acima.';
  }
};
const menu = $('#hamburger');
function setMenu(open) {
  $('#nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.querySelector('use').setAttribute('href', open ? '#cross' : '#menu');
}
menu.onclick = () => setMenu(!$('#nav').classList.contains('open'));
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
  if (viewer.open && e.target.tagName !== 'VIDEO' && ['ArrowRight', 'ArrowLeft'].includes(e.key))
    step(e.key === 'ArrowRight' ? 1 : -1);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAll();
});
const links = all('nav a');
function scrollPage() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / Math.max(1, max))) + ')';
  if (allowMotion()) $('.art').style.setProperty('--scroll', Math.min(scrollY * 0.06, 26) + 'px');
  const active = links.filter((a) => $(a.hash).getBoundingClientRect().top < innerHeight * 0.36).pop();
  links.forEach((a) => a.classList.toggle('active', a === active));
}
let ticking = false;
addEventListener(
  'scroll',
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        scrollPage();
        ticking = false;
      });
    }
  },
  { passive: true },
);
scrollPage();
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('enter');
          reveal.unobserve(entry.target);
        }
      }),
    { threshold: 0.06 },
  );
  all('.card,article,.sectionHead,#sobre>div,.outro .wrap').forEach((s, i) => {
    if (s.getBoundingClientRect().top >= innerHeight) {
      s.style.setProperty('--delay', (i % 3) * 55 + 'ms');
      reveal.observe(s);
    }
  });
}
// Uma única passagem silenciosa ao entrar no site.
if (allowMotion() && document.visibilityState === 'visible' && scrollY < 120) {
  const lead = slides[0].querySelector('video');
  lead.loop = false;
  lead.muted = true;
  lead.onplaying = () => lead.classList.add('playing');
  lead.onended = () => {
    resetVideo(lead);
    lead.loop = true;
    lead.onended = null;
  };
  lead.src = 'previas/destaque.mp4';
  lead.play().catch(() => resetVideo(lead));
}
// Linha do tempo do reel
const clip = $('#monitor video'),
  range = $('.track input');
function toggleReel() {
  if (clip.paused) {
    all('.focus').forEach(leave);
    clip.play().catch((e) => {
      if (e.name !== 'AbortError') show(0);
    });
  } else clip.pause();
}
$('#toggle').onclick = $('#monitor').onclick = toggleReel;
$('#enlarge').onclick = () => show(0, false, clip.ended ? 0 : clip.currentTime);
$('#mute').onclick = () => {
  clip.muted = !clip.muted;
  $('#mute use').setAttribute('href', clip.muted ? '#silent' : '#sound');
  $('#mute').setAttribute('aria-label', clip.muted ? 'Ativar som' : 'Desativar som');
};
const chapterNames = ['Gameplay', 'PvP', 'Motion', 'Shorts', 'Blox Fruits', 'Duelo', 'Vinheta', 'PX. EDITS'];
function syncTimeline(t) {
  range.value = t;
  $('.track i').style.left = (t / 26) * 100 + '%';
  $('#clock').textContent = '00:' + String(Math.floor(t)).padStart(2, '0');
  $('#chapter').textContent = chapterNames[[3, 6, 8, 14, 17, 20, 24, 27].findIndex((end) => end > t)];
}
let raf;
function animateTimeline() {
  cancelAnimationFrame(raf);
  syncTimeline(clip.currentTime);
  if (!clip.paused) raf = requestAnimationFrame(animateTimeline);
}
clip.onplay = clip.onpause = () => {
  $('#toggle use').setAttribute('href', clip.paused ? '#play' : '#pause');
  $('#monitor').classList.toggle('running', !clip.paused);
  for (const button of [$('#monitor'), $('#toggle')])
    button.setAttribute('aria-label', clip.paused ? 'Reproduzir reel' : 'Pausar reel');
  animateTimeline();
};
range.oninput = () => {
  clip.currentTime = +range.value;
  syncTimeline(+range.value);
};
clip.onseeked = () => syncTimeline(clip.currentTime);
if ('IntersectionObserver' in window)
  new IntersectionObserver(([item]) => {
    if (!item.isIntersecting) clip.pause();
  }).observe(clip);

// Links para compartilhar o reel ou um projeto depois de publicar.
$('#replay').onclick = () => {
  const video = player.querySelector('video');
  video.currentTime = 0;
  video.play().catch(() => {});
  $('#finished').hidden = true;
};
const publicSite = ['https:', 'http:'].includes(location.protocol);
function projectLink(n) {
  const link = new URL(location.href);
  link.search = '';
  link.hash = n ? 'projeto-' + n : 'reel';
  return link.href;
}
$('#share').hidden = !publicSite;
let toastTimer;
$('#share').onclick = async () => {
  const url = projectLink(current),
    toast = $('#toast');
  try {
    await navigator.clipboard.writeText(url);
    toast.textContent = 'Link copiado';
  } catch {
    toast.textContent = url;
  }
  clearTimeout(toastTimer);
  toast.hidden = false;
  toastTimer = setTimeout(() => (toast.hidden = true), 3500);
};
function openLink() {
  const hash = location.hash;
  if (publicSite && /^#(reel|projeto-[1-8])$/.test(hash)) {
    show(hash === '#reel' ? 0 : +hash.slice(-1), false, 0, false);
  }
}
window.addEventListener('hashchange', openLink);
openLink();
