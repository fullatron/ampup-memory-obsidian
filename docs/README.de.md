# AmpUp Memory für Obsidian

[English](../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) ·
[Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md) ·
**Deutsch** · [हिन्दी](README.hi.md)

Fragen Sie Ihr zweites Gehirn, was Sie wollen, und erhalten Sie Antworten, die auf die Notizen verlinken, aus denen sie
stammen.

Viele nutzen Obsidian als zweites Gehirn: ein Ort für alles, was sie denken, lernen, tun und aufbewahren. AmpUp Memory
liest diesen Ort so, wie Sie es sich von einem guten Assistenten wünschen würden, und merkt ihn sich. Was immer Sie in
Ihrem Vault ablegen, Sie können danach fragen:

- **Was wann passiert ist**: tägliche Notizen, Tagebücher, Logs.
- **Was entschieden wurde und was noch offen ist**: Arbeit, Projekte, Meetings, die Menschen, mit denen Sie arbeiten.
- **Was Sie über ein Thema wissen**: Recherchen, Lese- und Kursnotizen, Literaturnotizen, ein Zettelkasten.
- **Was Ihnen durch den Kopf ging**: Ideen, Entwürfe, Pläne und Ziele, und wie sie sich verändert haben.
- **Was Sie gespeichert haben**: Artikel, Web-Clips, Beiträge, Lesezeichen, gespeicherte KI-Chats.
- **Die Details Ihres Lebens**: Gesundheit, Geld, Zuhause, Reisen, Familie und Freunde.

Es funktioniert auch über all das hinweg: „Was habe ich gelernt, seit ich mit diesem Projekt angefangen habe?“, „Was
hatte ich mir für diesen Monat vorgenommen, und was ist tatsächlich passiert?“ oder einfach „Was sagen meine Notizen
dazu?“

