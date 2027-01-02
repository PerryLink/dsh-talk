# dsh-talk

> Appuyez sur le micro et parlez ; la réponse est lue à voix haute — et dès que vous reprenez la parole, la lecture s'arrête.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-talk
```

> Plugin communautaire, non affilié à DeepSeek. Dépôt principal : `PerryLink/dsh-talk` (avec miroir Gitee).

![Capture réelle DSH Web UI : onglet de réglages Talk enregistré par dsh-talk sur la page Plugins](docs/assets/dsh-talk-plugins-tab-real.png)

*Capture réelle DSH Web UI (2026-12-13, DSH `dsh-v0.3.0-rc.1`) : onglet Plugins → Talk.*

### Première action à essayer

> Cliquez sur le micro à gauche de la zone de saisie pour dicter, ou demandez au modèle d'appeler l'outil `speak`, puis ajustez les moteurs dans **Plugins → Talk**.

## Présentation

`dsh-talk` crée une boucle de session vocale complète pour DeepSeek Harness : bouton micro dans la zone de saisie avec reconnaissance vocale (Web Speech du navigateur, FunASR HTTP ou `whisper.cpp` local), outil `speak` pour lire les réponses (voix navigateur, `edge-tts` ou `piper` local), annonces d'événements désactivables et interruption instantanée dès que vous parlez.

## Démarrage rapide

1. Installez le plugin dans votre profil Web :

```sh
dsh plugin --profile web add dsh-talk
```

2. Fonctionne sans configuration : utilise par défaut Web Speech et `SpeechSynthesis` du navigateur ; pour un mode 100 % hors ligne, renseignez vos chemins `whisper.cpp` et `piper`.
3. Rechargez l'interface Web, cliquez sur le micro à gauche du champ de saisie ou demandez au modèle d'utiliser `speak`, et configurez vos moteurs dans **Plugins → Talk**.

## Fonctionnalités clés

- **Chaînes de repli multi-moteurs** : STT en `auto` / `web` / `funasr` / `whisper` ; TTS en `auto` / `browser` / `edge-tts` / `piper` avec repli navigateur.
- **Interruption par la voix et VAD** : appuyer sur le micro ou parler déclenche `talk/interrupt` ; arrêt automatique par VAD d'énergie MediaRecorder et envoi automatique optionnel (`record.autoSubmit`).
- **Annonces d'événements non bloquantes** : annonce la fin de tour, les approbations en attente et les erreurs ; l'écouteur `approval/request` appelle toujours `next()`.
- **Export audio dans un dossier dédié** : les pistes TTS locales sont exportées dans `tts.export.dir` (par défaut `<home>/.dsh-talk/audio`, nettoyé par âge et nombre) et `speak` renvoie `audioPath`.

## Fonctionnement

![Boucle vocale bidirectionnelle dsh-talk : micro et VAD via talk/transcribe vers STT hôte, outil speak et annonces via TTS hôte avec cache et export, interruption par talk/interrupt](docs/assets/dsh-talk-flow-v5-light.svg)

Le plugin relie navigateur et hôte via Typert Remote (`talk:*`). L'audio montant est transcrit dans le brouillon, l'audio descendant passe par un cache mémoire borné et le dossier d'export ; aucun octet audio n'entre jamais dans le contexte du modèle.

## Commandes, outils et interface

| Entrée | Type | Rôle |
|---|---|---|
| `speak` | Outil | Lit un texte à voix haute (surcharge ponctuelle moteur/voix) et renvoie `audioPath` pour les moteurs locaux |
| Bouton micro | Slot `conversation.input.left` | Enregistre, détecte la fin par VAD, transcrit dans le brouillon (ou envoie) et interrompt la lecture |
| Onglet Talk | `plugins.tab` (`talk`) | Sélectionne les moteurs STT/TTS, la langue et les annonces via patch en ajout |
| `talk:*` | Typert Remote | Expose `status`, `audio`, `transcribe`, `applySettings`, `interrupt` |

## Configuration

Voici les 8 clés principales ; la liste complète des 32 clés et règles de rétention figure dans [docs/configuration.md](docs/configuration.md).

| Clé | Défaut | Description |
|---|---|---|
| `record.enabled` | `true` | Affiche le bouton micro dans la zone de saisie |
| `record.autoSubmit` | `false` | Envoie automatiquement la transcription (`false` remplit seulement le brouillon) |
| `stt.engine` | `'auto'` | Moteur STT : `auto` / `web` / `funasr` / `whisper` |
| `tts.engine` | `'auto'` | Moteur TTS : `auto` / `browser` / `edge-tts` / `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | Dossier d'export audio local (hors espace de travail code) |
| `announce.enabled` | `true` | Interrupteur général des annonces vocales d'événements |
| `interrupt` | `true` | Arrête immédiatement la lecture quand vous commencez à parler |
| `maxSpeakChars` | `20000` | Limite de caractères par appel `speak` (1..100000) |

## Limites de sécurité, permissions et restrictions connues

- **Permissions déclarées** : `network:outbound` (limité aux moteurs distants configurés comme `edge-tts` / FunASR), `subprocess:spawn` (`whisper.cpp` / `piper` locaux), `fs:write` (dossier d'export audio dédié).
- **Contexte sécurisé** : l'API micro du navigateur exige HTTPS ou `localhost` / `127.0.0.1` ; pour un accès LAN, passez par un proxy HTTPS ou un tunnel SSH.
- **Moteurs locaux** : les binaires et modèles `edge-tts`, `piper`, `whisper.cpp` doivent être installés par l'utilisateur ; le moteur navigateur ne génère pas d'`audioPath`.

## Compatibilité

DSH `>=0.4.0-rc.1 <0.5.0-0` (aligné sur le mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Client `web` · Protocole `harness-profile` · Licence `Apache-2.0`

## Extensions et usages avancés

- **Réutilisation par d'autres plugins** : pointez `tts.export.dir` vers `<workspace>/.dsh-talk-audio` si un plugin aval attend un fichier dans l'espace de travail.
- **Mode 100 % hors ligne** : combinez `stt.engine: whisper` et `tts.engine: piper` pour une boucle vocale locale sans aucune requête réseau.

## FAQ

**Q : Les enregistrements ou pistes TTS sont-ils inscrits dans le contexte du modèle ou le journal de session ?**
Non. Les octets audio restent dans le cache mémoire borné et le dossier d'export ; seul `audioPath` est renvoyé par `speak`.

**Q : Pourquoi le micro est-il indisponible depuis un autre appareil du réseau local ?**
Les navigateurs restreignent `getUserMedia` / Web Speech aux contextes sécurisés. Ouvrez l'interface via HTTPS ou redirection SSH vers `localhost`.

## Écosystème et interopérabilité

`dsh-talk` fait partie de la famille PerryLink DSH et se combine bien avec `dsh-phone-inbox` et `dsh-composer-history`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run lint && pnpm test
```

Distribué sous licence [Apache-2.0](LICENSE).
