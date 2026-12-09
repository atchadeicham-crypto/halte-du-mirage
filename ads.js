import { Platform } from 'react-native';
import { REWARDED_UNIT_ANDROID, REWARDED_UNIT_IOS } from './ads-config';

// Le module publicitaire est chargé à la demande : s'il plante, le jeu continue sans vidéos.
let G = null;
function lib() {
  if (G) return G;
  try { G = require('react-native-google-mobile-ads'); } catch (e) { G = null; }
  return G;
}

// Annonces de test en développement et dans les APK de test (profil "preview"), pour ne jamais
// afficher ni cliquer de vraies annonces sur ton propre téléphone (AdMob l'interdit).
const TEST = __DEV__ || process.env.EXPO_PUBLIC_TEST_ADS === '1';
const unit = () => (TEST ? lib().TestIds.REWARDED : Platform.select({ android: REWARDED_UNIT_ANDROID, ios: REWARDED_UNIT_IOS }));

let ready = false;      // le SDK est initialisé et le consentement permet les annonces
let ad = null;          // vidéo en cours de préchargement
let loaded = false;
let retry = null;

function preload() {
  if (!ready) return;
  clearTimeout(retry);
  loaded = false;
  const { RewardedAd, RewardedAdEventType, AdEventType } = lib();
  try { ad = RewardedAd.createForAdRequest(unit()); } catch (e) { ad = null; retry = setTimeout(preload, 30000); return; }
  const offLoaded = ad.addAdEventListener(RewardedAdEventType.LOADED, () => { loaded = true; });
  const offError = ad.addAdEventListener(AdEventType.ERROR, () => {
    loaded = false; offLoaded(); offError();
    retry = setTimeout(preload, 30000);
  });
  try { ad.load(); } catch (e) { retry = setTimeout(preload, 30000); }
}

// Demande le consentement (RGPD) si nécessaire, puis démarre AdMob.
export async function initAds() {
  const L = lib();
  if (!L) return;
  const { AdsConsent, MaxAdContentRating } = L;
  const mobileAds = L.default;
  try {
    await AdsConsent.gatherConsent();
  } catch (e) { /* formulaire indisponible : on regarde quand même ce qui est permis */ }
  try {
    const info = await AdsConsent.getConsentInfo();
    if (!info.canRequestAds) return;
    await mobileAds().setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.T });
    await mobileAds().initialize();
    ready = true;
    preload();
  } catch (e) { ready = false; }
}

function waitLoaded(ms) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const tick = () => { if (loaded) resolve(true); else if (Date.now() - t0 > ms) resolve(false); else setTimeout(tick, 250); };
    tick();
  });
}

// Affiche une vidéo récompensée. Résout { ok, msg }.
export async function showRewarded() {
  if (!ready) return { ok: false, msg: 'Les vidéos ne sont pas disponibles pour le moment.' };
  if (!loaded) {
    if (!ad) preload();
    if (!(await waitLoaded(8000))) return { ok: false, msg: 'Aucune vidéo disponible pour le moment. Réessaie dans un instant.' };
  }
  const current = ad;
  const { RewardedAdEventType, AdEventType } = lib();
  return new Promise((resolve) => {
    let earned = false;
    const offs = [];
    const done = (res) => { offs.forEach((off) => off()); ad = null; loaded = false; preload(); resolve(res); };
    offs.push(current.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { earned = true; }));
    offs.push(current.addAdEventListener(AdEventType.CLOSED, () => done(earned ? { ok: true } : { ok: false, msg: 'Regarde la vidéo jusqu’au bout pour recevoir la récompense.' })));
    offs.push(current.addAdEventListener(AdEventType.ERROR, () => done({ ok: false, msg: 'La vidéo n’a pas pu s’afficher.' })));
    Promise.resolve().then(() => current.show()).catch(() => done({ ok: false, msg: 'La vidéo n’a pas pu s’afficher.' }));
  });
}

// Rouvre le formulaire de choix publicitaires (obligatoire en Europe).
export async function showPrivacyOptions() {
  try {
    await lib().AdsConsent.showPrivacyOptionsForm();
    return null;
  } catch (e) {
    return 'Aucun réglage de confidentialité à modifier dans ta région.';
  }
}
