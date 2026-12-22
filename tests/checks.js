'use strict';

const results = document.querySelector('#results');
const frame = document.querySelector('iframe');
const statusLine = document.querySelector('#status');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let failures = 0;
let count = 0;

function check(name, condition) {
  count++;
  if (!condition) failures++;
  const line = document.createElement('div');
  line.className = condition ? 'pass' : 'fail';
  line.textContent = (condition ? 'PASS  ' : 'FAIL  ') + name;
  results.append(line);
}

async function fixture(base, scripts) {
  const ready = new Promise(resolve => { frame.onload = resolve; });
  frame.srcdoc = `<!doctype html><meta charset="utf-8">
    <style>
      :root {--ytmusic-background: #030303; --ytmusic-color-white1: white; --ytmusic-color-black4: black}
      .left-items,.image-wrapper {display:inline-block; position:relative; width:48px; height:48px}
      body {font:14px system-ui}
      ytmusic-chip-cloud-chip-renderer a, button {display:inline-block; padding: 6px}
      [data-ytm-artwork-fallback] {background:#888}
    </style><body>`;
  await ready;
  const win = frame.contentWindow;
  const doc = win.document;
  const errors = [];
  win.addEventListener('error', event => errors.push(event.message));
  const sheets = [];
  win.GM_addStyle = css => {
    const el = doc.createElement('style');
    doc.head.append(el);
    sheets.push({ el, css });
    el.textContent = css;
    return el;
  };
  function theme(light) {
    for (const {el, css} of sheets) {
      el.textContent = css.replaceAll(/prefers-color-scheme: (light|dark)/g,
        (_, scheme) => (scheme === 'light') === light ? 'min-width: 0px' : 'max-width: 0px');
    }
  }
  const stats = { calls: 0, records: 0, ms: 0 };
  win.MutationObserver = class extends win.MutationObserver {
    constructor(cb) {
      super((records, observer) => {
        const start = performance.now();
        cb(records, observer);
        stats.calls++;
        stats.records += records.length;
        stats.ms += performance.now() - start;
      });
    }
  };
  for (const name of scripts) {
    const script = doc.createElement('script');
    script.src = new URL(base + 'youtube-music-' + name + '.user.js', location.href);
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = () => reject(new Error('Could not load ' + name));
      doc.head.append(script);
    });
  }
  const $ = selector => doc.querySelector(selector);
  const style = selector => win.getComputedStyle($(selector));
  return { doc, win, $, style, theme, errors, stats };
}

async function benchmark(base, hidden) {
  const {doc, stats, errors} = await fixture(base, ['ui-tweaks']);
  const row = `<ytmusic-responsive-list-item-renderer>
    <div class="left-items ytmusic-responsive-list-item-renderer">
      <yt-img-shadow class="thumbnail" loaded></yt-img-shadow>
      <ytmusic-item-thumbnail-overlay-renderer>
        <ytmusic-play-button-renderer id="play-button" class="ytmusic-item-thumbnail-overlay-renderer"></ytmusic-play-button-renderer>
      </ytmusic-item-thumbnail-overlay-renderer>
    </div>
    <span>0</span><a href="#"></a><button>Play</button>
  </ytmusic-responsive-list-item-renderer>`;
  doc.body.innerHTML = '<section>' + row.repeat(500) + '</section>';
  doc.querySelector('section').hidden = hidden;
  const play = [...doc.querySelectorAll('ytmusic-play-button-renderer')];
  await wait(100);
  const spans = [...doc.querySelectorAll('span')];
  const buttons = [...doc.querySelectorAll('button')];
  const links = [...doc.querySelectorAll('a')];
  stats.ms = stats.calls = stats.records = 0;
  for (let i = 0; i < 30; i++) {
    for (let j = 0; j < spans.length; j++) {
      spans[j].firstChild.data = String(i);
      links[j].setAttribute('href', '#' + i);
      buttons[j].setAttribute('aria-label', 'Play ' + i);
    }
    if (!hidden) play[i].setAttribute('state', 'playing');
    await Promise.resolve();
  }
  await wait(20);
  results.append((hidden ? 'Hidden' : 'Mixed') + ' · 500 rows × 30 rounds → ' +
    stats.records + ' observer records, ' + stats.ms.toFixed(1) + ' ms in callbacks.\n');
  if (errors.length) throw new Error(errors[0]);
  return stats.records;
}

const chip = 'ytmusic-chip-cloud-chip-renderer';
const black = 'rgb(0, 0, 0)';
const white = 'rgb(255, 255, 255)';
const ink = 'rgb(28, 28, 28)';

