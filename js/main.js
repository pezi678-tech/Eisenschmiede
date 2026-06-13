/* ==========================================================================
   EISENSCHMIEDE – MSO · main.js
   Aufgaben: 1. Übungen aus data/exercises.json laden und als Karten anzeigen
             2. Filter nach Muskelgruppen
             3. YouTube-Videos erst auf Klick laden (Datenschutz)
             4. Tabs auf der Seite "Trainingsziele"
   Inhalte werden NUR in data/exercises.json gepflegt – nicht hier!
   ========================================================================== */

"use strict";

/* Anzeigenamen der Muskelgruppen (Schlüssel = Wert in exercises.json) */
const MUSCLE_GROUPS = {
  brust: "Brust",
  ruecken: "Rücken",
  beine: "Beine",
  schultern: "Schultern",
  arme: "Arme",
  rumpf: "Bauch/Rumpf",
  ganzkoerper: "Ganzkörper"
};

/* ----------------------------------------------------------------------
   1. ÜBUNGSBIBLIOTHEK
   ---------------------------------------------------------------------- */
async function initExercises() {
  const listEl = document.getElementById("exercise-list");
  if (!listEl) return; // Wir sind nicht auf der Übungsseite

  try {
    const response = await fetch("data/exercises.json");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();

    renderExercises(data.exercises, listEl);
    initFilter(data.exercises, listEl);
  } catch (error) {
    // Hinweis: fetch funktioniert nicht, wenn die Datei direkt per Doppelklick
    // geöffnet wird (file://). Auf GitHub Pages oder einem lokalen Server klappt es.
    listEl.innerHTML =
      '<p class="hint">Die Übungen konnten nicht geladen werden. ' +
      "Bitte die Seite über GitHub Pages oder einen lokalen Server öffnen " +
      "(siehe README.md).</p>";
    console.error("Fehler beim Laden der Übungen:", error);
  }
}

/* Baut alle Übungskarten und hängt sie in die Liste */
function renderExercises(exercises, listEl) {
  listEl.innerHTML = "";
  exercises.forEach((ex) => listEl.appendChild(buildCard(ex)));
}

/* Baut EINE Übungskarte als <details>-Akkordeon */
function buildCard(ex) {
  const card = document.createElement("details");
  card.className = "exercise mg-" + ex.muscleGroup;
  card.dataset.muscleGroup = ex.muscleGroup;

  /* Kopf der Karte (immer sichtbar) */
  const summary = document.createElement("summary");
  summary.innerHTML =
    '<span class="exercise-title">' + escapeHtml(ex.name) + "</span>" +
    '<span class="badge badge-mg">' + (MUSCLE_GROUPS[ex.muscleGroup] || ex.muscleGroup) + "</span>" +
    '<span class="badge">' + escapeHtml(ex.difficulty) + "</span>" +
    '<span class="exercise-equipment">' + escapeHtml(ex.equipment) + "</span>";
  card.appendChild(summary);

  /* Körper der Karte (aufklappbar) */
  const body = document.createElement("div");
  body.className = "exercise-body";

  let html = "";

  // Optionales Foto: nur anzeigen, wenn ein Pfad eingetragen ist
  if (ex.image) {
    html += '<img src="' + escapeHtml(ex.image) + '" alt="Foto: ' +
      escapeHtml(ex.name) + '" loading="lazy" style="margin-top:14px">';
  }

  html += "<h4>Muskulatur</h4><p>" + escapeHtml(ex.mainMuscles) + "</p>";

  html += "<h4>So geht's</h4><ol class='steps-list'>" +
    ex.steps.map((s) => "<li><span>" + escapeHtml(s) + "</span></li>").join("") + "</ol>";

  html += "<h4>Technik-Check</h4><ul>" +
    ex.technique.map((t) => "<li>" + escapeHtml(t) + "</li>").join("") + "</ul>";

  html += "<h4>Häufige Fehler</h4><ul>" +
    ex.mistakes.map((m) => "<li>" + escapeHtml(m) + "</li>").join("") + "</ul>";

  html += '<div class="safety-note"><strong>Sicherheit:</strong> ' +
    escapeHtml(ex.safety) + "</div>";

  html += "<h4>Alternative</h4><p>" + escapeHtml(ex.alternative) + "</p>";

  body.innerHTML = html;

  // Optionales Video: nur anzeigen, wenn ein Link eingetragen ist
  const videoId = ex.video && ex.video.url ? extractYouTubeId(ex.video.url) : null;
  if (videoId) {
    body.appendChild(buildVideoBlock(videoId, ex.video.source, ex.name));
  }

  card.appendChild(body);
  return card;
}

