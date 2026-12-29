(() => {
  const TILE_SIZE = 44;
  const MAX_HAND_SIZE = 12;
  const PLAYER_RADIUS = 12;
  const PLAYER_SPEED = 185;
  const MAX_PLAYER_HEARTS = 3;

  const keysHeld = new Set();
  const joystickVec = { x: 0, y: 0 };

  const SHIRT_COLORS = {
    blue: "#2563eb",
    red: "#dc2626",
    green: "#16a34a",
    purple: "#9333ea",
  };

  const BLOCKED_TILES = new Set([1, 3, 6, 9]);
  const TALL_GRASS_TILES = new Set([2, 7]);

  const WILD_CREATURES = [
    { id: "w_leaf", name: "🌿 גבעולון (פרא)", element: "עשב", color: "#22c55e", max_hearts: 2, difficulty: 1, biome: "forest" },
    { id: "w_butter", name: "🦋 פרפרון (פרא)", element: "רוח", color: "#38bdf8", max_hearts: 2, difficulty: 1, biome: "forest" },
    { id: "w_fox", name: "🦊 שועלי (פרא)", element: "אש", color: "#f97316", max_hearts: 2, difficulty: 1, biome: "desert" },
    { id: "w_bee", name: "🐝 דבשון (פרא)", element: "ברק", color: "#eab308", max_hearts: 3, difficulty: 1, biome: "desert" },
  ];

  const COSMETIC_CATALOG = {
    shirt_blue: { name: "👕 חולצה כחולה", slot: "shirt", val: "blue" },
    shirt_red: { name: "👕 חולצה אדומה", slot: "shirt", val: "red" },
    shirt_green: { name: "👕 חולצה ירוקה", slot: "shirt", val: "green" },
    shirt_purple: { name: "👕 חולצה סגולה", slot: "shirt", val: "purple" },
    hat_cap: { name: "🧢 כובע מאמן", slot: "hat", val: "cap" },
    hat_glasses: { name: "🕶️ משקפי שמש", slot: "hat", val: "glasses" },
    hat_wizard: { name: "🧙 כובע קוסם", slot: "hat", val: "wizard" },
    hat_ears: { name: "🐰 אוזניים חמודות", slot: "hat", val: "ears" },
    hat_crown: { name: "👑 כתר זהב", slot: "hat", val: "crown" },
    skin_none: { name: "🧑 מראה רגיל", slot: "skin", val: "none" },
    skin_knight: { name: "🛡️ אביר זהב", slot: "skin", val: "knight" },
    skin_ninja: { name: "🥷 נינג'ה סגול", slot: "skin", val: "ninja" },
    skin_astro: { name: "👩‍🚀 אסטרונאוט חלל", slot: "skin", val: "astro" },
  };

  const ACHIEVEMENTS = [
    { id: "first_capture", title: "🐣 צעד ראשון", desc: "לכידת היצור הראשון במפה" },
    { id: "three_captures", title: "⚔️ לוחם אמיץ", desc: "לכידת 3 יצורים שונים" },
    { id: "five_captures", title: "🛡️ פותח השערים", desc: "הבסת 5 יצורים ופתיחת הבוס" },
    { id: "boss_slayer", title: "👑 קוטל הבוס", desc: "הבסת הבוס האגדי מגה-קלקול" },
    { id: "clean_battle", title: "💎 ניצחון נקי", desc: "ניצחון בקרב בלי לאבד אף לב" },
    { id: "perfect_chest", title: "🧮 אלוף התיבה", desc: "השלמת תיבה (3 ברצף) בלי טעות" },
    { id: "four_chests", title: "📚 חוקר הלוח", desc: "פתיחת 4 תיבות תרגול שונות" },
    { id: "all_chests", title: "🎓 פרופסור לכפל", desc: "פתיחת כל 8 התיבות במפה" },
    { id: "paren_master", title: "🧠 גאון הסוגריים", desc: "פגיעה ביצור עם סוגריים ( )" },
    { id: "combo_5", title: "🔥 בלתי עציר", desc: "רצף של 5 פגיעות מדויקות" },
    { id: "combo_10", title: "⚡ ברק מחשבתי", desc: "רצף של 10 פגיעות מדויקות" },
    { id: "use_joker", title: "🃏 קוסם הג'וקר", desc: "שימוש בקלף ג'וקר בקרב" },
    { id: "use_double", title: "💥 מכה כפולה", desc: "הורדת 2 לבבות במכה עם ⚡×2" },
    { id: "use_reroll", title: "🔄 משנה גורל", desc: "שימוש בקלף רענון מטרה" },
    { id: "rich_150", title: "💰 חוסך זהב", desc: "צבירת 150 מטבעות במקביל" },
    { id: "buy_cosmetic", title: "👕 סטייליסט", desc: "רכישת פריט אופנה/אקססורי בחנות" },
    { id: "buy_two_skins", title: "👑 מלך האופנה", desc: "רכישת 2 סקינים מלאים בחנות" },
    { id: "grass_first", title: "🍀 הפתעה בדשא", desc: "מציאת אוצר ראשון בדשא הגבוה" },
    { id: "grass_five", title: "🗺️ מגלה ארצות", desc: "מציאת 5 הפתעות בדשא הגבוה" },
    { id: "score_1000", title: "🌟 אגדת MathMon", desc: "הגעה ל-1,000 נקודות ניקוד" },
  ];

  const state = {
    user: null,
    gradeLevel: "3-4",
    muted: false,
    worldMap: [],
    creatures: [],
    chests: [],
    stations: [],
    player: { x: 66, y: 66, facing: "down", hearts: MAX_PLAYER_HEARTS, walkPhase: 0, isMoving: false },
    avatar: { shirt: "blue", hat: "cap", skin: "none", owned: ["shirt_blue", "hat_cap", "skin_none"] },
    achievements: new Set(),
    openedChestIds: new Set(),
    grassDistance: 0,
    grassFinds: 0,
    grassCoinsSinceBattle: 0,
    wildGrassDistance: 0,
    lastGrassCoinTile: null,
    chestMistakeInCurrent: false,
    battleTookDamage: false,
    floatingTexts: [], // {text, x, y, life, color}
    battleCooldownUntil: 0,
    hudCoinTimer: null,
    lastTriggeredTile: null,
    hand: [],
    coins: 0,
    combo: 0,
    score: 0,
    capturedCount: 0,
    defeatedRegularCount: 0,
    bossUnlocked: false,
    playSeconds: 0,
    pendingHeartbeatSeconds: 0,
    mode: "AUTH",
    activeChest: null,
    chestQuestions: [],
    chestIndex: 0,
    activeCreature: null,
    battleTarget: 0,
    battleHint: "",
    exprTokens: [],
    usedCardIds: new Set(),
    pendingJokerCard: null,
  };

  let timerInterval = null;
  let lastFrameTime = performance.now();
  let audioCtx = null;

  const $ = (id) => document.getElementById(id);

  // =========================================================
  // מנוע סאונד רב-שכבתי (Web Audio API)
  // =========================================================

  function getAudioCtx() {
    if (state.muted) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    return audioCtx;
  }

  function playNote(freq, startDelay, duration, type = "triangle", vol = 0.08) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const t = ctx.currentTime + startDelay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    } catch (_) {}
  }

  function playCoinSfx() {
    playNote(987.77, 0, 0.09, "sine", 0.08);
    playNote(1318.51, 0.07, 0.22, "sine", 0.09);
  }

  function playSuccessSfx() {
    playNote(523.25, 0, 0.12, "triangle", 0.09);
    playNote(659.25, 0.08, 0.12, "triangle", 0.09);
    playNote(783.99, 0.16, 0.24, "triangle", 0.1);
  }

  function playAchievementSfx() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      playNote(f, i * 0.07, 0.25, "sine", 0.08);
    });
  }

  function playErrorSfx() {
    playNote(260, 0, 0.14, "sawtooth", 0.06);
    playNote(190, 0.1, 0.2, "sawtooth", 0.06);
  }

  function playBossUnlockSfx() {
    playNote(220, 0, 0.22, "sawtooth", 0.07);
    playNote(277.18, 0.15, 0.22, "triangle", 0.08);
    playNote(329.63, 0.3, 0.22, "triangle", 0.09);
    playNote(440, 0.45, 0.38, "triangle", 0.11);
  }

  // =========================================================
  // עזרי API, התראות צפות והישגים
  // =========================================================

  async function api(url, method = "GET", body = null) {
    const opts = { method, headers: {} };
    if (body !== null) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(url, opts);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "שגיאת שרת");
    return data;
  }

  function formatTime(totalSec) {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function showToast(text) {
    const container = $("toast-container");
    const div = document.createElement("div");
    div.className = "toast-item";
    div.textContent = text;
    container.appendChild(div);
    setTimeout(() => div.remove(), 3300);
  }

  function awardCoins(amount, x = state.player.x, y = state.player.y) {
    if (amount <= 0) return;
    state.coins += amount;
    playCoinSfx();
    const stackOffset = Math.min(state.floatingTexts.length, 4) * 20;
    state.floatingTexts.push({
      text: `+${amount}🪙`,
      x,
      y: y - 18 - stackOffset,
      life: 1.5,
      color: "#facc15",
    });

    const pop = $("hud-coin-pop");
    if (pop) {
      pop.textContent = `+${amount}🪙`;
      pop.classList.add("show");
      if (state.hudCoinTimer) clearTimeout(state.hudCoinTimer);
      state.hudCoinTimer = setTimeout(() => pop.classList.remove("show"), 1400);
    }

    if (state.coins >= 150) unlockAchievement("rich_150");
    updateHud();
  }

  function addScore(points) {
    state.score += points;
    if (state.score >= 1000) unlockAchievement("score_1000");
  }

  async function unlockAchievement(id) {
    if (state.achievements.has(id)) return;
    state.achievements.add(id);
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    if (ach) {
      playAchievementSfx();
      showToast(`🎖️ הישג חדש נפתח: ${ach.title}`);
    }
    if (state.user && state.user.role !== "guest") {
      try {
        await api("/api/achievements/save", "POST", { achievements: [...state.achievements] });
      } catch (_) {}
    }
  }

  async function saveAvatarToServer() {
    if (state.user && state.user.role !== "guest") {
      try {
        await api("/api/avatar/save", "POST", { avatar: state.avatar });
      } catch (_) {}
    }
  }

  function showAuthError(msg) {
    const el = $("auth-error");
    el.textContent = msg;
    el.classList.remove("hidden");
  }

  function hideAuthError() {
    $("auth-error").classList.add("hidden");
  }

  // =========================================================
  // ג'ויסטיק אנלוגי 360°
  // =========================================================

  function resetJoystick() {
    joystickVec.x = 0;
    joystickVec.y = 0;
    const fj = $("floating-joystick");
    const knob = $("joystick-knob");
    if (knob) {
      knob.style.left = "50%";
      knob.style.top = "50%";
    }
    if (fj) {
      fj.classList.add("hidden");
    }
  }

  function initJoystick() {
    const zone = $("game-screen");
    const fj = $("floating-joystick");
    const knob = $("joystick-knob");
    if (!zone || !fj || !knob) return;

    let activePointerId = null;
    let originX = 0;
    let originY = 0;

    const getMaxDist = () => {
      const w = fj.offsetWidth || 110;
      return w * 0.38;
    };

    const updateFromPointer = (clientX, clientY) => {
      const w = fj.offsetWidth || 110;
      const maxDist = getMaxDist();
      let dx = clientX - originX;
      let dy = clientY - originY;
      const dist = Math.hypot(dx, dy);
      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }

      knob.style.left = `${50 + (dx / w) * 100}%`;
      knob.style.top = `${50 + (dy / w) * 100}%`;

      const nx = dx / maxDist;
      const ny = dy / maxDist;
      if (Math.hypot(nx, ny) < 0.12) {
        joystickVec.x = 0;
        joystickVec.y = 0;
      } else {
        joystickVec.x = nx;
        joystickVec.y = ny;
      }
    };

    zone.addEventListener("pointerdown", (e) => {
      if (state.mode !== "MAP") return;
      if (e.target.closest("button, a, input, select, .modal, .top-bar, .rotate-overlay")) return;
      if (activePointerId !== null) return;

      e.preventDefault();
      activePointerId = e.pointerId;
      originX = e.clientX;
      originY = e.clientY;

      fj.style.left = `${originX}px`;
      fj.style.top = `${originY}px`;
      knob.style.left = "50%";
      knob.style.top = "50%";
      fj.classList.remove("hidden");

      try { zone.setPointerCapture(e.pointerId); } catch (_) {}
      updateFromPointer(e.clientX, e.clientY);
    });

    zone.addEventListener("pointermove", (e) => {
      if (activePointerId !== e.pointerId) return;
      e.preventDefault();
      updateFromPointer(e.clientX, e.clientY);
    });

    const release = (e) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      resetJoystick();
    };
    zone.addEventListener("pointerup", release);
    zone.addEventListener("pointercancel", release);
    window.addEventListener("blur", () => {
      activePointerId = null;
      resetJoystick();
    });

    // כפתור מסך מלא + נעילת רוחב (נתמך בעיקר באנדרואיד כרום)
    const enterLandscapeFullscreen = async () => {
      try {
        const el = document.documentElement;
        if (!document.fullscreenElement && el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock("landscape");
        }
      } catch (_) {}
    };
    const fsBtn = $("fullscreen-btn");
    const rotateFsBtn = $("rotate-fs-btn");
    if (fsBtn) fsBtn.addEventListener("click", enterLandscapeFullscreen);
    if (rotateFsBtn) rotateFsBtn.addEventListener("click", enterLandscapeFullscreen);
  }

  // =========================================================
  // התחברות, הרשמה ואורח
  // =========================================================

  async function enterGameWithUser(user) {
    state.user = user;
    state.playSeconds = user.play_time_seconds || 0;
    state.achievements = new Set(user.achievements || []);
    const av = user.avatar || {};
    state.avatar = {
      shirt: av.shirt || "blue",
      hat: av.hat || "cap",
      skin: av.skin || "none",
      owned: Array.isArray(av.owned) ? [...new Set(["shirt_blue", "hat_cap", "skin_none", ...av.owned])] : ["shirt_blue", "hat_cap", "skin_none"],
    };

    state.gradeLevel = $("grade-select").value || "3-4";
    $("hud-grade-select").value = state.gradeLevel;

    $("auth-screen").classList.add("hidden");
    $("game-screen").classList.remove("hidden");

    const roleMap = { child: "ילד", admin: "מנהל (Admin)", guest: "אורח" };
    $("hud-username").textContent = user.username;
    $("hud-role").textContent = roleMap[user.role] || user.role;

    if (user.role === "admin") $("admin-btn").classList.remove("hidden");
    else $("admin-btn").classList.add("hidden");

    await startNewGame();
    startPlayTimer();
  }

  async function startNewGame() {
    const data = await api("/api/game/start", "POST");
    state.worldMap = data.world_map;
    state.playerStart = data.player_start || { row: 9, col: 13 };
    state.creatures = data.creatures.map((c, idx) => ({
      ...c,
      homeX: c.col * TILE_SIZE + TILE_SIZE / 2,
      homeY: c.row * TILE_SIZE + TILE_SIZE / 2,
      x: c.col * TILE_SIZE + TILE_SIZE / 2,
      y: c.row * TILE_SIZE + TILE_SIZE / 2,
      dirX: idx % 2 === 0 ? 1 : 0,
      dirY: idx % 2 === 1 ? 1 : 0,
      current_hearts: c.max_hearts,
      defeated: false,
    }));
    state.chests = data.chests.map((ch) => ({ ...ch, opened: false, cooldown: 0 }));
    state.stations = data.stations || [];
    state.player = {
      x: (state.playerStart ? state.playerStart.col : 13) * TILE_SIZE + TILE_SIZE / 2,
      y: (state.playerStart ? state.playerStart.row : 9) * TILE_SIZE + TILE_SIZE / 2,
      facing: "down",
      hearts: MAX_PLAYER_HEARTS,
      walkPhase: 0,
      isMoving: false,
    };
    state.lastTriggeredTile = null;
    state.openedChestIds = new Set();
    state.grassDistance = 0;
    state.grassFinds = 0;
    state.grassCoinsSinceBattle = 0;
    state.wildGrassDistance = 0;
    state.lastGrassCoinTile = null;
    state.floatingTexts = [];
    state.hand = data.starter_cards.map((c, i) => ({
      id: `init_${Date.now()}_${i}`,
      type: c.type,
      value: c.value,
      label: c.label,
    }));
    state.coins = 20;
    state.combo = 0;
    state.score = 0;
    state.capturedCount = 0;
    state.defeatedRegularCount = 0;
    state.bossUnlocked = false;
    state.mode = "MAP";
    keysHeld.clear();
    resetJoystick();
    $("hud-games").textContent = data.games_played;
    $("status-banner").textContent = "הביסו 5 יצורים שונים במפה כדי לזמן את הבוס האגדי! (0/5)";
    updateHud();
    renderMap(performance.now());
  }

  function startPlayTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(async () => {
      if (!state.user) return;
      state.playSeconds += 1;
      state.pendingHeartbeatSeconds += 1;
      $("hud-time").textContent = formatTime(state.playSeconds);

      if (state.pendingHeartbeatSeconds >= 10) {
        const toSend = state.pendingHeartbeatSeconds;
        state.pendingHeartbeatSeconds = 0;
        try { await api("/api/heartbeat", "POST", { seconds: toSend }); } catch (_) {}
      }
    }, 1000);
  }

  function updateHud() {
    $("hud-player-hearts").textContent = "❤️".repeat(state.player.hearts) + "🤍".repeat(Math.max(0, MAX_PLAYER_HEARTS - state.player.hearts));
    $("hud-coins").textContent = state.coins;
    $("hud-combo").textContent = state.combo;
    $("hud-time").textContent = formatTime(state.playSeconds);
    $("hud-captured").textContent = `${state.capturedCount}/${state.creatures.length}`;
    $("hand-count").textContent = state.hand.length;

    const grid = $("hand-preview");
    grid.innerHTML = "";
    if (state.hand.length === 0) {
      grid.innerHTML = `<span style="color:#ef4444">אין קלפים! גשו לתיבת תרגול.</span>`;
      return;
    }
    state.hand.forEach((c) => {
      const div = document.createElement("div");
      div.className = `card-chip card-${c.type}`;
      div.textContent = c.label;
      grid.appendChild(div);
    });
  }

  // =========================================================
  // תנועה, יצורים נעים, הפתעות בדשא וגרפיקה משופרת
  // =========================================================

  function isBlockedAt(px, py) {
    const corners = [
      [px - PLAYER_RADIUS, py - PLAYER_RADIUS],
      [px + PLAYER_RADIUS, py - PLAYER_RADIUS],
      [px - PLAYER_RADIUS, py + PLAYER_RADIUS],
      [px + PLAYER_RADIUS, py + PLAYER_RADIUS],
    ];
    for (const [cx, cy] of corners) {
      const col = Math.floor(cx / TILE_SIZE);
      const row = Math.floor(cy / TILE_SIZE);
      if (row < 0 || row >= state.worldMap.length || col < 0 || col >= state.worldMap[0].length) return true;
      const tile = state.worldMap[row][col];
      if (BLOCKED_TILES.has(tile)) return true;
    }
    return false;
  }

  function updateCreatures(dt) {
    const speed = 26;
    state.creatures.forEach((cr) => {
      if (cr.defeated || cr.is_boss) return;
      if (cr.is_boss && !state.bossUnlocked) return;

      const nx = cr.x + cr.dirX * speed * dt;
      const ny = cr.y + cr.dirY * speed * dt;
      const distHome = Math.hypot(nx - cr.homeX, ny - cr.homeY);

      if (distHome > 34 || isBlockedAt(nx, ny)) {
        cr.dirX = -cr.dirX;
        cr.dirY = -cr.dirY;
      } else {
        cr.x = nx;
        cr.y = ny;
      }
    });
  }

  function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (state.mode === "MAP" && state.worldMap.length > 0) {
      updateCreatures(dt);

      // עדכון טקסטים צפים (+מטבעות)
      state.floatingTexts.forEach((ft) => {
        ft.y -= 28 * dt;
        ft.life -= dt;
      });
      state.floatingTexts = state.floatingTexts.filter((ft) => ft.life > 0);

      let vx = joystickVec.x;
      let vy = joystickVec.y;
      if (keysHeld.has("up")) vy -= 1;
      if (keysHeld.has("down")) vy += 1;
      if (keysHeld.has("left")) vx -= 1;
      if (keysHeld.has("right")) vx += 1;

      const mag = Math.hypot(vx, vy);
      if (mag > 0.05) {
        state.player.isMoving = true;
        state.player.walkPhase += dt * 12;

        const speedFactor = Math.min(1, mag);
        const moveX = (vx / mag) * PLAYER_SPEED * speedFactor * dt;
        const moveY = (vy / mag) * PLAYER_SPEED * speedFactor * dt;

        if (Math.abs(moveX) > Math.abs(moveY)) state.player.facing = moveX > 0 ? "right" : "left";
        else if (moveY !== 0) state.player.facing = moveY > 0 ? "down" : "up";

        const prevRow = Math.floor(state.player.y / TILE_SIZE);
        const prevCol = Math.floor(state.player.x / TILE_SIZE);

        const oldX = state.player.x;
        const oldY = state.player.y;
        if (!isBlockedAt(state.player.x + moveX, state.player.y)) state.player.x += moveX;
        if (!isBlockedAt(state.player.x, state.player.y + moveY)) state.player.y += moveY;

        const stepDist = Math.hypot(state.player.x - oldX, state.player.y - oldY);
        const newRow = Math.floor(state.player.y / TILE_SIZE);
        const newCol = Math.floor(state.player.x / TILE_SIZE);

        // הפתעות בדשא הגבוה: מטבעות (עד פעמיים בין קרבות) + יצורי פרא!
        const curGrassTile = `${newRow},${newCol}`;
        if (state.worldMap[newRow] && TALL_GRASS_TILES.has(state.worldMap[newRow][newCol])) {
          if (state.grassCoinsSinceBattle < 2 && curGrassTile !== state.lastGrassCoinTile) {
            state.grassDistance += stepDist;
            if (state.grassDistance >= 170) {
              state.grassDistance = 0;
              state.grassCoinsSinceBattle += 1;
              state.lastGrassCoinTile = curGrassTile;
              const bonus = [10, 15, 20][Math.floor(Math.random() * 3)];
              state.grassFinds += 1;
              awardCoins(bonus, state.player.x, state.player.y);
              $("status-banner").textContent = `🍀 +${bonus}🪙 (${state.grassCoinsSinceBattle}/2)`;
              unlockAchievement("grass_first");
              if (state.grassFinds >= 5) unlockAchievement("grass_five");
            }
          }

          if (now >= state.battleCooldownUntil) {
            state.wildGrassDistance += stepDist;
            if (state.wildGrassDistance >= 230) {
              state.wildGrassDistance = 0;
              const attackCards = state.hand.filter((card) => card.type !== "reroll");
              if (attackCards.length >= 2) {
                const curTile = state.worldMap[newRow][newCol];
                const biome = curTile === 7 ? "desert" : "forest";
                const pool = WILD_CREATURES.filter((w) => w.biome === biome);
                const tpl = (pool.length ? pool : WILD_CREATURES)[Math.floor(Math.random() * (pool.length || WILD_CREATURES.length))];
                const wildCr = {
                  id: `wild_${Date.now()}`,
                  name: tpl.name,
                  element: tpl.element,
                  color: tpl.color,
                  max_hearts: tpl.max_hearts,
                  current_hearts: tpl.max_hearts,
                  difficulty: tpl.difficulty,
                  is_boss: false,
                  is_wild: true,
                  x: state.player.x,
                  y: state.player.y,
                  defeated: false,
                };
                keysHeld.clear();
                resetJoystick();
                playBossUnlockSfx();
                $("status-banner").textContent = `🌿 ${wildCr.name} קפץ מהדשא!`;
                openBattleModal(wildCr);
              }
            }
          }
        }

        if (newRow !== prevRow || newCol !== prevCol) {
          state.chests.forEach((ch) => {
            if (ch.opened) {
              ch.cooldown -= 1;
              if (ch.cooldown <= 0) ch.opened = false;
            }
          });
        }

        const tileKey = `${newRow},${newCol}`;
        if (state.lastTriggeredTile !== tileKey) {
          state.lastTriggeredTile = null;
          checkTileInteraction(newRow, newCol, tileKey);
        }
      } else {
        state.player.isMoving = false;
      }

      // בדיקת מגע עם יצור נע (מרחק פיקסלים, עם השהיה אחרי בריחה)
      const hitCreature = now >= state.battleCooldownUntil
        ? state.creatures.find(
            (cr) => !cr.defeated && (!cr.is_boss || state.bossUnlocked) && Math.hypot(cr.x - state.player.x, cr.y - state.player.y) < 26
          )
        : null;
      if (hitCreature) {
        const attackableCards = state.hand.filter((card) => card.type !== "reroll");
        if (attackableCards.length >= 2) {
          keysHeld.clear();
          resetJoystick();
          openBattleModal(hitCreature);
        } else {
          $("status-banner").textContent = `נתקלת ב-${hitCreature.name}, אבל צריך לפחות 2 קלפי תקיפה! גש לתיבת תרגול.`;
        }
      }

      renderMap(now);
    }

    requestAnimationFrame(gameLoop);
  }

  function drawPlayerAvatar(ctx, px, py, now, avatarOverride = state.avatar, isMovingOverride = state.player.isMoving) {
    const bob = isMovingOverride ? Math.sin(state.player.walkPhase) * 2.4 : Math.sin(now / 650) * 0.6;
    const legOff = isMovingOverride ? Math.sin(state.player.walkPhase) * 4.2 : 0;
    const armOff = isMovingOverride ? -Math.sin(state.player.walkPhase) * 3.5 : 0;

    ctx.save();
    // צל רך מתחת לדמות
    ctx.fillStyle = "rgba(15, 23, 42, 0.32)";
    ctx.beginPath();
    ctx.ellipse(px, py + 17, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // מגפיים / רגליים
    ctx.fillStyle = "#451a03";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(px - 8, py + 9 + legOff * 0.45, 6, 8, 3);
    ctx.roundRect(px + 2, py + 9 - legOff * 0.45, 6, 8, 3);
    ctx.fill();
    ctx.stroke();

    const skin = avatarOverride.skin;
    let bodyColor = SHIRT_COLORS[avatarOverride.shirt] || "#2563eb";
    let bodyLight = "#60a5fa";
    if (avatarOverride.shirt === "red") bodyLight = "#f87171";
    else if (avatarOverride.shirt === "green") bodyLight = "#4ade80";
    else if (avatarOverride.shirt === "purple") bodyLight = "#c084fc";

    if (skin === "knight") { bodyColor = "#eab308"; bodyLight = "#fef08a"; }
    else if (skin === "ninja") { bodyColor = "#4c1d95"; bodyLight = "#7c3aed"; }
    else if (skin === "astro") { bodyColor = "#e2e8f0"; bodyLight = "#ffffff"; }

    // גלימה קלה לנינג'ה / אביר
    if (skin === "knight") {
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(px - 10, py + bob);
      ctx.lineTo(px + 10, py + bob);
      ctx.lineTo(px + 13, py + 15 + bob);
      ctx.lineTo(px - 13, py + 15 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // ידיים
    ctx.fillStyle = skin === "astro" ? "#f1f5f9" : (skin === "ninja" ? "#3b0764" : "#fde68a");
    ctx.beginPath();
    ctx.arc(px - 12, py + 4 + bob + armOff * 0.4, 3.8, 0, Math.PI * 2);
    ctx.arc(px + 12, py + 4 + bob - armOff * 0.4, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // גוף / חולצה עם גרדיאנט רך
    const bGrad = ctx.createRadialGradient(px - 4, py + 1 + bob, 2, px, py + 5 + bob, 13);
    bGrad.addColorStop(0, bodyLight);
    bGrad.addColorStop(1, bodyColor);
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.roundRect(px - 10.5, py - 2 + bob, 21, 15, 7);
    ctx.fill();
    ctx.stroke();

    // חגורה קטנה / כפתורי חליפה
    if (skin === "astro") {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(px - 4, py + 3 + bob, 8, 5);
      ctx.fillStyle = "#f97316";
      ctx.fillRect(px - 2, py + 4 + bob, 4, 2);
    } else if (skin !== "ninja") {
      ctx.fillStyle = skin === "knight" ? "#fef08a" : "#78350f";
      ctx.fillRect(px - 9.5, py + 8 + bob, 19, 2.5);
    }

    // ראש עם גרדיאנט עור חמים
    const headBase = skin === "ninja" ? "#312e81" : "#ffdfc4";
    const headHi = skin === "ninja" ? "#4338ca" : "#fff1e6";
    const hGrad = ctx.createRadialGradient(px - 3, py - 12 + bob, 2, px, py - 8 + bob, 12);
    hGrad.addColorStop(0, headHi);
    hGrad.addColorStop(1, headBase);
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.arc(px, py - 8 + bob, 10.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // שיער חום רך (כשאין נינג'ה)
    if (skin !== "ninja") {
      ctx.fillStyle = "#78350f";
      ctx.beginPath();
      ctx.arc(px, py - 11.5 + bob, 10.2, Math.PI * 0.95, Math.PI * 2.05);
      ctx.lineTo(px + 9, py - 7 + bob);
      ctx.lineTo(px + 5, py - 11 + bob);
      ctx.lineTo(px, py - 8.5 + bob);
      ctx.lineTo(px - 5, py - 11 + bob);
      ctx.lineTo(px - 9, py - 7 + bob);
      ctx.closePath();
      ctx.fill();
    }

    // לחיים ורודות חמודות
    if (skin !== "ninja") {
      ctx.fillStyle = "rgba(251, 113, 133, 0.45)";
      ctx.beginPath();
      ctx.ellipse(px - 6, py - 4.5 + bob, 2.5, 1.5, 0, 0, Math.PI * 2);
      ctx.ellipse(px + 6, py - 4.5 + bob, 2.5, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // עיניים גדולות עם ברק
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(px - 4, py - 7 + bob, 2.2, 0, Math.PI * 2);
    ctx.arc(px + 4, py - 7 + bob, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(px - 4.7, py - 7.8 + bob, 0.9, 0, Math.PI * 2);
    ctx.arc(px + 3.3, py - 7.8 + bob, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // חיוך קטן
    if (skin !== "ninja") {
      ctx.strokeStyle = "#7c2d12";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, py - 4.5 + bob, 2.8, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // סקינים מלאים
    if (skin === "astro") {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(px, py - 8 + bob, 13.5, 0, Math.PI * 2);
      ctx.stroke();
      // השתקפות זכוכית על הקסדה
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py - 8 + bob, 10.8, Math.PI * 1.15, Math.PI * 1.55);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (skin === "knight") {
      // קסדת אביר זהובה עם נוצה אדומה
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(px, py - 11.5 + bob, 11.2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.ellipse(px, py - 24 + bob, 3.5, 6.5, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    if (skin === "ninja") {
      // סרט נינג'ה אדום מתנפנף
      const flutter = Math.sin(now / 160) * 2.5;
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(px - 10.8, py - 13.5 + bob, 21.6, 4.2);
      ctx.beginPath();
      ctx.moveTo(px + 9, py - 11.5 + bob);
      ctx.lineTo(px + 18, py - 14 + bob + flutter);
      ctx.lineTo(px + 16, py - 9 + bob + flutter);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(px - 4, py - 13 + bob, 8, 3);
      ctx.restore();
      return;
    }

    // כובעים ואקססוריז
    const hat = avatarOverride.hat;
    if (hat === "cap") {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(px, py - 11 + bob, 10.8, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // מצחייה + סמל לבן
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.ellipse(px + 2, py - 11 + bob, 10.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(px, py - 15 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (hat === "glasses") {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(px - 9, py - 10 + bob, 7.5, 5.2, 1.8);
      ctx.roundRect(px + 1.5, py - 10 + bob, 7.5, 5.2, 1.8);
      ctx.fill();
      ctx.fillRect(px - 1.5, py - 8.5 + bob, 3, 2);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px - 7.5, py - 9 + bob);
      ctx.lineTo(px - 4, py - 6 + bob);
      ctx.moveTo(px + 3, py - 9 + bob);
      ctx.lineTo(px + 6.5, py - 6 + bob);
      ctx.stroke();
    } else if (hat === "wizard") {
      ctx.fillStyle = "#4c1d95";
      ctx.beginPath();
      ctx.ellipse(px, py - 14 + bob, 14.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#6d28d9";
      ctx.beginPath();
      ctx.moveTo(px - 10, py - 14.5 + bob);
      ctx.lineTo(px + 2, py - 31 + bob);
      ctx.lineTo(px + 10, py - 14.5 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // כוכב זהוב
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(px - 1, py - 21 + bob, 2.2, 0, Math.PI * 2);
      ctx.arc(px + 3.5, py - 17.5 + bob, 1.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (hat === "ears") {
      ctx.fillStyle = "#fbcfe8";
      ctx.beginPath();
      ctx.ellipse(px - 6.5, py - 21 + bob, 3.8, 8.2, -0.18, 0, Math.PI * 2);
      ctx.ellipse(px + 6.5, py - 21 + bob, 3.8, 8.2, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f472b6";
      ctx.beginPath();
      ctx.ellipse(px - 6.5, py - 20.5 + bob, 1.9, 5, -0.18, 0, Math.PI * 2);
      ctx.ellipse(px + 6.5, py - 20.5 + bob, 1.9, 5, 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (hat === "crown") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(px - 9, py - 15 + bob);
      ctx.lineTo(px - 10, py - 24 + bob);
      ctx.lineTo(px - 4, py - 19 + bob);
      ctx.lineTo(px, py - 26 + bob);
      ctx.lineTo(px + 4, py - 19 + bob);
      ctx.lineTo(px + 10, py - 24 + bob);
      ctx.lineTo(px + 9, py - 15 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#a855f7";
      ctx.beginPath();
      ctx.arc(px, py - 18.5 + bob, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCreatureSprite(ctx, cr, now) {
    const cx = cr.x;
    const cy = cr.y + Math.sin(now / 320 + cx * 0.05) * 1.8;
    const pulse = Math.sin(now / 300) * 2;

    ctx.save();
    // צל רך
    ctx.fillStyle = "rgba(15, 23, 42, 0.3)";
    ctx.beginPath();
    ctx.ellipse(cr.x, cr.y + 17, cr.is_boss ? 19 : 13, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.6;

    if (cr.is_boss) {
      // הילת בוס אגדי
      ctx.strokeStyle = "rgba(250, 204, 21, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 24 + pulse * 0.8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.8;

      // כנפי דרקון
      const flap = Math.sin(now / 180) * 5;
      ctx.fillStyle = "#7e22ce";
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 2);
      ctx.lineTo(cx - 28, cy - 16 + flap);
      ctx.lineTo(cx - 22, cy + 4 + flap * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx + 10, cy - 2);
      ctx.lineTo(cx + 28, cy - 16 + flap);
      ctx.lineTo(cx + 22, cy + 4 + flap * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // קרניים זהובות
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 15);
      ctx.lineTo(cx - 14, cy - 27);
      ctx.lineTo(cx - 3, cy - 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx + 8, cy - 15);
      ctx.lineTo(cx + 14, cy - 27);
      ctx.lineTo(cx + 3, cy - 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // גוף דרקון סגול
      const dGrad = ctx.createRadialGradient(cx - 5, cy - 5, 3, cx, cy, 20);
      dGrad.addColorStop(0, "#c084fc");
      dGrad.addColorStop(1, "#6b21a8");
      ctx.fillStyle = dGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 18.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // בטן בהירה
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, 9.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // כתר זהוב לבוס
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy - 17);
      ctx.lineTo(cx - 7, cy - 24);
      ctx.lineTo(cx - 2, cy - 20);
      ctx.lineTo(cx, cy - 26);
      ctx.lineTo(cx + 2, cy - 20);
      ctx.lineTo(cx + 7, cy - 24);
      ctx.lineTo(cx + 7, cy - 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (cr.element === "עשב") {
      // עלים מסביב + נבט חמוד על הראש (עליף / גבעולון)
      ctx.fillStyle = "#16a34a";
      ctx.beginPath();
      ctx.ellipse(cx - 13, cy + 2, 5.5, 9, 0.5, 0, Math.PI * 2);
      ctx.ellipse(cx + 13, cy + 2, 5.5, 9, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const gGrad = ctx.createRadialGradient(cx - 4, cy - 5, 2, cx, cy, 16);
      gGrad.addColorStop(0, "#86efac");
      gGrad.addColorStop(1, "#15803d");
      ctx.fillStyle = gGrad;
      ctx.beginPath();
      ctx.arc(cx, cy + 1, 14.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // נבט על הראש
      ctx.strokeStyle = "#14532d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 13);
      ctx.lineTo(cx, cy - 20);
      ctx.stroke();
      ctx.fillStyle = "#4ade80";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx - 5, cy - 20, 5.5, 3, -0.4, 0, Math.PI * 2);
      ctx.ellipse(cx + 5, cy - 20, 5.5, 3, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (cr.element === "מים") {
      // טיפת מים מבריקה עם סנפירים (מימו)
      const wGrad = ctx.createRadialGradient(cx - 4, cy - 3, 2, cx, cy + 2, 16);
      wGrad.addColorStop(0, "#bae6fd");
      wGrad.addColorStop(1, "#0284c7");
      ctx.fillStyle = wGrad;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 19);
      ctx.bezierCurveTo(cx + 16, cy - 4, cx + 17, cy + 16, cx, cy + 15);
      ctx.bezierCurveTo(cx - 17, cy + 16, cx - 16, cy - 4, cx, cy - 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // ברק מים
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.ellipse(cx - 5, cy - 6, 2.5, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (cr.element === "אש") {
      // שועל אש עם זנב להבה (להבון / שועלי)
      const flick = Math.sin(now / 110) * 3;
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(cx + 10, cy + 6);
      ctx.quadraticCurveTo(cx + 25, cy - 4 + flick, cx + 18, cy - 15 + flick);
      ctx.quadraticCurveTo(cx + 12, cy - 6, cx + 9, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(cx + 17, cy - 6 + flick * 0.5, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // אוזני שועל מחודדות
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 6);
      ctx.lineTo(cx - 10, cy - 22);
      ctx.lineTo(cx - 2, cy - 12);
      ctx.closePath();
      ctx.moveTo(cx + 12, cy - 6);
      ctx.lineTo(cx + 10, cy - 22);
      ctx.lineTo(cx + 2, cy - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const fGrad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, 15);
      fGrad.addColorStop(0, "#fdba74");
      fGrad.addColorStop(1, "#c2410c");
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (cr.element === "ברק") {
      // ברקיק: אוזני ברק זיגזג צהובות
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 10);
      ctx.lineTo(cx - 14, cy - 22);
      ctx.lineTo(cx - 6, cy - 18);
      ctx.lineTo(cx - 10, cy - 28);
      ctx.lineTo(cx - 2, cy - 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx + 8, cy - 10);
      ctx.lineTo(cx + 14, cy - 22);
      ctx.lineTo(cx + 6, cy - 18);
      ctx.lineTo(cx + 10, cy - 28);
      ctx.lineTo(cx + 2, cy - 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const eGrad = ctx.createRadialGradient(cx - 3, cy - 4, 2, cx, cy, 15);
      eGrad.addColorStop(0, "#fef08a");
      eGrad.addColorStop(1, "#eab308");
      ctx.fillStyle = eGrad;
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // לחיים אדומות חשמליות
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(cx - 8, cy + 4, 2.8, 0, Math.PI * 2);
      ctx.arc(cx + 8, cy + 4, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // גולם אבן עם גבישי ענבר זוהרים (סלעון)
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 8);
      ctx.lineTo(cx - 18, cy - 19);
      ctx.lineTo(cx - 6, cy - 13);
      ctx.closePath();
      ctx.moveTo(cx + 12, cy - 8);
      ctx.lineTo(cx + 18, cy - 19);
      ctx.lineTo(cx + 6, cy - 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const rGrad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, 17);
      rGrad.addColorStop(0, "#a8a29e");
      rGrad.addColorStop(1, "#57534e");
      ctx.fillStyle = rGrad;
      ctx.beginPath();
      ctx.roundRect(cx - 15, cy - 12, 30, 27, 7);
      ctx.fill();
      ctx.stroke();
    }

    // עיניים גדולות ומבריקות לכל היצורים
    const eyeY = cr.is_boss ? cy - 3 : cy - 1;
    const eyeOff = cr.is_boss ? 6 : 5;
    ctx.fillStyle = cr.element === "אדמה" ? "#fef08a" : "white";
    ctx.beginPath();
    ctx.arc(cx - eyeOff, eyeY, 3.6, 0, Math.PI * 2);
    ctx.arc(cx + eyeOff, eyeY, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(cx - eyeOff, eyeY, 1.9, 0, Math.PI * 2);
    ctx.arc(cx + eyeOff, eyeY, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(cx - eyeOff - 0.8, eyeY - 0.8, 0.9, 0, Math.PI * 2);
    ctx.arc(cx + eyeOff - 0.8, eyeY - 0.8, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // תווית לבבות מעל היצור
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    const badgeW = cr.is_boss ? 48 : 34;
    ctx.beginPath();
    ctx.roundRect(cx - badgeW / 2, cy - (cr.is_boss ? 39 : 30), badgeW, 15, 6);
    ctx.fill();
    ctx.fillStyle = cr.is_boss ? "#fde047" : "#fca5a5";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.fillText(cr.is_boss ? `👑♥${cr.current_hearts}` : `♥${cr.current_hearts}`, cx, cy - (cr.is_boss ? 28 : 19));
    ctx.restore();
  }

  function drawHealingSanctuary(ctx, cx, cy, now) {
    const pulse = Math.sin(now / 420);
    ctx.save();

    // הילת ריפוי רכה פועמת
    const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, 32 + pulse * 4);
    aura.addColorStop(0, "rgba(244, 114, 182, 0.55)");
    aura.addColorStop(0.6, "rgba(56, 189, 248, 0.25)");
    aura.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 34 + pulse * 4, 0, Math.PI * 2);
    ctx.fill();

    // בריכת שיש עגולה
    ctx.fillStyle = "#e2e8f0";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // מים מרפאים בצבע טורקיז-ורוד
    const wGrad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, 16);
    wGrad.addColorStop(0, "#fbcfe8");
    wGrad.addColorStop(0.55, "#67e8f9");
    wGrad.addColorStop(1, "#0ea5e9");
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 15.5, 0, Math.PI * 2);
    ctx.fill();

    // טבעת גלים נעה
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 8 + ((now / 35) % 9), 0, Math.PI * 2);
    ctx.stroke();

    // לב זוהר במרכז המזרקה
    ctx.fillStyle = "#e11d48";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";
    ctx.fillText("💖", cx, cy + 6 + Math.sin(now / 300) * 1.5);

    // עלי כותרת מרחפים מסביב למזרקה
    for (let i = 0; i < 4; i++) {
      const ang = now / 900 + i * (Math.PI / 2);
      const px = cx + Math.cos(ang) * 23;
      const py = cy + Math.sin(ang) * 23;
      ctx.fillStyle = i % 2 === 0 ? "#f9a8d4" : "#fef08a";
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // תווית קטנה
    ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
    ctx.beginPath();
    ctx.roundRect(cx - 22, cy - 34, 44, 14, 5);
    ctx.fill();
    ctx.fillStyle = "#fbcfe8";
    ctx.font = "bold 10px Arial";
    ctx.fillText("ריפוי", cx, cy - 23);
    ctx.restore();
  }

  function drawShopStall(ctx, cx, cy, now) {
    const pulse = Math.sin(now / 380) * 2;
    ctx.save();
    ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 22 + pulse * 0.5, 0, Math.PI * 2);
    ctx.stroke();

    // דוכן עץ
    ctx.fillStyle = "#92400e";
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - 17, cy - 6, 34, 20, 4);
    ctx.fill();
    ctx.stroke();

    // סוכך פסים סגול-זהב
    ctx.fillStyle = "#7c3aed";
    ctx.beginPath();
    ctx.roundRect(cx - 19, cy - 17, 38, 13, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#facc15";
    ctx.fillRect(cx - 11, cy - 16, 6, 11);
    ctx.fillRect(cx + 5, cy - 16, 6, 11);

    // שלט חנות
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
    ctx.beginPath();
    ctx.roundRect(cx - 22, cy - 34, 44, 14, 5);
    ctx.fill();
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 10px Arial";
    ctx.textAlign = "center";
    ctx.fillText("🏪 חנות", cx, cy - 23);
    ctx.restore();
  }

  function renderMap(now = performance.now()) {
    const canvas = $("map-canvas");
    if (!canvas || state.worldMap.length === 0) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const rows = state.worldMap.length;
    const cols = state.worldMap[0].length;
    const worldW = cols * TILE_SIZE;
    const worldH = rows * TILE_SIZE;

    // מצלמה חלקה שעוקבת אחרי השחקן ומצומדת לגבולות המפה
    const camX = Math.max(0, Math.min(worldW - canvas.width, state.player.x - canvas.width / 2));
    const camY = Math.max(0, Math.min(worldH - canvas.height, state.player.y - canvas.height / 2));

    const startCol = Math.max(0, Math.floor(camX / TILE_SIZE) - 1);
    const endCol = Math.min(cols - 1, Math.ceil((camX + canvas.width) / TILE_SIZE) + 1);
    const startRow = Math.max(0, Math.floor(camY / TILE_SIZE) - 1);
    const endRow = Math.min(rows - 1, Math.ceil((camY + canvas.height) / TILE_SIZE) + 1);

    const pulse = Math.sin(now / 350) * 2.5;

    ctx.save();
    ctx.translate(-camX, -camY);

    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const t = state.worldMap[r][c];
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;

        if (t === 0) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#d9f99d" : "#ecfccb";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          if ((r * 7 + c * 13) % 11 === 0) {
            ctx.fillStyle = "#f472b6";
            ctx.beginPath();
            ctx.arc(x + 12, y + 32, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.arc(x + 12, y + 32, 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (t === 1) {
          ctx.fillStyle = "#65a30d";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
          ctx.beginPath();
          ctx.ellipse(x + 22, y + 38, 13, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#78350f";
          ctx.fillRect(x + 18, y + 29, 8, 10);
          ctx.fillStyle = "#166534";
          ctx.beginPath();
          ctx.arc(x + 22, y + 18, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#22c55e";
          ctx.beginPath();
          ctx.arc(x + 18, y + 14, 9.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (t === 2) {
          ctx.fillStyle = "#4ade80";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          const sway = Math.sin(now / 520 + c * 0.7) * 2;
          ctx.strokeStyle = "#15803d";
          ctx.lineWidth = 2.2;
          [11, 22, 33].forEach((ox) => {
            ctx.beginPath();
            ctx.moveTo(x + ox, y + 38);
            ctx.lineTo(x + ox + sway, y + 13);
            ctx.stroke();
          });
          if ((r + c) % 3 === 0) {
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.arc(x + 29, y + 26, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (t === 3) {
          ctx.fillStyle = "#0ea5e9";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          const waveOff = Math.sin(now / 450 + c) * 3;
          ctx.strokeStyle = "#bae6fd";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x + 14, y + 20 + waveOff, 6, 0, Math.PI);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x + 30, y + 28 - waveOff, 6, 0, Math.PI);
          ctx.stroke();
        } else if (t === 4) {
          // חול חוף זהוב
          ctx.fillStyle = (r + c) % 2 === 0 ? "#fde68a" : "#fef08a";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          if ((r * 5 + c * 3) % 9 === 0) {
            ctx.fillStyle = "#f97316";
            ctx.beginPath();
            ctx.arc(x + 16, y + 24, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (t === 5) {
          // חול מדברי כתום
          ctx.fillStyle = (r + c) % 2 === 0 ? "#fdba74" : "#fed7aa";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "rgba(234, 88, 12, 0.25)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(x + 22, y + 22, 12, 0.2, 1.4);
          ctx.stroke();
        } else if (t === 6) {
          // קקטוס במדבר
          ctx.fillStyle = "#fdba74";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
          ctx.beginPath();
          ctx.ellipse(x + 22, y + 36, 10, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#15803d";
          ctx.beginPath();
          ctx.roundRect(x + 17, y + 10, 10, 26, 5);
          ctx.roundRect(x + 9, y + 18, 9, 6, 3);
          ctx.roundRect(x + 26, y + 15, 9, 6, 3);
          ctx.fill();
        } else if (t === 7) {
          // עשב מדברי יבש (מוציא יצורי פרא של מדבר)
          ctx.fillStyle = "#fbbf24";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          const sway = Math.sin(now / 480 + r) * 2;
          ctx.strokeStyle = "#b45309";
          ctx.lineWidth = 2;
          [12, 22, 32].forEach((ox) => {
            ctx.beginPath();
            ctx.moveTo(x + ox, y + 36);
            ctx.lineTo(x + ox + sway, y + 16);
            ctx.stroke();
          });
        } else if (t === 8) {
          // קרקע סלעית בהרי האבן
          ctx.fillStyle = (r + c) % 2 === 0 ? "#cbd5e1" : "#94a3b8";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          if ((r * 3 + c * 7) % 8 === 0) {
            ctx.fillStyle = "#64748b";
            ctx.beginPath();
            ctx.arc(x + 28, y + 16, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (t === 9) {
          // סלע עם גביש ענבר זוהר
          ctx.fillStyle = "#64748b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#475569";
          ctx.beginPath();
          ctx.roundRect(x + 6, y + 10, 32, 26, 8);
          ctx.fill();
          ctx.fillStyle = "#f59e0b";
          ctx.beginPath();
          ctx.moveTo(x + 22, y + 6);
          ctx.lineTo(x + 30, y + 19);
          ctx.lineTo(x + 22, y + 26);
          ctx.lineTo(x + 14, y + 19);
          ctx.closePath();
          ctx.fill();
        } else if (t === 10) {
          // שביל אבן כפרי
          ctx.fillStyle = "#fef3c7";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#d6d3d1";
          ctx.beginPath();
          ctx.roundRect(x + 4, y + 6, 16, 13, 4);
          ctx.roundRect(x + 24, y + 12, 16, 14, 4);
          ctx.roundRect(x + 8, y + 25, 18, 13, 4);
          ctx.fill();
        }
      }
    }

    // תחנות (חנות ומזרקה מפוארת לריפוי)
    state.stations.forEach((st) => {
      const cx = st.col * TILE_SIZE + TILE_SIZE / 2;
      const cy = st.row * TILE_SIZE + TILE_SIZE / 2;
      if (st.kind === "heal") drawHealingSanctuary(ctx, cx, cy, now);
      else drawShopStall(ctx, cx, cy, now);
    });

    // תיבות תרגול
    state.chests.forEach((ch) => {
      const cx = ch.col * TILE_SIZE + TILE_SIZE / 2;
      const cy = ch.row * TILE_SIZE + TILE_SIZE / 2;
      if (!ch.opened) {
        ctx.fillStyle = "rgba(250, 204, 21, 0.25)";
        ctx.beginPath();
        ctx.arc(cx, cy, 19 + pulse * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = ch.opened ? "#94a3b8" : "#d97706";
      ctx.beginPath();
      ctx.roundRect(cx - 14, cy - 10, 28, 22, 4);
      ctx.fill();
      ctx.fillStyle = ch.opened ? "#cbd5e1" : "#f59e0b";
      ctx.beginPath();
      ctx.roundRect(cx - 16, cy - 15, 32, 9, 3);
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.font = "bold 11px Arial";
      ctx.textAlign = "center";
      ctx.fillText(`×${ch.column}`, cx, cy + 7);
    });

    // יצורים מאוירים
    state.creatures.forEach((cr) => {
      if (cr.defeated) return;
      if (cr.is_boss && !state.bossUnlocked) return;
      drawCreatureSprite(ctx, cr, now);
    });

    // דמות השחקן
    drawPlayerAvatar(ctx, state.player.x, state.player.y, now);

    // טקסטים צפים של רווח מטבעות
    state.floatingTexts.forEach((ft) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life));
      ctx.font = "bold 16px Arial";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });

    ctx.restore();
  }

  async function checkTileInteraction(r, c, tileKey) {
    const station = state.stations.find((s) => s.row === r && s.col === c);
    if (station) {
      state.lastTriggeredTile = tileKey;
      keysHeld.clear();
      resetJoystick();
      if (station.kind === "heal") {
        state.player.hearts = MAX_PLAYER_HEARTS;
        playSuccessSfx();
        $("status-banner").textContent = "התרפאת בתחנת הריפוי! יש לך שוב 3 לבבות הגנה מלאים.";
        updateHud();
        return;
      }
      if (station.kind === "shop") {
        openShopModal();
        return;
      }
    }

    const chest = state.chests.find((ch) => ch.row === r && ch.col === c);
    if (chest) {
      state.lastTriggeredTile = tileKey;
      keysHeld.clear();
      resetJoystick();
      if (chest.opened) {
        $("status-banner").textContent = `תיבת ה-×${chest.column} נפתחה לאחרונה. תיטען בעוד ${chest.cooldown} צעדים.`;
        return;
      }
      await openChestModal(chest);
    }
  }

  // =========================================================
  // אתגר תיבת כפל / תרגול (עם מעקב סטטיסטיקה ל-Admin)
  // =========================================================

  async function openChestModal(chest) {
    state.mode = "CHEST";
    state.activeChest = chest;
    state.chestMistakeInCurrent = false;
    const data = await api("/api/chest/questions", "POST", {
      column: chest.column,
      grade_level: state.gradeLevel,
    });
    state.chestQuestions = data.questions;
    state.chestIndex = 0;

    $("chest-title").textContent = `תיבת תרגול — בסיס ${chest.column}`;
    $("chest-feedback").textContent = "";
    $("chest-answer").value = "";
    renderChestQuestion();
    $("chest-modal").classList.remove("hidden");
    $("chest-answer").focus();
  }

  function renderChestQuestion() {
    const q = state.chestQuestions[state.chestIndex];
    $("chest-streak").textContent = [0, 1, 2].map((i) => (i < state.chestIndex ? "★" : "☆")).join(" ");
    $("chest-question").textContent = q.prompt;
  }

  async function submitChestAnswer() {
    const raw = $("chest-answer").value.trim();
    if (!raw) return;
    const ans = parseInt(raw, 10);
    const q = state.chestQuestions[state.chestIndex];
    const isCorrect = ans === q.answer;

    // שמירת ניסיון לפי עמודה לניתוח בלוח Admin
    if (state.user && state.user.role !== "guest") {
      try {
        await api("/api/stats/column", "POST", { column: state.activeChest.column, correct: isCorrect });
      } catch (_) {}
    }

    if (isCorrect) {
      state.chestIndex += 1;
      addScore(20);

      if (state.chestIndex >= 3) {
        const reward = await api("/api/chest/reward", "POST", { column: state.activeChest.column });
        reward.cards.forEach((c, idx) => {
          if (state.hand.length < MAX_HAND_SIZE) {
            state.hand.push({
              id: `c_${Date.now()}_${idx}_${Math.random()}`,
              type: c.type,
              value: c.value,
              label: c.label,
            });
          }
        });
        state.activeChest.opened = true;
        state.activeChest.cooldown = 15;
        state.openedChestIds.add(state.activeChest.id);
        addScore(60);
        awardCoins(20);
        playSuccessSfx();

        if (!state.chestMistakeInCurrent) unlockAchievement("perfect_chest");
        if (state.openedChestIds.size >= 4) unlockAchievement("four_chests");
        if (state.openedChestIds.size >= 8) unlockAchievement("all_chests");

        $("chest-modal").classList.add("hidden");
        state.mode = "MAP";
        const labels = reward.cards.map((c) => c.label).join(", ");
        $("status-banner").textContent = `מעולה! קיבלת קלפים: [${labels}] וגם 30🪙!`;
        updateHud();
        renderMap();
        return;
      }

      awardCoins(5);
      playSuccessSfx();
      $("chest-feedback").style.color = "#22c55e";
      $("chest-feedback").textContent = "נכון! ממשיכים ברצף (+5🪙)!";
      $("chest-answer").value = "";
      renderChestQuestion();
    } else {
      playErrorSfx();
      state.chestMistakeInCurrent = true;
      $("chest-feedback").style.color = "#ef4444";
      $("chest-feedback").textContent = `אופס! התשובה הנכונה היא ${q.answer}. הרצף התאפס, נסה שוב!`;
      const data = await api("/api/chest/questions", "POST", {
        column: state.activeChest.column,
        grade_level: state.gradeLevel,
      });
      state.chestQuestions = data.questions;
      state.chestIndex = 0;
      $("chest-answer").value = "";
      renderChestQuestion();
    }
  }

  // =========================================================
  // קרב יצור (כולל סוגריים והישגים)
  // =========================================================

  async function openBattleModal(creature) {
    state.mode = "BATTLE";
    state.activeCreature = creature;
    state.battleTookDamage = false;
    $("joker-picker").classList.add("hidden");
    await loadNextBattleTarget();
    $("battle-feedback").textContent = "";
    $("battle-modal").classList.remove("hidden");
  }

  function isBossFinalHeart() {
    return state.activeCreature && state.activeCreature.is_boss && state.activeCreature.current_hearts === 1;
  }

  async function loadNextBattleTarget() {
    const numericValues = state.hand
      .filter((c) => c.value !== null && c.value !== undefined)
      .map((c) => c.value);
    const hasJoker = state.hand.some((c) => c.type === "joker");
    const poolForTarget = hasJoker && numericValues.length < 3
      ? [...numericValues, 2, 4, 5]
      : numericValues;

    const data = await api("/api/battle/target", "POST", {
      hand: poolForTarget,
      difficulty: state.activeCreature.difficulty,
      grade_level: state.gradeLevel,
      force_three_cards: isBossFinalHeart(),
    });
    state.battleTarget = data.target;
    state.battleHint = data.hint;
    state.exprTokens = [];
    state.usedCardIds = new Set();
    state.pendingJokerCard = null;
    $("joker-picker").classList.add("hidden");
    renderBattleUI();
  }

  function showJokerPicker(card) {
    state.pendingJokerCard = card;
    const numsDiv = $("joker-nums");
    numsDiv.innerHTML = "";
    for (let n = 1; n <= 10; n++) {
      const btn = document.createElement("button");
      btn.className = "joker-num-btn";
      btn.textContent = String(n);
      btn.addEventListener("click", () => {
        state.exprTokens.push({ type: "card", value: String(n), cardId: card.id, isDouble: false, isJoker: true });
        state.usedCardIds.add(card.id);
        state.pendingJokerCard = null;
        $("joker-picker").classList.add("hidden");
        $("battle-feedback").textContent = "";
        renderBattleUI();
      });
      numsDiv.appendChild(btn);
    }
    $("joker-picker").classList.remove("hidden");
  }

  function renderBattleUI() {
    const cr = state.activeCreature;
    $("battle-creature-name").textContent = `${cr.name} (${cr.element})`;
    $("battle-hearts").textContent = "❤️ ".repeat(cr.current_hearts) + "🤍 ".repeat(Math.max(0, cr.max_hearts - cr.current_hearts));
    $("battle-player-hearts").textContent = "ההגנה שלך: " + "❤️".repeat(state.player.hearts) + "🤍".repeat(Math.max(0, MAX_PLAYER_HEARTS - state.player.hearts));
    $("battle-target").textContent = state.battleTarget;

    if (isBossFinalHeart()) $("boss-rule-banner").classList.remove("hidden");
    else $("boss-rule-banner").classList.add("hidden");

    if (state.exprTokens.length === 0) $("battle-expr").textContent = "בחרו קלפים ופעולות...";
    else $("battle-expr").textContent = state.exprTokens.map((t) => t.value).join(" ");

    const handDiv = $("battle-hand");
    handDiv.innerHTML = "";
    state.hand.forEach((card) => {
      const btn = document.createElement("button");
      btn.className = `hand-btn card-${card.type}`;
      btn.textContent = card.label;
      btn.disabled = state.usedCardIds.has(card.id);
      btn.addEventListener("click", async () => {
        if (card.type === "reroll") {
          state.hand = state.hand.filter((c) => c.id !== card.id);
          unlockAchievement("use_reroll");
          await loadNextBattleTarget();
          $("battle-feedback").style.color = "#38bdf8";
          $("battle-feedback").textContent = "קלף רענון הופעל! הנה מטרה חדשה.";
          updateHud();
          return;
        }

        const last = state.exprTokens[state.exprTokens.length - 1];
        if (last && (last.type === "card" || last.value === ")")) {
          $("battle-feedback").style.color = "#facc15";
          $("battle-feedback").textContent = "יש לבחור פעולה (+, -, ×, ÷) לפני קלף נוסף.";
          return;
        }

        if (card.type === "joker") {
          showJokerPicker(card);
          return;
        }

        state.exprTokens.push({
          type: "card",
          value: String(card.value),
          cardId: card.id,
          isDouble: card.type === "double_dmg",
          isJoker: false,
        });
        state.usedCardIds.add(card.id);
        $("battle-feedback").textContent = "";
        renderBattleUI();
      });
      handDiv.appendChild(btn);
    });
  }

  function triggerBattleShake() {
    const box = $("battle-card-box");
    box.classList.remove("shake-hit");
    void box.offsetWidth;
    box.classList.add("shake-hit");
  }

  async function attackCreature() {
    if (state.exprTokens.length === 0) {
      $("battle-feedback").style.color = "#ef4444";
      $("battle-feedback").textContent = "בחרו קלפים ופעולות קודם!";
      return;
    }
    const lastTok = state.exprTokens[state.exprTokens.length - 1];
    if (lastTok.type === "op" && lastTok.value !== ")") {
      $("battle-feedback").style.color = "#ef4444";
      $("battle-feedback").textContent = "התרגיל לא הושלם!";
      return;
    }

    const cardTokens = state.exprTokens.filter((t) => t.type === "card");
    const usedIds = cardTokens.map((t) => t.cardId);
    const attackableCount = state.hand.filter((c) => c.type !== "reroll").length;

    const minRequired = (isBossFinalHeart() && attackableCount >= 3) ? 3 : 2;
    if (usedIds.length < minRequired && attackableCount >= minRequired) {
      $("battle-feedback").style.color = "#ef4444";
      $("battle-feedback").textContent = minRequired === 3
        ? "מכת סיום לבוס דורשת לפחות 3 קלפים!"
        : "יש להשתמש בלפחות 2 קלפים כדי לתקוף!";
      return;
    }

    const exprStr = state.exprTokens.map((t) => t.value).join(" ");
    const cr = state.activeCreature;
    const usedDouble = cardTokens.some((t) => t.isDouble);
    const usedJoker = cardTokens.some((t) => t.isJoker);
    const usedParens = state.exprTokens.some((t) => t.value === "(" || t.value === ")");

    const damage = usedDouble ? 2 : 1;
    const willDefeat = cr.current_hearts - damage <= 0;
    const nextCaptured = willDefeat ? state.capturedCount + 1 : state.capturedCount;

    const evalRes = await api("/api/battle/evaluate", "POST", {
      expression: exprStr,
      target: state.battleTarget,
      defeated: willDefeat,
      captured_count: nextCaptured,
    });

    if (!evalRes.valid) {
      $("battle-feedback").style.color = "#ef4444";
      $("battle-feedback").textContent = evalRes.error || "ביטוי לא חוקי.";
      return;
    }

    if (evalRes.hit) {
      playSuccessSfx();
      triggerBattleShake();

      if (usedJoker) unlockAchievement("use_joker");
      if (usedDouble) unlockAchievement("use_double");
      if (usedParens) unlockAchievement("paren_master");

      const usedSet = new Set(usedIds);
      state.hand = state.hand.filter((c) => !usedSet.has(c.id));
      cr.current_hearts = Math.max(0, cr.current_hearts - damage);

      state.combo += 1;
      if (state.combo >= 5) unlockAchievement("combo_5");
      if (state.combo >= 10) unlockAchievement("combo_10");

      const comboBonus = state.combo >= 3 ? 20 : 0;
      const earnedCoins = (damage === 2 ? 20 : 12) + comboBonus;
      addScore((damage === 2 ? 90 : 50) + comboBonus);

      if (cr.current_hearts <= 0) {
        cr.defeated = true;
        state.grassCoinsSinceBattle = 0;
        state.lastGrassCoinTile = null;
        state.capturedCount += 1;
        if (!cr.is_boss && !cr.is_wild) state.defeatedRegularCount += 1;
        if (cr.is_wild) state.battleCooldownUntil = performance.now() + 2000;
        const winCoins = earnedCoins + (cr.is_boss ? 100 : 25);
        addScore(cr.is_boss ? 300 : 100);
        awardCoins(winCoins, cr.x, cr.y);

        if (state.capturedCount >= 1) unlockAchievement("first_capture");
        if (state.capturedCount >= 3) unlockAchievement("three_captures");
        if (state.defeatedRegularCount >= 5) unlockAchievement("five_captures");
        if (cr.is_boss) unlockAchievement("boss_slayer");
        if (!state.battleTookDamage) unlockAchievement("clean_battle");

        $("battle-modal").classList.add("hidden");
        state.mode = "MAP";

        if (!state.bossUnlocked && state.defeatedRegularCount >= 5) {
          state.bossUnlocked = true;
          playBossUnlockSfx();
          $("status-banner").textContent = "👑 הבוס הופיע במפה!";
        } else if (cr.is_boss) {
          playBossUnlockSfx();
          $("status-banner").textContent = "🏆 ניצחת את הבוס!";
        } else if (cr.is_wild) {
          $("status-banner").textContent = `🌿 ניצחת את ${cr.name} (+${winCoins}🪙)!`;
        } else {
          $("status-banner").textContent = `🎉 ${cr.name} (+${winCoins}🪙) | ${state.defeatedRegularCount}/5`;
        }

        updateHud();
        renderMap();
        return;
      }

      awardCoins(earnedCoins, cr.x, cr.y);

      const remainingAttackable = state.hand.filter((c) => c.type !== "reroll").length;
      if (remainingAttackable < 2) {
        cr.current_hearts = cr.max_hearts;
        $("battle-modal").classList.add("hidden");
        state.mode = "MAP";
        $("status-banner").textContent = `פגיעה ב-${cr.name}, אך נגמרו הקלפים! אסוף קלפים מתיבת תרגול.`;
        updateHud();
        renderMap();
        return;
      }

      await loadNextBattleTarget();
      $("battle-feedback").style.color = "#22c55e";
      $("battle-feedback").textContent = damage === 2
        ? `פגיעה כפולה (⚡×2)! ירדו 2 לבבות (+${earnedCoins}🪙)!`
        : `פגיעה מדויקת! ירד לב אחד (+${earnedCoins}🪙)!`;
      updateHud();
    } else {
      playErrorSfx();
      state.combo = 0;
      state.battleTookDamage = true;
      state.player.hearts = Math.max(0, state.player.hearts - 1);
      updateHud();

      if (state.player.hearts <= 0) {
        cr.current_hearts = cr.max_hearts;
        state.player.hearts = MAX_PLAYER_HEARTS;
        state.player.x = (state.playerStart ? state.playerStart.col : 13) * TILE_SIZE + TILE_SIZE / 2;
        state.player.y = (state.playerStart ? state.playerStart.row : 9) * TILE_SIZE + TILE_SIZE / 2;
        $("battle-modal").classList.add("hidden");
        state.mode = "MAP";
        $("status-banner").textContent = "נגמרו לך לבבות ההגנה! חזרת לנקודת ההתחלה עם 3 לבבות מלאים.";
        updateHud();
        renderMap();
        return;
      }

      renderBattleUI();
      $("battle-feedback").style.color = "#ef4444";
      $("battle-feedback").textContent = `התרגיל שווה ${evalRes.result} (המטרה ${state.battleTarget}). איבדת לב הגנה אחד!`;
    }
  }

  // =========================================================
  // חנות, מלתחה (דמות), הישגים ולידרבורד
  // =========================================================

  function buildPreviewAvatar(itemKey) {
    const meta = COSMETIC_CATALOG[itemKey];
    if (!meta) return { shirt: "blue", hat: "cap", skin: "none" };
    if (meta.slot === "shirt") {
      return { shirt: meta.val, hat: "none", skin: "none" };
    }
    if (meta.slot === "hat") {
      return { shirt: "blue", hat: meta.val, skin: "none" };
    }
    if (meta.val === "none") {
      return { shirt: state.avatar.shirt || "blue", hat: state.avatar.hat || "cap", skin: "none" };
    }
    return { shirt: "blue", hat: "none", skin: meta.val };
  }

  function renderShopSkinPreviews() {
    document.querySelectorAll(".skin-preview-canvas").forEach((cvs) => {
      const c = cvs.getContext("2d");
      c.clearRect(0, 0, cvs.width, cvs.height);
      const itemKey = cvs.dataset.item;
      const av = buildPreviewAvatar(itemKey);
      drawPlayerAvatar(c, 32, 42, 0, av, false);
    });
  }

  function setShopTab(tabName) {
    document.querySelectorAll(".shop-tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });
    $("shop-tab-bonuses").classList.toggle("hidden", tabName !== "bonuses");
    $("shop-tab-skins").classList.toggle("hidden", tabName !== "skins");
    if (tabName === "skins") renderShopSkinPreviews();
  }

  document.querySelectorAll(".shop-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => setShopTab(btn.dataset.tab));
  });

  function refreshShopButtons() {
    document.querySelectorAll(".shop-item-btn").forEach((btn) => {
      if (btn.dataset.cat === "cosmetic") {
        const owned = state.avatar.owned.includes(btn.dataset.item);
        const tag = btn.querySelector(".skin-price-tag");
        btn.classList.toggle("owned-skin", owned);
        btn.disabled = false;
        if (tag) {
          tag.textContent = owned ? "✓" : `${btn.dataset.cost}🪙`;
        }
      } else {
        btn.disabled = false;
      }
    });
  }

  function openShopModal() {
    state.mode = "SHOP";
    $("shop-coins").textContent = state.coins;
    $("shop-feedback").textContent = "";
    refreshShopButtons();
    renderShopSkinPreviews();
    setShopTab("bonuses");
    $("shop-modal").classList.remove("hidden");
  }

  document.querySelectorAll(".shop-item-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const cat = btn.dataset.cat;
      const item = btn.dataset.item;
      const cost = parseInt(btn.dataset.cost, 10);

      if (cat === "cosmetic" && state.avatar.owned.includes(item)) {
        const meta = COSMETIC_CATALOG[item];
        if (meta) {
          state.avatar[meta.slot] = meta.val;
          if (meta.slot !== "skin") state.avatar.skin = "none";
        }
        await saveAvatarToServer();
        playCoinSfx();
        refreshShopButtons();
        renderShopSkinPreviews();
        renderMap();
        $("shop-feedback").style.color = "#22c55e";
        $("shop-feedback").textContent = "✓";
        return;
      }

      if (state.coins < cost) {
        playErrorSfx();
        $("shop-feedback").style.color = "#ef4444";
        $("shop-feedback").textContent = `חסר 🪙 (${cost})`;
        return;
      }

      if (cat === "cosmetic") {
        state.coins -= cost;
        state.avatar.owned.push(item);
        const meta = COSMETIC_CATALOG[item];
        if (meta) {
          state.avatar[meta.slot] = meta.val;
          if (meta.slot !== "skin") state.avatar.skin = "none";
        }
        await saveAvatarToServer();
        playAchievementSfx();
        unlockAchievement("buy_cosmetic");
        const ownedFullSkins = state.avatar.owned.filter((x) => x.startsWith("skin_") && x !== "skin_none").length;
        if (ownedFullSkins >= 2) unlockAchievement("buy_two_skins");

        refreshShopButtons();
        renderShopSkinPreviews();
        renderMap();
        $("shop-feedback").style.color = "#22c55e";
        $("shop-feedback").textContent = "✓";
      } else if (item === "heal") {
        state.coins -= cost;
        state.player.hearts = MAX_PLAYER_HEARTS;
        playSuccessSfx();
        $("shop-feedback").style.color = "#22c55e";
        $("shop-feedback").textContent = "❤️❤️❤️";
      } else {
        if (state.hand.length >= MAX_HAND_SIZE) {
          $("shop-feedback").style.color = "#ef4444";
          $("shop-feedback").textContent = "היד מלאה (12)";
          return;
        }
        const res = await api("/api/shop/card", "POST", { kind: item });
        state.coins -= cost;
        state.hand.push({
          id: `shop_${Date.now()}_${Math.random()}`,
          type: res.card.type,
          value: res.card.value,
          label: res.card.label,
        });
        playSuccessSfx();
        $("shop-feedback").style.color = "#22c55e";
        $("shop-feedback").textContent = `+ ${res.card.label}`;
      }

      $("shop-coins").textContent = state.coins;
      updateHud();
    });
  });

  $("shop-close-btn").addEventListener("click", () => {
    $("shop-modal").classList.add("hidden");
    state.mode = "MAP";
    renderMap();
  });

  function renderWardrobeModal() {
    const list = $("wardrobe-list");
    list.innerHTML = "";
    state.avatar.owned.forEach((key) => {
      if (key === "skin_none" && state.avatar.skin === "none") return;
      const meta = COSMETIC_CATALOG[key];
      if (!meta) return;
      const isEquipped = state.avatar[meta.slot] === meta.val && (meta.slot === "skin" || state.avatar.skin === "none");
      const btn = document.createElement("button");
      btn.className = `wardrobe-btn ${isEquipped ? "equipped" : ""}`;

      const cvs = document.createElement("canvas");
      cvs.className = "skin-preview-canvas";
      cvs.width = 64;
      cvs.height = 64;
      const c = cvs.getContext("2d");
      drawPlayerAvatar(c, 32, 42, 0, buildPreviewAvatar(key), false);

      const badge = document.createElement("strong");
      badge.className = "skin-price-tag";
      badge.textContent = isEquipped ? "✓" : "";

      btn.appendChild(cvs);
      if (isEquipped) btn.appendChild(badge);

      btn.addEventListener("click", async () => {
        state.avatar[meta.slot] = meta.val;
        if (meta.slot !== "skin") state.avatar.skin = "none";
        await saveAvatarToServer();
        playCoinSfx();
        renderWardrobeModal();
        renderMap();
      });
      list.appendChild(btn);
    });
  }

  $("wardrobe-btn").addEventListener("click", () => {
    state.mode = "WARDROBE";
    keysHeld.clear();
    resetJoystick();
    renderWardrobeModal();
    $("wardrobe-modal").classList.remove("hidden");
  });
  $("wardrobe-close-btn").addEventListener("click", () => {
    $("wardrobe-modal").classList.add("hidden");
    state.mode = "MAP";
  });

  $("achievements-btn").addEventListener("click", () => {
    state.mode = "ACH";
    keysHeld.clear();
    resetJoystick();
    $("ach-count").textContent = state.achievements.size;
    const list = $("achievements-list");
    list.innerHTML = "";
    ACHIEVEMENTS.forEach((a) => {
      const unlocked = state.achievements.has(a.id);
      const card = document.createElement("div");
      card.className = `ach-card ${unlocked ? "unlocked" : ""}`;
      card.innerHTML = `
        <strong>${a.title} ${unlocked ? "✅" : "🔒"}</strong>
        <div style="font-size:0.82rem;color:#94a3b8;margin-top:4px">${a.desc}</div>
      `;
      list.appendChild(card);
    });
    $("achievements-modal").classList.remove("hidden");
  });
  $("achievements-close-btn").addEventListener("click", () => {
    $("achievements-modal").classList.add("hidden");
    state.mode = "MAP";
  });

  $("leaderboard-btn").addEventListener("click", async () => {
    state.mode = "LEADERBOARD";
    keysHeld.clear();
    resetJoystick();
    const data = await api("/api/leaderboard");
    const tbody = $("leaderboard-tbody");
    tbody.innerHTML = "";
    if (data.leaders.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5">עדיין אין שחקנים רשומים.</td></tr>`;
    } else {
      data.leaders.forEach((u, i) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}</td>
          <td>${u.username}</td>
          <td>${u.score}</td>
          <td>${u.creatures_captured}/6</td>
          <td>${formatTime(u.play_time_seconds)}</td>
        `;
        tbody.appendChild(tr);
      });
    }
    $("leaderboard-modal").classList.remove("hidden");
  });
  $("leaderboard-close-btn").addEventListener("click", () => {
    $("leaderboard-modal").classList.add("hidden");
    state.mode = "MAP";
  });

  $("pokedex-btn").addEventListener("click", () => {
    state.mode = "POKEDEX";
    keysHeld.clear();
    resetJoystick();
    const list = $("pokedex-list");
    list.innerHTML = "";
    state.creatures.forEach((cr) => {
      const card = document.createElement("div");
      card.className = `pokedex-item ${cr.defeated ? "captured" : ""}`;
      if (cr.defeated) {
        card.innerHTML = `
          <div class="pokedex-dot" style="background:${cr.color}"></div>
          <strong>${cr.name}</strong>
          <div style="color:#94a3b8;font-size:0.8rem">${cr.element} • ${cr.max_hearts}♥</div>
          <p style="font-size:0.8rem;margin:6px 0 0">${cr.desc}</p>
        `;
      } else {
        card.innerHTML = `
          <div class="pokedex-dot" style="background:#334155"></div>
          <strong>???</strong>
          <div style="color:#94a3b8;font-size:0.8rem">${cr.is_boss ? "בוס (נפתח אחרי 5)" : "עדיין לא נלכד"}</div>
        `;
      }
      list.appendChild(card);
    });
    $("pokedex-modal").classList.remove("hidden");
  });
  $("pokedex-close-btn").addEventListener("click", () => {
    $("pokedex-modal").classList.add("hidden");
    state.mode = "MAP";
  });

  // =========================================================
  // לוח מנהל (Admin) עם ניתוח עמודות והמלצות
  // =========================================================

  async function openAdminModal() {
    state.mode = "ADMIN";
    keysHeld.clear();
    resetJoystick();
    const data = await api("/api/admin/users");
    const tbody = $("admin-tbody");
    tbody.innerHTML = "";

    data.users.forEach((u) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${u.username}</td>
        <td>${u.role === "admin" ? "מנהל" : "ילד"}</td>
        <td>${u.games_played}</td>
        <td>${formatTime(u.play_time_seconds)}</td>
        <td>${u.score}</td>
        <td>${u.creatures_captured}/6</td>
        <td>${u.achievements_count || 0}/20</td>
        <td style="font-size:0.8rem;color:#38bdf8">${u.analysis || "-"}</td>
        <td>${u.username === "admin" ? "-" : `<button class="btn btn-danger btn-sm del-user" data-id="${u.id}">מחק</button>`}</td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".del-user").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await api(`/api/admin/users/${btn.dataset.id}`, "DELETE");
        await openAdminModal();
      });
    });

    $("admin-modal").classList.remove("hidden");
  }

  // =========================================================
  // אירועים ואתחול
  // =========================================================

  $("login-btn").addEventListener("click", async () => {
    hideAuthError();
    try {
      const data = await api("/api/login", "POST", {
        username: $("username-input").value,
        password: $("password-input").value,
      });
      await enterGameWithUser(data.user);
    } catch (err) { showAuthError(err.message); }
  });

  $("register-btn").addEventListener("click", async () => {
    hideAuthError();
    try {
      const data = await api("/api/register", "POST", {
        username: $("username-input").value,
        password: $("password-input").value,
      });
      await enterGameWithUser(data.user);
    } catch (err) { showAuthError(err.message); }
  });

  $("guest-btn").addEventListener("click", async () => {
    hideAuthError();
    try {
      const data = await api("/api/guest", "POST");
      await enterGameWithUser(data.user);
    } catch (err) { showAuthError(err.message); }
  });

  $("logout-btn").addEventListener("click", async () => {
    if (state.pendingHeartbeatSeconds > 0) {
      try { await api("/api/heartbeat", "POST", { seconds: state.pendingHeartbeatSeconds }); } catch (_) {}
      state.pendingHeartbeatSeconds = 0;
    }
    await api("/api/logout", "POST");
    state.user = null;
    state.mode = "AUTH";
    keysHeld.clear();
    resetJoystick();
    if (timerInterval) clearInterval(timerInterval);
    $("game-screen").classList.add("hidden");
    $("auth-screen").classList.remove("hidden");
  });

  $("hud-grade-select").addEventListener("change", (e) => {
    state.gradeLevel = e.target.value;
    $("status-banner").textContent = `רמת המשחק עודכנה לכיתות ${e.target.options[e.target.selectedIndex].text}!`;
  });

  $("mute-btn").addEventListener("click", () => {
    state.muted = !state.muted;
    $("mute-btn").textContent = state.muted ? "🔇" : "🔊";
  });

  $("new-game-btn").addEventListener("click", () => startNewGame());

  const keyToDir = (key) => {
    const k = key.toLowerCase();
    if (k === "arrowup" || k === "w") return "up";
    if (k === "arrowdown" || k === "s") return "down";
    if (k === "arrowleft" || k === "a") return "left";
    if (k === "arrowright" || k === "d") return "right";
    return null;
  };

  window.addEventListener("keydown", (e) => {
    if (state.mode !== "MAP") return;
    const dir = keyToDir(e.key);
    if (dir) { e.preventDefault(); keysHeld.add(dir); }
  });
  window.addEventListener("keyup", (e) => {
    const dir = keyToDir(e.key);
    if (dir) keysHeld.delete(dir);
  });
  window.addEventListener("blur", () => {
    keysHeld.clear();
    resetJoystick();
  });

  $("chest-submit-btn").addEventListener("click", submitChestAnswer);
  $("chest-answer").addEventListener("keydown", (e) => { if (e.key === "Enter") submitChestAnswer(); });
  $("chest-close-btn").addEventListener("click", () => {
    $("chest-modal").classList.add("hidden");
    state.mode = "MAP";
  });

  // תמיכה מלאה באופרטורים + סוגריים "(" ו-")"
  document.querySelectorAll(".op-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sym = btn.dataset.op;
      const last = state.exprTokens[state.exprTokens.length - 1];

      if (sym === "(") {
        if (last && (last.type === "card" || last.value === ")")) {
          $("battle-feedback").style.color = "#facc15";
          $("battle-feedback").textContent = "יש לשים פעולה (+, -, ×, ÷) לפני סוגר פותח.";
          return;
        }
      } else if (sym === ")") {
        const openCount = state.exprTokens.filter((t) => t.value === "(").length;
        const closeCount = state.exprTokens.filter((t) => t.value === ")").length;
        if (!last || (last.type === "op" && last.value !== ")") || openCount <= closeCount) {
          $("battle-feedback").style.color = "#facc15";
          $("battle-feedback").textContent = "סוגר סוגר ) אפשרי רק אחרי מספר וכשיש סוגר פתוח.";
          return;
        }
      } else {
        if (!last || (last.type === "op" && last.value !== ")")) {
          $("battle-feedback").style.color = "#facc15";
          $("battle-feedback").textContent = "יש לבחור קלף לפני בחירת פעולה.";
          return;
        }
      }

      state.exprTokens.push({ type: "op", value: sym, cardId: null, isDouble: false, isJoker: false });
      $("battle-feedback").textContent = "";
      renderBattleUI();
    });
  });

  $("battle-clear-btn").addEventListener("click", () => {
    state.exprTokens = [];
    state.usedCardIds = new Set();
    state.pendingJokerCard = null;
    $("joker-picker").classList.add("hidden");
    $("battle-feedback").textContent = "";
    renderBattleUI();
  });

  $("battle-hint-btn").addEventListener("click", () => {
    $("battle-feedback").style.color = "#a855f7";
    $("battle-feedback").textContent = `רמז: נסו תרגיל כמו ${state.battleHint}`;
  });

  $("battle-attack-btn").addEventListener("click", attackCreature);
  $("battle-flee-btn").addEventListener("click", () => {
    if (state.activeCreature) state.activeCreature.current_hearts = state.activeCreature.max_hearts;
    state.battleCooldownUntil = performance.now() + 2500;
    $("battle-modal").classList.add("hidden");
    state.mode = "MAP";
    $("status-banner").textContent = "🏃 ברחת מהקרב!";
    renderMap();
  });

  $("admin-btn").addEventListener("click", openAdminModal);
  $("admin-close-btn").addEventListener("click", () => {
    $("admin-modal").classList.add("hidden");
    state.mode = "MAP";
  });

  initJoystick();
  requestAnimationFrame(gameLoop);

  (async () => {
    try {
      const data = await api("/api/me");
      if (data.user) await enterGameWithUser(data.user);
    } catch (_) {}
  })();
})();
