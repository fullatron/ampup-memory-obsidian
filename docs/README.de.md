# AmpUp Memory für Obsidian

[English](../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) ·
[Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md) ·
**Deutsch** · [हिन्दी](README.hi.md)

Fragen Sie Ihr zweites Gehirn, was Sie wollen, und erhalten Sie Antworten, die auf die Notizen verlinken, aus denen sie
stammen.

AmpUp Memory liest die Notizen, die Sie auswählen, und merkt sich deren Inhalt als datierte Fakten. So weiß es, was wann
passiert ist und welcher Stand eines Fakts gerade gilt. Ein Beispiel aus einem erfundenen Demo-Vault: Eine tägliche
Notiz hält fest, dass der Mietvertrag am 4. August zu 1.450 EUR unterschrieben wurde. Eine zweite, dass der Vermieter
am 1. Oktober per E-Mail 1.520 EUR ab Januar angekündigt hat. Eine dritte, dass am 10. Oktober vereinbart wurde, bis August
2028 bei 1.450 EUR zu bleiben. Auf die Frage „Wie hoch ist meine Miete nächstes Jahr?“ antwortet das Plugin mit 1.450
EUR, verlinkt die drei Notizen und erklärt, dass die Erhöhung nicht gilt.

**[Im Obsidian-Plugin-Verzeichnis ansehen](https://community.obsidian.md/plugins/ampup-memory)**

![Memory chat in Obsidian: eine Frage zur Miete, beantwortet aus drei täglichen Notizen, mit Links zu jeder davon](images/chat.png)

Dieses Plugin betreibt **[AmpUp Memory](https://github.com/A79-ai/ampup-memory)**, einen Open-Source-Memory-Server, auf
Ihrem eigenen Rechner. AmpUp Memory macht aus Ihren Notizen datierte Fakten. Wenn Sie eine Frage stellen, durchsucht das
Plugin diese Fakten und lässt ein Modell die Antwort schreiben, mit Verweis auf jede verwendete Notiz.

> ⭐ Wenn Ihnen das nützt, [geben Sie AmpUp Memory einen Stern auf GitHub](https://github.com/A79-ai/ampup-memory).
> Das ist die Engine, die sich alles merkt.

Sie können nach allem fragen, was in Ihrem Vault liegt:

- **Was wann passiert ist**: tägliche Notizen, Tagebücher, Logs.
- **Was entschieden wurde und was noch offen ist**: Arbeit, Projekte, Meetings, die Menschen, mit denen Sie arbeiten.
- **Was Sie über ein Thema wissen**: Recherchen, Lese- und Kursnotizen, Literaturnotizen, ein Zettelkasten.
- **Was Ihnen durch den Kopf ging**: Ideen, Entwürfe, Pläne und Ziele, und wie sie sich verändert haben.
- **Was Sie gespeichert haben**: Artikel, Web-Clips, Beiträge, Lesezeichen, gespeicherte KI-Chats.
- **Die Details Ihres Lebens**: Gesundheit, Geld, Zuhause, Reisen, Familie und Freunde.

Es funktioniert auch über all das hinweg: „Was habe ich gelernt, seit ich mit diesem Projekt angefangen habe?“, „Was
hatte ich mir für diesen Monat vorgenommen, und was ist tatsächlich passiert?“ oder einfach „Was sagen meine Notizen
dazu?“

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

## Was Sie brauchen

- **Obsidian unter macOS oder Linux.** Unter Windows und auf Mobilgeräten läuft das Plugin nicht.
- **Ein Modell.** Entweder Claude Code (das Kommandozeilen-Tool `claude`), angemeldet, oder einen API-Schlüssel für
  Claude oder einen OpenAI-kompatiblen Anbieter.

Der Text der Notizen, die sich das Plugin merken soll, wird an diesen Modellanbieter gesendet. Unter
[Vor der Installation](#before-you-install) steht alles, was das Plugin außerhalb von Obsidian tut.

## Installation

### 1. Den AmpUp-Memory-Server installieren (einmalig)

macOS oder Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/A79-ai/ampup-memory/v0.2.43/install.sh | AMPUP_MEMORY_VERSION=v0.2.43 AMPUP_MEMORY_INSTALL_DIR="$HOME/.ampup-memory-obsidian" sh
```

Damit wird AmpUp Memory v0.2.43, die mit diesem Plugin getestete Version, nach `~/.ampup-memory-obsidian` installiert,
in einen Ordner, den nur dieses Plugin nutzt. Ein bereits installiertes AmpUp Memory bleibt unverändert. Neuere Versionen
ab v0.2.49 funktionieren mit dem Plugin noch nicht. Die Hinweise des Installers zu PATH und nächsten Schritten können Sie
ignorieren. Findet das Plugin den Server nicht, zeigt es Ihnen diese Schritte an.

### 2. Das Plugin installieren

Öffnen Sie [AmpUp Memory im Obsidian-Plugin-Verzeichnis](https://community.obsidian.md/plugins/ampup-memory) und klicken Sie
auf **Add to Obsidian**, oder suchen Sie unter Settings → Community plugins → Browse danach. Falls das nicht klappt,
nutzen Sie einen dieser beiden Wege:

- **Mit [BRAT](https://github.com/TfTHacker/obsidian42-brat)**: ein Beta-Plugin hinzufügen und
  `https://github.com/fullatron/ampup-memory-obsidian` einfügen.
- **Von Hand**: `main.js`, `manifest.json` und `styles.css` aus dem
  [neuesten Release](https://github.com/fullatron/ampup-memory-obsidian/releases/latest) herunterladen und in
  `<your vault>/.obsidian/plugins/ampup-memory/` ablegen.

Prüfen Sie danach unter Settings → Community plugins (Einstellungen → Community-Plugins), ob AmpUp Memory aktiviert ist.

### 3. Ein Modell wählen

Das Plugin startet mit **My signed-in Claude (no key)**, also mit Claude Code. Ist das Kommandozeilen-Tool `claude`
installiert und angemeldet, müssen Sie nichts ändern. Wenn Sie stattdessen einen API-Schlüssel verwenden möchten, öffnen
Sie Einstellungen → AmpUp Memory → Model und wählen Sie einen Anbieter:

| Anbieter | Was Sie brauchen |
|---|---|
| My signed-in Claude (no key) | Das Kommandozeilen-Tool `claude`, angemeldet |
| Claude API key | Einen Anthropic-API-Schlüssel |
| OpenAI-compatible API key | Einen Schlüssel und eine Basis-URL für OpenAI, OpenRouter, Gemini oder eine andere kompatible API |

Ein Modell liest Ihre Notizen und macht daraus Fakten, ein anderes schreibt die Antworten. Mit Claude startet das Plugin
mit Claude Haiku zum Lesen und Claude Opus zum Antworten; mit dieser Kombination testen wir auch. Bei einem
OpenAI-kompatiblen Anbieter übernimmt ein Modell beides, sofern Sie kein Extraktionsmodell einstellen. Einen großen
Vault mit einem großen Modell einzulesen kostet ein Vielfaches.

### 4. Auswählen, was gemerkt werden soll

Klicken Sie auf das Gehirn-Symbol. Beim ersten Mal prüft das Plugin, ob alles Nötige installiert ist, und fragt, welche
Ordner es sich merken soll. Bevor Sie **Start** drücken, wird nichts gelesen und nichts an ein Modell gesendet.

Danach gilt:

- **Der Abgleich läuft automatisch.** Notizen werden geprüft, wenn Obsidian startet; eine Änderung wird etwa 15 Sekunden
  nach dem letzten Tastendruck übernommen. **Sync now** (jetzt abgleichen) in den Einstellungen prüft alles auf einmal.
- **Die Zeile oben im Chat zeigt den Stand**: erst `Reading your notes: 20 of 61`, dann `Ready`. Sie können schon
  währenddessen fragen, aber bis zum Ende können Antworten lückenhaft sein. Hängt das Einlesen, steht dort der Grund.
- **Search in** (suchen in) beschränkt eine Frage auf einen Ordner. Was gemerkt wird, ändern Sie unter
  Settings → AmpUp Memory.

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

Dieselben 116 von 120, nach Fragetyp:

| Fragetyp | Richtig |
|---|---|
| Etwas, das Sie in einer Unterhaltung gesagt haben | 20/20 |
| Etwas, das der Assistent gesagt hat | 20/20 |
| Fakten, die sich geändert haben | 20/20 |
| Fakten verteilt über mehrere Unterhaltungen | 17/20 |
| Daten und Zeitabläufe | 19/20 |
| Vorlieben | 20/20 |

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

Wir haben die Tokens von 121 Fragen protokolliert: Einen Verlauf einzulesen kostet einmalig etwa $0.43, jede Antwort etwa
$0.17. Eine LongMemEval-Frage, die beides braucht, kostet insgesamt etwa $0.60.

Die verwendeten Skripte liegen in [`evals/`](../evals); die Datensätze werden separat heruntergeladen.

<a id="before-you-install"></a>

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
(`0.2.1`). Der Release-Workflow hängt `main.js`, `manifest.json` und `styles.css` an.

## Lizenz

Apache 2.0, wie [AmpUp Memory](https://github.com/A79-ai/ampup-memory).
