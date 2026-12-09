// Construit game-html.js : le jeu en une seule page, avec Three.js et les polices intégrés,
// pour qu'il fonctionne sans connexion dans l'application.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', 'game');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const font = (file, family, weight) =>
  `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(root, 'fonts', file)).toString('base64')}) format('woff2')}`;
const faces = [
  font('lilita-one-latin-400-normal.woff2', 'Lilita One', 400),
  font('nunito-latin-600-normal.woff2', 'Nunito', 600),
  font('nunito-latin-800-normal.woff2', 'Nunito', 800),
  font('nunito-latin-900-normal.woff2', 'Nunito', 900),
].join('\n');
const three = fs.readFileSync(path.join(root, 'vendor', 'three.min.js'), 'utf8');
const before = html.length;
html = html.replace(/<link rel="preconnect"[^\n]*\n/, '');
html = html.replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\n/, () => `<style>${faces}</style>\n`);
html = html.replace(/<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"><\/script>/, () => `<script>${three}</script>`);
if (/fonts\.googleapis|cdnjs\.cloudflare/.test(html)) throw new Error('Une ressource externe est restée dans la page');
// Indique au jeu qu'il tourne dans l'application (vidéos récompensées disponibles).
html = html.replace('<title>', '<script>window.__HM_APP=true</script>\n<title>');
html = html.replace('<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
  '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">');
fs.writeFileSync(path.join(__dirname, '..', 'game-html.js'),
  '// Fichier généré par scripts/build-game.js : ne pas modifier à la main.\nexport default ' + JSON.stringify(html) + ';\n');
console.log(`game-html.js écrit (${(html.length / 1024).toFixed(0)} Ko, page source ${(before / 1024).toFixed(0)} Ko)`);