async function checkPalette(scripts) {
  const {doc, $, style, theme, errors} = await fixture('../', scripts);
  const ui = scripts.includes('ui-tweaks');
  const light = scripts.includes('light-mode');
  const name = scripts.join(' + ');
  doc.body.innerHTML = `
    <ytmusic-app>
      <ytmusic-browse-response id="browse-page">
        <ytmusic-section-list-renderer><div id="header"><ytmusic-chip-cloud-renderer chip-type="DEFAULT">
          <${chip}><a class="${chip}" role="tab">Energize</a></${chip}>
        </ytmusic-chip-cloud-renderer></div></ytmusic-section-list-renderer>
      </ytmusic-browse-response>
      <ytmusic-search-page>
        <${chip}><a class="${chip}" role="button"><yt-icon></yt-icon></a></${chip}>
        <${chip}><a class="${chip}" role="tab">Songs</a></${chip}>
      </ytmusic-search-page>
      <ytmusic-card-shelf-renderer>
        <div id="undercards"><yt-formatted-string><span>More from YouTube</span></yt-formatted-string></div>
      </ytmusic-card-shelf-renderer>
      <ytmusic-playlist-form>
        <switch-list-item-view-model>
          <span class="ytListItemViewModelTitle">Collaborate</span>
          <button role="switch" aria-checked="false"><span class="ytSwitchShapeKnob"></span></button>
        </switch-list-item-view-model>
      </ytmusic-playlist-form>
      <ytmusic-player player-page-open video-mode><div id="song-video" class="ytmusic-player"></div></ytmusic-player>
      <ytmusic-player-queue-item></ytmusic-player-queue-item>
    </ytmusic-app>`;
  theme(true);
  const home = '#header [role=tab]';
  const search = 'ytmusic-search-page [role=tab]';
  const alpha = selector => {
    const canvas = doc.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = style(selector).backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    return ctx.getImageData(0, 0, 1, 1).data[3];
  };
  check(name + ' · tinted home and opaque search', alpha(home) > 0 && alpha(home) < 64 && alpha(search) === 255);
  if (ui) {
    check(name + ' · queue and video radii', style('ytmusic-player-queue-item').borderRadius === '4px' &&
      style('ytmusic-player').borderRadius === '8px');
    $('ytmusic-player').setAttribute('player-ui-state','FULLSCREEN');
    check(name + ' · fullscreen stays square', style('ytmusic-player').borderRadius === '0px');
  }
  if (light) {
    check(name + ' · clear filter and search colours', style('[role=button]').backgroundColor === black &&
      style('[role=button]').color === white && style('[role=tab]').color === ink);
    check(name + ' · card label and playlist text', style('#undercards span').color === black &&
      style('.ytListItemViewModelTitle').color === ink);
    check(name + ' · switch off', style('.ytSwitchShapeKnob').backgroundColor === black);
    $('[role=switch]').setAttribute('aria-checked', 'true');
    check(name + ' · switch on', style('.ytSwitchShapeKnob').backgroundColor === white);
  } else {
    check('UI only · light OS still uses dark-site colours', style('[role=button]').backgroundColor === white);
  }
  theme(false);
  check(name + ' · light palette disengages', !style('html').getPropertyValue('--ytm-surface'));
  if (ui) check(name + ' · dark clear filter', style('[role=button]').backgroundColor === white);
  check(name + ' · no script errors', !errors.length);
}

