const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const core = require('../js/color-core.js');

test('selects square through 4:3 and wide above it', () => {
  assert.equal(core.chooseAspect(1200, 900), '1:1');
  assert.equal(core.chooseAspect(1600, 900), '16:9');
});

test('center crops without rotating', () => {
  assert.deepEqual(core.centerCrop(1600, 900, '1:1'), { x: 350, y: 0, width: 900, height: 900 });
});

test('filters transparent and neutral pixels', () => {
  assert.equal(core.isCandidatePixel([20, 20, 20, 255]), false);
  assert.equal(core.isCandidatePixel([250, 250, 250, 255]), false);
  assert.equal(core.isCandidatePixel([180, 70, 120, 0]), false);
  assert.equal(core.isCandidatePixel([180, 70, 120, 255]), true);
});

test('extracts coverage-ordered palette candidates', () => {
  const palette = core.extractPalette(new Uint8ClampedArray([220,80,90,255,220,80,90,255,40,110,190,255]), 5);
  assert.equal(palette.length, 2);
  assert.ok(palette[0].count > palette[1].count);
});

test('keeps three coverage-leading main colors and reserves two slots for distinct accents', () => {
  const pool = [
    { r: 40, g: 100, b: 180, count: 100 }, { r: 56, g: 116, b: 195, count: 80 },
    { r: 32, g: 82, b: 150, count: 60 }, { r: 64, g: 128, b: 205, count: 50 },
    { r: 72, g: 156, b: 80, count: 20 }, { r: 232, g: 142, b: 26, count: 18 }
  ];
  const selected = core.selectBalancedPalette(pool);
  assert.equal(selected.length, 5);
  assert.deepEqual(selected.slice(0, 3).map(c => c.count), [100, 80, 60]);
  assert.deepEqual(selected.slice(3).map(c => c.role), ['accent', 'accent']);
  assert.ok(selected.slice(3).some(c => c.g > c.r));
  assert.ok(selected.slice(3).some(c => c.r > c.g));
});

test('checks 75 percent white after alpha compositing', () => {
  const bg = { r: 60, g: 60, b: 60 };
  assert.equal(core.auxiliaryTextPasses(bg), true);
});

test('adapts a bright candidate by lowering lightness until 75 percent white passes', () => {
  const raw = { r: 232, g: 144, b: 0, count: 10 };
  const result = core.adaptCandidate(raw);
  assert.equal(core.auxiliaryTextPasses(raw), false);
  assert.equal(core.auxiliaryTextPasses(result.color), true);
  assert.equal(result.method, 'lightness');
  assert.ok(result.color.r < raw.r || result.color.g < raw.g || result.color.b < raw.b);
});

test('keeps a bright theme color and finds the minimum theme-only dark veil for readability', () => {
  const raw = { r: 243, g: 170, b: 51 };
  const result = core.themeVeilForReadable(raw);
  assert.deepEqual(result.theme, raw);
  assert.equal(core.auxiliaryTextPasses(result.background), true);
  assert.ok(result.alpha > 0);
  assert.ok(result.alpha < 1);
});

test('uses less theme darkening for the 3 to 1 comparison threshold', () => {
  const raw = { r: 243, g: 170, b: 51 };
  const strict = core.themeVeilForReadable(raw, 4.5);
  const relaxed = core.themeVeilForReadable(raw, 3);
  assert.ok(relaxed.alpha < strict.alpha);
  assert.ok(relaxed.contrast >= 3);
});

test('builds three related neutral theme options from a black-white-gray cover', () => {
  const pixels = new Uint8ClampedArray([
    ...Array(12).fill([28, 28, 28, 255]).flat(),
    ...Array(76).fill([168, 168, 168, 255]).flat(),
    ...Array(12).fill([244, 244, 244, 255]).flat()
  ]);
  const result = core.buildCandidates(pixels, { minimum: 3 });
  assert.equal(result.mode, 'neutral');
  assert.equal(result.candidates.length, 3);
  assert.ok(result.candidates.every(c => c.role === 'main'));
  assert.equal(result.candidates[0].r, result.candidates[0].g);
  assert.equal(result.candidates[0].g, result.candidates[0].b);
  assert.ok(result.candidates[1].b > result.candidates[1].r);
  assert.ok(result.candidates[2].r > result.candidates[2].b);
  assert.ok(core.themeVeilForReadable(result.candidates[result.defaultIndex], 3).contrast >= 3);
});

