package com.laultimavela;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.ViewGroup;
import android.webkit.WebView;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowActivity;

/** Guardar y abrir la copia de la partida: archivo, cancelar, errores y cierre a mitad de camino. */
@RunWith(RobolectricTestRunner.class) @Config(sdk = 35, manifest = Config.NONE)
public class CopiaTest {
    static final String TEXTO = "La última vela: «ñ» 🕯\nVELA1-00000000-abc_-9.\n"; static final Uri U = Uri.parse("content://prueba/copia.txt");
    ActivityController<MainActivity> c; MainActivity a; WebView web;

    void arranca(Bundle b) { c = Robolectric.buildActivity(MainActivity.class).create(b); a = c.get(); web = (WebView) ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0); }
    void carga() { shadowOf(web).getWebViewClient().onPageFinished(web, ""); }
    MainActivity.Archivos puente() { return (MainActivity.Archivos) shadowOf(web).getJavascriptInterface("Archivos"); }
    String js() { return shadowOf(web).getLastEvaluatedJavascript(); }
    Intent pedido() { ShadowActivity.IntentForResult i = shadowOf(a).getNextStartedActivityForResult(); return i == null ? null : i.intent; }

    @Before public void antes() { arranca(null); }

    @Test public void guardaElTextoTalCual() {
        carga(); puente().guardar("la-ultima-vela-2027-01-02.txt", TEXTO); ShadowActivity.IntentForResult r = shadowOf(a).getNextStartedActivityForResult(); Intent i = r.intent;
        assertEquals(Intent.ACTION_CREATE_DOCUMENT, i.getAction()); assertEquals("text/plain", i.getType()); assertEquals("la-ultima-vela-2027-01-02.txt", i.getStringExtra(Intent.EXTRA_TITLE)); assertTrue(i.hasCategory(Intent.CATEGORY_OPENABLE));
        ByteArrayOutputStream o = new ByteArrayOutputStream(); shadowOf(a.getContentResolver()).registerOutputStream(U, o); a.onActivityResult(r.requestCode, Activity.RESULT_OK, new Intent().setData(U));
        assertEquals(TEXTO, new String(o.toByteArray(), StandardCharsets.UTF_8)); assertEquals("COPIA.responde(\"guardado\",\"\")", js());
    }
    @Test public void leeYEntregaElTextoEscapado() throws Exception {
        carga(); puente().abrir(); assertEquals(Intent.ACTION_OPEN_DOCUMENT, pedido().getAction()); shadowOf(a.getContentResolver()).registerInputStream(U, new ByteArrayInputStream(TEXTO.getBytes(StandardCharsets.UTF_8)));
        a.onActivityResult(2, Activity.RESULT_OK, new Intent().setData(U)); String s = js(); assertTrue(s, s.startsWith("COPIA.responde(\"leido\",\"")); assertFalse("sin saltos sueltos", s.contains("\n"));
        assertEquals(TEXTO, new org.json.JSONArray("[" + s.substring("COPIA.responde(".length(), s.length() - 1) + "]").getString(1));
    }
    @Test public void cancelarNoHaceNada() { carga(); puente().abrir(); String antes = js(); a.onActivityResult(2, Activity.RESULT_CANCELED, null); a.onActivityResult(1, Activity.RESULT_OK, null); assertEquals(antes, js()); }
    @Test public void unArchivoRotoOEnormeAvisa() {
        carga(); shadowOf(a.getContentResolver()).registerInputStream(U, new InputStream() { public int read() throws IOException { throw new IOException(); } public int read(byte[] b, int x, int n) throws IOException { throw new IOException(); } });
        a.onActivityResult(2, Activity.RESULT_OK, new Intent().setData(U)); assertEquals("COPIA.responde(\"error\",\"\")", js());
        arranca(null); carga(); shadowOf(a.getContentResolver()).registerInputStream(U, new ByteArrayInputStream(new byte[3 << 20])); a.onActivityResult(2, Activity.RESULT_OK, new Intent().setData(U)); assertEquals("COPIA.responde(\"error\",\"\")", js());
    }
    @Test public void siAndroidCierraElJuegoMientrasEligesNoSePierde() {
        carga(); puente().guardar("x.txt", TEXTO); Bundle b = new Bundle(); c.saveInstanceState(b); arranca(b); ByteArrayOutputStream o = new ByteArrayOutputStream(); shadowOf(a.getContentResolver()).registerOutputStream(U, o);
        a.onActivityResult(1, Activity.RESULT_OK, new Intent().setData(U)); assertEquals(TEXTO, new String(o.toByteArray(), StandardCharsets.UTF_8)); assertNull("espera a que cargue", js()); carga(); assertEquals("COPIA.responde(\"guardado\",\"\")", js());
    }
    @Test public void sinAppDeArchivosAvisa() { carga(); shadowOf(RuntimeEnvironment.getApplication()).checkActivities(true); puente().abrir(); assertEquals("COPIA.responde(\"sinapp\",\"\")", js()); }
}
