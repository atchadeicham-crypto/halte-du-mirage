# Halte du Mirage : application Android

Jeu de gestion en 3D (station-service dans le désert) emballé dans une application Expo.
Le jeu tourne dans une WebView, entièrement hors ligne : Three.js et les polices sont intégrés.

## Organisation
- `game/index.html` : le jeu (source). `game/vendor/three.min.js` (Three.js r128) et `game/fonts/` (Lilita One, Nunito, licence OFL).
- `scripts/build-game.js` : génère `game-html.js`, la page du jeu en un seul bloc, sans ressource externe.
- `App.js` : l'écran de l'application (WebView plein écran, bouton retour Android qui ferme les fenêtres du jeu).
- `assets/` : icône, icône adaptative Android, écran de démarrage.
- `store/` : visuels et textes de la fiche Google Play.
- `docs/confidentialite.html` : règles de confidentialité (à publier, par exemple avec GitHub Pages).

## Modifier le jeu
1. Modifier `game/index.html`.
2. Lancer `npm run build:game`.
3. Faire un commit et lancer un nouveau build.

## Publicités (AdMob)
- `ads.js` : consentement RGPD (formulaire Google UMP), vidéos récompensées, réglages de confidentialité.
- `ads-config.js` et `app.json` contiennent les identifiants AdMob du jeu. Les APK de test (profil `preview`) affichent des annonces de test Google, les builds `production` les vraies annonces.
- `docs/app-ads.txt` : à placer à la racine du site web indiqué dans la fiche Google Play.
- Le jeu appelle l'application par `window.ReactNativeWebView.postMessage({t:'ad'})` ; l'application répond avec `window.__adDone(id, ok, message)`.

## Musique
La musique et les bruitages sont synthétisés dans le jeu (Web Audio) : aucun fichier audio, aucun droit à payer.

## Builds (EAS)
- `preview` : fichier APK à installer directement sur un téléphone pour tester.
- `production` : fichier AAB pour Google Play, numéro de version incrémenté automatiquement.

## Publication sur Google Play
1. Créer un compte développeur Google Play (25 $, une fois).
2. Créer l'application dans la console Play et remplir la fiche avec `store/fiche-play-store.md`.
3. Envoyer le premier AAB à la main dans la console (Google l'exige pour la première version).
4. Pour les versions suivantes : ajouter une clé de compte de service Google dans les identifiants EAS, puis utiliser `eas submit` (piste `internal` par défaut).
