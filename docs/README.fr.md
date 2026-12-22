# AmpUp Memory pour Obsidian

[English](../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) ·
[Español](README.es.md) · [Português](README.pt-BR.md) · **Français** ·
[Deutsch](README.de.md) · [हिन्दी](README.hi.md)

Posez n'importe quelle question à votre second cerveau et obtenez des réponses qui renvoient aux notes d'où elles
viennent.

Beaucoup de gens utilisent Obsidian comme un second cerveau : un seul endroit pour ce qu'ils pensent, apprennent, font
et mettent de côté. AmpUp Memory lit cet endroit comme vous l'attendriez d'un bon assistant, et s'en souvient. Quoi que
vous conserviez dans votre coffre, vous pouvez poser des questions à son sujet :

- **Ce qui s'est passé, et quand** : notes quotidiennes, journaux, carnets de bord.
- **Ce qui a été décidé et ce qui reste en suspens** : le travail, les projets, les réunions, les personnes avec qui
  vous travaillez.
- **Ce que vous savez sur un sujet** : recherches, notes de lecture et de cours, notes de littérature, un Zettelkasten.
- **Ce que vous aviez en tête** : idées, brouillons, plans et objectifs, et la façon dont ils ont évolué.
- **Ce que vous avez enregistré** : articles, captures web, publications, favoris, conversations avec une IA.
- **Les détails de votre vie** : santé, argent, maison, voyages, famille et amis.

Il fonctionne aussi en croisant tout cela : « Qu'ai-je appris depuis que j'ai commencé ce projet ? », « Qu'avais-je
prévu pour ce mois-ci, et que s'est-il réellement passé ? » ou tout simplement « Que disent mes notes à ce sujet ? »