test('keeps large hue families while reserving distinct credible colors for accent slots', () => {
  const pixels = new Uint8ClampedArray([
    ...Array(60).fill([32, 100, 180, 255]).flat(),
    ...Array(30).fill([56, 116, 195, 255]).flat(),
    ...Array(35).fill([232, 142, 26, 255]).flat(),
    ...Array(24).fill([72, 156, 80, 255]).flat(),
    ...Array(1).fill([220, 60, 66, 255]).flat()
  ]);
  const result = core.buildCandidates(pixels, { minimum: 3 });
  const themes = result.candidates.filter(c => c.role === 'main');
  assert.equal(result.mode, 'color');
  assert.ok(themes.some(c => c.b > c.r));
  assert.ok(themes.some(c => c.r > c.b && c.g > c.b));
  assert.ok(themes.some(c => c.g > c.r));
  assert.ok(!result.candidates.some(c => c.r > 190 && c.g < 90 && c.b < 100));
  assert.equal(result.candidates[result.defaultIndex].role, 'main');
  assert.equal(result.defaultIndex, 0);
});

test('keeps the highest-coverage original color even when it needs more darkening', () => {
  const pixels = new Uint8ClampedArray([
    ...Array(100).fill([147, 232, 254, 255]).flat(),
    ...Array(70).fill([41, 92, 117, 255]).flat(),
    ...Array(50).fill([79, 155, 181, 255]).flat(),
    ...Array(30).fill([10, 165, 12, 255]).flat(),
    ...Array(25).fill([240, 188, 20, 255]).flat()
  ]);
  const result = core.buildCandidates(pixels);
  const [first, second] = result.candidates;
  assert.equal(core.hex(first), '#93E8FE');
  assert.equal(first.role, 'main');
  assert.equal(second.role, 'main');
  assert.ok(core.themeVeilForReadable(first, 3).alpha > core.themeVeilForReadable(second, 3).alpha);
  assert.ok(result.candidates.slice(0, 3).filter(c => c.b > c.r).length >= 2);
});

test('keeps one-percent distinct colors as accents after the main colors', () => {
  const pixels = new Uint8ClampedArray([
    ...Array(100).fill([51, 102, 204, 255]).flat(),
    ...Array(80).fill([75, 141, 227, 255]).flat(),
    ...Array(60).fill([41, 78, 156, 255]).flat(),
    ...Array(3).fill([240, 208, 16, 255]).flat(),
    ...Array(3).fill([41, 189, 85, 255]).flat()
  ]);
  const result = core.buildCandidates(pixels);
  assert.deepEqual(result.candidates.slice(0, 3).map(c => c.role), ['main', 'main', 'main']);
  assert.deepEqual(result.candidates.slice(3).map(c => c.role), ['accent', 'accent']);
  assert.ok(result.candidates.slice(3).some(c => c.r > c.b));
  assert.ok(result.candidates.slice(3).some(c => c.g > c.r));
});

test('preview copy uses flow layout so expanded text can grow the card', () => {
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(css, /\.phone\s*\{[^}]*min-height:\s*588px/);
  assert.match(css, /\.copy\s*\{[^}]*position:\s*static/);
  assert.match(css, /\.content\s*\{[^}]*padding:\s*342px 16px 16px/);
});

test('places the input module in a fixed left column beside the preview workspace', () => {
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.match(css, /\.dashboard\s*\{[^}]*grid-template-columns:\s*190px minmax\(0,1fr\)/);
  assert.match(app, /dashboard\.append\(controls,\s*workspace\)/);
});

test('prioritizes two full previews by using a compact input rail and wide desktop canvas', () => {
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(css, /\.dashboard\s*\{[^}]*grid-template-columns:\s*190px minmax\(0,1fr\)/);
  assert.match(css, /\.dashboard \.controls input, \.dashboard \.controls select\s*\{[^}]*min-height:\s*46px/);
  assert.match(css, /main\s*\{[^}]*max-width:\s*1500px/);
});

