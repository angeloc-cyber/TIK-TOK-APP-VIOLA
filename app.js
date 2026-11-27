/* Viola — mini app in stile TikTok, tema viola. Solo frontend, nessun backend. */

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const format = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'K' : String(n);
let toastTimer;

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}

/* ---------------- Dati ---------------- */
const posts = [
  {
    id: 1, user: 'luna.arc', initials: 'L', handleTab: true,
    caption: 'Luci di città e notti viola 🌌 #viola #citylights',
    sound: 'Midnight Drive — remix',
    scene: 'linear-gradient(155deg, #8b3ff0, #2a0a4d 55%, #0d0419)',
    emoji: '🌆', likes: 18400, comments: [
      { user: 'marta', text: 'Che atmosfera 😍', time: '2h' },
      { user: 'giulo', text: 'Il colore è perfetto', time: '5h' }
    ], duration: 12
  },
  {
    id: 2, user: 'beatlab', initials: 'B', handleTab: true,
    caption: 'Il beat che ti fa ballare anche se non vuoi 🎧 #musica',
    sound: 'Violet Bass — original sound',
    scene: 'linear-gradient(140deg, #ff4d97, #7b3fe4 45%, #1a0833)',
    emoji: '🎧', likes: 92300, comments: [
      { user: 'sara', text: 'Loop infinito 🔁', time: '1h' }
    ], duration: 9
  },
  {
    id: 3, user: 'gio.crema', initials: 'G', handleTab: false,
    caption: 'Ricetta segreta: solo ingredienti viola 🍇 #food',
    sound: 'Suono originale — gio.crema',
    scene: 'linear-gradient(160deg, #b06cff, #5b1fa8 50%, #170629)',
    emoji: '🍇', likes: 7400, comments: [], duration: 15
  },
  {
    id: 4, user: 'skyfall', initials: 'S', handleTab: false,
    caption: 'Un salto tra le nuvole ☁️💜 #viaggi',
    sound: 'Clouds — lo-fi mix',
    scene: 'linear-gradient(170deg, #4d2a8c, #a45cff 45%, #ff8fd0)',
    emoji: '🪂', likes: 31200, comments: [
      { user: 'elia', text: 'Ci voglio anch.io!', time: '3h' }
    ], duration: 11
  },
  {
    id: 5, user: 'angelo.viola', initials: 'A', handleTab: true,
    caption: 'Benvenuto nella mia pagina 💜 Seguimi per altri video!',
    sound: 'Suono originale — angelo.viola',
    scene: 'linear-gradient(150deg, #6b2fd6, #ff4d97 60%, #240641)',
    emoji: '✨', likes: 512, comments: [], duration: 10
  }
];

const state = {
  tab: 'foryou',
  activeIndex: 0,
  liked: new Set(),
  saved: new Set(),
  followed: new Set([2]),
  comments: {},
  muted: true
};
posts.forEach(p => state.comments[p.id] = p.comments.map(c => ({ ...c })));

/* ---------------- Rendering ---------------- */
const feed = $('#feed');

function actionButton(name, icon, count, extraClass = '') {
  return `<button class="action ${extraClass}" data-act="${name}" aria-label="${name}">
    <span class="circle">${icon}</span><span class="count">${count}</span>
  </button>`;
}

function heartIcon(filled = false) {
  const f = filled ? 'fill="currentColor"' : '';
  return `<svg viewBox="0 0 24 24" ${f}><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/></svg>`;
}

