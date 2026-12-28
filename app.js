(() => {
  const STORAGE_KEY = "seoga_archive_state_v2";
  const CUSTOM_MOVIES_KEY = "seoga_custom_movies_v1";
  const REMOVED_IDS_KEY = "seoga_removed_ids_v1";
  const SHELF_LAYOUT_KEY = "seoga_shelf_layout_v1";
  const TMDB_KEY_STORAGE = "seoga_tmdb_api_key";
  const TMDB_CACHE_KEY = "seoga_tmdb_cache_v1";

  function getTmdbKey() {
    const stored = (localStorage.getItem(TMDB_KEY_STORAGE) || "").trim();
    if (stored) return stored;
    const fromEnv = (window.ENV && typeof window.ENV.TMDB_API_KEY === "string")
      ? window.ENV.TMDB_API_KEY.trim()
      : "";
    return fromEnv;
  }

  const state = {
    media: "movie", // "movie" | "music"
    search: "",
    tmdbMovies: loadTmdbCache(),
    customMovies: loadCustomMovies(),
    removedIds: loadRemovedIds(),
    shelfLayouts: loadShelfLayouts(),
    userEntries: loadUserEntries(),
    activeItemId: null,
    draftRating: 0,
    draggedItemId: null
  };

  // DOM Elements
  const shelfContainer = document.getElementById("shelfContainer");
  const searchInput = document.getElementById("searchInput");
  const heroTitle = document.getElementById("heroTitle");
  const watchedCountBadge = document.getElementById("watchedCountBadge");
  const addShelfBtn = document.getElementById("addShelfBtn");

  // Bento Detail Modal Elements
  const detailModal = document.getElementById("detailModal");
  const closeDetailBtn = document.getElementById("closeDetailBtn");
  const modalPoster = document.getElementById("modalPoster");
  const modalScore = document.getElementById("modalScore");
  const modalScoreLabel = document.getElementById("modalScoreLabel");
  const modalGrade = document.getElementById("modalGrade");
  const modalYearTile = document.getElementById("modalYearTile");
  const modalOriginalTitle = document.getElementById("modalOriginalTitle");
  const modalTitle = document.getElementById("modalTitle");
  const modalSynopsis = document.getElementById("modalSynopsis");
  const modalMeta = document.getElementById("modalMeta");
  const starPicker = document.getElementById("starPicker");
  const ratingValue = document.getElementById("ratingValue");
  const personalReviewInput = document.getElementById("personalReviewInput");
  const saveReviewBtn = document.getElementById("saveReviewBtn");
  const removeFromShelfBtn = document.getElementById("removeFromShelfBtn");
  const moveShelfSelect = document.getElementById("moveShelfSelect");
  const savedIndicator = document.getElementById("savedIndicator");
  const communityAvg = document.getElementById("communityAvg");
  const communityReviewsList = document.getElementById("communityReviewsList");

  // TMDB Modal Elements
  const openTmdbBtn = document.getElementById("openTmdbBtn");
  const tmdbModal = document.getElementById("tmdbModal");
  const closeTmdbBtn = document.getElementById("closeTmdbBtn");
  const tmdbKeyInput = document.getElementById("tmdbKeyInput");
  const tmdbStatusMsg = document.getElementById("tmdbStatusMsg");
  const loadTmdbBtn = document.getElementById("loadTmdbBtn");
  const resetSampleBtn = document.getElementById("resetSampleBtn");

  // My Page / Stats Modal Elements
  const openMyPageBtn = document.getElementById("openMyPageBtn");
  const myPageModal = document.getElementById("myPageModal");
  const closeMyPageBtn = document.getElementById("closeMyPageBtn");
  const favGenreName = document.getElementById("favGenreName");
  const favGenreSub = document.getElementById("favGenreSub");
  const statAvgRating = document.getElementById("statAvgRating");
  const statTotalWatched = document.getElementById("statTotalWatched");
  const statReviewedSub = document.getElementById("statReviewedSub");
  const genreStatsList = document.getElementById("genreStatsList");
  const ratingStatsList = document.getElementById("ratingStatsList");
  const exportBackupBtn = document.getElementById("exportBackupBtn");
  const importBackupInput = document.getElementById("importBackupInput");
  const backupStatusMsg = document.getElementById("backupStatusMsg");

  const TMDB_GENRE_MAP = {
    28: "액션",
    12: "모험",
    16: "애니메이션",
    35: "코미디",
    80: "범죄",
    99: "다큐멘터리",
    18: "드라마",
    10751: "가족",
    14: "판타지",
    36: "역사",
    27: "공포",
    10402: "음악",
    9648: "미스터리",
    10749: "로맨스",
    878: "SF",
    10770: "TV 영화",
    53: "스릴러",
    10752: "전쟁",
    37: "서부"
  };

  // Add Movie Search Modal Elements
  const openAddMovieBtn = document.getElementById("openAddMovieBtn");
  const addMovieModal = document.getElementById("addMovieModal");
  const closeAddMovieBtn = document.getElementById("closeAddMovieBtn");
  const tmdbSearchInput = document.getElementById("tmdbSearchInput");
  const tmdbSearchBtn = document.getElementById("tmdbSearchBtn");
  const addMovieStatusMsg = document.getElementById("addMovieStatusMsg");
  const tmdbSearchResults = document.getElementById("tmdbSearchResults");

  const SPINE_PALETTE = [
    "#24352a",
    "#1d2738",
    "#6e1f25",
    "#2b4668",
    "#8c4b59",
    "#392c54",
    "#1f3e44",
    "#753328",
    "#5c4932",
    "#354b5c"
  ];

  let cloudSyncTimer = null;
  let isApplyingCloudState = false;
  let cloudSyncEnabled = false;

  function getSpaceId() {
    try {
      const sp = new URLSearchParams(window.location.search).get("space");
      const cleaned = (sp || "default").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
      return cleaned || "default";
    } catch {
      return "default";
    }
  }

  function buildArchivePayload() {
    return {
      version: 1,
      userEntries: state.userEntries,
      customMovies: state.customMovies,
      removedIds: state.removedIds,
      shelfLayouts: state.shelfLayouts
    };
  }

  function scheduleCloudSync() {
    if (!cloudSyncEnabled || isApplyingCloudState || !isProxyAvailable()) return;
    window.clearTimeout(cloudSyncTimer);
    cloudSyncTimer = window.setTimeout(() => {
      pushCloudState();
    }, 600);
  }

  async function pushCloudState() {
    if (!isProxyAvailable()) return;
    try {
      await fetch(`/api/state?id=${encodeURIComponent(getSpaceId())}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: buildArchivePayload() })
      });
    } catch {
      // Fail silently; data remains safely in localStorage
    }
  }

  async function loadCloudState() {
    if (!isProxyAvailable()) return;
    try {
      const res = await fetch(`/api/state?id=${encodeURIComponent(getSpaceId())}`, {
        cache: "no-store"
      });
      if (!res.ok) return;
      const result = await res.json();
      cloudSyncEnabled = true;

      if (result && result.data && typeof result.data === "object") {
        const d = result.data;
        isApplyingCloudState = true;
        if (d.userEntries && typeof d.userEntries === "object") {
          state.userEntries = d.userEntries;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state.userEntries));
        }
        if (Array.isArray(d.customMovies)) {
          state.customMovies = d.customMovies;
          localStorage.setItem(CUSTOM_MOVIES_KEY, JSON.stringify(state.customMovies));
        }
        if (Array.isArray(d.removedIds)) {
          state.removedIds = d.removedIds;
          localStorage.setItem(REMOVED_IDS_KEY, JSON.stringify(state.removedIds));
        }
        if (d.shelfLayouts && typeof d.shelfLayouts === "object") {
          state.shelfLayouts = d.shelfLayouts;
          localStorage.setItem(SHELF_LAYOUT_KEY, JSON.stringify(state.shelfLayouts));
        }
        isApplyingCloudState = false;
        renderShelves();
      } else {
        // First time after Supabase setup: seed cloud with current local state
        pushCloudState();
      }
    } catch {
      // Supabase not configured or offline — continue with localStorage
    }
  }

  function loadShelfLayouts() {
    try {
      const raw = localStorage.getItem(SHELF_LAYOUT_KEY);
      return raw ? JSON.parse(raw) : { movie: null, music: null };
    } catch {
      return { movie: null, music: null };
    }
  }

  function saveShelfLayouts(skipCloud = false) {
    try {
      localStorage.setItem(SHELF_LAYOUT_KEY, JSON.stringify(state.shelfLayouts));
    } catch {
      // Ignore storage quota errors
    }
    if (!skipCloud) scheduleCloudSync();
  }

  function ensureShelfLayout(allItems) {
    const key = state.media;
    let shelves = state.shelfLayouts[key];
    if (!Array.isArray(shelves) || shelves.length === 0) {
      if (key === "music") {
        shelves = [{ id: "shelf-music-1", name: "Record Shelf 1", itemIds: allItems.map((i) => i.id) }];
      } else {
        const half = Math.ceil(allItems.length / 2);
        shelves = [
          { id: "shelf-movie-1", name: "Shelf 1", itemIds: allItems.slice(0, half).map((i) => i.id) },
          { id: "shelf-movie-2", name: "Shelf 2", itemIds: allItems.slice(half).map((i) => i.id) }
        ];
      }
      state.shelfLayouts[key] = shelves;
    }

    // Keep layout synced with current items (new movies go to front of first shelf)
    const validIds = new Set(allItems.map((i) => i.id));
    const placedIds = new Set();
    shelves.forEach((s) => {
      s.itemIds = (s.itemIds || []).filter((id) => {
        if (!validIds.has(id) || placedIds.has(id)) return false;
        placedIds.add(id);
        return true;
      });
    });

    const missing = allItems.filter((i) => !placedIds.has(i.id));
    if (missing.length > 0) {
      shelves[0].itemIds.unshift(...missing.map((m) => m.id));
    }

    saveShelfLayouts(true);
    return shelves;
  }

  function moveItemToShelf(itemId, targetShelfId, beforeItemId = null) {
    const prevScrollY = window.scrollY;
    const prevShelfScrolls = {};
    document.querySelectorAll(".shelf-items[data-shelf-id]").forEach((el) => {
      prevShelfScrolls[el.dataset.shelfId] = el.scrollLeft;
    });
    const prevHeight = shelfContainer.offsetHeight;
    if (prevHeight > 0) {
      shelfContainer.style.minHeight = `${prevHeight}px`;
    }

    const shelves = ensureShelfLayout(getItems());
    shelves.forEach((s) => {
      s.itemIds = s.itemIds.filter((id) => id !== itemId);
    });
    const target = shelves.find((s) => s.id === targetShelfId) || shelves[0];
    if (beforeItemId && target.itemIds.includes(beforeItemId)) {
      const idx = target.itemIds.indexOf(beforeItemId);
      target.itemIds.splice(idx, 0, itemId);
    } else {
      target.itemIds.push(itemId);
    }
    saveShelfLayouts();
    renderShelves();

    document.querySelectorAll(".shelf-items[data-shelf-id]").forEach((el) => {
      const savedLeft = prevShelfScrolls[el.dataset.shelfId];
      if (typeof savedLeft === "number") {
        el.scrollLeft = savedLeft;
      }
    });
    window.scrollTo({ top: prevScrollY, behavior: "instant" });
    window.requestAnimationFrame(() => {
      shelfContainer.style.minHeight = "";
    });
  }

  function loadTmdbCache() {
    try {
      const raw = localStorage.getItem(TMDB_CACHE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
    } catch {
      return null;
    }
  }

  function saveTmdbCache(movies) {
    try {
      if (movies) {
        localStorage.setItem(TMDB_CACHE_KEY, JSON.stringify(movies));
      } else {
        localStorage.removeItem(TMDB_CACHE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  function loadRemovedIds() {
    try {
      const raw = localStorage.getItem(REMOVED_IDS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveRemovedIds() {
    try {
      localStorage.setItem(REMOVED_IDS_KEY, JSON.stringify(state.removedIds));
    } catch {
      // Ignore storage quota errors
    }
    scheduleCloudSync();
  }

  function loadCustomMovies() {
    try {
      const raw = localStorage.getItem(CUSTOM_MOVIES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCustomMovies() {
    try {
      localStorage.setItem(CUSTOM_MOVIES_KEY, JSON.stringify(state.customMovies));
    } catch {
      // Ignore storage quota errors
    }
    scheduleCloudSync();
  }

  function loadUserEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveUserEntries() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.userEntries));
    } catch {
      // Ignore storage quota errors
    }
    scheduleCloudSync();
  }

  function getItems() {
    const removed = new Set(state.removedIds);
    if (state.media === "music") {
      return SAMPLE_MUSIC.filter((m) => !removed.has(m.id));
    }
    const base = state.tmdbMovies || SAMPLE_MOVIES;
    const customIds = new Set(state.customMovies.map((m) => m.id));
    return [...state.customMovies, ...base.filter((m) => !customIds.has(m.id))].filter(
      (m) => !removed.has(m.id)
    );
  }

  function getEntry(item) {
    const saved = state.userEntries[item.id];
    if (saved) return saved;
    return {
      rating: item.defaultRating || 0,
      review: item.defaultReview || ""
    };
  }

  function updateEntry(item, patch) {
    const current = getEntry(item);
    state.userEntries[item.id] = { ...current, ...patch };
    saveUserEntries();
  }

  function buildMotifSvg(motif) {
    switch (motif) {
      case "orbit":
        return `<svg class="poster-motif" viewBox="0 0 160 240" fill="none" stroke="white" stroke-width="1">
          <circle cx="80" cy="110" r="56" />
          <ellipse cx="80" cy="110" rx="74" ry="26" transform="rotate(-18 80 110)" />
          <circle cx="132" cy="88" r="5" fill="white" />
        </svg>`;
      case "waves":
        return `<svg class="poster-motif" viewBox="0 0 160 240" fill="none" stroke="white" stroke-width="1">
          <path d="M-10 120 Q 30 96, 80 120 T 170 120" />
          <path d="M-10 140 Q 30 116, 80 140 T 170 140" />
          <path d="M-10 160 Q 30 136, 80 160 T 170 160" />
        </svg>`;
      case "frames":
        return `<svg class="poster-motif" viewBox="0 0 160 240" fill="none" stroke="white" stroke-width="1">
          <rect x="22" y="42" width="116" height="148" />
          <rect x="38" y="62" width="84" height="108" />
        </svg>`;
      case "stars":
        return `<svg class="poster-motif" viewBox="0 0 160 240" fill="white">
          <circle cx="34" cy="60" r="1.5" />
          <circle cx="118" cy="48" r="2" />
          <circle cx="72" cy="92" r="1.2" />
          <circle cx="136" cy="112" r="1.5" />
          <circle cx="48" cy="134" r="1.8" />
          <circle cx="96" cy="70" r="1.1" />
        </svg>`;
      case "rain":
        return `<svg class="poster-motif" viewBox="0 0 160 240" fill="none" stroke="white" stroke-width="1">
          <line x1="28" y1="20" x2="18" y2="90" />
          <line x1="64" y1="40" x2="54" y2="120" />
          <line x1="102" y1="12" x2="90" y2="110" />
          <line x1="138" y1="36" x2="128" y2="128" />
        </svg>`;
      default:
        return `<svg class="poster-motif" viewBox="0 0 160 240" fill="none" stroke="white" stroke-width="1">
          <line x1="0" y1="78" x2="160" y2="78" />
          <line x1="0" y1="158" x2="160" y2="158" />
          <line x1="80" y1="0" x2="80" y2="240" />
        </svg>`;
    }
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildPosterHtml(item, entry, showOverlayTitle = true) {
    const hasImage = Boolean(item.posterUrl);
    const bgStyle = `background-image: ${item.posterGradient};`;
    const ratingChip = entry.rating
      ? `<span class="poster-rating-chip">★ ${entry.rating}</span>`
      : "";

    const imgHtml = hasImage
      ? `<img
          class="poster-img"
          src="${escapeHtml(item.posterUrl)}"
          alt="${escapeHtml(item.title)} 포스터"
          referrerpolicy="no-referrer"
          decoding="async"
          onload="if (this.naturalWidth && this.naturalHeight) { const r = Math.min(1.15, Math.max(0.5, this.naturalWidth / this.naturalHeight)); const host = this.closest('.shelf-slot, .bento-poster-card'); if (host) host.style.setProperty('--cover-ratio', r.toFixed(4)); }"
          onerror="this.parentElement.classList.add('is-fallback'); this.parentElement.classList.remove('has-image');"
        />`
      : "";

    const bottomHtml =
      showOverlayTitle || hasImage
        ? `<div class="poster-bottom">
            <p class="poster-title">${escapeHtml(item.title)}</p>
            <p class="poster-meta">${escapeHtml(item.creator)} · ${item.year}</p>
          </div>`
        : "";

    return `
      <div class="poster-art ${hasImage ? "has-image" : ""}" style="${bgStyle}">
        ${imgHtml}
        <div class="poster-top-badge">
          ${ratingChip}
        </div>
        ${bottomHtml}
      </div>
    `;
  }

  function renderShelves() {
    const allItems = getItems();
    const isMusic = state.media === "music";

    heroTitle.textContent = isMusic ? "RECORDS" : "WATCHED";
    watchedCountBadge.textContent = isMusic
      ? `${allItems.length} albums`
      : `${allItems.length} films`;

    const query = state.search.trim().toLowerCase();
    const shelvesLayout = ensureShelfLayout(allItems);
    const itemById = new Map(allItems.map((it) => [it.id, it]));

    if (query) {
      const anyMatch = allItems.some((item) => {
        const hay = `${item.title} ${item.originalTitle} ${item.creator} ${item.genre}`.toLowerCase();
        return hay.includes(query);
      });
      if (!anyMatch) {
        shelfContainer.innerHTML = `
          <div class="empty-state">
            <h3>No results found</h3>
            <p>Try searching a different title or director.</p>
          </div>
        `;
        return;
      }
    }

    shelfContainer.innerHTML = "";
    shelvesLayout.forEach((shelfDef) => {
      const items = shelfDef.itemIds
        .map((id) => itemById.get(id))
        .filter((item) => {
          if (!item) return false;
          if (!query) return true;
          const hay = `${item.title} ${item.originalTitle} ${item.creator} ${item.genre}`.toLowerCase();
          return hay.includes(query);
        });

      const section = document.createElement("div");
      section.className = "shelf-section";

      const label = document.createElement("div");
      label.className = "shelf-label";
      const titleBtn = document.createElement("button");
      titleBtn.type = "button";
      titleBtn.className = "shelf-title-btn";
      titleBtn.title = "Click to rename shelf";
      titleBtn.innerHTML = `<span>${escapeHtml(shelfDef.name)}</span><span class="shelf-title-edit-hint">Rename</span>`;

      titleBtn.addEventListener("click", () => {
        const input = document.createElement("input");
        input.type = "text";
        input.className = "shelf-title-input";
        input.value = shelfDef.name;
        input.maxLength = 40;
        let finished = false;

        const commit = (save) => {
          if (finished) return;
          finished = true;
          if (save) {
            const nextName = input.value.trim();
            if (nextName) {
              shelfDef.name = nextName;
              saveShelfLayouts();
            }
          }
          renderShelves();
        };

        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit(true);
          } else if (e.key === "Escape") {
            e.preventDefault();
            commit(false);
          }
        });
        input.addEventListener("blur", () => commit(true));

        label.replaceChild(input, titleBtn);
        input.focus();
        input.select();
      });

      const rightControls = document.createElement("div");
      rightControls.className = "shelf-label-actions";

      const countSpan = document.createElement("span");
      countSpan.textContent = `${items.length} ${isMusic ? "albums" : "films"}`;
      rightControls.appendChild(countSpan);

      if (shelvesLayout.length > 1) {
        const deleteShelfBtn = document.createElement("button");
        deleteShelfBtn.type = "button";
        deleteShelfBtn.className = "shelf-delete-btn";
        deleteShelfBtn.title = "Delete shelf";
        deleteShelfBtn.textContent = "Delete";
        deleteShelfBtn.addEventListener("click", () => {
          const remaining = shelvesLayout.filter((s) => s.id !== shelfDef.id);
          if (remaining.length === 0) return;
          if (shelfDef.itemIds.length > 0) {
            remaining[0].itemIds.push(...shelfDef.itemIds);
          }
          state.shelfLayouts[state.media] = remaining;
          saveShelfLayouts();
          renderShelves();
        });
        rightControls.appendChild(deleteShelfBtn);
      }

      label.appendChild(titleBtn);
      label.appendChild(rightControls);

      const rowWrap = document.createElement("div");
      rowWrap.className = "shelf-row-wrap";

      const row = document.createElement("div");
      row.className = "shelf-items";
      row.dataset.shelfId = shelfDef.id;

      // Drag-to-scroll horizontally when grabbing the shelf area
      let isScrolling = false;
      let startX = 0;
      let startScrollLeft = 0;
      row.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".shelf-slot") || e.button !== 0) return;
        isScrolling = true;
        startX = e.clientX;
        startScrollLeft = row.scrollLeft;
        row.classList.add("is-scrolling");
        row.setPointerCapture(e.pointerId);
      });
      row.addEventListener("pointermove", (e) => {
        if (!isScrolling) return;
        row.scrollLeft = startScrollLeft - (e.clientX - startX);
      });
      const stopScrolling = (e) => {
        if (!isScrolling) return;
        isScrolling = false;
        row.classList.remove("is-scrolling");
        if (e.pointerId !== undefined && row.hasPointerCapture(e.pointerId)) {
          row.releasePointerCapture(e.pointerId);
        }
      };
      row.addEventListener("pointerup", stopScrolling);
      row.addEventListener("pointercancel", stopScrolling);

      // Drag & Drop target: move book into this shelf
      row.addEventListener("dragover", (e) => {
        if (!state.draggedItemId) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        row.classList.add("is-drop-target");
      });
      row.addEventListener("dragleave", (e) => {
        if (!row.contains(e.relatedTarget)) {
          row.classList.remove("is-drop-target");
        }
      });
      row.addEventListener("drop", (e) => {
        if (!state.draggedItemId) return;
        e.preventDefault();
        row.classList.remove("is-drop-target");
        const movedId = state.draggedItemId;
        state.draggedItemId = null;
        if (!e.target.closest(".shelf-slot")) {
          moveItemToShelf(movedId, shelfDef.id, null);
        }
      });

      if (items.length === 0) {
        const hint = document.createElement("div");
        hint.className = "empty-shelf-hint";
        hint.textContent = "Drag a book here to move it";
        row.appendChild(hint);
      }

      items.forEach((item) => {
        const entry = getEntry(item);
        const slot = document.createElement("div");
        slot.className = "shelf-slot";
        slot.tabIndex = 0;
        slot.draggable = true;
        slot.dataset.itemId = item.id;
        slot.setAttribute("role", "button");
        slot.setAttribute("aria-label", `${item.title} (${item.year}) 열기`);
        const scaleFactor = window.innerWidth <= 640 ? 0.96 : 1.32;
        const spineW = Math.round((item.spineWidth || 50) * scaleFactor);
        const caseH = Math.round((item.caseHeight || 224) * scaleFactor);
        slot.style.setProperty("--spine-w", `${spineW}px`);
        slot.style.setProperty("--case-h", `${caseH}px`);
        slot.style.setProperty("--spine-bg", item.spineColor || "#24262d");
        slot.style.setProperty("--spine-text", item.spineText || "#ffffff");

        slot.innerHTML = `
          <div class="case-3d">
            <div class="case-spine">
              <span class="spine-title">${escapeHtml(item.title)}</span>
              <span class="spine-year">${item.year}</span>
            </div>
            <div class="case-cover">
              ${buildPosterHtml(item, entry, !item.posterUrl)}
            </div>
          </div>
        `;

        const coverEl = slot.querySelector(".case-cover");
        const imgEl = slot.querySelector(".poster-img");
        const applyCoverRatio = () => {
          if (imgEl && imgEl.naturalWidth && imgEl.naturalHeight) {
            const ratio = Math.min(1.15, Math.max(0.5, imgEl.naturalWidth / imgEl.naturalHeight));
            const coverW = Math.round(caseH * ratio);
            item._coverRatio = ratio;
            slot.style.setProperty("--cover-ratio", ratio.toFixed(4));
            if (coverEl) {
              coverEl.style.width = `${coverW}px`;
              coverEl.style.height = `${caseH}px`;
            }
          }
        };
        if (imgEl) {
          imgEl.addEventListener("load", applyCoverRatio);
          if (imgEl.complete && imgEl.naturalWidth) {
            applyCoverRatio();
          }
        }

        let leaveTimer = null;
        const expand = (e) => {
          if (e && e.pointerType === "touch") return;
          if (state.draggedItemId) return;
          window.clearTimeout(leaveTimer);
          document.querySelectorAll(".shelf-slot.is-expanded").forEach((el) => {
            if (el !== slot) el.classList.remove("is-expanded");
          });
          slot.classList.add("is-expanded");
        };
        const collapse = (e) => {
          if (e && e.pointerType === "touch") return;
          window.clearTimeout(leaveTimer);
          leaveTimer = window.setTimeout(() => {
            slot.classList.remove("is-expanded");
          }, 140);
        };

        slot.addEventListener("pointerenter", expand);
        slot.addEventListener("pointerleave", collapse);

        // Drag & Drop source: drag this book to another shelf or position
        slot.addEventListener("dragstart", (e) => {
          state.draggedItemId = item.id;
          window.clearTimeout(leaveTimer);
          slot.classList.remove("is-expanded");
          slot.classList.add("is-dragging");
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", item.id);
        });
        slot.addEventListener("dragend", () => {
          state.draggedItemId = null;
          slot.classList.remove("is-dragging");
          document.querySelectorAll(".is-drop-target, .is-drag-over").forEach((el) => {
            el.classList.remove("is-drop-target", "is-drag-over");
          });
        });
        slot.addEventListener("dragover", (e) => {
          if (!state.draggedItemId || state.draggedItemId === item.id) return;
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = "move";
          slot.classList.add("is-drag-over");
          row.classList.add("is-drop-target");
        });
        slot.addEventListener("dragleave", () => {
          slot.classList.remove("is-drag-over");
        });
        slot.addEventListener("drop", (e) => {
          if (!state.draggedItemId || state.draggedItemId === item.id) return;
          e.preventDefault();
          e.stopPropagation();
          const movedId = state.draggedItemId;
          state.draggedItemId = null;
          slot.classList.remove("is-drag-over");
          row.classList.remove("is-drop-target");
          moveItemToShelf(movedId, shelfDef.id, item.id);
        });

        // Mobile touch long-press drag & drop (HTML5 drag does not work on touchscreens)
        let touchHoldTimer = null;
        let touchDragging = false;
        let touchStartX = 0;
        let touchStartY = 0;
        let touchGhost = null;
        let suppressNextClick = false;

        const cleanupTouchDrag = () => {
          window.clearTimeout(touchHoldTimer);
          touchHoldTimer = null;
          if (touchGhost) {
            touchGhost.remove();
            touchGhost = null;
          }
          slot.classList.remove("is-dragging");
          document.querySelectorAll(".is-drop-target, .is-drag-over").forEach((el) => {
            el.classList.remove("is-drop-target", "is-drag-over");
          });
        };

        slot.addEventListener(
          "touchstart",
          (e) => {
            if (e.touches.length !== 1) return;
            const touch = e.touches[0];
            touchStartX = touch.clientX;
            touchStartY = touch.clientY;
            touchDragging = false;
            touchHoldTimer = window.setTimeout(() => {
              touchDragging = true;
              suppressNextClick = true;
              state.draggedItemId = item.id;
              slot.classList.remove("is-expanded");
              slot.classList.add("is-dragging");
              if (navigator.vibrate) navigator.vibrate(25);
              touchGhost = document.createElement("div");
              touchGhost.className = "touch-drag-ghost";
              touchGhost.textContent = item.title;
              touchGhost.style.left = `${touch.clientX}px`;
              touchGhost.style.top = `${touch.clientY}px`;
              document.body.appendChild(touchGhost);
            }, 260);
          },
          { passive: true }
        );

        slot.addEventListener(
          "touchmove",
          (e) => {
            if (e.touches.length !== 1) return;
            const touch = e.touches[0];
            const dist = Math.hypot(touch.clientX - touchStartX, touch.clientY - touchStartY);
            if (!touchDragging && dist > 10) {
              // User is swiping to scroll — cancel long-press drag
              window.clearTimeout(touchHoldTimer);
              touchHoldTimer = null;
              return;
            }
            if (!touchDragging) return;
            e.preventDefault();
            if (touchGhost) {
              touchGhost.style.left = `${touch.clientX}px`;
              touchGhost.style.top = `${touch.clientY}px`;
            }
            // Gently scroll page only when finger is very close to top/bottom edge
            const edgeZone = 68;
            if (touch.clientY > window.innerHeight - edgeZone) {
              window.scrollBy(0, 12);
            } else if (touch.clientY < edgeZone) {
              window.scrollBy(0, -12);
            }
            document.querySelectorAll(".is-drop-target, .is-drag-over").forEach((el) => {
              el.classList.remove("is-drop-target", "is-drag-over");
            });
            const under = document.elementFromPoint(touch.clientX, touch.clientY);
            const targetRow = under && under.closest(".shelf-items");
            const targetSlot = under && under.closest(".shelf-slot");
            if (targetRow) targetRow.classList.add("is-drop-target");
            if (targetSlot && targetSlot !== slot) targetSlot.classList.add("is-drag-over");
          },
          { passive: false }
        );

        slot.addEventListener("touchend", (e) => {
          if (!touchDragging) {
            cleanupTouchDrag();
            return;
          }
          const touch = e.changedTouches[0];
          const under = document.elementFromPoint(touch.clientX, touch.clientY);
          const targetRow = under && under.closest(".shelf-items");
          const targetSlot = under && under.closest(".shelf-slot");
          const movedId = item.id;
          touchDragging = false;
          state.draggedItemId = null;
          cleanupTouchDrag();
          if (targetRow) {
            const targetShelfId = targetRow.dataset.shelfId;
            const beforeId =
              targetSlot && targetSlot.dataset.itemId !== movedId
                ? targetSlot.dataset.itemId
                : null;
            moveItemToShelf(movedId, targetShelfId, beforeId);
          }
        });

        slot.addEventListener("touchcancel", () => {
          touchDragging = false;
          state.draggedItemId = null;
          cleanupTouchDrag();
        });

        const open = () => {
          if (state.draggedItemId || suppressNextClick) {
            suppressNextClick = false;
            return;
          }
          const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;
          if (isTouchDevice && !slot.classList.contains("is-expanded")) {
            document.querySelectorAll(".shelf-slot.is-expanded").forEach((el) => {
              if (el !== slot) el.classList.remove("is-expanded");
            });
            slot.classList.add("is-expanded");
            return;
          }
          openDetailModal(item.id);
        };
        slot.addEventListener("click", open);
        slot.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open();
          }
        });

        row.appendChild(slot);
      });

      const plank = document.createElement("div");
      plank.className = "shelf-plank";
      plank.setAttribute("aria-hidden", "true");

      rowWrap.appendChild(row);
      rowWrap.appendChild(plank);
      section.appendChild(label);
      section.appendChild(rowWrap);
      shelfContainer.appendChild(section);
    });
  }

  function renderStarPicker(rating) {
    state.draftRating = rating;
    ratingValue.textContent = rating ? `${rating} / 5` : "Select rating";
    starPicker.querySelectorAll(".star-btn").forEach((btn) => {
      const value = Number(btn.dataset.rating);
      btn.classList.toggle("is-filled", value <= rating);
    });
  }

  function renderCommunityReviews(item) {
    const reviews = item.communityReviews || [];
    if (reviews.length === 0) {
      communityAvg.textContent = "";
      communityReviewsList.innerHTML = `
        <li class="community-card">
          <p class="community-comment">No community reviews yet.</p>
        </li>
      `;
      return;
    }

    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    communityAvg.textContent = `Avg ★ ${avg.toFixed(1)} (${reviews.length})`;

    communityReviewsList.innerHTML = reviews
      .map((r) => {
        const stars = "★".repeat(r.rating) + "☆".repeat(Math.max(0, 5 - r.rating));
        const initial = (r.author || "?").charAt(0);
        return `
          <li class="community-card">
            <div class="community-card-header">
              <div class="community-user">
                <span class="community-avatar">${escapeHtml(initial)}</span>
                <span>${escapeHtml(r.author)}</span>
              </div>
              <span class="community-stars" aria-label="${r.rating}점">${stars}</span>
            </div>
            <p class="community-comment">${escapeHtml(r.comment)}</p>
            <div class="community-date">${escapeHtml(r.date)}</div>
          </li>
        `;
      })
      .join("");
  }

  function flashSavedIndicator() {
    savedIndicator.classList.add("is-visible");
    window.clearTimeout(flashSavedIndicator._timer);
    flashSavedIndicator._timer = window.setTimeout(() => {
      savedIndicator.classList.remove("is-visible");
    }, 1800);
  }

  function renderModalMeta(item) {
    const isMusic = state.media === "music";
    const creatorLabel = isMusic ? "ARTIST" : "DIRECTOR";
    const lengthLabel = isMusic ? "LENGTH" : "RUNTIME";
    modalMeta.innerHTML = `
      <div class="about-meta-box">
        <span class="about-meta-key">${creatorLabel}</span>
        <span class="about-meta-val" title="${escapeHtml(item.creator)}">${escapeHtml(item.creator)}</span>
      </div>
      <div class="about-meta-box">
        <span class="about-meta-key">GENRE</span>
        <span class="about-meta-val" title="${escapeHtml(item.genre)}">${escapeHtml(item.genre)}</span>
      </div>
      <div class="about-meta-box">
        <span class="about-meta-key">${lengthLabel}</span>
        <span class="about-meta-val">${escapeHtml(item.runtime)}</span>
      </div>
    `;
  }

  async function enrichTmdbMovieDetails(item) {
    if (!item || !item.tmdbId || state.media === "music" || item._detailsLoaded) return;
    const rawKey = getTmdbKey();
    if (!rawKey && !isProxyAvailable()) return;

    try {
      const details = await tmdbFetch(
        `/movie/${item.tmdbId}?language=ko-KR&append_to_response=credits,reviews`,
        rawKey
      );

      const director = details.credits && Array.isArray(details.credits.crew)
        ? details.credits.crew.find((c) => c.job === "Director")
        : null;
      item.creator = director ? director.name : "Unknown";

      if (Array.isArray(details.genres) && details.genres.length > 0) {
        item.genres = details.genres.map((g) => g.name);
        item.genre = item.genres.slice(0, 2).join(" · ");
      }
      if (details.runtime) {
        item.runtime = `${details.runtime}m`;
      }
      if (details.overview) {
        item.synopsis = details.overview;
      }

      let reviewResults = details.reviews && Array.isArray(details.reviews.results)
        ? details.reviews.results
        : [];
      if (reviewResults.length === 0) {
        try {
          const enReviews = await tmdbFetch(
            `/movie/${item.tmdbId}/reviews?language=en-US&page=1`,
            rawKey
          );
          if (Array.isArray(enReviews.results)) {
            reviewResults = enReviews.results;
          }
        } catch {
          // Ignore fallback review fetch errors
        }
      }
      if (reviewResults.length > 0) {
        item.communityReviews = reviewResults.slice(0, 6).map((rev) => {
          const rawScore = rev.author_details && rev.author_details.rating;
          const stars = rawScore
            ? Math.max(1, Math.min(5, Math.round(rawScore / 2)))
            : Math.max(1, Math.min(5, Math.round((item.communityScore || 6) / 2)));
          const dateStr = rev.created_at ? rev.created_at.slice(0, 10).replace(/-/g, ".") : "-";
          const cleanContent = String(rev.content || "").replace(/\s+/g, " ").trim();
          const trimmed = cleanContent.length > 260 ? cleanContent.slice(0, 260) + "…" : cleanContent;
          return {
            author: rev.author || "TMDB User",
            rating: stars,
            date: dateStr,
            comment: trimmed || "No comment text."
          };
        });
      }

      item._detailsLoaded = true;
      if (state.customMovies.some((m) => m.id === item.id)) {
        saveCustomMovies();
      }
      if (state.activeItemId === item.id) {
        modalSynopsis.textContent = item.synopsis || "No synopsis available.";
        renderModalMeta(item);
        renderCommunityReviews(item);
      }
    } catch {
      if (state.activeItemId === item.id && item.creator === "Loading...") {
        item.creator = "Unknown";
        renderModalMeta(item);
      }
    }
  }

  function openDetailModal(itemId) {
    const item = getItems().find((it) => it.id === itemId);
    if (!item) return;

    state.activeItemId = item.id;
    const entry = getEntry(item);
    const isMusic = state.media === "music";

    modalPoster.innerHTML = buildPosterHtml(
      { ...item, posterUrl: item.posterUrlLarge || item.posterUrl },
      entry,
      !item.posterUrl
    );
    if (item._coverRatio) {
      modalPoster.style.setProperty("--cover-ratio", item._coverRatio.toFixed(4));
    } else {
      modalPoster.style.removeProperty("--cover-ratio");
    }
    modalScore.textContent = item.communityScore ? item.communityScore.toFixed(1) : "-";
    modalScoreLabel.textContent = isMusic ? "ALBUM" : "AUDIENCE";
    modalGrade.textContent = item.ageRating || (isMusic ? "LP" : "NR");
    modalYearTile.textContent = item.year;

    modalOriginalTitle.textContent = item.originalTitle || (isMusic ? "ABOUT ALBUM" : "ABOUT FILM");
    modalTitle.textContent = item.title;
    modalSynopsis.textContent = item.synopsis || "No synopsis available.";

    renderModalMeta(item);

    renderStarPicker(entry.rating || 0);
    personalReviewInput.value = entry.review || "";
    renderCommunityReviews(item);

    removeFromShelfBtn.hidden = false;

    // Populate shelf move dropdown (handy on mobile too)
    const shelves = ensureShelfLayout(getItems());
    const currentShelf = shelves.find((s) => s.itemIds.includes(item.id));
    moveShelfSelect.innerHTML = shelves
      .map(
        (s) =>
          `<option value="${escapeHtml(s.id)}" ${
            currentShelf && currentShelf.id === s.id ? "selected" : ""
          }>${escapeHtml(s.name)}</option>`
      )
      .join("");

    detailModal.classList.add("is-open");
    detailModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (item.tmdbId && !item._detailsLoaded && !isMusic) {
      enrichTmdbMovieDetails(item);
    }
  }

  function closeDetailModal() {
    detailModal.classList.remove("is-open");
    detailModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    state.activeItemId = null;
  }

  function getActiveItem() {
    return getItems().find((it) => it.id === state.activeItemId) || null;
  }

  function mapTmdbMovie(movie, idx) {
    const genreList = Array.isArray(movie.genre_ids)
      ? movie.genre_ids.map((gid) => TMDB_GENRE_MAP[gid]).filter(Boolean)
      : [];
    const genreText = genreList.length ? genreList.slice(0, 2).join(" · ") : "Other";

    return {
      id: `tmdb-${movie.id}`,
      tmdbId: movie.id,
      shelf: "Watched",
      title: movie.title || movie.original_title,
      originalTitle: (movie.original_title || "").toUpperCase(),
      year: movie.release_date ? Number(movie.release_date.slice(0, 4)) : 2026,
      creator: "Loading...",
      genre: genreText,
      genres: genreList,
      runtime: "-",
      ageRating: movie.adult ? "R" : "PG-13",
      communityScore: movie.vote_average || 0,
      synopsis: movie.overview || "No synopsis available.",
      posterUrl: movie.poster_path
        ? `https://image.tmdb.org/t/p/w342${movie.poster_path}`
        : "",
      posterUrlLarge: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "",
      spineColor: SPINE_PALETTE[idx % SPINE_PALETTE.length],
      spineText: "#ffffff",
      spineWidth: 46 + ((idx * 7) % 12),
      caseHeight: 214 + ((idx * 11) % 22),
      posterGradient: "linear-gradient(160deg, #2b1d16 0%, #4d352a 100%)",
      defaultRating: 0,
      defaultReview: "",
      communityReviews: [
        {
          author: "TMDB Average",
          rating: Math.max(1, Math.min(5, Math.round((movie.vote_average || 6) / 2))),
          date: movie.release_date || "-",
          comment: `TMDB rating ${(movie.vote_average || 0).toFixed(1)} / 10 (${
            movie.vote_count || 0
          } votes)`
        }
      ]
    };
  }

  function isProxyAvailable() {
    return window.location.protocol === "https:" || window.location.protocol === "http:";
  }

  // Reusable TMDB fetch: uses Vercel /api/tmdb proxy first (no key needed for visitors),
  // falling back to direct api.themoviedb.org with a local key when running via file://.
  async function tmdbFetch(pathWithQuery, rawKey) {
    const qIdx = pathWithQuery.indexOf("?");
    const pathname = qIdx >= 0 ? pathWithQuery.slice(0, qIdx) : pathWithQuery;
    const queryStr = qIdx >= 0 ? pathWithQuery.slice(qIdx + 1) : "";

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);

    try {
      // 1) Try Vercel serverless proxy first when served over http(s)
      if (isProxyAvailable()) {
        const proxyParams = new URLSearchParams(queryStr);
        proxyParams.set("path", pathname);
        try {
          const proxyRes = await fetch(`/api/tmdb?${proxyParams.toString()}`, {
            signal: controller.signal
          });
          if (proxyRes.ok) {
            return proxyRes.json();
          }
          // If proxy isn't configured or missing and user has no local key, surface server message
          if (!rawKey) {
            if (proxyRes.status === 404) {
              throw new Error("Add your TMDB API key in Settings (top-right gear icon) first.");
            }
            const errData = await proxyRes.json().catch(() => ({}));
            throw new Error(errData.error || "TMDB proxy error (HTTP " + proxyRes.status + ").");
          }
        } catch (proxyErr) {
          if (!rawKey) throw proxyErr;
        }
      }

      // 2) Fallback: direct call using localStorage / env.js key
      if (!rawKey) {
        throw new Error("Add your TMDB API key in Settings (top-right gear icon) first.");
      }

      const isBearer = rawKey.length > 60 || rawKey.startsWith("eyJ");
      const sep = pathWithQuery.includes("?") ? "&" : "?";
      const url = isBearer
        ? `https://api.themoviedb.org/3${pathWithQuery}`
        : `https://api.themoviedb.org/3${pathWithQuery}${sep}api_key=${encodeURIComponent(rawKey)}`;

      const res = await fetch(url, {
        headers: isBearer ? { Authorization: `Bearer ${rawKey}` } : {},
        signal: controller.signal
      });
      if (!res.ok) {
        throw new Error("Invalid TMDB API key or Bearer token (HTTP " + res.status + ").");
      }
      return res.json();
    } catch (err) {
      if (err && err.name === "AbortError") {
        throw new Error(
          "TMDB request timed out (ERR_CONNECTION_TIMED_OUT). Check your network or firewall."
        );
      }
      throw err instanceof Error
        ? err
        : new Error("Unable to connect to TMDB. Check your network connection or API key.");
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function fetchFromTmdb(rawKey) {
    const data = await tmdbFetch("/movie/popular?language=ko-KR&region=KR&page=1", rawKey);
    const results = (data.results || []).slice(0, 16);
    return results.map((movie, idx) => mapTmdbMovie(movie, idx));
  }

  async function searchTmdbMovies(query, rawKey) {
    const data = await tmdbFetch(
      `/search/movie?language=ko-KR&region=KR&include_adult=false&query=${encodeURIComponent(query)}`,
      rawKey
    );
    return (data.results || []).slice(0, 12);
  }

  // Event Wiring
  document.querySelectorAll(".media-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".media-tab").forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      state.media = tab.dataset.media;
      renderShelves();
    });
  });

  addShelfBtn.addEventListener("click", () => {
    const key = state.media;
    const shelves = ensureShelfLayout(getItems());
    const nextNum = shelves.length + 1;
    const name = key === "music" ? `Record Shelf ${nextNum}` : `Shelf ${nextNum}`;
    shelves.push({
      id: `shelf-${key}-${Date.now()}`,
      name,
      itemIds: []
    });
    saveShelfLayouts();
    renderShelves();
  });

  searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderShelves();
  });

  closeDetailBtn.addEventListener("click", closeDetailModal);
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeDetailModal();
  });

  starPicker.querySelectorAll(".star-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      renderStarPicker(Number(btn.dataset.rating));
    });
  });

  saveReviewBtn.addEventListener("click", () => {
    const item = getActiveItem();
    if (!item) return;
    const review = personalReviewInput.value.trim();
    updateEntry(item, {
      rating: state.draftRating,
      review
    });
    modalPoster.innerHTML = buildPosterHtml(item, getEntry(item), !item.posterUrl);
    flashSavedIndicator();
    renderShelves();
  });

  moveShelfSelect.addEventListener("change", () => {
    const item = getActiveItem();
    if (!item || !moveShelfSelect.value) return;
    moveItemToShelf(item.id, moveShelfSelect.value, null);
    flashSavedIndicator();
  });

  removeFromShelfBtn.addEventListener("click", () => {
    const item = getActiveItem();
    if (!item) return;
    state.customMovies = state.customMovies.filter((m) => m.id !== item.id);
    saveCustomMovies();
    if (!state.removedIds.includes(item.id)) {
      state.removedIds.push(item.id);
      saveRemovedIds();
    }
    closeDetailModal();
    renderShelves();
  });

  // My Page / Genre Stats Modal
  function extractGenres(item) {
    if (Array.isArray(item.genres) && item.genres.length > 0) {
      return item.genres;
    }
    if (item.genre && item.genre !== "Film" && item.genre !== "Other" && item.genre !== "영화" && item.genre !== "미분류") {
      return item.genre
        .split("·")
        .map((g) => g.trim())
        .filter(Boolean);
    }
    return ["Other"];
  }

  function renderMyPageStats() {
    const items = getItems();
    const isMusic = state.media === "music";
    const unit = isMusic ? "albums" : "films";

    statTotalWatched.textContent = items.length;

    let ratedCount = 0;
    let ratingSum = 0;
    let reviewCount = 0;
    const ratingBuckets = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    const genreCounts = new Map();

    items.forEach((item) => {
      const entry = getEntry(item);
      if (entry.rating >= 1 && entry.rating <= 5) {
        ratedCount += 1;
        ratingSum += entry.rating;
        ratingBuckets[entry.rating] += 1;
      }
      if (entry.review && entry.review.trim().length > 0) {
        reviewCount += 1;
      }
      extractGenres(item).forEach((g) => {
        genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
      });
    });

    statAvgRating.textContent = ratedCount > 0 ? (ratingSum / ratedCount).toFixed(1) : "0.0";
    statReviewedSub.textContent = `${reviewCount} reviews`;

    const sortedGenres = Array.from(genreCounts.entries()).sort((a, b) => b[1] - a[1]);
    if (sortedGenres.length > 0) {
      const [topName, topCount] = sortedGenres[0];
      const topPct = items.length ? Math.round((topCount / items.length) * 100) : 0;
      favGenreName.textContent = topName;
      favGenreSub.textContent = `${topCount} of ${items.length} ${unit} (${topPct}%) are ${topName}.`;
    } else {
      favGenreName.textContent = "-";
      favGenreSub.textContent = "No items to analyze yet.";
    }

    if (sortedGenres.length === 0) {
      genreStatsList.innerHTML = `<p class="stats-empty">No genre data yet.</p>`;
    } else {
      const maxG = sortedGenres[0][1];
      genreStatsList.innerHTML = sortedGenres
        .slice(0, 7)
        .map(([name, count]) => {
          const widthPct = maxG ? Math.round((count / maxG) * 100) : 0;
          return `
            <div class="stat-bar-row">
              <div class="stat-bar-meta">
                <span class="stat-bar-name">${escapeHtml(name)}</span>
                <span class="stat-bar-count">${count} ${unit}</span>
              </div>
              <div class="stat-bar-track">
                <div class="stat-bar-fill" style="width: ${widthPct}%"></div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    const maxR = Math.max(1, ...Object.values(ratingBuckets));
    ratingStatsList.innerHTML = [5, 4, 3, 2, 1]
      .map((star) => {
        const count = ratingBuckets[star];
        const widthPct = count ? Math.round((count / maxR) * 100) : 0;
        return `
          <div class="stat-bar-row">
            <div class="stat-bar-meta">
              <span class="stat-bar-name">${"★".repeat(star)}</span>
              <span class="stat-bar-count">${count} ${unit}</span>
            </div>
            <div class="stat-bar-track">
              <div class="stat-bar-fill" style="width: ${widthPct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function openMyPageModal() {
    renderMyPageStats();
    myPageModal.classList.add("is-open");
    myPageModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeMyPageModal() {
    myPageModal.classList.remove("is-open");
    myPageModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  openMyPageBtn.addEventListener("click", openMyPageModal);
  closeMyPageBtn.addEventListener("click", closeMyPageModal);
  myPageModal.addEventListener("click", (e) => {
    if (e.target === myPageModal) closeMyPageModal();
  });

  // Backup Export / Import (JSON)
  exportBackupBtn.addEventListener("click", () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      userEntries: state.userEntries,
      customMovies: state.customMovies,
      shelfLayouts: state.shelfLayouts
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `seoga-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    backupStatusMsg.textContent = "Backup file downloaded.";
  });

  importBackupInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || "{}"));
        if (data.userEntries && typeof data.userEntries === "object") {
          state.userEntries = data.userEntries;
          saveUserEntries();
        }
        if (Array.isArray(data.customMovies)) {
          state.customMovies = data.customMovies;
          saveCustomMovies();
        }
        if (data.shelfLayouts && typeof data.shelfLayouts === "object") {
          state.shelfLayouts = data.shelfLayouts;
          saveShelfLayouts();
        }
        renderShelves();
        renderMyPageStats();
        backupStatusMsg.textContent = "Backup restored successfully.";
      } catch {
        backupStatusMsg.textContent = "Invalid backup JSON file.";
      } finally {
        importBackupInput.value = "";
      }
    };
    reader.readAsText(file);
  });

  // Add Movie via TMDB Search Modal
  function openAddMovieModal() {
    addMovieStatusMsg.textContent = getTmdbKey() || isProxyAvailable()
      ? ""
      : "Add your TMDB API key in Settings (top-right gear icon) first.";
    tmdbSearchResults.innerHTML = "";
    addMovieModal.classList.add("is-open");
    addMovieModal.setAttribute("aria-hidden", "false");
    window.setTimeout(() => tmdbSearchInput.focus(), 60);
  }

  function closeAddMovieModal() {
    addMovieModal.classList.remove("is-open");
    addMovieModal.setAttribute("aria-hidden", "true");
  }

  function renderSearchResults(results) {
    if (results.length === 0) {
      tmdbSearchResults.innerHTML = "";
      addMovieStatusMsg.textContent = "No films found. Try a different title.";
      return;
    }

    const existingIds = new Set(getItems().map((it) => it.id));
    tmdbSearchResults.innerHTML = "";

    results.forEach((movie, idx) => {
      const id = `tmdb-${movie.id}`;
      const alreadyAdded = existingIds.has(id);
      const year = movie.release_date ? movie.release_date.slice(0, 4) : "-";
      const score = movie.vote_average ? movie.vote_average.toFixed(1) : "-";
      const thumbUrl = movie.poster_path
        ? `https://image.tmdb.org/t/p/w185${movie.poster_path}`
        : "";

      const card = document.createElement("div");
      card.className = "search-result-card";
      card.innerHTML = `
        <div class="search-result-thumb">
          ${
            thumbUrl
              ? `<img src="${escapeHtml(thumbUrl)}" alt="${escapeHtml(movie.title)}" referrerpolicy="no-referrer" />`
              : "No Image"
          }
        </div>
        <div class="search-result-info">
          <p class="search-result-title">${escapeHtml(movie.title || movie.original_title)}</p>
          <p class="search-result-meta">${year} · ★ ${score}</p>
          <p class="search-result-overview">${escapeHtml(movie.overview || "No synopsis available.")}</p>
        </div>
        <button type="button" class="accent-btn search-result-add" ${alreadyAdded ? "disabled" : ""}>
          ${alreadyAdded ? "Added ✓" : "+ Add to shelf"}
        </button>
      `;

      const addBtn = card.querySelector(".search-result-add");
      if (!alreadyAdded) {
        addBtn.addEventListener("click", () => {
          const mapped = mapTmdbMovie(movie, state.customMovies.length + idx);
          state.removedIds = state.removedIds.filter((rid) => rid !== mapped.id);
          saveRemovedIds();
          state.customMovies.unshift(mapped);
          saveCustomMovies();
          state.media = "movie";
          document.querySelectorAll(".media-tab").forEach((t) => {
            t.classList.toggle("is-active", t.dataset.media === "movie");
          });
          addBtn.disabled = true;
          addBtn.textContent = "Added ✓";
          addMovieStatusMsg.textContent = `Added "${mapped.title}" to your shelf.`;
          renderShelves();
        });
      }

      tmdbSearchResults.appendChild(card);
    });
  }

  async function runMovieSearch() {
    const key = getTmdbKey();
    if (!key && !isProxyAvailable()) {
      addMovieStatusMsg.textContent = "Add your TMDB API key in Settings (top-right gear icon) first.";
      return;
    }
    const query = tmdbSearchInput.value.trim();
    if (!query) {
      addMovieStatusMsg.textContent = "Enter a film title to search.";
      return;
    }
    addMovieStatusMsg.textContent = "Searching TMDB...";
    tmdbSearchResults.innerHTML = "";
    try {
      const results = await searchTmdbMovies(query, key);
      addMovieStatusMsg.textContent = results.length ? `${results.length} results` : "";
      renderSearchResults(results);
    } catch (err) {
      addMovieStatusMsg.textContent = err.message || "Search failed.";
    }
  }

  openAddMovieBtn.addEventListener("click", openAddMovieModal);
  closeAddMovieBtn.addEventListener("click", closeAddMovieModal);
  addMovieModal.addEventListener("click", (e) => {
    if (e.target === addMovieModal) closeAddMovieModal();
  });
  tmdbSearchBtn.addEventListener("click", runMovieSearch);
  tmdbSearchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runMovieSearch();
    }
  });

  // TMDB Settings Modal
  openTmdbBtn.addEventListener("click", () => {
    tmdbKeyInput.value = getTmdbKey();
    tmdbStatusMsg.textContent = "";
    tmdbModal.classList.add("is-open");
    tmdbModal.setAttribute("aria-hidden", "false");
  });

  function closeTmdbModal() {
    tmdbModal.classList.remove("is-open");
    tmdbModal.setAttribute("aria-hidden", "true");
  }

  closeTmdbBtn.addEventListener("click", closeTmdbModal);
  tmdbModal.addEventListener("click", (e) => {
    if (e.target === tmdbModal) closeTmdbModal();
  });

  loadTmdbBtn.addEventListener("click", async () => {
    const key = tmdbKeyInput.value.trim();
    if (!key) {
      tmdbStatusMsg.textContent = "Please enter your TMDB API key.";
      return;
    }
    tmdbStatusMsg.textContent = "Loading films from TMDB...";
    try {
      const movies = await fetchFromTmdb(key);
      localStorage.setItem(TMDB_KEY_STORAGE, key);
      state.tmdbMovies = movies;
      saveTmdbCache(movies);
      state.media = "movie";
      document.querySelectorAll(".media-tab").forEach((t) => {
        t.classList.toggle("is-active", t.dataset.media === "movie");
      });
      tmdbStatusMsg.textContent = `Loaded ${movies.length} films onto your shelf.`;
      renderShelves();
      window.setTimeout(closeTmdbModal, 600);
    } catch (err) {
      tmdbStatusMsg.textContent = err.message || "Failed to load films.";
    }
  });

  resetSampleBtn.addEventListener("click", () => {
    state.tmdbMovies = null;
    saveTmdbCache(null);
    tmdbStatusMsg.textContent = "Restored sample films.";
    renderShelves();
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".shelf-slot")) {
      document.querySelectorAll(".shelf-slot.is-expanded").forEach((el) => {
        el.classList.remove("is-expanded");
      });
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (detailModal.classList.contains("is-open")) closeDetailModal();
      if (myPageModal.classList.contains("is-open")) closeMyPageModal();
      if (addMovieModal.classList.contains("is-open")) closeAddMovieModal();
      if (tmdbModal.classList.contains("is-open")) closeTmdbModal();
    }
  });

  // Initial render (uses cached state immediately)
  renderShelves();

  // Pull synced state from Supabase (PC / mobile / any browser share the same shelf)
  loadCloudState();

  // Auto-load from TMDB on startup via Vercel proxy or saved local key
  const savedTmdbKey = getTmdbKey();
  if ((savedTmdbKey || isProxyAvailable()) && !state.tmdbMovies) {
    fetchFromTmdb(savedTmdbKey)
      .then((movies) => {
        state.tmdbMovies = movies;
        saveTmdbCache(movies);
        if (state.media === "movie") renderShelves();
      })
      .catch(() => {
        // Keep current shelf silently if offline/unconfigured
      });
  }
})();
