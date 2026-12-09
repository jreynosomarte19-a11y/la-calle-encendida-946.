/* Reproductor público AzuraCast — La Calle Encendida 94.6 */
(() => {
  "use strict";
  const cfg = window.AZURACAST_CONFIG || {};
  const $ = (selector) => document.querySelector(selector);
  const audio = new Audio();
  audio.preload = "none";
  audio.volume = 0.8;
  let sourceSet = false;

  const configured = (value) =>
    typeof value === "string" &&
    /^https?:\/\//i.test(value) &&
    !value.includes("PEGA_AQUI");

  function setStatus(message) {
    const el = $("#nowArtist");
    if (el) el.textContent = message;
  }

  function updateControls() {
    const playing = !audio.paused;
    const play = $("#playBtn");
    if (play) {
      play.textContent = playing ? "❚❚" : "▶";
      play.setAttribute("aria-label", playing ? "Pausar transmisión" : "Escuchar transmisión");
    }
    const cover = $("#cover");
    if (cover) cover.classList.toggle("spin", playing);
    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = playing ? "playing" : "paused";
    }
  }

  async function play() {
    if (!configured(cfg.streamUrl)) {
      setStatus("Radio pendiente de conectar: falta la URL pública de AzuraCast.");
      if (typeof window.toast === "function") window.toast("Falta configurar el servidor AzuraCast.");
      return;
    }
    if (!sourceSet) {
      audio.src = cfg.streamUrl;
      sourceSet = true;
    }
    try {
      await audio.play();
      setStatus("Transmitiendo desde el AutoDJ de La Calle Encendida 94.6.");
    } catch (error) {
      setStatus("No se pudo iniciar. Comprueba que AzuraCast esté transmitiendo y que la URL sea correcta.");
    }
    updateControls();
  }

  function pause() {
    audio.pause();
    updateControls();
  }

  async function refreshNowPlaying() {
    if (!configured(cfg.nowPlayingApiUrl)) return;
    try {
      const response = await fetch(cfg.nowPlayingApiUrl, { cache: "no-store" });
      if (!response.ok) throw new Error("Now Playing no disponible");
      const data = await response.json();
      const song = data.now_playing?.song || data.station?.now_playing?.song || {};
      const title = song.title || "La Calle Encendida 94.6";
      const artist = song.artist || "Radio en vivo";
      if ($("#nowTitle")) $("#nowTitle").textContent = title;
      if ($("#nowArtist")) $("#nowArtist").textContent = artist;
      if ($("#nowLabel")) $("#nowLabel").textContent = "EN VIVO · AUTODJ 24/7";
      if ("mediaSession" in navigator && typeof MediaMetadata !== "undefined") {
        navigator.mediaSession.metadata = new MediaMetadata({
          title, artist, album: cfg.stationName || "La Calle Encendida 94.6"
        });
      }
    } catch (error) {
      // Los metadatos pueden fallar sin interrumpir el audio.
    }
  }

  const playBtn = $("#playBtn");
  if (playBtn) playBtn.onclick = () => audio.paused ? play() : pause();

  // La selección de canciones y las listas se controlan en el AutoDJ del servidor.
  ["nextBtn", "prevBtn"].forEach((id) => {
    const button = document.getElementById(id);
    if (button) button.onclick = () => {
      if (typeof window.toast === "function") {
        window.toast("La programación musical se administra desde AzuraCast.");
      }
    };
  });

  const djBtn = $("#djBtn");
  if (djBtn) {
    djBtn.textContent = "AutoDJ: servidor 24/7";
    djBtn.disabled = true;
    djBtn.title = "El AutoDJ se ejecuta en el servidor AzuraCast.";
  }

  const djInfo = $("#djInfo");
  if (djInfo) djInfo.textContent =
    "La emisora continúa transmitiendo desde el servidor aunque cierres esta página.";

  const timeline = $("#bar");
  if (timeline) {
    timeline.disabled = true;
    timeline.value = 0;
    timeline.title = "Transmisión de radio en vivo";
  }
  ["tcur", "tdur"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = "EN VIVO";
  });

  const playlist = $("#playlist");
  if (playlist) {
    playlist.innerHTML =
      '<div class="empty">La programación y las canciones se administran en el AutoDJ de AzuraCast.</div>';
  }

  const volume = $("#vol");
  if (volume) volume.oninput = () => { audio.volume = Number(volume.value); };

  audio.addEventListener("play", updateControls);
  audio.addEventListener("pause", updateControls);
  audio.addEventListener("error", () => {
    setStatus("Error de transmisión. Verifica el servidor y la URL pública del stream.");
    updateControls();
  });

  if ("mediaSession" in navigator) {
    try {
      navigator.mediaSession.setActionHandler("play", play);
      navigator.mediaSession.setActionHandler("pause", pause);
    } catch (error) {}
  }

  refreshNowPlaying();
  window.setInterval(refreshNowPlaying, Math.max(10000, Number(cfg.refreshMs) || 15000));
  if (!configured(cfg.streamUrl)) {
    setStatus("Pendiente: instala AzuraCast y pega aquí la URL pública del stream.");
  }
  window.laCalleAzuraCast = { play, pause, audio, refreshNowPlaying };
})();
