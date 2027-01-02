package com.laultimavela;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Muestra el juego (carpeta www, incluida en el APK) a pantalla completa y sin internet. */
public class MainActivity extends Activity {
    private static final int GUARDAR = 1, ABRIR = 2, TOPE = 1 << 20;      // una copia ocupa unos pocos KB
    private WebView web;
    private String copia, espera;      // texto por escribir, y respuesta que aguarda a que el juego cargue
    private boolean lista;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) copia = state.getString("copia");
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(0xFF08060B);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                 // partida guardada
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Archivos(this), "Archivos");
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
    @Override protected void onResume() { super.onResume(); web.onResume(); web.evaluateJavascript("typeof UI!=='undefined'&&UI.sleep(false)", null); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    /** Lo que el juego puede pedir: guardar un texto o leer uno, siempre donde elija la persona. No hace falta ningún permiso. */
    static class Archivos {
        private final MainActivity p;
        Archivos(MainActivity a) { p = a; }
        @JavascriptInterface public void guardar(String nombre, String texto) {
            p.runOnUiThread(() -> { p.copia = texto; p.pide(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("text/plain").putExtra(Intent.EXTRA_TITLE, nombre), GUARDAR); });
        }
        @JavascriptInterface public void abrir() {
            p.runOnUiThread(() -> p.pide(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), ABRIR));
        }
    }

    private void pide(Intent i, int que) {
        try { startActivityForResult(i.addCategory(Intent.CATEGORY_OPENABLE), que); } catch (ActivityNotFoundException e) { responde("sinapp", ""); }
    }

    @Override protected void onActivityResult(int que, int fin, Intent datos) {
        super.onActivityResult(que, fin, datos);
        if (que != GUARDAR && que != ABRIR || fin != RESULT_OK || datos == null || datos.getData() == null) return;      // canceló
        Uri u = datos.getData();
        try {
            if (que == GUARDAR) { if (copia == null) throw new IOException("nada que guardar"); escribe(u, copia); responde("guardado", ""); copia = null; } else responde("leido", lee(u));
        } catch (IOException | RuntimeException e) { responde("error", ""); }
    }

    private void escribe(Uri u, String t) throws IOException {
        try (OutputStream s = getContentResolver().openOutputStream(u, "wt")) { if (s == null) throw new IOException(); s.write(t.getBytes(StandardCharsets.UTF_8)); }
    }

    private String lee(Uri u) throws IOException {
        try (InputStream s = getContentResolver().openInputStream(u)) {
            if (s == null) throw new IOException();
            ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192];
            for (int n; (n = s.read(b)) > 0; ) { o.write(b, 0, n); if (o.size() > TOPE) throw new IOException("demasiado grande"); }
            return new String(o.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    // Si Android cerró el juego mientras se elegía el archivo, la respuesta espera a que vuelva a cargar
    private void responde(String que, String texto) {
        String js = "COPIA.responde(" + JSONObject.quote(que) + "," + JSONObject.quote(texto) + ")";
        if (lista) web.evaluateJavascript(js, null); else espera = js;
    }

    void cargada() { lista = true; if (espera != null) { web.evaluateJavascript(espera, null); espera = null; } }
    void recargando() { lista = false; }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putString("copia", copia); }

    // Atrás: pausa o vuelve al menú anterior; desde la portada, sale
    @Override public void onBackPressed() {
        web.evaluateJavascript("UI.back()", r -> { if (!"true".equals(r)) finish(); });
    }

    /** Si el sistema mata el motor web, la pantalla se vuelve a abrir en vez de cerrarse la app. */
    static class Cliente extends WebViewClient {
        private final MainActivity pantalla;
        Cliente(MainActivity a) { pantalla = a; }
        @Override public void onPageStarted(WebView v, String url, Bitmap icono) { pantalla.recargando(); }
        @Override public void onPageFinished(WebView v, String url) { pantalla.cargada(); }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { pantalla.recreate(); return true; }
    }
}