async function checkSearch() {
  const {doc, win, theme, $, errors} = await fixture('../', ['ui-tweaks', 'light-mode']);
  doc.body.innerHTML = `
    <style>
      ytmusic-search-box, #suggestion-list { display: block }
      #suggestion-list { padding: 10px; min-height: 12px; background: #ddd }
      ytmusic-search-suggestion:not([hidden]) { display: block }
    </style>
    <ytmusic-search-box opened>
      <div class="search-container ytmusic-search-box">
        <div class="search-box ytmusic-search-box"><input type="search"></div>
        <div class="ytmusic-search-box" id="suggestion-list"><!-- placeholder --></div>
      </div>
    </ytmusic-search-box>`;
  const input = $('input');
  const list = $('#suggestion-list');
  const collapsed = () => list.getClientRects().length === 0;
  input.focus();
  const start = input.getBoundingClientRect();
  for (const light of [false, true]) {
    theme(light);
    const name = light ? 'Light' : 'Dark';
    list.replaceChildren();
    check(name + ' · no empty suggestion panel', collapsed());
    list.innerHTML = '<ytmusic-search-suggestions-section><div id="contents"> <template></template></div></ytmusic-search-suggestions-section>';
    check(name + ' · empty section and template stay collapsed', collapsed());
    const contents = $('#contents');
    contents.innerHTML = '<ytmusic-search-suggestion>Recent search</ytmusic-search-suggestion>';
    check(name + ' · history is visible before typing', !collapsed() && list.offsetHeight > 0);
    contents.firstElementChild.hidden = true;
    check(name + ' · hidden suggestion leaves no space', collapsed());
    contents.firstElementChild.hidden = false;
    $('ytmusic-search-suggestions-section').hidden = true;
    check(name + ' · hidden section leaves no space', collapsed());
    list.innerHTML = '<div role="option">Search suggestion</div>';
    check(name + ' · direct option stays visible', !collapsed());
    list.innerHTML = '<ytmusic-message-renderer>No matches</ytmusic-message-renderer>';
    check(name + ' · an explicit message stays visible', !collapsed());
    list.innerHTML = '<ytmusic-search-suggestions-section><div id="contents"></div></ytmusic-search-suggestions-section>';
  }
  const contents = $('#contents');
  const box = $('ytmusic-search-box');
  box.setAttribute('is-mobile-view', '');
  check('Mobile search keeps its native panel', !collapsed());
  box.removeAttribute('is-mobile-view');
  await wait(200);
  let reads = 0;
  const suggestion = '<ytmusic-search-suggestion><span>Artist</span></ytmusic-search-suggestion>';
  const song = `<ytmusic-responsive-list-item-renderer><ytmusic-item-thumbnail-overlay-renderer>
    <ytmusic-play-button-renderer id="play-button"></ytmusic-play-button-renderer>
  </ytmusic-item-thumbnail-overlay-renderer></ytmusic-responsive-list-item-renderer>`;
  for (let i = 0; i < 20; i++) {
    input.value = 'query ' + i;
    input.dispatchEvent(new win.Event('input', {bubbles:true}));
    contents.innerHTML = suggestion.repeat(8) + song;
    Object.defineProperty($('#play-button'), 'data', { get() { reads++; } });
    await Promise.resolve();
  }
  check('Typing · skips transient play buttons', reads === 0);
  const end = input.getBoundingClientRect();
  check('Typing · field stays focused and stationary', doc.activeElement === input &&
    start.x === end.x && start.y === end.y && start.width === end.width && input.value === 'query 19');
  contents.innerHTML = song;
  const play = $('#play-button');
  play.data = {playNavigationEndpoint:{watchEndpoint:{watchEndpointMusicSupportedConfigs:{
    watchEndpointMusicConfig:{musicVideoType:'MUSIC_VIDEO_TYPE_OMV'}
  }}}};
  check('Rich result appears immediately', !collapsed());
  await wait(250);
  check('Rich result keeps the video play treatment', play.hasAttribute('data-ytm-video-play-button'));
  contents.replaceChildren();
  check('Removing the last result collapses the list immediately', collapsed());
  check('No search errors', !errors.length);
}

async function checkControls() {
  const {doc, $, errors} = await fixture('../', ['ui-tweaks']);
  const play = 'ytmusic-play-button-renderer';
  const label = '[data-ytm-chip-label]';
  doc.body.innerHTML = `
    <ytmusic-browse-response id="browse-page"><ytmusic-section-list-renderer>
      <div id="header"><ytmusic-chip-cloud-renderer chip-type="DEFAULT">
        <${chip}><a class="${chip}" role="tab"><yt-formatted-string class="text"></yt-formatted-string></a></${chip}>
      </ytmusic-chip-cloud-renderer></div>
    </ytmusic-section-list-renderer></ytmusic-browse-response>
    <ytmusic-queue-header-renderer><div id="buttons">
      <${chip}><a role="button"></a></${chip}>
    </div></ytmusic-queue-header-renderer>
    <ytmusic-item-thumbnail-overlay-renderer><${play} id="play-button"
      class="ytmusic-item-thumbnail-overlay-renderer"></${play}></ytmusic-item-thumbnail-overlay-renderer>`;
  $(chip).wrappedJSObject = { data: {text:{runs:[{text:'Pod'},{text:'casts'}]}} };
  const config = {musicVideoType: 'MUSIC_VIDEO_TYPE_OMV'};
  $(play).data = {playNavigationEndpoint:{watchEndpoint:{
    watchEndpointMusicSupportedConfigs:{watchEndpointMusicConfig: config}
  }}};
  await wait(10);
  check('Firefox-style wrapper · blank label repaired', $(label)?.textContent === 'Podcasts');
  check('Video endpoint recognised', $(play).hasAttribute('data-ytm-video-play-button'));
  config.musicVideoType = 'MUSIC_VIDEO_TYPE_ATV';
  $(play).setAttribute('state', 'paused');
  const queue = $('#buttons ' + chip);
  queue.data = {text:{simpleText:'Save'}, icon:{iconType:'ADD'}};
  queue.getMusicIconFromType = () => 'test:add';
  $('yt-formatted-string').textContent = 'Native';
  await wait(450);
  check('Native label takes over without duplication', !$('#header ' + label));
  check('Late queue data · label and icon', $('#buttons ' + label)?.textContent === 'Save' &&
    $('[data-ytm-chip-icon]')?.getAttribute('icon') === 'test:add');
  check('Recycled play button loses video flag', !$(play).hasAttribute('data-ytm-video-play-button'));
  $('yt-formatted-string').firstChild.data = '';
  queue.querySelector('a').innerHTML = '<yt-icon></yt-icon>Save';
  await wait(10);
  check('Character-data updates stay local to chips', $('#header ' + label)?.textContent === 'Podcasts');
  check('Native queue controls replace both fallbacks', !$('#buttons ' + label) && !$('[data-ytm-chip-icon]'));
  check('No control errors', !errors.length);
}