Ce plugin fait tourner **[AmpUp Memory](https://github.com/A79-ai/ampup-memory)**, un serveur de mémoire open source,
sur votre propre machine. AmpUp Memory transforme vos notes en faits datés. Quand vous posez une question, le plugin
cherche parmi ces faits et demande à un modèle de rédiger la réponse, en citant chaque note utilisée.

> ⭐ Si ce plugin vous est utile, [mettez une étoile à AmpUp Memory sur GitHub](https://github.com/A79-ai/ampup-memory).
> C'est le moteur qui se charge de retenir.

## Ce que vous pouvez faire

- **Ask memory** (interroger la mémoire) : une question rapide, avec une réponse tirée de vos notes et des
  `[[liens]]` vers les notes utilisées.
- **Plan from memory (deep)** (planifier à partir de la mémoire, mode approfondi) : plans, comparaisons et
  synthèses. La question est découpée en plusieurs recherches pour que la réponse s'appuie sur de nombreuses notes.
- **Memory chat** (conversation avec la mémoire) : une vue de discussion avec historique et questions de suivi, dans
  un onglet ou dans la barre latérale. Chaque conversation est aussi enregistrée comme note.
- **Only this folder** (uniquement ce dossier) : limitez une question à un seul dossier, par exemple un projet ou un cours.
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

## Installation

### 1. Installer le serveur AmpUp Memory (une seule fois)

macOS ou Linux :

```sh
curl -fsSL https://raw.githubusercontent.com/A79-ai/ampup-memory/main/install.sh | sh
```

La commande installe `ampup-memory` dans `~/.local/bin`, là où le plugin le cherche. Si le plugin ne le trouve pas,
il vous affiche ces étapes. Les autres méthodes d'installation sont décrites dans le
[README d'AmpUp Memory](https://github.com/A79-ai/ampup-memory#other-ways-to-install).

### 2. Installer le plugin

- **Depuis Obsidian** : Paramètres → Modules complémentaires de la communauté → Parcourir → recherchez « AmpUp Memory ».
  *(En cours d'examen ; en attendant qu'il soit référencé, utilisez BRAT.)*
- **Avec [BRAT](https://github.com/TfTHacker/obsidian42-brat)** : ajoutez l'URL de ce dépôt comme plugin bêta.
- **À la main** : téléchargez `main.js`, `manifest.json` et `styles.css` depuis la
  [dernière version](../../../releases/latest) dans `<your vault>/.obsidian/plugins/ampup-memory/`, puis activez le
  plugin.

### 3. Choisir un modèle

Paramètres → AmpUp Memory → Model :

| Fournisseur | Ce qu'il vous faut |
|---|---|
| Claude API key | Une clé API Anthropic |
| OpenAI-compatible | Une clé et une URL de base pour OpenAI, OpenRouter, Gemini ou toute API compatible |
| My signed-in Claude | L'outil en ligne de commande `claude`, connecté à votre compte |

Le même modèle extrait les faits de vos notes et rédige les réponses. Vous pouvez choisir un modèle moins cher pour
l'extraction : c'est avec un petit modèle (comme Claude Haiku) pour lire les notes et un grand (comme Claude Opus)
pour répondre que nous faisons nos tests.

## Qualité de la mémoire

Nous testons le plugin sur deux benchmarks publics de mémoire à long terme. Ils nous ont servi à repérer les
lacunes, et chaque correction a été écrite comme une règle générale valable pour des notes de tous les jours, puis
vérifiée sur des questions jamais consultées pendant le développement.

**Configuration :** chaque historique de conversation est enregistré dans un coffre, à raison d'une note par
conversation, et le plugin le lit exactement comme il lirait le vôtre. Claude Haiku 5.5 extrait les faits, Claude
Opus 5.5 répond, et Claude Opus 5.5 évalue chaque réponse par rapport à la réponse de référence du benchmark. Mesures
effectuées en décembre 2026.

### LongMemEval

[LongMemEval](https://github.com/xiaowu0162/LongMemEval) (LongMemEval-S) pose des questions sur l'historique de
conversation d'une personne, d'environ 50 conversations (environ 115 000 tokens) chacun : faits isolés, faits
répartis sur plusieurs conversations, dates et chronologie, informations qui ont changé, préférences, et questions
auxquelles l'historique ne permet pas de répondre.

Sur le même échantillon de 120 questions, avec les mêmes modèles :

| Système | Réponses correctes | Coût approx. par question |
|---|---|---|
| **AmpUp Memory pour Obsidian** | **95.8%** (115/120) | **~$0.25** |
| Mem0 | 95.8% (115/120) | ~$0.38 |
| Historique complet dans le prompt (sans mémoire) | 96.7% (116/120) | ~$0.50 |

Les trois ne se trompent pas sur les mêmes questions : le plugin a répondu juste à 3 questions que Mem0 a manquées et
en a manqué 3 que Mem0 a réussies ; face à l'historique complet, il en a gagné 3 et perdu 4.

**Sur des questions jamais utilisées pendant le développement** (120 autres questions de LongMemEval-S, même
répartition des types, lues à partir de zéro), le plugin a obtenu **93.3%** (112/120) :

| Type de question | Réponses correctes |
|---|---|
| Quelque chose que vous avez dit dans une conversation | 18/18 |
| Quelque chose que l'assistant a dit | 20/20 |
| Faits qui ont changé | 22/22 |
| Faits répartis sur plusieurs conversations | 24/27 |
| Dates et chronologie | 20/23 |
| Préférences | 8/10 |

### LoCoMo

[LoCoMo](https://github.com/snap-research/locomo) porte sur de longues conversations entre deux personnes, étalées sur
de nombreux mois. Sur 361 questions jamais utilisées pendant le développement, le plugin a obtenu **95.3%** (344/361).

### À propos du coût

Le coût correspond au coût API approximatif par question aux tarifs publics, lecture de tout l'historique comprise.
Dans LongMemEval, chaque question arrive avec son propre historique : le plugin lit donc environ 50 conversations
pour chacune. Dans un vrai coffre, les notes sont lues une fois, puis seules les notes nouvelles ou modifiées le
sont : la plupart des questions ne coûtent que la réponse. Avec l'historique complet dans le prompt, on paie tout
l'historique à chaque question, et ce coût augmente avec la taille du coffre.

Les résultats de Mem0 et de l'historique complet proviennent d'exécutions internes de ces systèmes par AmpUp, sur les
mêmes 120 questions et avec les mêmes modèles, à l'aide du propre outil de benchmark de Mem0 ; ils ne sont pas
encore publiés. Les scripts utilisés se trouvent dans [`evals/`](../evals) ; les jeux de
données se téléchargent séparément.

## Avant d'installer : ce que ce plugin fait en dehors d'Obsidian

Obsidian demande aux plugins de le déclarer d'emblée.

- **Il lance un programme sur votre ordinateur.** Il démarre le serveur AmpUp Memory (`ampup-memory`) et l'arrête à la
  fermeture d'Obsidian. Avec « My signed-in Claude », il lance aussi l'outil en ligne de commande `claude`.
- **Il ouvre des ports locaux.** Le serveur de mémoire écoute sur `127.0.0.1:8094`. Avec « My signed-in Claude », une
  petite passerelle locale écoute aussi sur `127.0.0.1:8097`. Les deux n'acceptent que les connexions venant de cette
  machine.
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
  conversations et les réponses enregistrées sont écrites sous forme de notes ; elles sont exclues de la mémoire pour
  que d'anciennes réponses ne soient pas relues comme des faits.
- **Ordinateur uniquement**, sous macOS et Linux.

## Paramètres utiles

- **Only these folders / Excluded folders** (uniquement ces dossiers / dossiers exclus) : ce qui est envoyé à la
  mémoire.
- **Rebuild memory** (reconstruire la mémoire) : supprime la mémoire et relit tout le coffre (ce qui entraîne des
  appels au modèle).
- **Start the server automatically** (démarrer le serveur automatiquement) : désactivez-le pour utiliser un serveur
  AmpUp Memory que vous gérez vous-même. Dans ce mode, le plugin se contente de poser des questions ; il n'envoie pas
  de notes.

## Dépannage

- **« Server not installed »** (serveur non installé) : lancez la commande d'installation ci-dessus, puis « Set up the
  memory server » (configurer le serveur de mémoire) depuis la palette de commandes, et cliquez sur
  *I've installed it, start* (c'est installé, démarrer).
- **Le serveur n'a pas démarré** : consultez `server.log` dans le dossier de la mémoire (`.ampup-memory/` dans votre
  coffre).
- **Les réponses indiquent qu'il n'y a pas encore de faits** : l'extraction tourne en arrière-plan une fois les notes
  chargées ; la première fois, les gros coffres prennent un moment.

## Développement

Le plugin est un unique `main.js` non empaqueté : il n'y a donc pas d'étape de build. `scripts/harness/run.js` l'exécute
hors d'Obsidian sur un dossier de coffre :

```sh
node scripts/harness/run.js path/to/vault "What did I decide about the kitchen renovation?"
```

Si vous le lancez en boucle avec « My signed-in Claude » et que vous utilisez aussi le plugin AmpUp Memory pour Claude
Code, définissez `AMPUP_MEMORY_HOOKS=off` pour que les appels de test n'ouvrent pas de sessions de mémoire. Les appels
du plugin lui-même le définissent déjà.

Publication d'une version : augmentez `version` dans `manifest.json` et `versions.json`, puis poussez un tag portant
le même numéro de version (`0.1.1`). Le workflow de release joint `main.js`, `manifest.json` et `styles.css`.

## Licence

Apache 2.0, comme [AmpUp Memory](https://github.com/A79-ai/ampup-memory).
