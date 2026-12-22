// ==UserScript==
// @name         YouTube Music UI Tweaks
// @namespace    https://music.youtube.com/
// @version      1.3.1
// @description  Shared layout, artwork dimming, and menu interaction tweaks for YouTube Music.
// @match        https://music.youtube.com/*
// @run-at       document-start
// @noframes
// @grant        GM_addStyle
// ==/UserScript==

(() => {
  'use strict';

  GM_addStyle(`
    img[data-ytm-artwork-fallback] {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      pointer-events: none;
    }

    :is(.image-wrapper, .left-items):has(> img[data-ytm-artwork-fallback]) {
      & > :is(ytmusic-thumbnail-renderer.image, ytmusic-thumbnail-renderer.thumbnail, yt-img-shadow.thumbnail),
      & > .thumbnail-wrapper > ytmusic-thumbnail-renderer.thumbnail {
        visibility: hidden;
      }
    }

    .left-items > img[data-ytm-artwork-fallback] {
      border-radius: var(--ytm-radius-compact, 2px);
    }

    [has-circle-cropped-thumbnail] :is(.image-wrapper, .left-items) > img[data-ytm-artwork-fallback],
    :is(.image-wrapper, .left-items):has(
      > ytmusic-thumbnail-renderer[thumbnail-crop="MUSIC_THUMBNAIL_CROP_CIRCLE"],
      > .thumbnail-wrapper > ytmusic-thumbnail-renderer[thumbnail-crop="MUSIC_THUMBNAIL_CROP_CIRCLE"]
    ) > img[data-ytm-artwork-fallback] {
      border-radius: 50%;
    }

    ytmusic-responsive-list-item-renderer[unplayable] .left-items > img[data-ytm-artwork-fallback] {
      visibility: hidden;
    }

    @media (forced-colors: none) {
      html:root:root {
        --ytm-radius-compact: 4px;
        --ytm-radius-medium: 8px;
        --ytm-radius-menu: 2px;
        --ytm-radius-popup: 14px;
        --ytm-radius-pill: 24px;
        --ytm-thumbnail-scrim: rgb(0 0 0 / 50%);
        --ytm-menu-hover: var(--ytmusic-search-suggestion-focus-active-background, rgb(255 255 255 / 10%));
      }

      @media (prefers-reduced-motion: no-preference) {
        html:root ytmusic-app tp-yt-app-drawer[persistent] #guide-wrapper.ytmusic-app {
          transition: background-color .2s, border-color .2s;
        }

        html:root ytmusic-search-page ytmusic-tabs {
          transition: background-color .2s;
        }
      }

      html:root ytmusic-guide-entry-renderer tp-yt-paper-item.ytmusic-guide-entry-renderer {
        border-radius: var(--ytm-radius-medium);

        &::before {
          border-radius: inherit;
        }
      }

      /* The inner field already has a border in both search states. */
      html:root ytmusic-search-box:not([is-mobile-view]):is([opened], [has-query]) {
        border-width: 0;
      }

      html:root ytmusic-search-box .search-container.ytmusic-search-box > .search-box.ytmusic-search-box {
        border-radius: var(--ytm-radius-pill);
      }

      html:root ytmusic-search-box .search-container.ytmusic-search-box {
        overflow: visible;
      }

      html:root ytmusic-search-box #suggestion-list.ytmusic-search-box {
        margin-block-start: 8px;
        border-radius: var(--ytm-radius-popup);
      }

      /* An empty suggestion section can still contain Polymer templates.
         Collapse the panel itself so its padding, gap and shadow go away too. */
      html:root ytmusic-search-box:not([is-mobile-view]) #suggestion-list:not(:has(
        :is(ytmusic-search-suggestion, ytmusic-search-suggestion-renderer,
          ytmusic-responsive-list-item-renderer, ytmusic-two-row-item-renderer, ytmusic-message-renderer,
          [role="option"], [role="listitem"], [role="status"]:not(:empty), [role="alert"]:not(:empty),
          a[href]):not([hidden], [hidden] *, [aria-hidden="true"], [aria-hidden="true"] *)
      )) {
        display: none;
      }

      html:root :is(
        ytmusic-guide-section-renderer #buttons,
        ytmusic-guide-signin-promo-renderer #sign-in-button,
        ytmusic-add-to-playlist-renderer #actions
      ) :is(button, a, tp-yt-paper-button):not(:disabled, [disabled], [aria-disabled="true"]) {
        border-radius: var(--ytm-radius-pill);
      }

      html:root ytmusic-guide-section-renderer #buttons
        :is(button, a.ytSpecButtonShapeNextHost, a.yt-spec-button-shape-next, tp-yt-paper-button) {
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin-inline: 0;
        padding-inline: 7px 17px;
        text-align: center;

        & > :is(.ytSpecButtonShapeNextIcon, .yt-spec-button-shape-next__icon, yt-icon, yt-formatted-string) {
          margin-inline: 0;
        }
      }

      html:root ytmusic-immersive-header-renderer ytmusic-menu-renderer {
        & :is(#button-shape button, #button.ytmusic-menu-renderer) {
          &:hover:not(:disabled, [disabled], [aria-disabled="true"]) {
            border-radius: 50%;
          }
        }
      }

      html:root :is(
        ytmusic-carousel-shelf-basic-header-renderer #more-content-button,
        ytmusic-shelf-renderer #bottom-button,
        .ytmusicGridCarouselShelfHeaderTrailingButton,
        ytmusic-app .ytSectionHeaderViewModelTrailingActionsContainer > yt-flexible-actions-view-model,
        ytmusic-card-shelf-renderer .actions-container ytmusic-toggle-button-renderer
      ) :is(button, a, tp-yt-paper-button):not(:disabled, [disabled], [aria-disabled="true"]),
      html:root ytmusic-shelf-renderer .more-button.ytmusic-shelf-renderer
        :is(button, a.ytSpecButtonShapeNextHost, tp-yt-paper-button):not(:disabled, [disabled], [aria-disabled="true"]),
      html:root :is(ytmusic-carousel-shelf-renderer, ytmusic-immersive-carousel-shelf-renderer)
        :is(#previous-items-button, #next-items-button),
      html:root .ytmusicGridCarouselShelfSectionHeader .ytmusicGridCarouselShelfChevronButton button[aria-label],
      html:root .ytSectionHeaderViewModelChevron button {
        border-radius: var(--ytm-radius-pill);
      }

      ytmusic-chip-cloud-chip-renderer a:has(> [data-ytm-chip-label]) > yt-formatted-string.text {
        display: none;
      }

      ytmusic-chip-cloud-chip-renderer[chip-style="STYLE_ICON_SECOND"] [data-ytm-chip-icon] {
        order: 1;
      }

      /* Stock Music is dark even when the system is light. Light Mode
         overrides these defaults with an extra :root in either install order. */
      html:root :is(
        ytmusic-search-page,
        #browse-page ytmusic-section-list-renderer #header ytmusic-chip-cloud-renderer[chip-type="DEFAULT"]
      ) ytmusic-chip-cloud-chip-renderer a.ytmusic-chip-cloud-chip-renderer {
        height: 36px;
        min-width: 36px;
        border: 0;
        border-radius: var(--ytm-radius-medium);
        --ytm-filter-base: var(--ytmusic-background, #030303);
        --ytm-filter-fill: color-mix(in srgb, var(--ytmusic-color-white1, #fff) 10%, var(--ytm-filter-base));
        --yt-endpoint-color: currentColor;
        --yt-endpoint-hover-color: currentColor;
        --yt-endpoint-visited-color: currentColor;
        --icon-color: currentColor;
        --iron-icon-fill-color: currentColor;
        background-color: var(--ytm-filter-fill);
        color: var(--ytmusic-color-white1, #fff);

        &:is(:hover, :focus-visible) {
          background-color: color-mix(in srgb, var(--ytmusic-color-white1, #fff) 12%, var(--ytm-filter-fill));
        }

        & > yt-icon {
          color: inherit;
        }
      }

      html:root #browse-page ytmusic-section-list-renderer #header ytmusic-chip-cloud-renderer[chip-type="DEFAULT"]
        ytmusic-chip-cloud-chip-renderer a.ytmusic-chip-cloud-chip-renderer {
        --ytm-filter-base: transparent;
      }

      html:root :is(
        ytmusic-search-page,
        #browse-page ytmusic-section-list-renderer #header ytmusic-chip-cloud-renderer[chip-type="DEFAULT"]
      ) :is(
        ytmusic-chip-cloud-chip-renderer a.ytmusic-chip-cloud-chip-renderer[aria-selected="true"],
        ytmusic-chip-cloud-chip-renderer a.ytmusic-chip-cloud-chip-renderer[role="button"]:has(> yt-icon):not(:has(> .text)),
        ytmusic-chip-cloud-chip-renderer:is([is-selected], [selected], .iron-selected, [data-ytm-clear-filter])
          a.ytmusic-chip-cloud-chip-renderer
      ) {
        --ytm-filter-fill: var(--ytmusic-color-white1, #fff);
        color: var(--ytmusic-color-black4, #030303);

        &:is(:hover, :focus-visible) {
          background-color: color-mix(in srgb, var(--ytmusic-color-black4, #030303) 12%, var(--ytm-filter-fill));
        }
      }

      html:root ytmusic-browse-response[has-background] .immersive-background.ytmusic-browse-response {
        opacity: .22;
      }

      html:root ytmusic-player-page:not([player-fullscreened]) .background-thumbnail.ytmusic-player-page {
        opacity: .24;
      }

      html:root ytmusic-player-page:not([is-mobile-web]) #tab-renderer.ytmusic-player-page
        > :is(.ytmusic-tab-renderer:has(> ytmusic-player-queue#queue),
          ytmusic-section-list-renderer.ytmusic-tab-renderer):not([hidden]) {
        box-sizing: border-box;
        padding-inline-end: calc(var(--ytmusic-scrollbar-width, 8px) + 4px);
      }

      html:root ytmusic-carousel-shelf-renderer
        :is(ytmusic-responsive-list-item-renderer, ytmusic-multi-row-list-item-renderer) {
        border-radius: var(--ytm-radius-compact);
      }

      html:root ytmusic-player-bar:not([is-mobile-web], [player-fullscreened]) #right-controls.ytmusic-player-bar {
        margin-inline: 0 16px;
      }

      html:root ytmusic-player-bar:not([player-fullscreened])
        yt-icon-button.ytmusic-player-bar:hover:not([disabled], [aria-disabled="true"], :has(> button:disabled)) {
        border-radius: 50%;
      }

      html:root ytmusic-player-bar[player-fullscreened] .play-pause-button.ytmusic-player-bar {
        display: grid;
        place-items: center;
        padding: 0;
        border-radius: 50%;

        & > button.yt-icon-button {
          display: grid;
          place-items: center;
        }

        &:hover:not([disabled], [aria-disabled="true"], :has(> button:disabled)) {
          background-color: rgb(255 255 255 / 20%);
        }
      }

      html:root ytmusic-player-bar #hover-time-info.ytmusic-player-bar {
        border-radius: var(--ytm-radius-compact);
        font-weight: 500;
        white-space: nowrap;
      }

      html:root ytmusic-player[player-page-open]:not([player-ui-state=FULLSCREEN])
        #song-image #thumbnail.ytmusic-player {
        border-radius: var(--ytm-radius-medium);
        overflow: hidden;
      }

      html:root ytmusic-player[player-page-open]
        :is(#song-video, .song-media-controls).ytmusic-player {
        border-radius: inherit;
      }

      html:root ytmusic-player[player-page-open]:not(
        [player-ui-state=FULLSCREEN], [player-fullscreened] *, :fullscreen, :fullscreen *
      ):is(
        [video-mode]:not([has-av-switcher]), [has-av-switcher][playback-mode=OMV_PREFERRED]
      ) {
        border-radius: var(--ytm-radius-medium);
        overflow: hidden;
      }

      html:root ytmusic-player:is([player-ui-state=FULLSCREEN], [player-fullscreened] *, :fullscreen, :fullscreen *) {
        border-radius: 0;
      }

      html:root ytmusic-player[player-ui-state=MINIPLAYER] .song-media-controls.ytmusic-player {
        background: linear-gradient(rgb(0 0 0 / 60%), transparent 50%);
      }

      html:root ytmusic-two-row-item-renderer:not([has-circle-cropped-thumbnail])
        .image-wrapper.ytmusic-two-row-item-renderer {
        border-radius: var(--ytm-radius-medium);
        overflow: hidden;

        & > ytmusic-thumbnail-renderer.image:not([thumbnail-crop=MUSIC_THUMBNAIL_CROP_CIRCLE]) {
          border-radius: inherit;
        }
      }

      html:root :is(ytmusic-responsive-list-item-renderer, ytmusic-multi-row-list-item-renderer):not([has-circle-cropped-thumbnail])
        :is(.left-items, .thumbnail-wrapper):not(:has([thumbnail-crop=MUSIC_THUMBNAIL_CROP_CIRCLE]))
        > :is(ytmusic-thumbnail-renderer.thumbnail, ytmusic-item-thumbnail-overlay-renderer.thumbnail-overlay) {
        border-radius: var(--ytm-radius-compact);
        overflow: hidden;
      }

      html:root ytmusic-player-queue-item,
      html:root ytmusic-player-queue-item .left-items.ytmusic-player-queue-item,
      html:root ytmusic-player-bar .image.ytmusic-player-bar {
        border-radius: var(--ytm-radius-compact);
      }

      html:root ytmusic-player-queue-item .left-items.ytmusic-player-queue-item > .thumbnail.ytmusic-player-queue-item {
        border-radius: inherit;
      }

      html:root :is(ytmusic-responsive-list-item-renderer, ytmusic-multi-row-list-item-renderer,
        ytmusic-player-queue-item, ytmusic-card-shelf-renderer) .thumbnail-overlay > ytmusic-background-overlay-renderer {
        background: var(--ytm-thumbnail-scrim);
      }

      @media (hover: hover) {
        html:root ytmusic-player:is(
          [video-mode]:not([has-av-switcher]), [has-av-switcher][playback-mode=OMV_PREFERRED]
        ):not([is-mobile-web], :hover, :focus-within, [focus-within]) .ytp-large-play-button,
        html:root ytmusic-item-thumbnail-overlay-renderer:not(
          [is-mobile-web], :hover, :focus-within, [focus-within], ytmusic-two-row-item-renderer *,
          :is(
            ytmusic-responsive-list-item-renderer, ytmusic-multi-row-list-item-renderer, ytmusic-player-queue-item
          ):is(:hover, :focus-within, [focus-within]) *
        ) > #content.ytmusic-item-thumbnail-overlay-renderer
          > ytmusic-play-button-renderer#play-button[data-ytm-video-play-button]:not([state=playing], [state=loading]) {
          opacity: 0;
          pointer-events: none;
        }

        html:root ytmusic-two-row-item-renderer ytmusic-item-thumbnail-overlay-renderer:not([is-mobile-web]) {
          /* Returning focus to the menu button should not reveal Play. */
          &:not(:hover, :has(> #content > #play-button:focus-visible, > #content > #play-button :focus-visible)) {
            & > #content.ytmusic-item-thumbnail-overlay-renderer
              > ytmusic-play-button-renderer#play-button:not([state=playing], [state=loading]) {
              opacity: 0;
              pointer-events: none;
            }
          }

          &:has(> #content > #play-button:focus-visible, > #content > #play-button :focus-visible) {
            & > #background.ytmusic-item-thumbnail-overlay-renderer,
            & > #content.ytmusic-item-thumbnail-overlay-renderer > ytmusic-play-button-renderer#play-button {
              opacity: 1;
            }
          }
        }
      }

      html:root ytmusic-multi-page-menu-renderer {
        box-sizing: border-box;
        border: 1px solid var(--ytm-menu-border, var(--ytmusic-search-bar-border-bauhaus, var(--ytmusic-divider)));
        border-radius: var(--ytm-radius-pill);
        overflow: auto;
      }

      /* The dropdown scrolls the slotted content, which clips a shadow drawn by its child. */
      html:root tp-yt-iron-dropdown [slot="dropdown-content"]:has(ytmusic-multi-page-menu-renderer) {
        border-radius: var(--ytm-radius-pill);
        box-shadow: var(--ytm-elevation, 0 4px 32px rgb(0 0 0 / 10%));

        & ytmusic-multi-page-menu-renderer {
          box-shadow: none;
        }
      }

      /* Keep the border on the scroll viewport so the edges stay visible while scrolling. */
      html:root ytmusic-menu-popup-renderer,
      html:root ytmusic-playback-rate-popup-renderer,
      html:root tp-yt-iron-dropdown [slot="dropdown-content"]:has(
        > :is(ytmusic-menu-popup-renderer, ytmusic-playback-rate-popup-renderer)
      ) {
        box-sizing: border-box;
        background-color: var(--ytmusic-menu-popup-background);
        border: 1px solid var(--ytm-menu-border, var(--ytmusic-divider));
        border-radius: var(--ytm-radius-menu);
        overflow: auto;
        scrollbar-color: var(--ytm-outline, var(--ytmusic-icon-inactive, #777)) transparent;

        & > :is(ytmusic-menu-popup-renderer, ytmusic-playback-rate-popup-renderer),
        & > tp-yt-paper-listbox:is(.ytmusic-menu-popup-renderer, .ytmusic-playback-rate-popup-renderer) {
          border-width: 0;
        }
      }

      html:root ytmusic-multi-select-menu-renderer #container.ytmusic-multi-select-menu-renderer,
      html:root yt-dropdown-menu #menu.yt-dropdown-menu,
      html:root tp-yt-paper-listbox.yt-dropdown-menu {
        border-radius: var(--ytm-radius-menu);
        overflow: auto;
      }

      html:root yt-dropdown-menu {
        --paper-menu-button-content-border-radius: var(--ytm-radius-menu);
      }

      html:root ytmusic-popup-container :is(tp-yt-paper-dialog, ytmusic-dialog):not(
        [fullscreen], :fullscreen, :has(ytmusic-upsell-dialog-renderer)
      ) {
        border-radius: var(--ytm-radius-popup);
      }

      html:root ytmusic-app :is(a, button, [tabindex]):focus-visible,
      html:root ytmusic-search-box:focus-within .search-box.ytmusic-search-box {
        outline-offset: -2px;
      }

      /* Opening a menu with the pointer can focus its first item. Keep that
         focus invisible until the user navigates with the keyboard. */
      html:root :is(ytmusic-menu-popup-renderer, ytmusic-multi-select-menu-renderer, ytmusic-playback-rate-popup-renderer) {
        --ytmusic-menu-item-focus-background-color: transparent;
        --paper-item-focused-background-color: transparent;
        --paper-item-focused-before-opacity: 0;

        & #items > :is(
          ytmusic-menu-navigation-item-renderer,
          ytmusic-menu-service-item-renderer,
          ytmusic-toggle-menu-service-item-renderer,
          ytmusic-multi-select-menu-item-renderer
        ):not([is-disabled], [disabled], [aria-disabled="true"], [is-request-in-progress]) {
          &:focus-within:not(:hover, :focus-visible, :has(:focus-visible)) {
            background-color: transparent;
          }
        }
      }

      html:root ytmusic-menu-popup-renderer #items.ytmusic-menu-popup-renderer
        > ytmusic-menu-service-item-download-renderer.ytmusic-menu-popup-renderer:hover {
        background-color: transparent;
      }

      html:root :is(
        ytmusic-menu-popup-renderer #items > :is(
          ytmusic-menu-navigation-item-renderer, ytmusic-menu-service-item-renderer,
          ytmusic-toggle-menu-service-item-renderer, [role="menuitem"]
        ),
        ytmusic-menu-popup-renderer #items > ytmusic-menu-service-item-download-renderer > tp-yt-paper-item,
        ytmusic-multi-select-menu-renderer #items > ytmusic-multi-select-menu-item-renderer,
        ytmusic-playback-rate-popup-renderer tp-yt-paper-item.ytmusic-playback-rate-popup-renderer,
        ytmusic-multi-page-menu-renderer :is(
          #items.yt-multi-page-menu-section-renderer > .yt-multi-page-menu-section-renderer:not(ytd-message-renderer),
          ytd-compact-link-renderer, ytd-account-item-renderer
        ):not([compact-link-style=compact-link-style-type-disclaimer]),
        tp-yt-paper-listbox.yt-dropdown-menu tp-yt-paper-item:not(.iron-selected *),
        ytmusic-dropdown-item-renderer,
        tp-yt-paper-item.yt-options-renderer,
        ytmusic-add-to-playlist-renderer ytmusic-playlist-add-to-option-renderer
      ):not([is-disabled], [disabled], [aria-disabled="true"], [is-request-in-progress]):is(
        :hover, :focus-visible:not(.no-focus-outline *), :has(:focus-visible:not(.no-focus-outline *))
      ) {
        --paper-item-focused-before-opacity: 0;
        background-color: var(--ytm-menu-hover);
      }
    }
  `);

  const chipTag = 'ytmusic-chip-cloud-chip-renderer';
  const homeChip = 'ytmusic-browse-response ytmusic-section-list-renderer #header';
  const queueChip = 'ytmusic-queue-header-renderer #buttons';
  const playTag = 'ytmusic-play-button-renderer';
  const videoTypes = new Set(['MUSIC_VIDEO_TYPE_OMV', 'MUSIC_VIDEO_TYPE_UGC']);
  const artworkItem = [
    'ytmusic-two-row-item-renderer', 'ytmusic-responsive-list-item-renderer',
    'ytmusic-multi-row-list-item-renderer', 'ytmusic-player-queue-item'
  ].join(', ');
  const nativeThumbnail = ':scope > ytmusic-thumbnail-renderer:is(.image, .thumbnail), ' +
    ':scope > .thumbnail-wrapper > ytmusic-thumbnail-renderer.thumbnail';
  const artworkDelay = 800;
  const artwork = new WeakMap();
  const recovered = new WeakMap();

  // Firefox may expose page-owned renderer properties through an Xray wrapper.
  const renderer = element => element?.wrappedJSObject ?? element;

  // Find the smallest adequate image, or the largest available. Never sort the
  // site's array. A failed CDN URL can be skipped for one alternate attempt.
  function artworkSource(thumbnails, width, skip) {
    let adequate, largest;
    for (const entry of thumbnails) {
      if (!entry || entry.url === skip || !/^(https:)?\/\//i.test(entry.url)) continue;
      const size = entry.width ?? 0;
      if (size >= width && (!adequate || size < adequate.width)) adequate = entry;
      if (!largest || size > (largest.width ?? 0)) largest = entry;
    }
    return (adequate ?? largest)?.url;
  }

  function resetArtwork(state) {
    clearTimeout(state.timer);
    state.timer = null;
    if (state.image) {
      state.image.onload = state.image.onerror = null;
      state.image.remove();
      state.image = null;
    }
  }

  function nativeReady(wrapper, state) {
    const host = wrapper.querySelector(nativeThumbnail)?.querySelector('yt-img-shadow') ??
      wrapper.querySelector(':scope > yt-img-shadow.thumbnail');
    const img = (host?.shadowRoot ?? host)?.querySelector('img');
    // "loaded" and the actual image load can arrive in either order.
    if (state.native !== img) {
      state.native?.removeEventListener('load', state.refresh);
      img?.addEventListener('load', state.refresh);
      state.native = img;
    }
    return host?.hasAttribute('loaded') && (!img || img.naturalWidth > 1);
  }

  function readArtwork(wrapper, state) {
    const item = renderer(state.item).data;
    const data = item?.thumbnailRenderer?.musicThumbnailRenderer ?? item?.thumbnail?.musicThumbnailRenderer ??
      renderer(wrapper.querySelector(nativeThumbnail))?.data;
    const thumbnail = data?.thumbnail ?? item?.thumbnail ?? renderer(wrapper.querySelector('yt-img-shadow'))?.thumbnail;
    const width = (state.width || wrapper.clientWidth) * window.devicePixelRatio;
    return {
      thumbnails: Array.isArray(thumbnail?.thumbnails) ? thumbnail.thumbnails : [],
      width,
      contain: data?.thumbnailScale === 'MUSIC_THUMBNAIL_SCALE_ASPECT_FIT' ||
        state.item.localName === 'ytmusic-player-queue-item'
    };
  }

  function loadArtwork(wrapper, state, info, source = artworkSource(info.thumbnails, info.width), retry = true) {
    if (!source) return;
    const image = document.createElement('img');
    image.setAttribute('data-ytm-artwork-fallback', '');
    image.alt = '';
    image.draggable = false;
    image.decoding = 'async';
    if (info.contain) image.style.objectFit = 'contain';
    state.image = image;
    state.source = source;
    image.onload = () => {
      if (state.image !== image || !wrapper.isConnected) return;
      // A virtual row may have changed songs while the request was in flight.
      if (nativeReady(wrapper, state) || !readArtwork(wrapper, state).thumbnails.some(t => t?.url === source)) {
        resetArtwork(state);
        state.refresh();
        return;
      }
      recovered.set(wrapper, source);
      wrapper.prepend(image);
    };
    image.onerror = () => {
      if (state.image !== image) return;
      state.image = null;
      if (retry && wrapper.isConnected) {
        const alternative = artworkSource(info.thumbnails, info.width, source);
        if (alternative) loadArtwork(wrapper, state, info, alternative, false);
      }
    };
    image.src = source;
  }

  function refreshArtwork(wrapper, state, recover = false) {
    if (!wrapper.isConnected || state.item.hasAttribute('unplayable') || nativeReady(wrapper, state)) {
      if (state.timer || state.image) {
        state.observer.observe(state.item, { attributeFilter: ['unplayable'] });
        resetArtwork(state);
      }
      return;
    }
    if (state.image) {
      if (readArtwork(wrapper, state).thumbnails.some(t => t?.url === state.source) &&
          (!state.image.complete || state.image.parentElement === wrapper)) return;
      resetArtwork(state);
    }
    // Healthy images and short visits never need renderer data or a layout read.
    if (state.timer) return;
    // A link change signals row reuse. Only missing covers need this extra watch.
    state.observer.observe(state.item, { attributeFilter: ['unplayable', 'href'], subtree: true });
    const cached = recovered.get(wrapper);
    if (cached && !recover) {
      recovered.delete(wrapper);
      const info = readArtwork(wrapper, state);
      if (info.thumbnails.some(t => t?.url === cached)) {
        loadArtwork(wrapper, state, info, cached);
        return;
      }
    }
    if (recover) {
      loadArtwork(wrapper, state, readArtwork(wrapper, state));
    } else {
      state.timer = setTimeout(() => {
        state.timer = null;
        refreshArtwork(wrapper, state, true);
      }, artworkDelay);
    }
  }

  function pauseArtwork(wrapper) {
    const state = artwork.get(wrapper);
    if (!state) return;
    state.observer.disconnect();
    state.native?.removeEventListener('load', state.refresh);
    resetArtwork(state);
    artwork.delete(wrapper);
  }

  // Allocate observers and listeners only for the visible part of a shelf.
  const visibility = new IntersectionObserver(entries => {
    for (const { target: wrapper, isIntersecting, boundingClientRect } of entries) {
      if (!isIntersecting || !wrapper.isConnected) {
        pauseArtwork(wrapper);
        continue;
      }
      const item = wrapper.closest(artworkItem);
      if (!item || artwork.has(wrapper)) continue;
      const state = { item, width: boundingClientRect.width, timer: null, image: null };
      state.refresh = () => refreshArtwork(wrapper, state);
      state.observer = new MutationObserver(state.refresh);
      artwork.set(wrapper, state);
      state.observer.observe(wrapper, {
        childList: true, subtree: true, attributeFilter: ['src', 'loaded', 'srcset']
      });
      state.observer.observe(item, { attributeFilter: ['unplayable'] });
      state.refresh();
    }
  });

  function watchArtwork(wrapper) {
    const item = wrapper.closest(artworkItem);
    const state = artwork.get(wrapper);
    if (state && state.item !== item) {
      visibility.unobserve(wrapper);
      pauseArtwork(wrapper);
    }
    if (item) visibility.observe(wrapper);
  }

  function updateChip(chip) {
    const host = renderer(chip);
    const data = host.data;
    const isSearchChip = !!chip.closest('ytmusic-search-page');
    const isQueueChip = !!chip.closest(queueChip);
    chip.toggleAttribute('data-ytm-clear-filter', isSearchChip && data?.icon?.iconType === 'CLOSE');

    const fallback = chip.querySelector('[data-ytm-chip-label]');
    const fallbackIcon = chip.querySelector('[data-ytm-chip-icon]');
    if (isSearchChip) {
      fallback?.remove();
      fallbackIcon?.remove();
      return;
    }

    const anchor = chip.querySelector(isQueueChip ? 'a[role="button"]' : 'a[role="tab"]');
    if (!anchor) return;

    // The queue header can create its action before its icon and label are stamped.
    const iconType = data?.icon?.iconType;
    const icon = isQueueChip && iconType && !anchor.querySelector(':scope > yt-icon:not([data-ytm-chip-icon])')
      ? host.getMusicIconFromType?.(iconType)
      : null;
    if (!icon) {
      fallbackIcon?.remove();
    } else if (fallbackIcon) {
      if (fallbackIcon.getAttribute('icon') !== icon) fallbackIcon.setAttribute('icon', icon);
    } else {
      const displayIcon = document.createElement('yt-icon');
      displayIcon.className = 'ytmusic-chip-cloud-chip-renderer';
      displayIcon.setAttribute('data-ytm-chip-icon', '');
      displayIcon.setAttribute('icon', icon);
      displayIcon.setAttribute('aria-hidden', 'true');
      anchor.prepend(displayIcon);
    }

    const hasNativeLabel = Array.from(anchor.childNodes).some(node =>
      node !== fallback && (node.nodeType === Node.TEXT_NODE ||
        (node.nodeType === Node.ELEMENT_NODE && node.localName !== 'yt-icon')) && node.textContent.trim()
    );
    const text = data?.text;
    const label = (text?.simpleText ?? text?.runs?.map(run => run.text).join('') ?? '').trim();
    if (hasNativeLabel || !label) {
      fallback?.remove();
      return;
    }

    if (fallback) {
      if (fallback.textContent !== label) fallback.textContent = label;
      return;
    }

    const displayLabel = document.createElement('span');
    displayLabel.className = 'text ytmusic-chip-cloud-chip-renderer';
    displayLabel.setAttribute('data-ytm-chip-label', '');
    displayLabel.textContent = label;
    anchor.append(displayLabel);
  }

  function markVideoPlayButton(button) {
    // The play endpoint identifies videos even when their artwork is cropped square.
    const endpoint = renderer(button).data?.playNavigationEndpoint;
    const type = endpoint?.watchEndpoint?.watchEndpointMusicSupportedConfigs?.watchEndpointMusicConfig?.musicVideoType;
    button.toggleAttribute('data-ytm-video-play-button', videoTypes.has(type));
  }

  // One observer can watch all compact play buttons. MutationObserver keeps
  // weak references to its targets. Large tiles are handled entirely in CSS.
  const playChanges = new MutationObserver(records => {
    const buttons = new Set();
    for (const { target } of records) {
      const button = target.localName === playTag ? target : target.closest(playTag);
      if (button?.isConnected) buttons.add(button);
    }
    buttons.forEach(markVideoPlayButton);
  });

  function watchPlayButton(button) {
    if (button.id !== 'play-button' || button.closest('ytmusic-two-row-item-renderer') ||
        !button.closest('ytmusic-item-thumbnail-overlay-renderer')) return;
    markVideoPlayButton(button);
    playChanges.observe(button, {
      childList: true, subtree: true, attributeFilter: ['state', 'aria-label', 'href']
    });
  }

  // Watch character data only on chips. Changes to lyrics, play counts and
  // the player clock no longer trigger a scan of the surrounding song row.
  const chips = new WeakMap();
  function watchChip(chip) {
    const previous = chips.get(chip);
    if (!chip.isConnected || !chip.closest(`${homeChip}, ${queueChip}, ytmusic-search-page`)) {
      previous?.observer.disconnect();
      clearTimeout(previous?.timer);
      chips.delete(chip);
      return;
    }
    updateChip(chip);
    if (previous) return;
    const refresh = () => updateChip(chip);
    const observer = new MutationObserver(refresh);
    observer.observe(chip, {
      childList: true, characterData: true, subtree: true,
      attributeFilter: ['aria-selected', 'aria-label', 'chip-style', 'role', 'href']
    });
    // Polymer can supply data without changing the DOM on first playback.
    const timer = renderer(chip).data?.text ? null : setTimeout(refresh, 400);
    chips.set(chip, { observer, timer });
  }

  // Discover only added/removed branches. A fragment and its descendants
  // can appear in the same batch, so visit the outermost branch once.
  const wrappers = '.image-wrapper, .left-items';
  const targets = `${chipTag}, ${playTag}, ${wrappers}`;
  const suggestionList = 'ytmusic-search-box #suggestion-list';
  const discoveryTargets = `${targets}, ${suggestionList}`;
  const suggestions = new WeakMap();

  function visit(element) {
    if (element.id === 'suggestion-list') {
      // An already populated list is also visited by the initial page scan.
      if (!suggestions.has(element)) {
        suggestions.set(element, { controls: element.querySelectorAll(targets), timer: null });
      }
    } else if (element.localName === chipTag) watchChip(element);
    else if (element.localName === playTag) watchPlayButton(element);
    else watchArtwork(element);
  }

  function forget(element) {
    if (element.localName === chipTag) watchChip(element);
    else {
      visibility.unobserve(element);
      pauseArtwork(element);
    }
  }

  function discover(root) {
    const connected = root.isConnected;
    const selector = connected ? discoveryTargets : `${chipTag}, ${wrappers}`;
    const handle = connected ? visit : forget;
    if (root.matches(selector)) handle(root);
    if (root.firstElementChild) root.querySelectorAll(selector).forEach(handle);
  }

  // Let Music paint each suggestion immediately. Only inspect the rows
  // that survive a burst of typing for our extra artwork and play controls.
  function queueSuggestions(list) {
    let state = suggestions.get(list);
    if (!state) {
      state = { controls: [], timer: null };
      suggestions.set(list, state);
    }
    clearTimeout(state.timer);
    state.timer = setTimeout(() => {
      for (const control of state.controls) {
        if (!control.isConnected) forget(control);
      }
      if (!list.isConnected) {
        suggestions.delete(list);
        return;
      }
      state.controls = list.querySelectorAll(targets);
      state.controls.forEach(visit);
    }, 150);
  }

  const discovery = new MutationObserver(records => {
    const roots = new Set();
    let lastList;
    for (const record of records) {
      const list = record.target.closest?.(suggestionList);
      if (list) {
        if (list !== lastList) queueSuggestions(list);
        lastList = list;
        continue;
      }
      for (const node of record.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) roots.add(node);
      }
      for (const node of record.removedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) roots.add(node);
      }
    }
    for (const root of roots) {
      let parent = roots.size > 1 ? root.parentElement : null;
      while (parent && !roots.has(parent)) parent = parent.parentElement;
      if (!parent) discover(root);
    }
  });
  discovery.observe(document, { childList: true, subtree: true });
  document.querySelectorAll(discoveryTargets).forEach(visit);
  // Also cover markup stamped before its custom elements were upgraded.
  for (const tag of [chipTag, playTag]) {
    if (!customElements.get(tag)) {
      customElements.whenDefined(tag).then(() => document.querySelectorAll(tag).forEach(visit));
    }
  }
})();
