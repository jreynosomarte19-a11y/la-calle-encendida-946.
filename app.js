(() => {
  const $ = (id) => document.getElementById(id);
  const audio = $("audioPlayer");
  let tracks = [];
  let currentIndex = -1;
  let shuffle = false;
  let repeat = false;
  let loggedIn = false;
  let objectUrls = [];

  const fmt = (seconds) => {
    if (!Number.isFinite(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };
  const cleanTitle = (name) => name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  function updateQueue() {
    $("queueCount").textContent = `${tracks.length} CANCIONES EN COLA`;
    $("adminTrackCount").textContent = `${tracks.length} canciones`;
    renderAdminList();
  }
  function renderAdminList() {
    const list = $("adminPlaylist");
    list.innerHTML = "";
    if (!tracks.length) {
      const li = document.createElement("li");
      li.className = "empty-list";
      li.textContent = "Todavía no has añadido canciones.";
      list.appendChild(li);
      return;
    }
    tracks.forEach((track, index) => {
      const li = document.createElement("li");
      if (index === currentIndex) li.classList.add("current");
      const num = document.createElement("span");
      num.textContent = String(index + 1).padStart(2, "0");
      const name = document.createElement("span");
      name.className = "song-name";
      name.textContent = track.title;
      const play = document.createElement("button");
      play.textContent = "▶";
      play.title = "Reproducir esta canción";
      play.addEventListener("click", () => playTrack(index));
      const remove = document.createElement("button");
      remove.textContent = "✕";
      remove.title = "Quitar canción";
      remove.addEventListener("click", () => removeTrack(index));
      li.append(num, name, play, remove);
      list.appendChild(li);
    });
  }
  function updateTrackInfo() {
    const track = tracks[currentIndex];
    $("trackTitle").textContent = track ? track.title : "La música comienza aquí";
    $("trackArtist").textContent = track ? "LA CALLE ENCENDIDA 94.6 · AUTO DJ" : "Carga tus canciones en el panel Auto DJ";
    $("playState").textContent = audio.paused ? "AUTO DJ EN ESPERA" : "AUTO DJ REPRODUCIENDO";
    $("playBtn").textContent = audio.paused ? "▶" : "Ⅱ";
    renderAdminList();
  }
  function playTrack(index) {
    if (!tracks.length) {
      $("playState").textContent = "AÑADE CANCIONES EN EL PANEL";
      $("adminModal").hidden = false;
      return;
    }
    currentIndex = (index + tracks.length) % tracks.length;
    audio.src = tracks[currentIndex].url;
    audio.load();
    updateTrackInfo();
    audio.play().then(updateTrackInfo).catch(() => {
      $("playState").textContent = "PULSA PLAY PARA INICIAR";
    });
  }
  function nextTrack() {
    if (!tracks.length) return;
    if (repeat && currentIndex >= 0) return playTrack(currentIndex);
    if (shuffle && tracks.length > 1) {
      let next = currentIndex;
      while (next === currentIndex) next = Math.floor(Math.random() * tracks.length);
      return playTrack(next);
    }
    playTrack(currentIndex < 0 ? 0 : (currentIndex + 1) % tracks.length);
  }
  function removeTrack(index) {
    const wasCurrent = index === currentIndex;
    const removedBefore = index < currentIndex;
    tracks.splice(index, 1);
    if (!tracks.length) {
      audio.pause(); audio.removeAttribute("src"); currentIndex = -1;
    } else if (wasCurrent) {
      currentIndex = -1; playTrack(Math.min(index, tracks.length - 1));
    } else if (removedBefore) currentIndex--;
    updateQueue(); updateTrackInfo();
  }
  $("mp3Files").addEventListener("change", (event) => {
    const files = Array.from(event.target.files || []).filter(file => file.type.startsWith("audio/") || /\.mp3$/i.test(file.name));
    files.forEach(file => {
      const url = URL.createObjectURL(file);
      objectUrls.push(url);
      tracks.push({ title: cleanTitle(file.name), url, file });
    });
    updateQueue();
    if (currentIndex < 0 && tracks.length) playTrack(0);
    event.target.value = "";
  });
  $("playBtn").addEventListener("click", () => {
    if (!tracks.length) { $("adminModal").hidden = false; return; }
    if (audio.paused) {
      if (!audio.src) playTrack(0);
      else audio.play().then(updateTrackInfo).catch(() => {});
    } else audio.pause();
    updateTrackInfo();
  });
  $("prevBtn").addEventListener("click", () => {
    if (!tracks.length) return;
    if (audio.currentTime > 3) { audio.currentTime = 0; return; }
    playTrack(currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1);
  });
  $("nextBtn").addEventListener("click", nextTrack);
  $("shuffleBtn").addEventListener("click", () => {
    shuffle = !shuffle; $("shuffleBtn").classList.toggle("active", shuffle);
  });
  $("repeatBtn").addEventListener("click", () => {
    repeat = !repeat; $("repeatBtn").classList.toggle("active", repeat);
    $("repeatBtn").title = repeat ? "Repetir canción activado" : "Repetir canción desactivado";
  });
  audio.addEventListener("ended", nextTrack);
  audio.addEventListener("play", updateTrackInfo);
  audio.addEventListener("pause", updateTrackInfo);
  audio.addEventListener("timeupdate", () => {
    $("currentTime").textContent = fmt(audio.currentTime);
    $("duration").textContent = fmt(audio.duration);
    $("seekBar").value = Number.isFinite(audio.duration) && audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
  });
  audio.addEventListener("loadedmetadata", () => $("duration").textContent = fmt(audio.duration));
  $("seekBar").addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * (Number($("seekBar").value) / 100);
  });
  $("volumeBar").addEventListener("input", () => audio.volume = Number($("volumeBar").value));
  audio.volume = .8;

  function openAdmin() { $("adminModal").hidden = false; }
  $("adminOpen").addEventListener("click", openAdmin);
  $("openAdmin2").addEventListener("click", openAdmin);
  $("adminClose").addEventListener("click", () => $("adminModal").hidden = true);
  $("adminModal").addEventListener("click", (event) => {
    if (event.target === $("adminModal")) $("adminModal").hidden = true;
  });
  $("loginBtn").addEventListener("click", () => {
    const user = $("adminUser").value.trim();
    const pass = $("adminPass").value;
    if (user === (localStorage.getItem("lce_user") || "admin") && pass === (localStorage.getItem("lce_pass") || "Calle946!")) {
      loggedIn = true; $("loginView").hidden = true; $("dashboardView").hidden = false; $("loginError").textContent = "";
    } else $("loginError").textContent = "Usuario o contraseña incorrectos.";
  });
  $("logoutBtn").addEventListener("click", () => {
    loggedIn = false; $("dashboardView").hidden = true; $("loginView").hidden = false;
    $("adminPass").value = ""; $("adminModal").hidden = true;
  });
  document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t === tab));
    document.querySelectorAll(".tab-panel").forEach(panel => panel.hidden = panel.id !== tab.dataset.tab);
  }));
  $("startAutoDj").addEventListener("click", () => {
    if (tracks.length) playTrack(currentIndex < 0 ? 0 : currentIndex);
  });
  $("clearPlaylist").addEventListener("click", () => {
    if (!confirm("¿Seguro que quieres vaciar la lista musical?")) return;
    audio.pause(); audio.removeAttribute("src"); currentIndex = -1; tracks = [];
    objectUrls.forEach(URL.revokeObjectURL); objectUrls = [];
    updateQueue(); updateTrackInfo();
  });
  $("saveSettings").addEventListener("click", () => {
    const whatsapp = $("whatsappInput").value.trim();
    const station = $("stationNameInput").value.trim();
    if (whatsapp && !/^https:\/\/wa\.me\/[0-9]+/.test(whatsapp)) {
      alert("Escribe un enlace válido, por ejemplo: https://wa.me/18095551234"); return;
    }
    localStorage.setItem("lce_whatsapp", whatsapp);
    localStorage.setItem("lce_station", station);
    if (whatsapp) $("whatsappLink").href = whatsapp;
    alert("Ajustes guardados en este navegador.");
  });
  const savedWhatsapp = localStorage.getItem("lce_whatsapp");
  if (savedWhatsapp) $("whatsappLink").href = savedWhatsapp;
  $("year").textContent = new Date().getFullYear();
  $("menuToggle").addEventListener("click", () => document.querySelector(".site-header nav").classList.toggle("open"));
  document.querySelectorAll(".site-header nav a").forEach(a => a.addEventListener("click", () => document.querySelector(".site-header nav").classList.remove("open")));

  // Load playlist.xml when served from a web server. Local MP3 upload remains available.
  fetch("playlist.xml").then(response => {
    if (!response.ok) throw new Error("XML no disponible");
    return response.text();
  }).then(xmlText => {
    const xml = new DOMParser().parseFromString(xmlText, "application/xml");
    if (xml.querySelector("parsererror")) throw new Error("XML inválido");
    const entries = Array.from(xml.querySelectorAll("track"));
    entries.forEach(entry => {
      const src = entry.querySelector("src")?.textContent?.trim();
      const title = entry.querySelector("title")?.textContent?.trim() || "Canción";
      if (src) tracks.push({ title, url: src, file: null });
    });
    updateQueue();
  }).catch(() => updateQueue());
})();