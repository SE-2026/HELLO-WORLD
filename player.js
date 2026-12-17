'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const thumbs = all('.reel button');
const scenes = all('.scene');
const gallery = all('figure a');
const viewer = $('#viewer');
const player = $('video');
const still = $('.screen > img');
const rail = $('.viewer-nav');
let scene = 0;
let frame = 0;

function changeScene(index) {
  scene = (index + thumbs.length) % thumbs.length;
  thumbs.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === scene));
    scenes[i].classList.toggle('current', i === scene);
  });
  $('#count').textContent = String(scene + 1).padStart(2, '0');
  $('#caption').textContent = thumbs[scene].dataset.caption;
}

thumbs.forEach((button, i) => button.addEventListener('click', () => changeScene(i)));
$('.paging .prev').addEventListener('click', () => changeScene(scene - 1));
$('.paging .next').addEventListener('click', () => changeScene(scene + 1));
$('.selector').addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  changeScene(scene + (e.key === 'ArrowRight' ? 1 : -1));
  thumbs[scene].focus({ preventScroll: true });
});

function showFrame(index) {
  frame = (index + gallery.length) % gallery.length;
  const link = gallery[frame];
  still.alt = link.querySelector('img').alt;
  still.src = link.href;
  const title = link.closest('figure').querySelector('h3').textContent;
  viewer.setAttribute('aria-label', title);
  rail.querySelector('span').textContent = (frame + 1) + ' / ' + gallery.length + '　' + title;
}

function openMedia(e, index) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !viewer.showModal) return;
  e.preventDefault();
  const video = index === null;
  rail.hidden = still.hidden = video;
  player.hidden = !video;
  if (video) {
    viewer.setAttribute('aria-label', '游戏实机演示');
    player.src = e.currentTarget.href;
  } else {
    showFrame(index);
  }
  viewer.showModal();
  if (video) player.play().catch(() => player.focus());
}
all('[data-watch]').forEach(link => link.addEventListener('click', e => openMedia(e, null)));
gallery.forEach((link, i) => link.addEventListener('click', e => openMedia(e, i)));
$('.viewer-nav .prev').addEventListener('click', () => showFrame(frame - 1));
$('.viewer-nav .next').addEventListener('click', () => showFrame(frame + 1));
$('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', e => {
  if (e.target === viewer) viewer.close();
});
viewer.addEventListener('keydown', e => {
  if (still.hidden) return;
  if (e.key === 'ArrowRight') showFrame(frame + 1);
  if (e.key === 'ArrowLeft') showFrame(frame - 1);
});
viewer.addEventListener('close', () => {
  if (player.hasAttribute('src')) {
    player.pause();
    player.removeAttribute('src');
    player.load();
  }
  still.removeAttribute('src');
});

const feedback = $('#feedback-form');
const message = $('#message');
const count = $('#feedback-count');
const copy = $('#feedback-copy');
const statusText = $('#copy-state');
count.hidden = copy.hidden = false;

function updateFeedback() {
  message.setCustomValidity('');
  statusText.textContent = '';
  count.textContent = message.value.length + ' / ' + message.maxLength;
}
updateFeedback();
message.addEventListener('input', updateFeedback);
window.addEventListener('pageshow', updateFeedback);
function hasFeedback() {
  if (message.value.trim()) return true;
  message.setCustomValidity('请先写一句反馈。');
  message.reportValidity();
  return false;
}
feedback.addEventListener('submit', event => {
  if (!hasFeedback()) {
    event.preventDefault();
    return;
  }
  const version = $('#version').value;
  const prefix = version === '不确定' ? '试玩反馈' : version;
  const words = Array.from(message.value.trim().replace(/\s+/gu, ' '));
  const summary = words.slice(0, 32).join('') + (words.length > 32 ? '…' : '');
  feedback.elements.title.value = '[' + prefix + '] ' + summary;
});
copy.addEventListener('click', async () => {
  if (!hasFeedback()) return;
  try {
    await navigator.clipboard.writeText(message.value.trim());
    statusText.textContent = '已复制';
  } catch {
    message.focus();
    message.select();
    statusText.textContent = '文字已选中，请手动复制';
  }
});
