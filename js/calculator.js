/* ==========================================================================
   EISENSCHMIEDE – MSO · calculator.js
   Kalorien- und Energiebedarfsrechner
   Formel: Mifflin-St-Jeor (validierter Standard der Ernährungsberatung)
   Wichtig: Alle Berechnungen laufen NUR im Browser.
   Es wird nichts gespeichert und nichts übertragen.
   ========================================================================== */

"use strict";

/* Aktivitätslevel mit schülernahen Beschreibungen (PAL-Faktoren) */
const ACTIVITY_LEVELS = [
  { pal: 1.2, label: "Fast nur sitzen — Schule/Büro, kaum Bewegung" },
  { pal: 1.4, label: "Überwiegend sitzen, etwas Bewegung im Alltag (z. B. Rad zur Schule)" },
  { pal: 1.6, label: "Schule/Ausbildung + 2–3× Sport oder Training pro Woche" },
  { pal: 1.8, label: "Viel Bewegung im Alltag + regelmäßiges Training (4× oder mehr)" },
  { pal: 2.0, label: "Körperlich anstrengende Ausbildung + häufiges Training" }
];

/* Kalorien-Anpassung je Trainingsziel (bewusst moderate Spannen) */
const GOALS = {
  halten:  { label: "Gewicht halten",            min: 0,    max: 0 },
  aufbau:  { label: "Muskelaufbau",              min: 200,  max: 300 },
  defizit: { label: "Moderates Kaloriendefizit", min: -500, max: -300 }
};

/* Grundumsatz nach Mifflin-St-Jeor */
function basalMetabolicRate(sex, weightKg, heightCm, ageYears) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears;
  return sex === "m" ? base + 5 : base - 161;
}

/* Formular aufbauen und Berechnung verdrahten */
function initCalculator() {
  const form = document.getElementById("calc-form");
  if (!form) return;

  // Aktivitätslevel-Auswahl füllen
  const activitySelect = document.getElementById("activity");
  ACTIVITY_LEVELS.forEach((level, index) => {
    const option = document.createElement("option");
    option.value = level.pal;
    option.textContent = level.label;
    if (index === 2) option.selected = true; // sinnvoller Standard
    activitySelect.appendChild(option);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault(); // Seite nicht neu laden
    calculate();
  });
}

function calculate() {
  const sex = document.getElementById("sex").value;
  const age = Number(document.getElementById("age").value);
  const height = Number(document.getElementById("height").value);
  const weight = Number(document.getElementById("weight").value);
  const pal = Number(document.getElementById("activity").value);
  const goalKey = document.getElementById("goal").value;

  const resultEl = document.getElementById("calc-result");
  const errorEl = document.getElementById("calc-error");
  errorEl.textContent = "";

  /* Eingaben auf sinnvolle Bereiche prüfen */
  if (!age || age < 14 || age > 99) {
    errorEl.textContent = "Bitte ein Alter zwischen 14 und 99 Jahren eingeben.";
    resultEl.hidden = true;
    return;
  }
  if (!height || height < 120 || height > 230) {
    errorEl.textContent = "Bitte eine Körpergröße zwischen 120 und 230 cm eingeben.";
    resultEl.hidden = true;
    return;
  }
  if (!weight || weight < 35 || weight > 250) {
    errorEl.textContent = "Bitte ein Gewicht zwischen 35 und 250 kg eingeben.";
    resultEl.hidden = true;
    return;
  }

  const bmr = basalMetabolicRate(sex, weight, height, age);
  const tdee = bmr * pal;
  const goal = GOALS[goalKey];

  const rangeLow = Math.round(tdee + goal.min);
  const rangeHigh = Math.round(tdee + goal.max);

  /* Ergebnis anzeigen (auf 10 kcal gerundet – Genauigkeit nicht vortäuschen) */
  document.getElementById("out-bmr").textContent = roundTo10(bmr) + " kcal";
  document.getElementById("out-tdee").textContent = roundTo10(tdee) + " kcal";
  document.getElementById("out-range").textContent =
    goal.min === 0 && goal.max === 0
      ? roundTo10(tdee) + " kcal"
      : roundTo10(rangeLow) + " – " + roundTo10(rangeHigh) + " kcal";
  document.getElementById("out-goal-label").textContent = goal.label;

  resultEl.hidden = false;
}

function roundTo10(value) {
  return Math.round(value / 10) * 10;
}

document.addEventListener("DOMContentLoaded", initCalculator);