function renderFeed() {
  const list = state.tab === 'following' ? posts.filter(p => state.followed.has(p.id)) : posts;
  feed.innerHTML = list.map((p, i) => {
    const media = p.media
      ? p.mediaType === 'video'
        ? `<video class="media" src="${p.media}" playsinline muted loop></video>`
        : `<img class="media" src="${p.media}" alt="">`
      : `<div class="emoji">${p.emoji}</div>`;
    return `
    <article class="video-card" data-id="${p.id}" data-index="${i}">
      <div class="scene" style="--scene:${p.scene}">${media}</div>
      <div class="play-indicator">▶️</div>
      <div class="progress"><i></i></div>
      <div class="card-info">
        <div class="handle">@${p.user} ${p.id === 5 ? '<span class="verified">✔</span>' : ''}</div>
        <div class="caption">${p.caption.replace(/#(\w+)/g, '<span class="tags">#$1</span>')}</div>
        <div class="sound"><span class="note">🎵</span> ${p.sound}</div>
      </div>
      <div class="actions">
        <div class="disc-wrap"><div class="disc"></div><div class="avatar">${p.initials}</div>
          <button class="follow-btn ${state.followed.has(p.id) ? 'done' : ''}" data-act="follow">${state.followed.has(p.id) ? 'Segui già' : '+ Segui'}</button>
        </div>
        ${actionButton('like', heartIcon(state.liked.has(p.id)), format(p.likes + (state.liked.has(p.id) ? 1 : 0)), state.liked.has(p.id) ? 'liked' : '')}
        ${actionButton('comment', '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h1a8 8 0 0 1 8 8z"/></svg>', format(state.comments[p.id].length), '')}
        ${actionButton('save', '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>', state.saved.has(p.id) ? 'Salvato' : 'Salva', state.saved.has(p.id) ? 'saved' : '')}
        ${actionButton('share', '<svg viewBox="0 0 24 24"><path d="m4 12 16-8-6 16-2.5-6z"/></svg>', 'Condividi', '')}
      </div>
    </article>`;
  }).join('');

  observeCards();
}

const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    const card = e.target;
    const on = e.isIntersecting && e.intersectionRatio > .6;
    card.classList.toggle('active', on);
    const v = $('.media', card);
    if (v && v.tagName === 'VIDEO') {
      if (on) { v.muted = state.muted; v.play().catch(() => {}); }
      else v.pause();
    }
    if (on) startProgress(card);
  });
}, { threshold: [0, .6, 1] });

function observeCards() { $$('.video-card', feed).forEach(c => io.observe(c)); }

function currentPost() {
  const card = $('.video-card.active', feed) || $('.video-card', feed);
  return card ? posts.find(p => p.id === Number(card.dataset.id)) : null;
}

/* ---------------- Interazioni feed ---------------- */
feed.addEventListener('click', e => {
  const card = e.target.closest('.video-card');
  if (!card) return;
  const p = posts.find(x => x.id === Number(card.dataset.id));
  const btn = e.target.closest('[data-act]');

  if (btn) {
    e.stopPropagation();
    const act = btn.dataset.act;
    if (act === 'like') toggleLike(card, p, btn);
    if (act === 'save') {
      state.saved.has(p.id) ? state.saved.delete(p.id) : state.saved.add(p.id);
      toast(state.saved.has(p.id) ? 'Salvato nei preferiti 🔖' : 'Rimosso dai preferiti');
      renderFeed();
    }
    if (act === 'comment') openComments(p);
    if (act === 'share') {
      if (navigator.share) navigator.share({ title: '@' + p.user, text: p.caption }).catch(() => {});
      else toast('Link copiato negli appunti 💜');
    }
    if (act === 'follow') {
      state.followed.has(p.id) ? state.followed.delete(p.id) : state.followed.add(p.id);
      toast(state.followed.has(p.id) ? `Ora segui @${p.user}` : `Non segui più @${p.user}`);
      renderFeed();
    }
    return;
  }

  if (e.target.closest('.card-info')) return;
  const v = $('video.media', card);
  if (v) { v.paused ? v.play().catch(() => {}) : v.pause(); card.classList.toggle('paused', v.paused); }
  else { card.classList.toggle('paused'); }
});

/* Doppio tap = mi piace */
let lastTap = 0;
feed.addEventListener('pointerup', e => {
  if (e.target.closest('button') || e.target.closest('.card-info')) return;
  const now = Date.now();
  const card = e.target.closest('.video-card');
  if (!card) return;
  if (now - lastTap < 300) {
    const p = posts.find(x => x.id === Number(card.dataset.id));
    if (!state.liked.has(p.id)) toggleLike(card, p, $('[data-act="like"]', card));
    burst(card, e.clientX, e.clientY);
  }
  lastTap = now;
});

function toggleLike(card, p, btn) {
  if (state.liked.has(p.id)) state.liked.delete(p.id);
  else state.liked.add(p.id);
  const on = state.liked.has(p.id);
  btn.classList.toggle('liked', on);
  btn.querySelector('.count').textContent = format(p.likes + (on ? 1 : 0));
  btn.querySelector('svg').outerHTML = heartIcon(on);
  if (on) burst(card);
}

