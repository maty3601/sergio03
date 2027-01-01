package com.dupla.app

import androidx.activity.ComponentActivity
import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import com.dupla.app.datos.Datos
import com.dupla.app.datos.Registro
import com.dupla.app.juego.*
import com.dupla.app.red.Cercano
import com.dupla.app.red.EstadoSesion
import com.dupla.app.ui.*
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.RoborazziOptions
import com.github.takahirom.roborazzi.RoborazziTaskType
import com.github.takahirom.roborazzi.captureRoboImage
import org.junit.Assert.*
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** Comprueba los toques principales y deja capturas en app/build/capturas. */
@OptIn(ExperimentalRoborazziApi::class)
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w393dp-h851dp-xxhdpi")
class PantallasTest {
    @get:Rule val regla = createAndroidComposeRule<ComponentActivity>()

    private val ana = Perfil("a", "Ana", 0)
    private val leo = Perfil("l", "Leo", 1)
    private val datos = Datos(
        ana,
        propias = listOf(Pregunta("1", "Nuestra", 1, "¿Dónde fue nuestra primera cita?", "En la costanera", listOf("En el cine", "En un café", "En el cerro"))),
        historial = listOf(Registro("1", 1798000000000, "l", "Leo", 2410, 2180, 14, 13), Registro("2", 1798300000000, "l", "Leo", 1900, 2205, 11, 13), Registro("3", 1798600000000, "l", "Leo", 2620, 1700, 16, 10)),
    )
    private val app = EstadoApp(Pantalla.INICIO, datos, miNombreBluetooth = "Redmi Note 14 Pro 5G")
    private val v = Vista(
        "g", Fase.PREGUNTA, 1, 5_000, 15_000, 8, 8, 20, "q", "Cine y series", 2,
        "¿Qué película de Bong Joon-ho ganó el Óscar a mejor película en 2020?",
        listOf("Okja", "Parásitos", "Memorias de un asesino", "El huésped"),
        comodines = mapOf(Comodin.MITAD to 1, Comodin.CAMBIAR to 2, Comodin.ESPIAR to 1),
        disponibles = setOf(Comodin.MITAD, Comodin.CAMBIAR),
        yo = Marcador(1080, 3, 3, 6), otro = Marcador(940, 0, 2, 5),
    )
    private fun sesion(v: Vista?, conectado: Boolean = true, fin: String? = null, anfitrion: Boolean = true) =
        EstadoSesion(anfitrion, leo, conectado, 3, true, v, 0, fin)

    private fun foto(nombre: String, oscuro: Boolean = false, c: @Composable () -> Unit) {
        regla.mainClock.autoAdvance = false
        regla.setContent { Tema(oscuro, c) }
        regla.mainClock.advanceTimeBy(500)
        regla.onRoot().captureRoboImage("build/capturas/$nombre.png", RoborazziOptions(taskType = RoborazziTaskType.Record))
    }
    private fun juego(nombre: String, s: EstadoSesion, oscuro: Boolean = false, a: AccionesJuego = AccionesJuego()) =
        foto(nombre, oscuro) { PantallaJuego(s, ana, a) { 5_000 } }

    @Test fun perfil() = foto("01-perfil") { PantallaPerfil(datos, null) { _, _ -> } }
    @Test fun inicio() = foto("02-inicio") { PantallaInicio(app, {}, {}, {}, {}, {}) }
    @Test fun inicioOscuro() = foto("03-inicio-oscuro", true) { PantallaInicio(app, {}, {}, {}, {}, {}) }
    @Test fun crear() = foto("04-crear") { PantallaCrear(app, {}, {}) }
    @Test fun unirse() = foto("05-unirse") {
        PantallaUnirse(app.copy(cercanos = listOf(Cercano("1", "HONOR Magic6 Lite", true, true), Cercano("2", "Galaxy A54", false, true)), error = "No se pudo conectar con Galaxy A54. Revisa que tenga abierta la pantalla «Crear partida»."), {}, {})
    }
    @Test fun sala() = juego("06-sala", sesion(null))
    @Test fun cuenta() = juego("07-cuenta", sesion(v.copy(fase = Fase.CUENTA, duracion = 7_500)))

    @Test fun pregunta() {
        var tocada = -1
        var usado: Comodin? = null
        juego("08-pregunta", sesion(v), a = AccionesJuego(responder = { tocada = it }, usar = { usado = it }))
        regla.onNodeWithText("Parásitos").performClick()
        assertEquals(1, tocada)
        regla.onNodeWithText("Espiar").performClick()
        assertNull(usado)
        regla.onNodeWithText("Cambiar").performClick()
        assertEquals(Comodin.CAMBIAR, usado)
    }
    @Test fun mitadOscuro() = juego("09-mitad-oscuro", sesion(v.copy(eliminadas = listOf(0, 3), comodinUsado = Comodin.MITAD, disponibles = emptySet(), otroRespondio = true)), true)
    @Test fun espiada() = juego("10-espiada", sesion(v.copy(espiada = 2, comodinUsado = Comodin.ESPIAR, disponibles = emptySet(), otroRespondio = true)))
    private val res = v.copy(
        fase = Fase.RESULTADO, duracion = 6_000, miRespuesta = 1, otroRespondio = true, correcta = 1,
        miDetalle = Detalle(1, true, 100, 33, 40, Comodin.ESPIAR), otroDetalle = Detalle(2),
    )
    @Test fun acierto() {
        var listo = false
        juego("11-acierto", sesion(res), a = AccionesJuego(listo = { listo = true }))
        regla.onNodeWithText("Siguiente").assertIsEnabled().performClick()
        assertTrue(listo)
    }
    @Test fun errorOscuro() {
        juego("12-error-oscuro", sesion(res.copy(miRespuesta = 2, listo = true, miDetalle = Detalle(2), otroDetalle = Detalle(1, true, 100, 20))), true)
        regla.onNodeWithText("Esperando a Leo").assertIsNotEnabled()
    }
    @Test fun autor() = juego("13-autor", sesion(v.copy(propia = true, soyAutor = true, correcta = 1, texto = "¿Dónde fue nuestra primera cita?", opciones = listOf("En el cine", "En la costanera", "En un café", "En el cerro"))))
    @Test fun corte() = juego("14-corte", sesion(v, conectado = false))
    @Test fun fin() = juego("15-final", sesion(v.copy(fase = Fase.FINAL, yo = Marcador(2410, 0, 5, 14), otro = Marcador(2180, 2, 4, 13))))
    @Test fun historial() = foto("16-historial") { PantallaHistorial(datos) {} }
    @Test fun propias() = foto("17-propias") { PantallaPropias(datos, {}, {}, {}) }
    @Test fun editar() {
        foto("18-vacio") { PantallaPropias(datos, {}, {}, {}) }
        regla.onNodeWithText("Escribir pregunta").performClick()
        regla.mainClock.advanceTimeBy(500)
        regla.onNodeWithText("Guardar").assertIsNotEnabled()
    }
    @Test @Config(sdk = [34], qualifiers = "w360dp-h640dp-xhdpi", fontScale = 1.3f)
    fun chica() = juego("19-letra-grande", sesion(res))
}
