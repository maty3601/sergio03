package com.puntadaapuntada;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Muestra el juego (carpeta www, incluida en el APK) a pantalla completa y sin internet. */
public class MainActivity extends Activity {
    private WebView web;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // pide la frecuencia más alta de la pantalla (120 Hz en el Redmi Note 14 Pro 5G) sin cambiar la resolución
        android.view.Display p = getWindowManager().getDefaultDisplay();
        android.view.Display.Mode mejor = p.getMode();
        for (android.view.Display.Mode m : p.getSupportedModes())
            if (m.getPhysicalWidth() == mejor.getPhysicalWidth() && m.getRefreshRate() > mejor.getRefreshRate()) mejor = m;
        WindowManager.LayoutParams lp = getWindow().getAttributes();
        lp.preferredDisplayModeId = mejor.getModeId();
        getWindow().setAttributes(lp);
        web = new WebView(this);
        web.setBackgroundColor(0xFFC92B3E);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                 // partida guardada
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        web.setWebViewClient(new Cliente(this));
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override protected void onPause() { web.evaluateJavascript("UI.sleep(true)", null); web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); web.evaluateJavascript("window.UI&&UI.sleep(false)", null); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    // Atrás: pausa o vuelve al menú anterior; desde la portada, sale
    @Override public void onBackPressed() {
        web.evaluateJavascript("UI.back()", r -> { if (!"true".equals(r)) finish(); });
    }

    /** Si el sistema mata el motor web, la pantalla se vuelve a abrir en vez de cerrarse la app. */
    static class Cliente extends WebViewClient {
        private final Activity pantalla;
        Cliente(Activity a) { pantalla = a; }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { pantalla.recreate(); return true; }
    }
}
