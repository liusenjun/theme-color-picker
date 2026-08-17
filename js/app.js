const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = 'overrides.css';
document.head.append(style);

const core = window.SeriesColorCore;
const drawCopyTemplate = window.SeriesCopyTemplates.createTemplateDeck();
const ui = {
  file: document.querySelector('#upload-input'), title: document.querySelector('#title-input'), author: document.querySelector('#author-input'),
  intro: document.querySelector('#intro-input'), mode: document.querySelector('#comparison-toggle'),
  contrast: document.querySelector('#contrast-standard'), actionStyle: document.querySelector('#action-style'), list: document.querySelector('#candidate-list'),
  previews: document.querySelector('#previews'), status: document.querySelector('#status')
};
const controls = ui.file.closest('.controls');
const candidateSource = ui.list.parentElement;
const workspace = document.createElement('section');
workspace.className = 'workspace';
const palettePanel = document.createElement('aside');
palettePanel.className = 'palette-panel';
palettePanel.innerHTML = '<h2>候选主题色</h2><p>以 75% 白色测试可用性：Contrast(0.75 × #FFF + 0.25 × 背景, 背景) ≥ 4.5:1</p>';
palettePanel.append(ui.list);
const previewPanel = document.createElement('section');
previewPanel.className = 'preview-panel';
previewPanel.append(ui.status, ui.previews);
workspace.append(previewPanel);
const header = document.querySelector('header');
const headerTop = document.createElement('div');
headerTop.className = 'header-top';
const titleRow = document.createElement('div');
titleRow.className = 'title-row';
const paletteNote = palettePanel.querySelector('p');
paletteNote.className = 'palette-note';
const paletteTitleRow = document.createElement('div');
paletteTitleRow.className = 'palette-title-row';
paletteTitleRow.append(palettePanel.querySelector('h2'), paletteNote);
palettePanel.prepend(paletteTitleRow);
header.prepend(headerTop);
titleRow.append(header.querySelector('h1'));
headerTop.append(titleRow, palettePanel);
const dashboard = document.createElement('section');
dashboard.className = 'dashboard';
document.querySelector('main').append(dashboard);
dashboard.append(controls, workspace);

const labThumbnailStrip = document.createElement('section');
labThumbnailStrip.className = 'lab-thumbnail-strip';
labThumbnailStrip.hidden = true;
const labThumbnailTrack = document.createElement('div');
labThumbnailTrack.className = 'lab-thumbnail-track';
labThumbnailStrip.append(labThumbnailTrack);
dashboard.append(labThumbnailStrip);
candidateSource.style.display = 'none';

