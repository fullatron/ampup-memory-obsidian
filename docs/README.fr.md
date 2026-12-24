# AmpUp Memory pour Obsidian

[English](../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) ·
[Español](README.es.md) · [Português](README.pt-BR.md) · **Français** ·
[Deutsch](README.de.md) · [हिन्दी](README.hi.md)

Posez n'importe quelle question à votre second cerveau et obtenez des réponses qui renvoient aux notes d'où elles
viennent.

AmpUp Memory lit les notes que vous choisissez et retient ce qu'elles disent sous forme de faits datés. Il sait ainsi ce
qui s'est passé et quand, et quelle version d'un fait est en vigueur. Un exemple dans un coffre de démonstration inventé
: une note quotidienne indique que le bail a été signé le 4 août pour 1 450 EUR. Une autre indique que le propriétaire a
écrit le 1er octobre pour annoncer 1 520 EUR à partir de janvier. Une troisième indique qu'un accord a été trouvé le 10
octobre pour rester à 1 450 EUR jusqu'en août 2028. À la question « Quel sera mon loyer l'année prochaine ? », le plugin
répond 1 450 EUR, renvoie aux trois notes et précise que la hausse ne s'appliquera pas.

**[L'obtenir dans le répertoire des plugins Obsidian](https://community.obsidian.md/plugins/ampup-memory)**

![Memory chat dans Obsidian : une question sur le loyer, avec une réponse tirée de trois notes quotidiennes et un lien vers chacune](images/chat.png)

Ce plugin fait tourner **[AmpUp Memory](https://github.com/A79-ai/ampup-memory)**, un serveur de mémoire open source,
sur votre propre machine. AmpUp Memory transforme vos notes en faits datés. Quand vous posez une question, le plugin
cherche parmi ces faits et demande à un modèle de rédiger la réponse, en citant chaque note utilisée.

> ⭐ Si ce plugin vous est utile, [mettez une étoile à AmpUp Memory sur GitHub](https://github.com/A79-ai/ampup-memory).
> C'est le moteur qui se charge de retenir.

Vous pouvez poser des questions sur tout ce que vous conservez dans votre coffre :

- **Ce qui s'est passé, et quand** : notes quotidiennes, journaux, carnets de bord.
- **Ce qui a été décidé et ce qui reste en suspens** : le travail, les projets, les réunions, les personnes avec qui
  vous travaillez.
- **Ce que vous savez sur un sujet** : recherches, notes de lecture et de cours, notes de littérature, un Zettelkasten.
- **Ce que vous aviez en tête** : idées, brouillons, plans et objectifs, et la façon dont ils ont évolué.
- **Ce que vous avez enregistré** : articles, captures web, publications, favoris, conversations avec une IA.
- **Les détails de votre vie** : santé, argent, maison, voyages, famille et amis.

Il fonctionne aussi en croisant tout cela : « Qu'ai-je appris depuis que j'ai commencé ce projet ? », « Qu'avais-je
prévu pour ce mois-ci, et que s'est-il réellement passé ? » ou tout simplement « Que disent mes notes à ce sujet ? »

## Ce que vous pouvez faire

- **Ask memory** (interroger la mémoire) : une question rapide, avec une réponse tirée de vos notes et des
  `[[liens]]` vers les notes utilisées.
- **Plan from memory (deep)** (planifier à partir de la mémoire, mode approfondi) : plans, comparaisons et
  synthèses. La question est découpée en plusieurs recherches pour que la réponse s'appuie sur de nombreuses notes.
- **Memory chat** (conversation avec la mémoire) : une vue de discussion avec historique et questions de suivi, dans
  un onglet ou dans la barre latérale. Chaque conversation est aussi enregistrée comme note.
- **Search in** (chercher dans) : limitez une question à un seul dossier, par exemple un projet ou un cours.
- **👍 / 👎** : notez une réponse. AmpUp Memory apprend de vos notes et donne au modèle de brefs conseils pour les
  questions similaires à venir.

### Ce à quoi il fait attention

- **Ce qui est dit en passant.** « J'ai acheté un bureau debout aujourd'hui, comment le régler ? » est retenu comme un
  achat, pas seulement comme une question.
- **Ce qui change avec le temps.** Quand une information change (un nouvel emploi, une nouvelle adresse, un nouvel
  objectif), la plus récente l'emporte, et l'ancienne est conservée pour que vous puissiez demander ce qui a changé.
- **Les dates.** « Le week-end dernier » ou « il y a deux semaines » sont convertis en vraies dates : vous pouvez
  donc demander ce qui s'est passé en mars, ou il y a combien de temps quelque chose a eu lieu.
- **À qui appartient le fait.** Ce que vous avez fait, ce qu'une autre personne a dit en réunion et ce qu'un
  assistant a seulement suggéré restent bien distincts.
- **Des suggestions adaptées à vous.** Les conseils partent de ce que vos notes disent que vous avez déjà, faites ou
  apprenez, au lieu de vous pousser à acheter quelque chose que vous possédez.

Les notes dont le frontmatter contient `source`, `url`, `creator` ou `author` sont considérées comme enregistrées
depuis le contenu de quelqu'un d'autre : leurs faits portent sur les lieux et les sujets qu'elles traitent, pas sur
vous.

## Ce qu'il vous faut

- **Obsidian sur macOS ou Linux.** Le plugin ne fonctionne ni sur Windows ni sur mobile.
- **Un modèle.** Soit Claude Code (l'outil en ligne de commande `claude`), connecté à votre compte, soit une clé API
  pour Claude ou pour un fournisseur compatible OpenAI.

Le texte des notes que vous choisissez de faire retenir est envoyé à ce fournisseur de modèle. La section
[Avant d'installer](#before-you-install) décrit tout ce que le plugin fait en dehors d'Obsidian.

## Installation

### 1. Installer le serveur AmpUp Memory (une seule fois)

macOS ou Linux :

```sh
curl -fsSL https://raw.githubusercontent.com/A79-ai/ampup-memory/v0.2.43/install.sh | AMPUP_MEMORY_VERSION=v0.2.43 AMPUP_MEMORY_INSTALL_DIR="$HOME/.ampup-memory-obsidian" sh
```

La commande installe AmpUp Memory v0.2.43, la version avec laquelle ce plugin est testé, dans `~/.ampup-memory-obsidian`,
un dossier que seul ce plugin utilise. Si vous avez déjà AmpUp Memory, il n'est pas modifié. Les versions plus récentes, à
partir de la v0.2.49, ne fonctionnent pas encore avec le plugin. Vous pouvez ignorer ce que l'installateur dit du PATH et
des étapes suivantes. Si le plugin ne trouve pas le serveur, il vous affiche ces étapes.

### 2. Installer le plugin

Ouvrez [AmpUp Memory dans le répertoire des plugins Obsidian](https://community.obsidian.md/plugins/ampup-memory) et cliquez
sur **Add to Obsidian**, ou cherchez-le dans Settings → Community plugins → Browse. Si cela ne fonctionne pas, utilisez
l'une de ces deux façons :

- **Avec [BRAT](https://github.com/TfTHacker/obsidian42-brat)** : ajoutez un plugin bêta et collez
  `https://github.com/fullatron/ampup-memory-obsidian`.
- **À la main** : téléchargez `main.js`, `manifest.json` et `styles.css` depuis la
  [dernière release](https://github.com/fullatron/ampup-memory-obsidian/releases/latest) et placez-les dans
  `<your vault>/.obsidian/plugins/ampup-memory/`.

Vérifiez ensuite qu'AmpUp Memory est activé dans Settings → Community plugins (Paramètres → Plugins communautaires).

### 3. Choisir un modèle

Le plugin démarre avec **My signed-in Claude (no key)**, qui utilise Claude Code. Si l'outil en ligne de commande
`claude` est installé et connecté à votre compte, vous n'avez rien à changer. Pour utiliser une clé API à la place,
ouvrez Paramètres → AmpUp Memory → Model et choisissez un fournisseur :

| Fournisseur | Ce qu'il vous faut |
|---|---|
| My signed-in Claude (no key) | L'outil en ligne de commande `claude`, connecté à votre compte |
| Claude API key | Une clé API Anthropic |
| OpenAI-compatible API key | Une clé et une URL de base pour OpenAI, OpenRouter, Gemini ou toute API compatible |

Un modèle lit vos notes et les transforme en faits ; un autre rédige les réponses. Avec Claude, le plugin démarre avec
Claude Haiku pour la lecture et Claude Opus pour les réponses, la combinaison avec laquelle nous faisons nos tests. Avec
un fournisseur compatible OpenAI, un seul modèle fait les deux, sauf si vous définissez un modèle d'extraction. Lire un
gros coffre avec un grand modèle coûte de nombreuses fois plus cher.

### 4. Choisir ce qu'il faut retenir

Cliquez sur l'icône du cerveau. La première fois, le plugin vérifie que tout le nécessaire est installé et demande quels
dossiers retenir. Rien n'est lu ni envoyé à un modèle tant que vous n'avez pas appuyé sur **Start**.

Ensuite :

- **La synchronisation est automatique.** Les notes sont vérifiées à l'ouverture d'Obsidian, et une modification est prise
  en compte environ 15 secondes après la fin de la saisie. **Sync now** (synchroniser maintenant), dans les réglages,
  vérifie tout d'un coup.
- **La ligne en haut du chat indique où il en est** : `Reading your notes: 20 of 61`, puis `Ready`. Vous pouvez poser des
  questions pendant la lecture, mais les réponses peuvent être incomplètes jusqu'à la fin. Si la lecture est bloquée, la
  ligne dit pourquoi.
- **Search in** (chercher dans) limite une question à un dossier. Pour changer ce qui est retenu, ouvrez
  Settings → AmpUp Memory.

## Qualité de la mémoire

Nous utilisons deux benchmarks publics de mémoire à long terme pour repérer les lacunes. Quand le plugin se trompe, nous
écrivons une règle générale valable pour des notes de tous les jours, jamais une règle pour une question du test.

**Configuration :** chaque historique de conversation est enregistré dans un coffre, à raison d'une note par
conversation, et le plugin lit les notes. Claude Haiku 5.5 extrait les faits, Claude Opus 5.5 répond, et Claude Opus 5.5
évalue chaque réponse par rapport à la réponse de référence du benchmark. Mesures effectuées en décembre 2026.

### LongMemEval

[LongMemEval](https://github.com/xiaowu0162/LongMemEval) (LongMemEval-S) pose des questions sur l'historique de
conversation d'une personne, d'environ 50 conversations (environ 115 000 tokens) chacun : faits isolés, faits
répartis sur plusieurs conversations, dates et chronologie, informations qui ont changé, préférences, et questions
auxquelles l'historique ne permet pas de répondre.

Sur un échantillon de 120 questions, celui qui nous a aussi servi à repérer les lacunes, le plugin a obtenu **96.7%**
(116/120) avec ses règles actuelles et toutes les notes lues à partir de zéro. Les autres résultats ci-dessous ont été
mesurés avant les dernières modifications des règles.

Ces mêmes 116 sur 120, par type de question :

| Type de question | Réponses correctes |
|---|---|
| Quelque chose que vous avez dit dans une conversation | 20/20 |
| Quelque chose que l'assistant a dit | 20/20 |
| Faits qui ont changé | 20/20 |
| Faits répartis sur plusieurs conversations | 17/20 |
| Dates et chronologie | 19/20 |
| Préférences | 20/20 |

À titre de référence, Mem0 annonce 94.4 sur LongMemEval sur [sa page de recherche](https://mem0.ai/research). Cette page
ne précise ni les modèles ni les questions utilisés : ce chiffre ne peut donc pas être comparé directement au nôtre.

### LoCoMo

[LoCoMo](https://github.com/snap-research/locomo) porte sur de longues conversations entre deux personnes, étalées sur
de nombreux mois. Sur un échantillon de 361 questions, le plugin a obtenu **95.3%** (344/361).

Tous ces résultats ont été obtenus avec la version 0.1.0. La version 0.2.0 lit les notes avec les mêmes règles ; elle
ajoute seulement une consigne de mise en page des réponses, qui n'a pas encore été mesurée.

### À propos du coût

Le coût est une estimation du coût API par question aux tarifs publics, lecture de tout l'historique comprise, mais
sans l'évaluation des réponses. Dans LongMemEval, chaque question arrive avec son propre historique : le plugin lit donc
environ 50 conversations pour chacune. Dans un vrai coffre, les notes sont lues une fois, puis seules les notes
nouvelles ou modifiées le sont : la plupart des questions ne coûtent que la réponse. Avec l'historique complet dans le
prompt, on paie tout l'historique à chaque question, et ce coût augmente avec la taille du coffre.

Nous avons enregistré les tokens de 121 questions : lire un historique coûte environ $0.43, une seule fois, et chaque
réponse environ $0.17. Une question de LongMemEval, qui demande les deux, revient à environ $0.60 au total.

Les scripts utilisés se trouvent dans [`evals/`](../evals) ; les jeux de données se téléchargent séparément.

<a id="before-you-install"></a>

## Avant d'installer : ce que ce plugin fait en dehors d'Obsidian

Obsidian demande aux plugins de le déclarer d'emblée.

- **Il lance un programme sur votre ordinateur.** Il démarre le serveur AmpUp Memory (`ampup-memory`) et l'arrête à la
  fermeture d'Obsidian. Avec « My signed-in Claude », il lance aussi l'outil en ligne de commande `claude`.
- **Il ouvre des ports locaux.** Le serveur de mémoire écoute sur `127.0.0.1:8094`. Avec « My signed-in Claude », une
  petite passerelle locale écoute aussi sur `127.0.0.1:8097`. Les deux n'acceptent que les connexions venant de cette
  machine, et la passerelle ne répond qu'au serveur de mémoire lancé par ce plugin.
- **Il envoie vos notes au modèle que vous choisissez.** Le texte des notes qu'il lit (tout le coffre, ou seulement
  les dossiers que vous incluez) est envoyé à votre fournisseur de modèle pour l'extraction des faits, et les faits
  pertinents accompagnent chaque question. Rien n'est envoyé à AmpUp. La télémétrie et la recherche de mises à jour
  du serveur sont désactivées. À la première utilisation, le serveur télécharge ONNX Runtime depuis sa release GitHub
  (vérifié par son sha256 et conservé dans `~/.ampup-memory`) afin de classer les résultats de recherche localement.
- **Il nécessite un compte chez un fournisseur de modèles.** La clé API est stockée dans le fichier de paramètres du
  plugin, à l'intérieur de votre coffre (`.obsidian/plugins/ampup-memory/data.json`), ou lue depuis un fichier `.env`
  que vous lui indiquez.
- **Il écrit des fichiers en dehors de vos notes.** La mémoire est stockée dans `.ampup-memory/` à l'intérieur de
  votre coffre, un dossier caché qu'Obsidian n'affiche pas, sauf si vous choisissez un autre dossier. Les
  conversations et les réponses enregistrées sont écrites sous forme de notes, et ces notes ne sont pas relues comme des
  faits. La mémoire conserve en revanche, sur votre machine, une trace de vos questions, des réponses et de vos
  évaluations, pour en tirer des conseils.
- **Il oublie ce que vous supprimez.** Quand vous modifiez ou supprimez une note, les faits tirés de son ancien texte
  sont effacés de la mémoire. Si vous renommez ou déplacez une note, ils sont conservés.
- **Ordinateur uniquement**, sous macOS et Linux.

## Paramètres utiles

- **What to remember / Leave out** (ce qu'il faut retenir / ce qu'il faut laisser de côté) : ce qui est envoyé à la
  mémoire.
- **Rebuild memory** (reconstruire la mémoire) : supprime la mémoire et relit tout le coffre (ce qui entraîne des
  appels au modèle). Faites-le après une mise à jour si vous voulez que les anciennes notes soient lues avec les
  nouvelles règles ; sinon, seules les notes nouvelles ou modifiées les utilisent.
- **Start the server automatically** (démarrer le serveur automatiquement) : désactivez-le pour utiliser un serveur
  AmpUp Memory que vous gérez vous-même. Dans ce mode, le plugin se contente de poser des questions ; il n'envoie pas
  de notes.

## Dépannage

- **« Server not installed »** (serveur non installé) : lancez la commande d'installation ci-dessus, puis « Set up the
  memory server » (configurer le serveur de mémoire) depuis la palette de commandes, et cliquez sur
  *I've installed it, start* (c'est installé, démarrer).
- **Le serveur n'a pas démarré** : consultez `server.log` dans le dossier de la mémoire (`.ampup-memory/` dans votre
  coffre).
- **« No facts yet »** (pas encore de faits) : l'extraction tourne en arrière-plan une fois les notes chargées ; la
  première fois, les gros coffres prennent un moment.

## Développement

Le plugin est un unique `main.js` non empaqueté : il n'y a donc pas d'étape de build. `scripts/harness/run.js` l'exécute
hors d'Obsidian sur un dossier de coffre :

```sh
node scripts/harness/run.js path/to/vault "What did I decide about the kitchen renovation?"
```

Si vous le lancez en boucle avec « My signed-in Claude » et que vous utilisez aussi le plugin AmpUp Memory pour Claude
Code, définissez `AMPUP_MEMORY_HOOKS=off` pour que les appels de test n'ouvrent pas de sessions de mémoire. Les appels
du plugin lui-même le définissent déjà.

`node scripts/test.js` vérifie les parties qui touchent aux fichiers, aux processus et aux ports ; il n'a besoin ni de
serveur ni de modèle.

Publication d'une version : augmentez `version` dans `manifest.json` et `versions.json`, puis poussez un tag portant
le même numéro de version (`0.2.1`). Le workflow de release joint `main.js`, `manifest.json` et `styles.css`.

## Licence

Apache 2.0, comme [AmpUp Memory](https://github.com/A79-ai/ampup-memory).
