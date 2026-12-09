import { useEffect, useRef } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import GAME_HTML from './game-html';

// Le bouton retour d'Android ferme d'abord la fenêtre ouverte dans le jeu.
const CLOSE_SHEET = `(function(){var v=document.getElementById('veil');var b=v&&!v.hidden&&v.querySelector('[data-act="close"]');if(b){b.click();}else{window.ReactNativeWebView.postMessage('exit');}})();true;`;

function Game() {
  const insets = useSafeAreaInsets();
  const web = useRef(null);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      web.current?.injectJavaScript(CLOSE_SHEET);
      return true;
    });
    return () => sub.remove();
  }, []);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />
      <WebView
        ref={web}
        style={styles.web}
        source={{ html: GAME_HTML, baseUrl: 'https://halte-du-mirage.local/' }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
        overScrollMode="never"
        bounces={false}
        textZoom={100}
        onMessage={(e) => { if (e.nativeEvent.data === 'exit') BackHandler.exitApp(); }}
      />
      <View style={{ height: insets.bottom, backgroundColor: '#2b1d14' }} />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Game />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f3cf8f' },
  web: { flex: 1, backgroundColor: '#f3cf8f' },
});