test('keeps candidate colors out of the input rail', () => {
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.doesNotMatch(app, /controls\.append\(palettePanel\)/);
  assert.match(css, /\.header-top \.palette-panel #candidate-list\s*\{[^}]*grid-template-columns:\s*repeat\(5, minmax\(0, 1fr\)\)/);
});

test('shows the selected-color status above the right-side previews', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.match(app, /previewPanel\.append\(ui\.status,\s*ui\.previews\)/);
});

test('places a color-transition arrow between side-by-side preview schemes', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(app, /function transitionCard\(/);
  assert.match(app, /class="color-transition"/);
  assert.match(app, /transitionCard\(raw, readability\)/);
  assert.match(css, /\.color-transition\s*\{[^}]*flex:/s);
});

test('offers action-style switching and renders a status bar with charge controls', () => {
  const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.match(html, /id="action-style"/);
  assert.match(app, /class="statusbar"/);
  assert.match(app, /action-charge/);
});

test('offers strict, relaxed, and side-by-side readability standards', () => {
  const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.match(html, /id="contrast-standard"/);
  assert.match(html, /value="strict"[^>]*>严格 4\.5:1/);
  assert.match(html, /value="relaxed"[^>]*>宽松 3:1/);
  assert.match(html, /value="compare"[^>]*>4\.5:1 \/ 3:1 对照/);
  assert.match(html, /value="relaxed" selected>宽松 3:1/);
  assert.match(app, /themeVeilForReadable\(state\.palette\[state\.selected\], 4\.5\)/);
  assert.match(app, /themeVeilForReadable\(state\.palette\[state\.selected\], 3\)/);
});

test('uses SVG-faithful navigation glyphs and flat SVG action fills', () => {
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.match(app, /viewBox="20 66 12 21"/);
  assert.match(app, /viewBox="326 66 20 20"/);
  assert.match(css, /\.action\s*\{[^}]*background:\s*rgb\(255 255 255 \/ \.4\)/);
  assert.match(css, /\.action-charge \.charge-main\s*\{[^}]*background:\s*#fff/);
});

test('uses the supplied SVG paths for every status and action icon', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(app, /viewBox="0 0 20 13"/);
  assert.match(app, /viewBox="0 0 17 13"/);
  assert.match(app, /viewBox="0 0 28 13"/);
  assert.match(app, /viewBox="0 0 24 24"/);
  assert.match(app, /viewBox="0 0 25 24"/);
  assert.match(app, /icon-bolt/);
  assert.doesNotMatch(app, /class="signal"><b/);
  assert.doesNotMatch(app, /class="wifi"><\/i>/);
  assert.doesNotMatch(css, /\.wifi::before/);
  assert.doesNotMatch(css, /\.signal b/);
});

test('keeps all supplied SVG source files as project icon assets', () => {
  const iconsDir = require('node:path').join(__dirname, '..', 'assets', 'icons');
  ['battery.svg', 'cellular-connection.svg', 'wifi.svg', 'star.svg', 'share.svg', 'charge-bolt.svg', 'charge-badge.svg']
    .forEach(name => assert.equal(fs.existsSync(require('node:path').join(iconsDir, name)), true, `${name} is missing`));
});

test('renders the supplied star and share icons in the default dual-button layout', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.match(app, /<div class="action action-text">\$\{icons\.star\}<span>收藏<\/span><\/div>/);
  assert.match(app, /<div class="action action-text">\$\{icons\.share\}<span>转发<\/span><\/div>/);
});

test('places the candidate-theme palette beside the page title', () => {
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.match(app, /headerTop\.append\(titleRow,\s*palettePanel\)/);
  assert.match(css, /\.header-top\s*\{[^}]*display:\s*grid/);
});

test('names the tool theme color picker and stacks the view switch below its title', () => {
  const path = require('node:path');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(html, /<title>主题色取色器<\/title>/);
  assert.match(html, /<h1>主题色取色器<\/h1>/);
  assert.match(app, /titleRow\.append\(viewToggle\)/);
  assert.match(css, /\.title-row\s*\{[^}]*flex-direction:\s*column[^}]*align-items:\s*flex-start[^}]*gap:\s*12px/s);
  assert.match(css, /\.view-toggle\s*\{[^}]*margin-left:\s*0/s);
});