async function checkArtwork() {
  const {doc, win, $, errors} = await fixture('../', ['ui-tweaks']);
  const fallback = '[data-ytm-artwork-fallback]';
  // Simulate the CDN locally. No requests leave the fixture.
  const requests = [];
  const imageSrc = Object.getOwnPropertyDescriptor(win.HTMLImageElement.prototype, 'src');
  const svg = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48"/></svg>');
  Object.defineProperty(win.HTMLImageElement.prototype, 'src', {
    ...imageSrc,
    set(url) {
      if (!this.matches(fallback)) return imageSrc.set.call(this, url);
      requests.push(url);
      this.setAttribute('src', svg);
      this.dataset.requested = url;
      if (url.endsWith('fail')) this.dispatchEvent(new win.Event('error'));
    }
  });
  function add(id, type, width = 48) {
    const row = doc.createElement('ytmusic-' + type);
    row.id = id;
    row.innerHTML = `<div class="${type === 'two-row-item-renderer' ? 'image-wrapper' : 'left-items'} ${row.localName}">
      <yt-img-shadow class="thumbnail"></yt-img-shadow>
    </div><a href="#song">Song</a>`;
    row.data = {thumbnail:{thumbnails:[{width,url:'https://example.invalid/' + id}]}};
    doc.body.append(row);
    return row;
  }
  const big = add('big','two-row-item-renderer');
  const compact = add('small','responsive-list-item-renderer');
  add('queue','player-queue-item');
  add('hidden','multi-row-list-item-renderer').hidden = true;
  add('disabled','responsive-list-item-renderer').setAttribute('unplayable','');
  add('ready','two-row-item-renderer').querySelector('yt-img-shadow').setAttribute('loaded','');
  add('removed','player-queue-item');
  const width = 48 * win.devicePixelRatio;
  big.data.thumbnail.thumbnails = [{width:width*3,url:'https://example.invalid/large'},
    {width:width/2,url:'https://example.invalid/tiny'}, {width,url:'https://example.invalid/fail'}];
  await wait(120);
  $('#removed').remove();
  check('No premature image requests', !requests.length);
  await wait(950);
  check('Small and large covers repaired', !!$('#small ' + fallback) && !!$('#big ' + fallback));
  check('Queue image stays uncropped', $('#queue ' + fallback)?.style.objectFit === 'contain');
  check('Best fit, then one alternate on error', requests.includes('https://example.invalid/fail') &&
    $('#big ' + fallback)?.dataset.requested.endsWith('/large'));
  check('Hidden, detached, unplayable and healthy covers skipped', requests.length === 4);
  compact.data.thumbnail.thumbnails[0].url = 'https://example.invalid/reused';
  compact.querySelector('a').setAttribute('href','#next');
  $('#queue yt-img-shadow').setAttribute('loaded','');
  await wait(20);
  check('Removed stale image when recycling a row', !$('#small ' + fallback));
  check('Native image takes over', !$('#queue ' + fallback));
  await wait(900);
  check('Reused row gets correct art', $('#small ' + fallback)?.dataset.requested.endsWith('/reused'));
  big.hidden = true;
  await wait(100);
  check('Out-of-view fallback released', !$('#big ' + fallback));
  big.hidden = false;
  await wait(200);
  check('Returning to a repaired cover reuses its working URL', $('#big ' + fallback)?.dataset.requested.endsWith('/large') &&
    requests.filter(url => url.endsWith('/fail')).length === 1);
  check('No image handling errors', !errors.length);
}

async function run() {
  for (const scripts of [['ui-tweaks'],['light-mode'],['ui-tweaks','light-mode'],['light-mode','ui-tweaks']]) {
    await checkPalette(scripts);
  }
  await checkSearch();
  await checkControls();
  await checkArtwork();
  check('Unrelated offscreen mutations ignored', await benchmark('../', true) === 0);
  check('Mixed updates only trigger play-state work', await benchmark('../', false) === 30);
  frame.hidden = true;
  statusLine.className = failures ? 'fail' : 'pass';
  statusLine.textContent = (count - failures) + '/' + count + ' checks passed';
}

run().catch(error => {
  statusLine.textContent = 'Stopped · ' + error.message;
  results.append(error.stack);
});
