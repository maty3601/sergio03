package com.dupla.app

import android.Manifest
import android.app.Application
import android.bluetooth.BluetoothManager
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.test.core.app.ApplicationProvider
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/** Abre la app real, con su manifiesto, tema y almacén, y recorre los menús. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w393dp-h851dp-xxhdpi")
class ArranqueTest {
    @get:Rule val regla = createAndroidComposeRule<MainActivity>()

    @Test fun `primer uso, menus y busqueda`() {
        regla.onNode(hasSetTextAction()).performTextInput("Ana")
        regla.onNodeWithText("Guardar").performClick()
        regla.onNodeWithText("Dupla").assertExists()
        regla.onNodeWithText("Historial").performClick()
        regla.onNodeWithText("Aquí aparecerán las partidas que terminen.").assertExists()
        regla.onNodeWithText("‹ Volver").performClick()
        regla.onNodeWithText("Mis preguntas").performClick()
        regla.onNodeWithText("Escribir pregunta").performClick()
        regla.onNodeWithText("Nueva pregunta").assertExists()
        regla.onNodeWithText("‹ Volver").performClick()
        regla.onNodeWithText("‹ Volver").performClick()

        val app = ApplicationProvider.getApplicationContext<Application>()
        shadowOf(app).grantPermissions(
            Manifest.permission.BLUETOOTH_CONNECT, Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_ADVERTISE,
        )
        shadowOf(app.getSystemService(BluetoothManager::class.java).adapter).setEnabled(true)
        regla.waitForIdle()
        regla.mainClock.autoAdvance = false // La barra de búsqueda se anima sin fin.
        regla.onNodeWithText("Unirse").performClick()
        regla.mainClock.advanceTimeBy(500)
        regla.onNodeWithText("Elige el celular").assertExists()
        regla.onNodeWithText("‹ Volver").performClick()
        regla.mainClock.advanceTimeBy(500)
        regla.onNodeWithText("Crear partida").assertExists()
    }
}