Dieses Plugin betreibt **[AmpUp Memory](https://github.com/A79-ai/ampup-memory)**, einen Open-Source-Memory-Server, auf
Ihrem eigenen Rechner. AmpUp Memory macht aus Ihren Notizen datierte Fakten. Wenn Sie eine Frage stellen, durchsucht das
Plugin diese Fakten und lässt ein Modell die Antwort schreiben, mit Verweis auf jede verwendete Notiz.

> ⭐ Wenn Ihnen das nützt, [geben Sie AmpUp Memory einen Stern auf GitHub](https://github.com/A79-ai/ampup-memory).
> Das ist die Engine, die sich alles merkt.

## Was Sie damit tun können

- **Ask memory** (Gedächtnis fragen): eine kurze Frage, beantwortet aus Ihren Notizen, mit `[[Links]]` zu den
  verwendeten Notizen.
- **Plan from memory (deep)** (aus dem Gedächtnis planen, ausführlich): Pläne, Vergleiche und Zusammenfassungen.
  Die Frage wird in mehrere Suchen aufgeteilt, damit die Antwort auf viele Notizen zurückgreift.
- **Memory chat** (Gedächtnis-Chat): eine Chat-Ansicht mit Verlauf und Rückfragen, in einem Tab oder in der
  Seitenleiste. Jeder Chat wird außerdem als Notiz gespeichert.
- **Search in** (suchen in): eine Frage auf einen Ordner beschränken, etwa auf ein Projekt oder einen Kurs.
- **👍 / 👎**: eine Antwort bewerten. AmpUp Memory lernt aus Ihren Bewertungen und gibt dem Modell bei späteren,
  ähnlichen Fragen kurze Hinweise.

### Worauf es achtet

- **Beiläufig Gesagtes.** „Hab mir heute einen Stehschreibtisch geholt, wie stelle ich ihn am besten ein?“ wird als
  Kauf gespeichert, nicht nur als Frage.
- **Veränderungen über die Zeit.** Wenn sich etwas ändert (ein neuer Job, eine neue Adresse, ein neues Ziel), gilt der
  neueste Stand, und der alte bleibt erhalten, damit Sie fragen können, was sich geändert hat.
- **Datumsangaben.** „Letztes Wochenende“ und „vor zwei Wochen“ werden in echte Daten umgewandelt. So können Sie
  fragen, was im März passiert ist oder wie lange etwas her ist.
- **Wessen Fakt es ist.** Was Sie getan haben, was jemand anderes in einem Meeting gesagt hat und was ein Assistent
  nur vorgeschlagen hat, wird auseinandergehalten.
- **Vorschläge, die zu Ihnen passen.** Tipps bauen auf dem auf, was Sie laut Ihren Notizen schon haben, tun oder
  lernen, statt Ihnen etwas zum Kauf zu empfehlen, das Sie bereits besitzen.

Notizen mit `source`, `url`, `creator` oder `author` im Frontmatter gelten als von jemand anderem übernommen: Ihre
Fakten handeln von den Orten und Themen, um die es darin geht, nicht von Ihnen.

## Installation

### 1. Den AmpUp-Memory-Server installieren (einmalig)

macOS oder Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/A79-ai/ampup-memory/main/install.sh | sh
```

Damit wird `ampup-memory` nach `~/.local/bin` installiert, wo das Plugin danach sucht. Findet das Plugin es nicht,
zeigt es Ihnen diese Schritte an. Weitere Installationswege stehen in der
[README von AmpUp Memory](https://github.com/A79-ai/ampup-memory#other-ways-to-install).

### 2. Das Plugin installieren

- **Mit [BRAT](https://github.com/TfTHacker/obsidian42-brat)**: die URL dieses Repositorys als Beta-Plugin hinzufügen
  (dafür muss ein [Release](../../../releases) veröffentlicht sein).
- **Von Hand**: `main.js`, `manifest.json` und `styles.css` aus diesem Repository nach
  `<your vault>/.obsidian/plugins/ampup-memory/` kopieren und das Plugin dann aktivieren.

### 3. Auswählen, was gemerkt werden soll

Klicken Sie auf das Gehirn-Symbol. Beim ersten Mal prüft das Plugin, ob alles Nötige installiert ist, und fragt, welche
Ordner es sich merken soll. Bevor Sie **Start** drücken, wird nichts gelesen und nichts an ein Modell gesendet.

Danach gilt:

- **Der Abgleich läuft automatisch.** Notizen werden geprüft, wenn Obsidian startet; eine Änderung wird etwa 15 Sekunden
  nach dem letzten Tastendruck übernommen. **Sync now** (jetzt abgleichen) in den Einstellungen prüft alles auf einmal.
- **Die Zeile oben im Chat zeigt den Stand**: erst `Reading your notes: 20 of 61`, dann `Ready`. Sie können schon
  währenddessen fragen, aber bis zum Ende können Antworten lückenhaft sein. Hängt das Einlesen, steht dort der Grund.
- **Search in** (suchen in) beschränkt eine Frage auf einen Ordner. Was gemerkt wird, ändern Sie unter
  Settings → AmpUp Memory.

### 4. Ein Modell wählen

Einstellungen → AmpUp Memory → Model:

| Anbieter | Was Sie brauchen |
|---|---|
| Claude API key | Einen Anthropic-API-Schlüssel |
| OpenAI-compatible | Einen Schlüssel und eine Basis-URL für OpenAI, OpenRouter, Gemini oder eine andere kompatible API |
| My signed-in Claude (no key) | Das Kommandozeilen-Tool `claude`, angemeldet |

Ein Modell liest Ihre Notizen und macht daraus Fakten, ein anderes schreibt die Antworten. Mit Claude startet das Plugin
mit Claude Haiku zum Lesen und Claude Opus zum Antworten; mit dieser Kombination testen wir auch. Bei einem
OpenAI-kompatiblen Anbieter übernimmt ein Modell beides, sofern Sie kein Extraktionsmodell einstellen. Einen großen
Vault mit einem großen Modell einzulesen kostet ein Vielfaches.

## Wie gut es sich erinnert

Wir nutzen zwei öffentliche Benchmarks für Langzeitgedächtnis, um Lücken zu finden. Wenn das Plugin etwas falsch macht,
schreiben wir eine allgemeine Regel für alltägliche Notizen, nie eine für eine Testfrage.

**Aufbau:** Jeder Chatverlauf wird in einem Vault gespeichert, eine Notiz pro Unterhaltung, und das Plugin liest die
Notizen. Claude Haiku 5.5 extrahiert die Fakten, Claude Opus 5.5 antwortet, und Claude Opus 5.5 bewertet jede Antwort
anhand der Referenzantwort des Benchmarks. Gemessen im Dezember 2026.

### LongMemEval

[LongMemEval](https://github.com/xiaowu0162/LongMemEval) (LongMemEval-S) stellt Fragen zum Chatverlauf einer Person,
jeweils rund 50 Unterhaltungen (etwa 115.000 Tokens): einzelne Fakten, Fakten verteilt über mehrere Unterhaltungen,
Daten und Zeitabläufe, Dinge, die sich geändert haben, Vorlieben sowie Fragen, die der Verlauf nicht beantworten
kann.

Auf einer Stichprobe von 120 Fragen, mit der wir auch Lücken gesucht haben, erreichte das Plugin **96.7%** (116/120),
mit den aktuellen Regeln und von Grund auf neu eingelesenen Notizen. Die übrigen Ergebnisse unten wurden vor den letzten
Regeländerungen gemessen.

Bei 120 anderen Fragen, die wir uns vor dem Lauf nicht angesehen hatten und für die jede Notiz von Grund auf neu
eingelesen wurde, erreichte das Plugin **93.3%** (112/120):

Dieses Ergebnis ist älter: Es stammt vom 22. Dezember 2026, aus der Zeit vor den aktuellen Regeln. Wir lassen diese
Fragen gerade mit den aktuellen Regeln noch einmal laufen.

| Fragetyp | Richtig |
|---|---|
| Etwas, das Sie in einer Unterhaltung gesagt haben | 18/18 |
| Etwas, das der Assistent gesagt hat | 20/20 |
| Fakten, die sich geändert haben | 22/22 |
| Fakten verteilt über mehrere Unterhaltungen | 24/27 |
| Daten und Zeitabläufe | 20/23 |
| Vorlieben | 8/10 |

Zum Vergleich: Mem0 gibt auf [seiner Forschungsseite](https://mem0.ai/research) 94.4 für LongMemEval an. Dort steht
nicht, welche Modelle oder Fragen verwendet wurden, daher lässt sich die Zahl nicht direkt mit unserer vergleichen.

### LoCoMo

[LoCoMo](https://github.com/snap-research/locomo) fragt nach langen Unterhaltungen zwischen zwei Personen über viele
Monate. Bei einer Stichprobe von 361 Fragen erreichte das Plugin **95.3%** (344/361).

Alle diese Ergebnisse stammen von Version 0.1.0. Version 0.2.0 liest Notizen nach denselben Regeln; neu ist nur eine
Anweisung zum Layout der Antworten, die noch nicht gemessen wurde.

### Zu den Kosten

Die Kosten sind eine Schätzung der API-Kosten pro Frage zu Listenpreisen, einschließlich des Einlesens des gesamten
Verlaufs, aber ohne die Bewertung der Antworten. In LongMemEval bringt jede Frage ihren eigenen Verlauf mit, daher liest
das Plugin für jede Frage rund 50 Unterhaltungen. In einem echten Vault werden die Notizen einmal gelesen und danach nur
noch neue oder geänderte Notizen, sodass die meisten Fragen nur die Antwort kosten. Mit dem gesamten Verlauf im Prompt
zahlt man bei jeder Frage für den kompletten Verlauf, und diese Kosten wachsen mit dem Vault.

Wir haben die Tokens von 44 Fragen protokolliert: Einen Verlauf einzulesen kostet einmalig etwa $0.43, jede Antwort etwa
$0.17. Eine LongMemEval-Frage, die beides braucht, kostet insgesamt etwa $0.60.

Die verwendeten Skripte liegen in [`evals/`](../evals); die Datensätze werden separat heruntergeladen.

## Vor der Installation: was dieses Plugin außerhalb von Obsidian tut

Obsidian verlangt von Plugins, das vorab offenzulegen.

- **Es startet ein Programm auf Ihrem Rechner.** Es startet den AmpUp-Memory-Server (`ampup-memory`) und beendet ihn,
  wenn Obsidian geschlossen wird. Mit „My signed-in Claude“ startet es außerdem das Kommandozeilen-Tool `claude`.
- **Es öffnet lokale Ports.** Der Memory-Server lauscht auf `127.0.0.1:8094`. Mit „My signed-in Claude“ lauscht
  zusätzlich eine kleine lokale Bridge auf `127.0.0.1:8097`. Beide nehmen nur Verbindungen von diesem Rechner an, und
  die Bridge antwortet nur dem Memory-Server, den dieses Plugin gestartet hat.
- **Es sendet Ihre Notizen an das Modell Ihrer Wahl.** Der Text der gelesenen Notizen (der ganze Vault oder nur die
  Ordner, die Sie einschließen) geht zur Faktenextraktion an Ihren Modellanbieter, und die passenden Fakten werden
  mit jeder Frage mitgeschickt. An AmpUp wird nichts gesendet. Die eigene Telemetrie und die Update-Prüfung des
  Servers sind abgeschaltet. Beim ersten Start lädt der Server ONNX Runtime aus seinem GitHub-Release herunter (per
  sha256 geprüft und in `~/.ampup-memory` abgelegt), um Suchergebnisse lokal zu ranken.
- **Es braucht ein Konto bei einem Modellanbieter.** Der API-Schlüssel wird in der Einstellungsdatei dieses Plugins
  in Ihrem Vault gespeichert (`.obsidian/plugins/ampup-memory/data.json`) oder aus einer `.env`-Datei gelesen, auf
  die Sie verweisen.
- **Es schreibt Dateien außerhalb Ihrer Notizen.** Das Gedächtnis liegt in `.ampup-memory/` in Ihrem Vault, einem
  versteckten Ordner, den Obsidian nicht anzeigt, sofern Sie keinen anderen Ordner wählen. Chats und gespeicherte
  Antworten werden als Notizen geschrieben, und diese Notizen werden nicht wieder als Fakten eingelesen. Das Gedächtnis
  führt auf Ihrem Rechner allerdings Protokoll über Ihre Fragen, die Antworten und Ihre Bewertungen, um daraus Hinweise
  abzuleiten.
- **Es vergisst, was Sie löschen.** Wenn Sie eine Notiz bearbeiten oder löschen, werden die aus ihrem alten Text
  gelesenen Fakten aus dem Gedächtnis entfernt. Beim Umbenennen oder Verschieben einer Notiz bleiben sie erhalten.
- **Nur für Desktop**, unter macOS und Linux.

## Wichtige Einstellungen

- **What to remember / Leave out** (was gemerkt wird / was ausgelassen wird): was an das Gedächtnis
  gesendet wird.
- **Rebuild memory** (Gedächtnis neu aufbauen): löscht das Gedächtnis und liest den ganzen Vault neu ein (das kostet
  Modellaufrufe). Tun Sie das nach einem Update, wenn auch ältere Notizen mit den neuen Regeln gelesen werden sollen;
  sonst gelten diese nur für neue und bearbeitete Notizen.
- **Start the server automatically** (Server automatisch starten): ausschalten, um einen selbst betriebenen
  AmpUp-Memory-Server zu nutzen. In diesem Modus stellt das Plugin nur Fragen; es sendet keine Notizen.

## Fehlerbehebung

- **„Server not installed“** (Server nicht installiert): Führen Sie den Installationsbefehl oben aus, rufen Sie dann
  in der Befehlspalette „Set up the memory server“ (Memory-Server einrichten) auf und klicken Sie auf
  *I've installed it, start* (installiert, starten).
- **Der Server ist nicht gestartet**: Sehen Sie in `server.log` im Memory-Ordner nach (`.ampup-memory/` in Ihrem
  Vault).
- **„No facts yet“** (noch keine Fakten): Die Extraktion läuft im Hintergrund, nachdem die Notizen geladen wurden;
  große Vaults brauchen beim ersten Mal eine Weile.

## Entwicklung

Das Plugin besteht aus einer einzigen, nicht gebündelten `main.js`, es gibt also keinen Build-Schritt.
`scripts/harness/run.js` führt es außerhalb von Obsidian gegen einen Vault-Ordner aus:

```sh
node scripts/harness/run.js path/to/vault "What did I decide about the kitchen renovation?"
```

Wenn Sie es mit „My signed-in Claude“ in einer Schleife laufen lassen und zusätzlich das AmpUp-Memory-Plugin für
Claude Code verwenden, setzen Sie `AMPUP_MEMORY_HOOKS=off`, damit die Testaufrufe keine Memory-Sessions öffnen. Die
eigenen Aufrufe des Plugins setzen das bereits.

`node scripts/test.js` prüft die Teile, die mit Dateien, Prozessen und Ports arbeiten; es braucht weder Server noch
Modell.

Releases: `version` in `manifest.json` und `versions.json` erhöhen, dann einen Tag mit derselben Version pushen
(`0.1.1`). Der Release-Workflow hängt `main.js`, `manifest.json` und `styles.css` an.

## Lizenz

Apache 2.0, wie [AmpUp Memory](https://github.com/A79-ai/ampup-memory).
