# Eisenschmiede – MSO

Wissensbasis für den Kraftraum: Übungen, Geräte, Trainingsziele und Trainingswissen.  
Statische Webseite für Tablets/iPads — gehostet über GitHub Pages.

---

## Dateistruktur

```
eisenschmiede/
├── index.html            ← Startseite
├── exercises.html        ← Übungsbibliothek (lädt Karten aus JSON)
├── equipment.html        ← Geräteübersicht
├── goals.html            ← Trainingsziele (3 Tabs)
├── knowledge.html        ← Trainingswissen (9 Infokarten)
├── calculator.html       ← Kalorienrechner
├── css/
│   └── style.css         ← Gesamtes Design
├── js/
│   ├── main.js           ← Übungskarten, Filter, Tabs, Videos
│   └── calculator.js     ← Kalorienrechner-Logik
├── data/
│   └── exercises.json    ← ⚙️ HIER werden alle Übungen gepflegt
├── assets/
│   ├── images/           ← Eigene Fotos der Geräte/Übungen
│   └── icons/            ← Icons (falls verwendet)
└── README.md             ← Diese Datei
```

**Wichtig:** Neue Übungen und Videolinks werden **nur in `data/exercises.json`** gepflegt.  
HTML und JavaScript müssen dafür **nicht** verändert werden.

---

## Anleitung: Neue Übung hinzufügen

### 1. `data/exercises.json` öffnen

Auf github.com zum Repository navigieren → Ordner `data` → Datei `exercises.json` → Stift-Symbol (✏️ „Edit this file") oben rechts klicken.

### 2. Neuen Übungsblock einfügen

Scrolle bis zum Ende der letzten Übung. **Vor** der schließenden eckigen Klammer `]` fügst du ein Komma und einen neuen Block ein. Kopiere diese Vorlage und passe die Inhalte an:

```json
    ,
    {
      "id": "meine-neue-uebung",
      "name": "Name der Übung",
      "muscleGroup": "ruecken",
      "equipment": "Gerät oder Material",
      "mainMuscles": "Hauptmuskulatur; unterstützend: …",
      "difficulty": "leicht",
      "steps": [
        "Schritt 1",
        "Schritt 2",
        "Schritt 3"
      ],
      "technique": [
        "Technikhinweis 1",
        "Technikhinweis 2"
      ],
      "mistakes": [
        "Häufiger Fehler 1",
        "Häufiger Fehler 2"
      ],
      "safety": "Sicherheitshinweis",
      "alternative": "Alternative Übung",
      "image": "",
      "video": { "url": "", "source": "" }
    }
```

### 3. Felder korrekt ausfüllen

| Feld | Erlaubte Werte | Hinweis |
|---|---|---|
| `id` | Kleinbuchstaben, Bindestriche, eindeutig | z. B. `butterfly-brust` |
| `muscleGroup` | `brust`, `ruecken`, `beine`, `schultern`, `arme`, `rumpf`, `ganzkoerper` | Steuert Filter und Farbe |
| `difficulty` | `leicht`, `mittel`, `schwer` | Steuert das Badge |
| `steps` | Maximal 5 kurze Schritte | Direkte Ansprache: „Greife…", „Zieh…" |
| `image` | Pfad zum Foto oder leer lassen `""` | z. B. `"assets/images/latzug.jpg"` |
| `video.url` | YouTube-Link oder leer lassen `""` | z. B. `"https://www.youtube.com/watch?v=ABC123"` |
| `video.source` | Kanalname oder leer lassen `""` | z. B. `"FITBOOK"` |

**Leere Felder sind okay:** Wenn `image` oder `video.url` leer ist, zeigt die Karte einfach keinen Bild- bzw. Videobereich an — nichts geht kaputt.

### 4. Änderung speichern (Commit)

Unter dem Editor:
- **Commit message:** z. B. „Übung Butterfly hinzugefügt"
- „**Commit directly to the `main` branch**" auswählen
- Grünen Button „**Commit changes**" klicken

Die Webseite aktualisiert sich in ca. 1–2 Minuten automatisch über GitHub Pages.

---

## Anleitung: Videolink ergänzen

1. `data/exercises.json` öffnen (wie oben).
2. Die gewünschte Übung suchen (Tipp: Strg+F / Cmd+F und den Übungsnamen eingeben).
3. Im Feld `"url"` den YouTube-Link eintragen.
4. Im Feld `"source"` den Kanalnamen eintragen.

**Vorher:**
```json
"video": { "url": "", "source": "" }
```

**Nachher:**
```json
"video": { "url": "https://www.youtube.com/watch?v=ABC123", "source": "FITBOOK" }
```

5. Commit (wie oben).

**Unterstützte Linkformate:**
- `https://www.youtube.com/watch?v=ABC123`
- `https://youtu.be/ABC123`
- `https://www.youtube.com/shorts/ABC123`

---

## Anleitung: Eigenes Foto hinzufügen

1. Foto im Querformat aufnehmen, auf max. 1200 px Breite verkleinern (spart Ladezeit).
2. Auf github.com zum Ordner `assets/images/` navigieren.
3. „**Add file**" → „**Upload files**" → Datei hochladen → Commit.
4. In `data/exercises.json` bei der passenden Übung den Bildpfad eintragen:

```json
"image": "assets/images/latzug.jpg"
```

5. Commit.

---

## Seite lokal testen

Die Übungsbibliothek lädt `exercises.json` per `fetch` — das funktioniert **nicht** per Doppelklick auf die HTML-Datei (wegen `file://`-Beschränkung im Browser). So geht's lokal:

**Einfachste Möglichkeit (Python, auf fast jedem Mac/Linux vorinstalliert):**

```bash
cd eisenschmiede
python3 -m http.server 8000
```

Dann im Browser `http://localhost:8000` öffnen.

**Alternative (Node.js):**

```bash
npx serve eisenschmiede
```

---

## GitHub Pages einrichten (einmalig)

1. Auf github.com → Repository → **Settings** → Seitenleiste: **Pages**.
2. Unter „Source" → **Deploy from a branch** auswählen.
3. Branch: **main**, Ordner: **/ (root)** → **Save**.
4. Nach 1–2 Minuten ist die Seite unter `https://DEIN-BENUTZERNAME.github.io/REPO-NAME/` erreichbar.

---

## Ideenliste für Folgeklassen

Aufgaben, die von späteren Klassen übernommen werden können:

- [ ] Weitere Übungen für alle Muskelgruppen ergänzen (Ziel: 5+ pro Gruppe)
- [ ] Videolinks für bestehende Übungen recherchieren und eintragen
- [ ] Eigene Fotos aller Geräte und Übungen aufnehmen
- [ ] Freitextsuche über die Übungsbibliothek einbauen
- [ ] Dark Mode / Sporthallenmodus (heller, kontrastreicher) umsetzen
- [ ] Trainingsplan-Vorschläge als neue Seite ergänzen
- [ ] Aufwärmprogramm als eigene Seite gestalten
- [ ] Englische Version für BIK-Klassen