test('aligns the header palette with the right-side preview grid', () => {
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(css, /\.header-top\s*\{[^}]*display:\s*grid[^}]*grid-template-columns:\s*190px minmax\(0,\s*1fr\)[^}]*gap:\s*20px/s);
  assert.match(css, /\.dashboard\s*\{[^}]*grid-template-columns:\s*190px minmax\(0,\s*1fr\)[^}]*gap:\s*20px/s);
  assert.match(css, /\.header-top \.palette-panel\s*\{[^}]*min-width:\s*0/s);
  assert.doesNotMatch(css, /\.header-top \.palette-panel\s*\{[^}]*margin-left:\s*auto/s);
});

test('removes the page subtitle and places the contrast note beside the palette title', () => {
  const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.doesNotMatch(html, /上传封面，比较候选主题色与遮罩策略/);
  assert.match(app, /paletteTitleRow\.append\(palettePanel\.querySelector\('h2'\),\s*paletteNote\)/);
});

test('states the 75 percent white contrast formula and usability threshold', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.match(app, /以 75% 白色测试可用性/);
  assert.match(app, /Contrast\(0\.75 × #FFF \+ 0\.25 × 背景, 背景\) ≥ 4\.5:1/);
});

test('keeps the adaptive veil below the blur layer in the preview tool', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(app, /core\.themeVeilForReadable\(state\.palette\[state\.selected\], 4\.5\)/);
  assert.match(app, /<div class="theme-veil"><\/div><div class="blur-group">/);
  assert.doesNotMatch(app, /global-veil/);
  assert.match(css, /\.theme-veil\s*\{[^}]*z-index:\s*0/s);
  assert.match(css, /\.blur-group\s*\{[^}]*z-index:\s*1/s);
  assert.match(app, /原主题色/);
  assert.match(app, /<strong>\$\{core\.hex\(c\)\}<\/strong>/);
  assert.match(app, /主题色暗化/);
});

test('uses a two-line candidate card with an original-color swatch beside its hex value', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(app, /candidate-card-compact/);
  assert.match(app, /original-swatch/);
  assert.match(app, /--original:\$\{core\.hex\(c\)\}/);
  assert.doesNotMatch(app, /compact-preview/);
  assert.match(css, /\.header-top \.candidate-card-compact \{[^}]*min-height: 52px/s);
});

test('labels non-default background candidates as alternative theme colors', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.match(app, /core\.buildCandidates\(/);
  assert.doesNotMatch(app, /buildCandidates\([\s\S]*minimum:\s*3/);
  assert.match(app, /c\.role === 'main' \? '主色' : '备选主题色'/);
});

test('provides a separate gallery workbench with persistent multi-image browsing', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(app, /实验模式/);
  assert.match(app, /展览模式/);
  assert.match(app, /gallery-workbench/);
  assert.match(app, /gallery-swatches/);
  assert.match(app, /gallery-rail/);
  assert.match(app, /gallery-controls[^']*gallery-back[^']*gallery-upload/);
  assert.match(app, /items:\s*\[\]/);
  assert.match(app, /state\.items\.push/);
  assert.match(app, /ui\.file\.multiple\s*=\s*true/);
  assert.match(css, /\.gallery-workbench\s*\{[^}]*#23294B/s);
  assert.match(css, /\.gallery-swatch\.active\s*\{[^}]*border:\s*2px solid #fff/s);
  assert.match(css, /\.gallery-controls\s*\{[^}]*display:\s*flex[^}]*justify-content:\s*center/s);
});

test('assigns and persists independent copy templates for every gallery item', () => {
  const path = require('node:path');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.match(html, /id="author-input"/);
  assert.match(app, /SeriesCopyTemplates\.createTemplateDeck\(\)/);
  assert.match(app, /const template = drawCopyTemplate\(\)/);
  assert.match(app, /templateId:\s*template\.id/);
  assert.match(app, /title:\s*template\.title/);
  assert.match(app, /author:\s*template\.author/);
  assert.match(app, /intro:\s*template\.intro/);
  assert.match(app, /ui\.author\.value\s*=\s*item\.author/);
  assert.match(app, /Object\.assign\(item,[^}]*title:[^}]*author:[^}]*intro:/s);
});