/* Baut den Video-Bereich: Button zuerst, Player erst nach Klick (Datenschutz) */
function buildVideoBlock(videoId, source, exerciseName) {
  const block = document.createElement("div");
  block.className = "video-block";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "video-btn";
  btn.textContent = "▶ Video ansehen";

  btn.addEventListener("click", () => {
    // Erst JETZT wird eine Verbindung zu YouTube aufgebaut.
    // youtube-nocookie.com = datenschutzfreundliche Variante,
    // rel=0 = weniger fremde Videovorschläge am Ende.
    const iframe = document.createElement("iframe");
    iframe.className = "video-frame";
    iframe.src = "https://www.youtube-nocookie.com/embed/" + videoId +
      "?rel=0&playsinline=1";
    iframe.title = "Video: " + exerciseName;
    iframe.allow = "encrypted-media; picture-in-picture; fullscreen";
    btn.replaceWith(iframe);
  });

  block.appendChild(btn);

  if (source) {
    const src = document.createElement("p");
    src.className = "video-source";
    src.textContent = "Video: " + source + " (YouTube)";
    block.appendChild(src);
  }

  return block;
}

/* Holt die Video-ID aus verschiedenen YouTube-Linkformaten */
function extractYouTubeId(url) {
  const patterns = [
    /youtube\.com\/watch\?.*v=([\w-]{11})/, // .../watch?v=ID
    /youtu\.be\/([\w-]{11})/,               // youtu.be/ID
    /youtube\.com\/shorts\/([\w-]{11})/,    // .../shorts/ID
    /youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/ // .../embed/ID
  ];
  for (const p of patterns) {
    const match = url.match(p);
    if (match) return match[1];
  }
  return null; // Kein gültiger Link → Video wird einfach nicht angezeigt
}

/* ----------------------------------------------------------------------
   2. FILTER nach Muskelgruppen
   ---------------------------------------------------------------------- */
function initFilter(exercises, listEl) {
  const bar = document.getElementById("filterbar");
  if (!bar) return;

  // Chip "Alle" + ein Chip pro Muskelgruppe, die wirklich vorkommt
  const groupsInUse = [...new Set(exercises.map((e) => e.muscleGroup))];
  const chips = [["alle", "Alle"]].concat(
    Object.entries(MUSCLE_GROUPS).filter(([key]) => groupsInUse.includes(key))
  );

  chips.forEach(([key, label]) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip chip-" + key;
    chip.textContent = label;
    chip.setAttribute("aria-pressed", key === "alle" ? "true" : "false");

    chip.addEventListener("click", () => {
      bar.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", "false"));
      chip.setAttribute("aria-pressed", "true");

      listEl.querySelectorAll(".exercise").forEach((card) => {
        const show = key === "alle" || card.dataset.muscleGroup === key;
        card.style.display = show ? "" : "none";
      });
    });

    bar.appendChild(chip);
  });
}

/* ----------------------------------------------------------------------
   3. TABS auf der Seite "Trainingsziele"
   ---------------------------------------------------------------------- */
function initTabs() {
  const tabs = document.querySelectorAll(".tab");
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.setAttribute("aria-selected", "false"));
      tab.setAttribute("aria-selected", "true");

      document.querySelectorAll(".tabpanel").forEach((panel) => {
        panel.hidden = panel.id !== tab.dataset.target;
      });
    });
  });
}

/* ----------------------------------------------------------------------
   Hilfsfunktion: Texte sicher in HTML einsetzen
   ---------------------------------------------------------------------- */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : String(text);
  return div.innerHTML;
}

/* Start */
document.addEventListener("DOMContentLoaded", () => {
  initExercises();
  initTabs();
});
