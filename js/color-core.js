(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SeriesColorCore = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function chooseAspect(width, height) { return width / height <= 4 / 3 ? '1:1' : '16:9'; }
  function centerCrop(width, height, aspect) {
    const target = aspect === '1:1' ? 1 : 16 / 9;
    if (width / height > target) { const cropWidth = height * target; return { x: (width - cropWidth) / 2, y: 0, width: cropWidth, height }; }
    const cropHeight = width / target; return { x: 0, y: (height - cropHeight) / 2, width, height: cropHeight };
  }
  function isCandidatePixel([r, g, b, a]) { const max = Math.max(r,g,b), min = Math.min(r,g,b); return a > 20 && max > 45 && min < 235 && max - min > 18; }
  function extractPalette(pixels, maxColors = 5) {
    const bins = new Map();
    for (let i = 0; i < pixels.length; i += 4) { const p = [pixels[i],pixels[i+1],pixels[i+2],pixels[i+3]]; if (!isCandidatePixel(p)) continue; const key = p.slice(0,3).map(v => Math.floor(v / 32)).join('-'); const bin = bins.get(key) || {r:0,g:0,b:0,count:0}; bin.r += p[0]; bin.g += p[1]; bin.b += p[2]; bin.count++; bins.set(key, bin); }
    return [...bins.values()].sort((a,b)=>b.count-a.count).slice(0,maxColors).map(v=>({r:Math.round(v.r/v.count),g:Math.round(v.g/v.count),b:Math.round(v.b/v.count),count:v.count}));
  }
  function linear(v) { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }
  function luminance(c) { return .2126 * linear(c.r) + .7152 * linear(c.g) + .0722 * linear(c.b); }
  function composite(foreground, alpha, background) { return {r:Math.round(foreground.r*alpha+background.r*(1-alpha)),g:Math.round(foreground.g*alpha+background.g*(1-alpha)),b:Math.round(foreground.b*alpha+background.b*(1-alpha))}; }
  function contrastRatio(a,b) { const [hi,lo]=[luminance(a),luminance(b)].sort((x,y)=>y-x); return (hi+.05)/(lo+.05); }
  function auxiliaryTextPasses(background, minimum = 4.5) { return contrastRatio(composite({r:255,g:255,b:255},.75,background),background) >= minimum; }
  function rgbToHsl({r,g,b}) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r,g,b), min = Math.min(r,g,b), d = max - min;
    let h = 0;
    const l = (max + min) / 2;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    if (d !== 0) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h = (h * 60 + 360) % 360;
    }
    return {h,s,l};
  }
  function hslToRgb(h,s,l) {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;
    let [r,g,b] = [0,0,0];
    if (h < 60) [r,g,b] = [c,x,0];
    else if (h < 120) [r,g,b] = [x,c,0];
    else if (h < 180) [r,g,b] = [0,c,x];
    else if (h < 240) [r,g,b] = [0,x,c];
    else if (h < 300) [r,g,b] = [x,0,c];
    else [r,g,b] = [c,0,x];
    return {r:Math.round((r+m)*255),g:Math.round((g+m)*255),b:Math.round((b+m)*255)};
  }
  function hueDistance(a, b) { const d = Math.abs(a - b); return Math.min(d, 360 - d) / 180; }
  function colorDistance(a, b) {
    const ah = rgbToHsl(a), bh = rgbToHsl(b);
    return hueDistance(ah.h, bh.h) * .75 + Math.abs(ah.s - bh.s) * .1 + Math.abs(ah.l - bh.l) * .15;
  }
  function selectBalancedPalette(colors, total = 5, mainSlots = 3, minCoverage = .015) {
    const ordered = [...colors].sort((a,b) => b.count - a.count);
    const totalCount = ordered.reduce((sum, c) => sum + c.count, 0);
    const selected = ordered.slice(0, mainSlots).map(c => ({...c, role:'main'}));
    let remaining = ordered.slice(mainSlots);
    while (selected.length < total && remaining.length) {
      const eligible = remaining.filter(c => c.count / totalCount >= minCoverage);
      const choices = eligible.length ? eligible : remaining;
      const next = choices.reduce((best, candidate) => {
        const difference = Math.min(...selected.map(chosen => colorDistance(candidate, chosen)));
        const score = difference * .8 + (candidate.count / totalCount) * .2;
        if (!best || score > best.score) return {candidate, score};
        return best;
      }, null).candidate;
      selected.push({...next, role:'accent'});
      remaining = remaining.filter(c => c !== next);
    }
    return selected;
  }
  function clamp(value, min = 0, max = 255) { return Math.max(min, Math.min(max, Math.round(value))); }
  function perceivedLightness({r,g,b}) { return .2126 * r + .7152 * g + .0722 * b; }
  function pixelProfile(pixels) {
    const lightness = [];
    let usable = 0, chromatic = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const color = {r:pixels[i], g:pixels[i+1], b:pixels[i+2]};
      if (pixels[i + 3] <= 20) continue;
      lightness.push(perceivedLightness(color));
      const max = Math.max(color.r, color.g, color.b), min = Math.min(color.r, color.g, color.b);
      if (max <= 45 || min >= 235) continue;
      usable++;
      if (max - min > 18 && rgbToHsl(color).s >= .12) chromatic++;
    }
    return { lightness, chromaticRatio: usable ? chromatic / usable : 0 };
  }
  function neutralThemes(lightness) {
    const ordered = [...lightness].sort((a,b) => a - b);
    const trim = Math.floor(ordered.length * .1);
    const middle = ordered.slice(trim, ordered.length - trim) || ordered;
    const average = middle.reduce((sum, value) => sum + value, 0) / (middle.length || 1);
    const n = clamp(average, 40, 127);
    return [
      {r:n, g:n, b:n, count:1, role:'main', source:'neutral-base'},
      {r:clamp(n - 4), g:n, b:clamp(n + 6), count:1, role:'main', source:'neutral-cool'},
      {r:clamp(n + 6), g:clamp(n + 1), b:clamp(n - 5), count:1, role:'main', source:'neutral-warm'}
    ];
  }
  function saturationSuitability(color) {
    const saturation = rgbToHsl(color).s;
    if (saturation <= .1) return 0;
    if (saturation < .25) return (saturation - .1) / .15;
    if (saturation <= .75) return 1;
    return .85;
  }
  function addToHueFamilies(colors) {
    const families = [];
    [...colors].sort((a,b) => b.count - a.count).forEach(color => {
      const hsl = rgbToHsl(color);
      let family = families.find(item => hueDistance(hsl.h, item.hue) <= .13);
      if (!family) {
        family = { hue:hsl.h, count:0, members:[] };
        families.push(family);
      }
      family.members.push(color);
      family.count += color.count;
      family.hue = family.members.reduce((sum, item) => sum + rgbToHsl(item).h * item.count, 0) / family.count;
    });
    return families;
  }
  function candidateScore(color, familyCoverage, minimum) {
    const veil = themeVeilForReadable(color, minimum);
    return familyCoverage * 60 + (1 - veil.alpha) * 25 + saturationSuitability(color) * 15;
  }
  function selectFamilyRepresentative(family, total, minimum) {
    const coverage = family.count / total;
    return family.members.reduce((best, color) => {
      const score = candidateScore(color, coverage, minimum);
      return !best || score > best.score ? { ...color, coverage, score } : best;
    }, null);
  }
  function lightnessVariant(base, direction, minimum) {
    const hsl = rgbToHsl(base);
    const color = hslToRgb(hsl.h, hsl.s, Math.max(.12, Math.min(.78, hsl.l + direction * .12)));
    return { ...color, count:base.count, coverage:base.coverage, role:'main', source:'lightness-variant', score:candidateScore(color, base.coverage, minimum) };
  }
  function pickMainCandidates(colors, limit = 3) {
    const remaining = [...colors].sort((a,b) => b.count - a.count);
    const selected = [];
    while (selected.length < limit && remaining.length) {
      let index = remaining.findIndex(candidate => !selected.length || Math.min(...selected.map(chosen => colorDistance(candidate, chosen))) >= .08);
      if (index < 0) index = 0;
      selected.push({ ...remaining[index], role:'main' });
      remaining.splice(index, 1);
    }
    return { selected, remaining };
  }
  function pickAccentCandidates(colors, selected, limit = 2) {
    const accents = [];
    const remaining = [...colors];
    while (accents.length < limit && remaining.length) {
      const next = remaining.reduce((best, candidate, index) => {
        const difference = Math.min(...[...selected, ...accents].map(chosen => colorDistance(candidate, chosen)));
        const score = difference * .8 + candidate.count * .2 / Math.max(1, remaining[0].count);
        return !best || score > best.score ? { candidate, index, score } : best;
      }, null);
      accents.push({ ...next.candidate, role:'accent' });
      remaining.splice(next.index, 1);
    }
    return accents;
  }
  function isSameColor(left, right) { return left.r === right.r && left.g === right.g && left.b === right.b; }
  function buildCandidates(pixels, options = {}) {
    const mainNoiseFloor = options.mainNoiseFloor || .02;
    const accentNoiseFloor = options.accentNoiseFloor || .01;
    const chromaticThreshold = options.chromaticThreshold || .12;
    const profile = pixelProfile(pixels);
    if (profile.chromaticRatio < chromaticThreshold) {
      const candidates = neutralThemes(profile.lightness);
      return { mode:'neutral', candidates, defaultIndex:0, chromaticRatio:profile.chromaticRatio };
    }
    const rawColors = extractPalette(pixels, 24);
    const total = rawColors.reduce((sum, color) => sum + color.count, 0);
    const credibleMain = rawColors.filter(color => color.count / total >= mainNoiseFloor);
    const mainPool = credibleMain.length ? credibleMain : rawColors;
    const { selected:themes } = pickMainCandidates(mainPool, 3);
    const accentPool = rawColors.filter(color => color.count / total >= accentNoiseFloor && !themes.some(theme => isSameColor(theme, color)));
    const accents = pickAccentCandidates(accentPool, themes, 2);
    const candidates = [...themes, ...accents];
    return { mode:'color', candidates, defaultIndex:0, chromaticRatio:profile.chromaticRatio };
  }
  function adaptCandidate(raw, minimum = 4.5) {
    const original = {r:raw.r,g:raw.g,b:raw.b};
    if (auxiliaryTextPasses(original, minimum)) return {original, color:original, method:'none', contrast:contrastRatio(composite({r:255,g:255,b:255},.75,original),original)};
    const {h,s,l} = rgbToHsl(original);
    for (let step = 1; step <= 100; step++) {
      const color = hslToRgb(h, s, l * (1 - step / 100));
      if (auxiliaryTextPasses(color, minimum)) return {original, color, method:'lightness', contrast:contrastRatio(composite({r:255,g:255,b:255},.75,color),color)};
    }
    for (let step = 1; step <= 100; step++) {
      const color = hslToRgb(h, s * (1 - step / 100), 0);
      if (auxiliaryTextPasses(color, minimum)) return {original, color, method:'saturation', contrast:contrastRatio(composite({r:255,g:255,b:255},.75,color),color)};
    }
    return {original, color:{r:45,g:45,b:45}, method:'fallback', contrast:contrastRatio(composite({r:255,g:255,b:255},.75,{r:45,g:45,b:45}),{r:45,g:45,b:45})};
  }
  function themeVeilForReadable(theme, minimum = 4.5) {
    const original = {r:theme.r,g:theme.g,b:theme.b};
    for (let percent = 0; percent <= 85; percent++) {
      const alpha = percent / 100;
      const background = composite({r:0,g:0,b:0}, alpha, original);
      if (auxiliaryTextPasses(background, minimum)) {
        return {theme:original, alpha, background, contrast:contrastRatio(composite({r:255,g:255,b:255},.75,background),background)};
      }
    }
    const background = composite({r:0,g:0,b:0}, .85, original);
    return {theme:original, alpha:.85, background, contrast:contrastRatio(composite({r:255,g:255,b:255},.75,background),background)};
  }
  function hex(c) { return '#' + [c.r,c.g,c.b].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase(); }
  return { chooseAspect, centerCrop, isCandidatePixel, extractPalette, luminance, composite, contrastRatio, auxiliaryTextPasses, adaptCandidate, themeVeilForReadable, selectBalancedPalette, buildCandidates, hex };
});