test('uses a single central preview and a left thumbnail rail in gallery mode', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(app, /galleryEmpty\.hidden\s*=\s*true/);
  assert.match(app, /galleryPreview\.innerHTML\s*=\s*card\(/);
  assert.match(app, /galleryRail\.querySelectorAll\('button'\).*activateGalleryItem/s);
  assert.doesNotMatch(app, /galleryStage\.addEventListener\('wheel'/);
  assert.doesNotMatch(app, /galleryStage\.addEventListener\('pointermove'/);
  assert.match(css, /body\.is-gallery-view\s*\{[^}]*overflow:\s*hidden/s);
  assert.match(css, /\.gallery-empty\s*\{[^}]*align-self:\s*center/s);
  assert.match(css, /\.gallery-empty\[hidden\]\s*\{[^}]*display:\s*none/s);
  assert.match(css, /\.gallery-preview\s*\{[^}]*transform:\s*scale/s);
});

test('uses a vertical left thumbnail rail in the gallery desktop layout', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.doesNotMatch(app, /gallery-top[^']*系列封面取色/);
  assert.match(app, /<span>\$\{index \+ 1\}<\/span>/);
  assert.match(app, /gallery-rail-shell/);
  assert.match(css, /\.gallery-rail-shell\s*\{[^}]*grid-column:\s*1/s);
  assert.match(css, /\.gallery-rail-shell\s*\{[^}]*grid-row:\s*2\s*\/\s*span 2/s);
  assert.match(css, /\.gallery-rail\s*\{[^}]*flex-direction:\s*column/s);
  assert.match(css, /\.gallery-rail\s*\{[^}]*overflow-y:\s*auto/s);
  assert.match(css, /\.gallery-rail::-webkit-scrollbar\s*\{[^}]*display:\s*none/s);
  assert.match(css, /\.gallery-rail\s*\{[^}]*padding:\s*32px 10px 32px 4px/s);
  assert.match(css, /\.gallery-rail\s*\{[^}]*scrollbar-width:\s*none/s);
  assert.match(css, /\.gallery-rail-shell\s*\{[^}]*mask-image:[^}]*32px/s);
  assert.doesNotMatch(app, /updateGalleryRailFade/);
  assert.match(css, /@media \(max-width: 680px\)[\s\S]*\.gallery-rail\s*\{[^}]*flex-direction:\s*row/s);
});

test('shows uploaded images in a horizontally scrolling lab thumbnail strip', () => {
  const path = require('node:path');
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(app, /lab-thumbnail-strip/);
  assert.match(app, /lab-thumbnail-track/);
  assert.match(app, /function renderLabThumbnails\(\)/);
  assert.match(app, /state\.items\.map[\s\S]*data-lab-item/);
  assert.match(app, /data-lab-item[\s\S]*activateGalleryItem/s);
  assert.match(css, /\.lab-thumbnail-strip\s*\{[^}]*grid-column:\s*2[^}]*min-width:\s*0/s);
  assert.match(css, /\.lab-thumbnail-track\s*\{[^}]*display:\s*flex[^}]*flex-wrap:\s*nowrap[^}]*overflow-x:\s*auto/s);
  assert.match(css, /\.lab-thumbnail-item\.active\s*\{[^}]*border:\s*2px solid/s);
});

test('keeps gallery upload centered while placing the return action bottom-right', () => {
  const css = fs.readFileSync(require('node:path').join(__dirname, '..', 'overrides.css'), 'utf8');
  assert.match(css, /\.gallery-workbench\s*\{[^}]*position:\s*relative/s);
  assert.match(css, /\.gallery-controls\s*\{[^}]*justify-content:\s*center/s);
  assert.match(css, /\.gallery-back\s*\{[^}]*position:\s*absolute[^}]*right:[^;}]+[^}]*bottom:/s);
});