ui.file.multiple = true;
let state = { url: '', aspect: '1:1', palette: [], selected: 0, items: [], activeItem: -1, view: 'lab', title:ui.title.value, author:ui.author.value, intro:ui.intro.value };
const meta = '124 个视频 · 662.2 万播放 · 1 小时前更新';
const icons = {
  back: '<svg class="glyph" viewBox="20 66 12 21"><path d="M20 76.1719C20 76.4648 20.1055 76.7227 20.3281 76.9453L29.6211 86.0273C29.8203 86.2383 30.0781 86.3438 30.3828 86.3438C30.9922 86.3438 31.4609 85.8867 31.4609 85.2773C31.4609 84.9727 31.332 84.7148 31.1445 84.5156L22.6133 76.1719L31.1445 67.8281C31.332 67.6289 31.4609 67.3594 31.4609 67.0664C31.4609 66.457 30.9922 66 30.3828 66C30.0781 66 29.8203 66.1055 29.6211 66.3047L20.3281 75.3984C20.1055 75.6094 20 75.8789 20 76.1719Z"/></svg>',
  search: '<svg class="glyph" viewBox="326 66 20 20"><path d="M326.667 74.3633C326.667 73.298 326.867 72.3005 327.267 71.3708C327.667 70.4347 328.223 69.6115 328.933 68.9014C329.643 68.1912 330.463 67.636 331.393 67.2357C332.329 66.8354 333.33 66.6353 334.395 66.6353C335.46 66.6353 336.458 66.8354 337.387 67.2357C338.323 67.636 339.147 68.1912 339.857 68.9014C340.567 69.6115 341.122 70.4347 341.522 71.3708C341.923 72.3005 342.123 73.298 342.123 74.3633C342.123 75.2478 341.981 76.0871 341.697 76.8812C341.419 77.6753 341.032 78.3952 340.535 79.0408L345.27 83.8054C345.373 83.9087 345.451 84.0282 345.503 84.1637C345.561 84.2993 345.59 84.4446 345.59 84.5995C345.59 84.8126 345.541 85.0063 345.444 85.1806C345.354 85.3549 345.225 85.4905 345.057 85.5873C344.889 85.6906 344.696 85.7423 344.476 85.7423C344.321 85.7423 344.173 85.7132 344.031 85.6551C343.895 85.6035 343.769 85.5228 343.653 85.413L338.888 80.6387C338.256 81.0906 337.558 81.4457 336.796 81.7039C336.035 81.9622 335.234 82.0913 334.395 82.0913C333.33 82.0913 332.329 81.8912 331.393 81.4909C330.463 81.0906 329.643 80.5354 328.933 79.8252C328.223 79.115 327.667 78.2951 327.267 77.3654C326.867 76.4293 326.667 75.4285 326.667 74.3633ZM328.323 74.3633C328.323 75.2026 328.478 75.9902 328.788 76.7262C329.104 77.4558 329.54 78.0982 330.095 78.6534C330.657 79.2086 331.302 79.6444 332.032 79.9608C332.768 80.2771 333.555 80.4353 334.395 80.4353C335.234 80.4353 336.019 80.2771 336.748 79.9608C337.484 79.6444 338.13 79.2086 338.685 78.6534C339.24 78.0982 339.676 77.4558 339.992 76.7262C340.309 75.9902 340.467 75.2026 340.467 74.3633C340.467 73.524 340.309 72.7396 339.992 72.01C339.676 71.274 339.24 70.6284 338.685 70.0732C338.13 69.5115 337.484 69.0757 336.748 68.7658C336.019 68.4494 335.234 68.2913 334.395 68.2913C333.555 68.2913 332.768 68.4494 332.032 68.7658C331.302 69.0757 330.657 69.5115 330.095 70.0732C329.54 70.6284 329.104 71.274 328.788 72.01C328.478 72.7396 328.323 73.524 328.323 74.3633Z"/></svg>',
  star: '<svg class="icon-star" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.4034 3.44092C11.6407 2.94261 12.2598 2.9123 12.5441 3.34912L12.5958 3.44287L14.2921 7.02393V7.0249C14.6438 7.76515 15.3315 8.29995 16.1515 8.42529H16.1525L19.9464 9.00049C20.4592 9.07849 20.7631 9.81318 20.3116 10.272H20.3107L17.5656 13.061L17.5646 13.062C17.0253 13.6108 16.7656 14.3748 16.8458 15.1372L16.8663 15.2905L17.5148 19.228C17.6205 19.8694 17.053 20.2054 16.6359 20.0552L16.5548 20.019L13.1632 18.1587H13.1622C12.8056 17.9635 12.4063 17.8599 11.9991 17.8599C11.5921 17.8599 11.1927 17.9636 10.8361 18.1587H10.8351L7.44348 20.0161L7.4425 20.0171C7.02463 20.2455 6.37139 19.9113 6.48352 19.2241L6.48254 19.2231L7.13098 15.2886C7.26556 14.4784 7.00831 13.6448 6.43274 13.0591L3.6886 10.272C3.23692 9.81313 3.54083 9.07832 4.05383 9.00049L7.8468 8.42529H7.84778C8.66286 8.30078 9.35537 7.77174 9.70715 7.02295L9.70813 7.02393L11.4044 3.44189L11.4034 3.44092Z" stroke="white" stroke-width="1.8"/></svg>',
  share: '<svg class="icon-share" width="25" height="24" viewBox="0 0 25 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14.4142 20.1362C14.9063 20.1362 15.3082 19.9353 15.7903 19.4834L23.7155 12.0001C24.0972 11.6384 24.2278 11.2568 24.2278 10.9253C24.2278 10.5838 24.1072 10.2121 23.7155 9.84047L15.7903 2.42752C15.2579 1.92529 14.9265 1.71436 14.4342 1.71436C13.7311 1.71436 13.2289 2.26681 13.2289 2.9398V6.73668H12.9376C5.71551 6.73668 2.57153 11.3672 2.57153 18.7903C2.57153 19.6541 3.06372 20.1362 3.60613 20.1362C4.02801 20.1362 4.49006 20.0358 4.84162 19.3929C6.58939 16.1084 9.05032 15.1239 12.9376 15.1239H13.2289V18.961C13.2289 19.634 13.7311 20.1362 14.4142 20.1362ZM14.9867 17.9767C14.9063 17.9767 14.8461 17.9163 14.8461 17.826V13.9387C14.8461 13.7077 14.7456 13.6072 14.5146 13.6072H13.1686C8.39743 13.6072 5.3539 15.2646 4.16863 17.7858C4.13849 17.8561 4.11841 17.8862 4.06818 17.8862C4.02801 17.8862 3.99787 17.8561 3.99787 17.7758C4.19877 13.0346 6.26796 8.25342 13.1686 8.25342H14.5146C14.7456 8.25342 14.8461 8.15297 14.8461 7.92195V3.93422C14.8461 3.85386 14.9063 3.7936 14.9968 3.7936C15.057 3.7936 15.1173 3.83378 15.1675 3.87395L22.3193 10.7344C22.3896 10.8048 22.4197 10.865 22.4197 10.9253C22.4197 10.9856 22.3996 11.0358 22.3193 11.1162L15.1575 17.8862C15.1072 17.9465 15.047 17.9767 14.9867 17.9767Z" fill="white"/></svg>',
  bolt: '<svg class="icon-bolt" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 14.25L9.75 3H18L13.5 10.5H18L6 23.25L9.75 14.25H6Z" fill="#FF679A"/></svg>',
  signal: '<svg class="status-svg icon-signal" width="20" height="13" viewBox="0 0 20 13" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.65039 7.58008C1.95012 7.58014 2.21992 7.64999 2.46973 7.7998C2.71973 7.9498 2.92031 8.15039 3.07031 8.40039C3.22009 8.6502 3.29 8.92001 3.29004 9.21973V10.6904C3.28997 10.9901 3.22011 11.26 3.07031 11.5098C2.92031 11.7598 2.71973 11.9604 2.46973 12.1104C2.21993 12.2601 1.95009 12.33 1.65039 12.3301C1.35054 12.3301 1.07022 12.2602 0.820312 12.1104C0.570312 11.9604 0.369727 11.7598 0.219727 11.5098C0.0699196 11.26 6.65565e-05 10.9901 0 10.6904V9.21973C4.28388e-05 8.92 0.0699405 8.6502 0.219727 8.40039C0.369727 8.15039 0.570312 7.9498 0.820312 7.7998C1.07023 7.64994 1.35052 7.58008 1.65039 7.58008ZM7 5.36035C7.3 5.36035 7.57031 5.43008 7.82031 5.58008C8.0701 5.73001 8.26999 5.9299 8.41992 6.17969C8.56992 6.42969 8.63965 6.7 8.63965 7V10.6904C8.63958 10.9902 8.56979 11.2599 8.41992 11.5098C8.26994 11.7597 8.07028 11.9604 7.82031 12.1104C7.57031 12.2604 7.3 12.3301 7 12.3301C6.70004 12.3301 6.4199 12.2603 6.16992 12.1104C5.91992 11.9604 5.72031 11.7598 5.57031 11.5098C5.4204 11.2599 5.34968 10.9803 5.34961 10.6904V7C5.34961 6.7 5.42031 6.42969 5.57031 6.17969C5.72027 5.92989 5.92009 5.73 6.16992 5.58008C6.41992 5.43008 6.7 5.36035 7 5.36035ZM17.6904 0C17.9901 6.55189e-05 18.26 0.0699202 18.5098 0.219727C18.7598 0.369727 18.9604 0.570312 19.1104 0.820312C19.2601 1.07011 19.33 1.33994 19.3301 1.63965V10.6904C19.33 10.9901 19.2601 11.26 19.1104 11.5098C18.9604 11.7598 18.7598 11.9604 18.5098 12.1104C18.26 12.2601 17.9901 12.33 17.6904 12.3301C17.3906 12.3301 17.1102 12.2602 16.8604 12.1104C16.6104 11.9604 16.4098 11.7598 16.2598 11.5098C16.11 11.26 16.0401 10.9901 16.04 10.6904V1.63965C16.0401 1.33992 16.11 1.07012 16.2598 0.820312C16.4098 0.570312 16.6104 0.369727 16.8604 0.219727C17.1103 0.0698807 17.3906 0 17.6904 0ZM12.3496 2.79004C12.6495 2.79004 12.92 2.85984 13.1699 3.00977C13.4199 3.15977 13.6195 3.36035 13.7695 3.61035C13.9195 3.86025 13.9902 4.12983 13.9902 4.42969V10.6797C13.9902 10.9797 13.9195 11.25 13.7695 11.5C13.6196 11.7499 13.4198 11.9497 13.1699 12.0996C12.9199 12.2496 12.6496 12.3203 12.3496 12.3203C12.0498 12.3203 11.7694 12.2603 11.5195 12.1104C11.2696 11.9704 11.0699 11.7697 10.9199 11.5098C10.77 11.2598 10.7002 10.9796 10.7002 10.6797V4.42969C10.7002 4.12993 10.7701 3.86018 10.9199 3.61035C11.0699 3.36044 11.2696 3.15975 11.5195 3.00977C11.7694 2.85983 12.0498 2.7901 12.3496 2.79004Z" fill="white"/></svg>',
  wifi: '<svg class="status-svg icon-wifi" width="17" height="13" viewBox="0 0 17 13" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M0.358555 4.76929C0.777728 5.20063 1.43114 5.12668 1.96127 4.65838C3.71194 3.08094 5.8941 2.26757 8.33517 2.26757C10.7762 2.26757 12.9707 3.10559 14.7091 4.65838C15.2269 5.13901 15.8803 5.1883 16.3118 4.76929C16.7433 4.32564 16.8049 3.66016 16.3611 3.19185C14.5118 1.30632 11.4913 0 8.33517 0C5.17904 0 2.1462 1.31864 0.309241 3.20418C-0.134589 3.66016 -0.085275 4.32564 0.358555 4.78162V4.76929ZM3.40372 7.86256C3.88454 8.33086 4.50097 8.28156 5.04343 7.83791C5.93109 7.13546 7.11463 6.65483 8.33517 6.66715C9.54337 6.66715 10.7269 7.13546 11.6269 7.85023C12.1694 8.29389 12.8105 8.31854 13.2789 7.85023C13.7351 7.38193 13.8091 6.66715 13.3283 6.2235C12.1324 5.15133 10.3324 4.39958 8.3475 4.39958C6.36259 4.39958 4.55028 5.15133 3.36674 6.2235C2.94756 6.61786 2.86126 7.29566 3.41605 7.86256H3.40372ZM7.52148 11.954C8.05161 12.4593 8.6064 12.4593 9.13653 11.954L10.1351 10.9928C10.6653 10.4752 10.7762 9.82203 10.1721 9.37838C9.66666 9.02099 9.02557 8.78684 8.33517 8.78684C7.64477 8.78684 6.99135 9.02099 6.4982 9.3907C5.8941 9.82203 6.01739 10.4875 6.54752 10.9928L7.53381 11.954H7.52148Z" fill="white"/></svg>',
  battery: '<svg class="status-svg icon-battery" width="28" height="13" viewBox="0 0 28 13" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M26.0024 4.31997V8.32922C26.4026 8.21897 27.333 7.32691 27.333 6.3246C27.333 5.32228 26.4026 4.43022 26.0024 4.31997ZM25.0019 7.4973C25.0019 7.70779 25.0019 7.91827 25.0019 8.12876C25.0019 8.30918 25.0019 8.47957 25.0019 8.65998C24.9919 9.05089 24.9719 9.43177 24.9018 9.82267C24.8318 10.2136 24.7218 10.5744 24.5417 10.9252C24.3616 11.276 24.1315 11.5867 23.8614 11.8574C23.5912 12.128 23.2711 12.3585 22.9309 12.5389C22.5807 12.7194 22.2206 12.8296 21.8304 12.8998C21.4502 12.9699 21.06 12.99 20.6698 13C20.4897 13 20.3197 13 20.1396 13C19.9295 13 19.7194 13 19.5093 13H5.49261C5.28251 13 5.07241 13 4.86231 13C4.68223 13 4.51215 13 4.33206 13C3.94187 12.99 3.56169 12.9699 3.17151 12.8998C2.78132 12.8296 2.42115 12.7194 2.07099 12.5389C1.73082 12.3585 1.41067 12.128 1.14054 11.8574C0.870414 11.5867 0.640305 11.266 0.460219 10.9252C0.280133 10.5744 0.170081 10.2136 0.100048 9.82267C0.0300143 9.44179 0.0100048 9.05089 0 8.65998C0 8.47957 0 8.30918 0 8.12876C0 7.91827 0 7.70779 0 7.4973V5.49268C0 5.28219 0 5.0717 0 4.86122C0 4.6808 0 4.51041 0 4.32999C0.0100048 3.93909 0.0300143 3.55821 0.100048 3.17733C0.170081 2.78643 0.280133 2.4256 0.460219 2.07479C0.640305 1.72398 0.870414 1.41326 1.14054 1.14264C1.41067 0.872012 1.73082 0.64148 2.07099 0.461064C2.42115 0.280648 2.78132 0.170393 3.17151 0.100231C3.55169 0.0300694 3.94187 0.0100231 4.33206 0C4.51215 0 4.68223 0 4.86231 0C5.07241 0 5.28251 0 5.49261 0H19.4993C19.7094 0 19.9195 0 20.1296 0C20.3097 0 20.4797 0 20.6598 0C21.05 0 21.4302 0.0300694 21.8204 0.100231C22.2106 0.170393 22.5707 0.280648 22.9209 0.461064C23.2711 0.64148 23.5812 0.872012 23.8513 1.14264C24.1215 1.41326 24.3516 1.734 24.5317 2.07479C24.7118 2.4256 24.8218 2.78643 24.8918 3.17733C24.9619 3.55821 24.9819 3.94911 24.9919 4.32999C24.9919 4.51041 24.9919 4.6808 24.9919 4.86122C24.9919 5.0717 24.9919 5.28219 24.9919 5.49268V7.4973H25.0019Z" fill="white"/></svg>'
};
function statusbar() {
  return `<div class="statusbar"><span>9:41</span><span class="status-icons">${icons.signal}${icons.wifi}${icons.battery}</span></div>`;
}
function actionButtons() {
  if (ui.actionStyle.value === 'charge') {
    return `<div class="actions action-charge"><div class="action charge-main">${icons.bolt}<span>充电</span></div><div class="action action-icon">${icons.star}</div><div class="action action-icon">${icons.share}</div></div>`;
  }
  return `<div class="actions"><div class="action action-text">${icons.star}<span>收藏</span></div><div class="action action-text">${icons.share}<span>转发</span></div></div>`;
}
function card(label, blurVeil, themeVeil = 0, item = state) {
  const c = item.palette[item.selected] || { r: 87, g: 87, b: 87 };
  const title = item.title || ui.title.value;
  const author = item.author || ui.author.value;
  const intro = item.intro || ui.intro.value;
  const previewStyle = `--theme:${core.hex(c)};--veil:${blurVeil};--theme-veil:${themeVeil};--cover:url(${item.url})`;
  return `<article class="case"><p>${label} · 主题色暗化 ${Math.round(themeVeil * 100)}%</p><div class="phone ${item.aspect === '1:1' ? 'square' : 'wide'}" style="${previewStyle}"><div class="theme-veil"></div><div class="blur-group"><div class="blur-field"></div><div class="shade"></div></div><div class="content">${statusbar()}<div class="nav"><span class="nav-left">${icons.back}</span><span class="nav-right">${icons.search}<span class="dots"><i></i><i></i><i></i></span></span></div><div class="cover"></div><div class="copy"><div class="title-zone"><div class="title">${escape(title)}</div></div><div class="author"><i class="avatar"></i>${escape(author)}</div><div class="meta">${meta}</div><div class="intro">${escape(intro)}</div>${actionButtons()}</div></div></div></article>`;
}
function transitionDetail(raw, readability) {
  const source = core.hex(raw);
  const result = core.hex(readability.background);
  const darkened = Math.round(readability.alpha * 100);
  const sourceContrast = core.contrastRatio(core.composite({ r:255, g:255, b:255 }, .75, raw), raw);
  return `<strong class="transition-darkening">主题色暗化 ${darkened}%</strong><div class="transition-arrow-line" aria-hidden="true"><i></i></div><div class="transition-colors"><span class="transition-swatch" style="--swatch:${source}"></span><code>${source}</code><span class="transition-arrow" aria-hidden="true">→</span><span class="transition-swatch" style="--swatch:${result}"></span><code>${result}</code></div><small class="transition-contrast">对比度 ${sourceContrast.toFixed(2)}:1 → ${readability.contrast.toFixed(2)}:1</small>`;
}
function transitionCard(raw, readability, label = '主题色调整') {
  return `<aside class="color-transition" aria-label="${label}">${transitionDetail(raw, readability)}</aside>`;
}
function contrastTransitionCard(raw, strict, relaxed) {
  return `<aside class="color-transition color-transition-compare" aria-label="两种可读性标准下的主题色调整"><div class="transition-compare-row"><strong>4.5:1</strong>${transitionDetail(raw, strict)}</div><div class="transition-compare-row"><strong>3:1</strong>${transitionDetail(raw, relaxed)}</div></aside>`;
}
function escape(s) { return s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
function activeMinimum() { return ui.contrast.value === 'relaxed' ? 3 : 4.5; }
function updatePaletteNote() {
  paletteNote.textContent = ui.contrast.value === 'compare'
    ? '以 75% 白色测试可用性：4.5:1 与 3:1 并排对照'
    : `以 75% 白色测试可用性：Contrast(0.75 × #FFF + 0.25 × 背景, 背景) ≥ ${activeMinimum()}:1`;
}
function render() {
  if (!state.url) return;
  const raw = state.palette[state.selected];
  const strict = core.themeVeilForReadable(state.palette[state.selected], 4.5);
  const relaxed = core.themeVeilForReadable(state.palette[state.selected], 3);
  const minimum = activeMinimum();
  const readability = ui.contrast.value === 'relaxed' ? relaxed : strict;
  const pass = core.auxiliaryTextPasses(readability.background, minimum);
  updatePaletteNote();
  ui.status.textContent = ui.contrast.value === 'compare'
    ? `${state.aspect} · 原 ${core.hex(raw)} · 4.5:1 暗化 ${Math.round(strict.alpha * 100)}% / 3:1 暗化 ${Math.round(relaxed.alpha * 100)}%`
    : `${state.aspect} · 原 ${core.hex(raw)} · 主题色暗化 ${Math.round(readability.alpha * 100)}% · 75% 白色 ${readability.contrast.toFixed(2)}:1 ${pass ? '通过' : '需加深'}`;
  ui.list.innerHTML = state.palette.map((c, i) => {
    const readability = core.themeVeilForReadable(c, minimum);
    const text = core.composite({ r:255, g:255, b:255 }, .75, readability.background);
    const ratio = readability.contrast.toFixed(2);
    const ok = ratio >= minimum;
    return `<button class="candidate contrast-candidate candidate-card candidate-card-compact ${i === state.selected ? 'active' : ''}" data-i="${i}" style="--candidate:${core.hex(readability.background)};--candidate-text:${core.hex(text)};--original:${core.hex(c)}"><span class="brief-row compact-result"><b>${c.role === 'main' ? '主色' : '备选主题色'}</b><small>${ratio}:1 · ${ok ? '通过' : '不足'}</small></span><span class="brief-row compact-origin"><em>原主题色</em><i class="original-swatch"></i><strong>${core.hex(c)}</strong><small>暗化 ${Math.round(readability.alpha * 100)}%</small></span></button>`;
  }).join('');
  ui.list.querySelectorAll('button').forEach(b => b.onclick = () => { state.selected = +b.dataset.i; saveActiveItem(); render(); renderGallery(); });
  ui.previews.innerHTML = ui.contrast.value === 'compare'
    ? card('方案 A：自动主题色暗化 · 4.5:1', .30, strict.alpha) + contrastTransitionCard(raw, strict, relaxed) + card('方案 B：自动主题色暗化 · 3:1', .30, relaxed.alpha)
    : ui.mode.value === 'compare'
    ? card('方案 A：设计稿基准', .30, 0) + transitionCard(raw, readability) + card(`方案 B：自动主题色暗化 · ${minimum}:1`, .30, readability.alpha)
    : card('单页预览', .30, readability.alpha);
}
function addGalleryItem(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    state.aspect = core.chooseAspect(img.width, img.height);
    const crop = core.centerCrop(img.width, img.height, state.aspect);
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = state.aspect === '1:1' ? 240 : 135;
    canvas.getContext('2d').drawImage(img, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);
    const candidates = core.buildCandidates(canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data);
    const palette = candidates.candidates.length ? candidates.candidates : [{ r: 83, g: 83, b: 83, count: 1, role:'main' }];
    const template = drawCopyTemplate();
    state.items.push({ url, aspect: state.aspect, palette, selected: candidates.defaultIndex >= 0 ? candidates.defaultIndex : 0, templateId: template.id, title: template.title, author: template.author, intro: template.intro });
    activateGalleryItem(state.items.length - 1);
  };
  img.src = url;
}
function saveActiveItem() {
  const item = state.items[state.activeItem];
  if (item) Object.assign(item, { url:state.url, aspect:state.aspect, palette:state.palette, selected:state.selected, title:state.title, author:state.author, intro:state.intro });
}
function activateGalleryItem(index) {
  const item = state.items[index];
  if (!item) return;
  state.activeItem = index;
  state.url = item.url;
  state.aspect = item.aspect;
  state.palette = item.palette;
  state.selected = item.selected;
  state.title = item.title;
  state.author = item.author;
  state.intro = item.intro;
  ui.title.value = item.title;
  ui.author.value = item.author;
  ui.intro.value = item.intro;
  render();
  renderGallery();
  renderLabThumbnails();
}
ui.file.onchange = () => {
  [...ui.file.files].forEach(addGalleryItem);
  ui.file.value = '';
};
[ui.title, ui.author, ui.intro].forEach(input => input.oninput = () => {
  state.title = ui.title.value;
  state.author = ui.author.value;
  state.intro = ui.intro.value;
  saveActiveItem();
  render();
});
[ui.mode, ui.contrast, ui.actionStyle].forEach(input => input.oninput = render);