function burst(card, x, y) {
  const r = card.getBoundingClientRect();
  const h = document.createElement('span');
  h.className = 'heart-burst';
  h.textContent = '💜';
  h.style.left = (x ?? r.left + r.width / 2) + 'px';
  h.style.top = (y ?? r.top + r.height / 2) + 'px';
  document.body.appendChild(h);
  setTimeout(() => h.remove(), 750);
}

/* Progress bar della card attiva */
let progressRAF, progressStart, progressPostId;
function startProgress(card) {
  cancelAnimationFrame(progressRAF);
  const p = posts.find(x => x.id === Number(card.dataset.id));
  const bar = $('.progress i', card);
  progressStart = performance.now();
  progressPostId = p.id;
  const tick = now => {
    if (!card.classList.contains('active') || progressPostId !== p.id) return;
    const dur = (p.duration || 10) * 1000;
    const pct = Math.min(100, ((now - progressStart) / dur) * 100);
    bar.style.width = pct + '%';
    if (pct < 100) progressRAF = requestAnimationFrame(tick);
    else {
      const next = card.nextElementSibling;
      if (next) next.scrollIntoView({ behavior: 'smooth' });
      else feed.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  progressRAF = requestAnimationFrame(tick);
}

/* ---------------- Tab ---------------- */
$$('.top-tab').forEach(tab => tab.addEventListener('click', () => {
  $$('.top-tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  state.tab = tab.dataset.tab;
  state.activeIndex = 0;
  renderFeed();
  feed.scrollTop = 0;
}));

/* ---------------- Drawer ---------------- */
function setDrawer(open) {
  $('#drawer').classList.toggle('open', open);
  $('#scrim').classList.toggle('show', open);
  $('#drawer').setAttribute('aria-hidden', String(!open));
}
$('#menuBtn').addEventListener('click', () => setDrawer(true));
$('#scrim').addEventListener('click', () => setDrawer(false));
$$('.drawer-item').forEach(b => b.addEventListener('click', () => {
  const a = b.dataset.action;
  if (a === 'settings') toast('Impostazioni non disponibili in questa demo');
  else if (a === 'dark') toast('Modalità viola scuro già attiva 🌙');
  else toast(a === 'followers' ? '128 follower' : a === 'following' ? '342 seguiti' : '1.204 mi piace');
  setDrawer(false);
}));

/* ---------------- Search ---------------- */
function setSearch(open) {
  $('#searchOverlay').classList.toggle('open', open);
  $('#searchOverlay').setAttribute('aria-hidden', String(!open));
  if (open) setTimeout(() => $('#searchInput').focus(), 50);
}
$('#searchBtn').addEventListener('click', () => setSearch(true));
$('#closeSearch').addEventListener('click', () => setSearch(false));
$('#searchInput').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  const users = posts.filter(p => !q || p.user.toLowerCase().includes(q) || p.caption.toLowerCase().includes(q));
  $('#searchResults').innerHTML = users.map(p => `
    <div class="result"><div class="avatar">${p.initials}</div>
      <div><b>@${p.user}</b><small>${format(p.likes)} mi piace</small></div>
      <button data-user="${p.id}">${state.followed.has(p.id) ? 'Segui già' : 'Segui'}</button>
    </div>`).join('') || '<p class="muted">Nessun risultato trovato.</p>';
  $$('#searchResults [data-user]').forEach(b => b.addEventListener('click', () => {
    const id = Number(b.dataset.user);
    state.followed.has(id) ? state.followed.delete(id) : state.followed.add(id);
    toast(state.followed.has(id) ? 'Ora segui questo utente' : 'Seguimento rimosso');
    b.textContent = state.followed.has(id) ? 'Segui già' : 'Segui';
    renderFeed();
  }));
});
$('#searchInput').dispatchEvent(new Event('input'));

/* ---------------- Commenti ---------------- */
let activeCommentsPost = null;
function openComments(p) {
  activeCommentsPost = p;
  $('#commentCount').textContent = `${state.comments[p.id].length} commenti`;
  drawComments();
  $('#commentsOverlay').classList.add('open');
  $('#commentsOverlay').setAttribute('aria-hidden', 'false');
}
function drawComments() {
  const p = activeCommentsPost;
  if (!p) return;
  $('#commentList').innerHTML = state.comments[p.id].length
    ? state.comments[p.id].map(c => `<div class="comment"><div class="avatar">${c.user[0].toUpperCase()}</div>
        <div><b>@${c.user} <small>${c.time}</small></b><p>${c.text}</p></div></div>`).join('')
    : '<p class="muted">Ancora nessun commento. Scrivi il primo! 💬</p>';
}
$('#closeComments').addEventListener('click', () => {
  $('#commentsOverlay').classList.remove('open');
  $('#commentsOverlay').setAttribute('aria-hidden', 'true');
});
$('#commentForm').addEventListener('submit', e => {
  e.preventDefault();
  const input = $('#commentInput');
  const text = input.value.trim();
  if (!text || !activeCommentsPost) return;
  state.comments[activeCommentsPost.id].push({ user: 'angelo.viola', text, time: 'ora' });
  input.value = '';
  $('#commentCount').textContent = `${state.comments[activeCommentsPost.id].length} commenti`;
  drawComments();
  renderFeed();
});

/* ---------------- Upload locale ---------------- */
function setUpload(open) {
  $('#uploadOverlay').classList.toggle('open', open);
  $('#uploadOverlay').setAttribute('aria-hidden', String(!open));
}
$('#closeUpload').addEventListener('click', () => setUpload(false));
let pending = null;
$('#fileInput').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  pending = { url, type: file.type.startsWith('video') ? 'video' : 'image', file };
  const v = $('#previewVideo');
  v.hidden = true;
  $('#dropZone').querySelector('strong').textContent = file.name;
  if (pending.type === 'video') { v.src = url; v.hidden = false; v.play().catch(() => {}); }
  else { $('#dropZone').style.backgroundImage = `linear-gradient(rgba(26,13,48,.6),rgba(26,13,48,.8)), url("${url}")`; $('#dropZone').style.backgroundSize = 'cover'; }
  $('#publishBtn').disabled = false;
});
$('#publishBtn').addEventListener('click', () => {
  if (!pending) return;
  const cap = $('#captionInput').value.trim() || 'Nuovo post 💜 #viola';
  posts.unshift({
    id: Date.now(), user: 'angelo.viola', initials: 'A', handleTab: true,
    caption: cap, sound: 'Suono originale — angelo.viola',
    scene: 'linear-gradient(155deg, #7b3fe4, #2a0a4d)', media: pending.url,
    mediaType: pending.type, emoji: '✨', likes: 0, comments: [], duration: 12
  });
  state.comments[posts[0].id] = [];
  state.tab = 'foryou';
  $$('.top-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === 'foryou'));
  renderFeed();
  feed.scrollTop = 0;
  setUpload(false);
  $('#fileInput').value = '';
  $('#captionInput').value = '';
  pending = null;
  $('#publishBtn').disabled = true;
  toast('Pubblicato nel tuo feed 🎉');
});

/* ---------------- Nav ---------------- */
$$('.nav-item').forEach(item => item.addEventListener('click', () => {
  const view = item.dataset.view;
  if (view === 'home') { feed.scrollTo({ top: 0, behavior: 'smooth' }); toast('Sei già a casa 💜'); }
  if (view === 'discover') setSearch(true);
  if (view === 'upload') setUpload(true);
  if (view === 'inbox') toast('Nessun nuovo messaggio');
  if (view === 'profile') setDrawer(true);
}));

/* ---------------- Tastiera ---------------- */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    setDrawer(false); setSearch(false); setUpload(false);
    $('#commentsOverlay').classList.remove('open');
  }
  if (e.target.tagName === 'INPUT') return;
  const cards = $$('.video-card', feed);
  const idx = cards.findIndex(c => c.classList.contains('active'));
  if (e.key === 'ArrowDown' && idx < cards.length - 1) cards[idx + 1].scrollIntoView({ behavior: 'smooth' });
  if (e.key === 'ArrowUp' && idx > 0) cards[idx - 1].scrollIntoView({ behavior: 'smooth' });
  if (e.key.toLowerCase() === 'm') {
    state.muted = !state.muted;
    $$('video.media').forEach(v => v.muted = state.muted);
    toast(state.muted ? 'Audio disattivato 🔇' : 'Audio attivato 🔊');
  }
});

renderFeed();
setTimeout(() => toast('Scorri per esplorare il feed 💜'), 600);