const viewToggle = document.createElement('div');
viewToggle.className = 'view-toggle';
viewToggle.innerHTML = '<button data-view="lab" class="active">实验模式</button><button data-view="gallery">展览模式</button>';
titleRow.append(viewToggle);
const galleryWorkbench = document.createElement('section');
galleryWorkbench.className = 'gallery-workbench';
galleryWorkbench.innerHTML = '<div class="gallery-top"></div><div class="gallery-stage"><button class="gallery-empty" type="button">＋<span>添加图片</span></button><div class="gallery-preview"></div></div><div class="gallery-swatches"></div><div class="gallery-rail-shell"><div class="gallery-rail"></div></div><div class="gallery-controls"><button class="gallery-back" type="button">返回实验模式</button><button class="gallery-upload" type="button">＋ 添加图片</button></div>';
document.body.append(galleryWorkbench);
const galleryPreview = galleryWorkbench.querySelector('.gallery-preview');
const gallerySwatches = galleryWorkbench.querySelector('.gallery-swatches');
const galleryRail = galleryWorkbench.querySelector('.gallery-rail');
const galleryEmpty = galleryWorkbench.querySelector('.gallery-empty');
function setView(view) {
  state.view = view;
  document.body.classList.toggle('is-gallery-view', view === 'gallery');
  viewToggle.querySelectorAll('button').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  renderGallery();
}
function renderGallery() {
  if (state.view !== 'gallery') return;
  const raw = state.palette[state.selected];
  if (!raw) {
    galleryEmpty.hidden = false;
    galleryWorkbench.style.removeProperty('--gallery-background');
    galleryPreview.innerHTML = '';
    gallerySwatches.innerHTML = '';
    galleryRail.innerHTML = '';
    return;
  }
  galleryEmpty.hidden = true;
  const readability = core.themeVeilForReadable(raw, 3);
  galleryWorkbench.style.setProperty('--gallery-background', core.hex(readability.background));
  galleryPreview.style.setProperty('--preview-scale', Math.min(1, Math.max(.58, (window.innerHeight - 260) / 588)).toFixed(3));
  galleryPreview.innerHTML = card('当前系列页头', .30, readability.alpha);
  gallerySwatches.innerHTML = state.palette.slice(0, 5).map((color, index) => `<button class="gallery-swatch ${index === state.selected ? 'active' : ''}" data-color="${index}" style="--swatch:${core.hex(color)}" aria-label="选择 ${core.hex(color)}"></button>`).join('');
  galleryRail.innerHTML = state.items.map((item, index) => `<button class="gallery-item ${index === state.activeItem ? 'active' : ''}" data-item="${index}" style="--cover:url(${item.url})"><span>${index + 1}</span></button>`).join('');
  gallerySwatches.querySelectorAll('button').forEach(button => button.onclick = () => { state.selected = +button.dataset.color; saveActiveItem(); render(); renderGallery(); });
  galleryRail.querySelectorAll('button').forEach(button => button.onclick = () => activateGalleryItem(+button.dataset.item));
}

function renderLabThumbnails() {
  labThumbnailStrip.hidden = state.items.length === 0;
  labThumbnailTrack.innerHTML = state.items.map((item, index) =>
    `<button class="lab-thumbnail-item ${index === state.activeItem ? 'active' : ''}" type="button" data-lab-item="${index}" style="--cover:url('${item.url}')"><span>${index + 1}</span></button>`
  ).join('');
  labThumbnailTrack.querySelectorAll('[data-lab-item]').forEach((button) => {
    button.onclick = () => activateGalleryItem(Number(button.dataset.labItem));
  });
}
viewToggle.querySelectorAll('button').forEach(button => button.onclick = () => setView(button.dataset.view));
galleryWorkbench.querySelectorAll('.gallery-empty, .gallery-upload').forEach(button => button.onclick = () => ui.file.click());
galleryWorkbench.querySelector('.gallery-back').onclick = () => setView('lab');
window.addEventListener('resize', renderGallery);
