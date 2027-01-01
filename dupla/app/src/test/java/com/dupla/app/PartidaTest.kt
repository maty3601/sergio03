package com.dupla.app

import com.dupla.app.juego.*
import org.junit.Assert.*
import org.junit.Test
import kotlin.random.Random

class PartidaTest {
    private val ana = Perfil("a", "Ana", 0)
    private val leo = Perfil("l", "Leo", 1)
    private fun p(i: Int, autor: String? = null, nivel: Int = 1) = Pregunta("q$i", "T", nivel, "¿$i?", "ok", listOf("x", "y", "z"), autor)
    private var t = 0L

    private fun partida(preguntas: List<Pregunta> = List(20) { p(it) }, reserva: List<Pregunta> = List(5) { p(100 + it) }): Partida {
        t = 0
        val g = Partida("id", listOf(ana, leo), Plan(preguntas, reserva), Random(1), 0)
        t = Partida.CUENTA
        assertTrue(g.avanzar(t))
        return g
    }
    private fun Partida.v(j: Int) = vista(j, t)
    private fun Partida.buena(): Int {
        // La vista no la entrega antes de tiempo, así que la prueba la busca por su texto.
        return v(0).opciones.indexOf("ok")
    }
    private fun Partida.r(j: Int, bien: Boolean, demora: Long = 0) = responder(j, v(j).turno, if (bien) buena() else (buena() + 1) % 4, demora, t)
    private fun Partida.pasar() { assertEquals(Fase.RESULTADO, fase); listo(0, v(0).turno, t); listo(1, v(1).turno, t) }

    @Test fun `puntaje con rapidez y racha`() {
        val g = partida()
        val esperado = listOf(150, 170, 190, 210, 210)
        var suma = 0
        esperado.forEach { e ->
            g.r(0, true); g.r(1, false)
            assertEquals(e, g.v(0).miDetalle!!.total)
            suma += e
            g.pasar()
        }
        assertEquals(suma, g.v(0).yo.puntos)
        assertEquals(0, g.v(0).otro.puntos)
        g.r(0, false); g.r(1, true, 15_000)
        assertEquals(0, g.v(0).yo.racha)
        assertEquals(5, g.v(0).yo.mejorRacha)
        assertEquals(100, g.v(1).miDetalle!!.total)
        assertEquals(25, Partida.bonoRapidez(7_500))
        assertEquals(50, Partida.bonoRapidez(-500))
        assertEquals(0, Partida.bonoRapidez(99_999))
    }

    @Test fun `comodin nuevo cada tres aciertos seguidos`() {
        val g = partida()
        repeat(6) { i ->
            g.r(0, true); g.r(1, false)
            assertEquals(i == 2 || i == 5, g.v(0).miDetalle!!.comodinGanado != null)
            g.pasar()
        }
        assertEquals(5, g.v(0).comodines.values.sum())
        assertEquals(3, g.v(1).comodines.values.sum())
    }

    @Test fun `la correcta no sale antes de tiempo`() {
        val g = partida()
        assertNull(g.v(0).correcta); assertNull(g.v(1).correcta)
        g.r(0, true)
        assertNull(g.v(0).correcta); assertNull(g.v(1).espiada); assertNull(g.v(1).otroDetalle)
        assertTrue(g.v(1).otroRespondio)
        g.r(1, true)
        assertEquals(g.buena(), g.v(1).correcta)
    }

    @Test fun `mitad elimina dos malas solo a quien la usa`() {
        val g = partida()
        assertTrue(g.usar(0, 1, Comodin.MITAD, t))
        val e = g.v(0).eliminadas
        assertEquals(2, e.size); assertFalse(g.buena() in e)
        assertTrue(g.v(1).eliminadas.isEmpty())
        assertFalse(g.responder(0, 1, e[0], 0, t))
        assertTrue("uno por pregunta", g.v(0).disponibles.isEmpty())
        assertFalse(g.usar(0, 1, Comodin.CAMBIAR, t))
    }

    @Test fun `cambiar reinicia para ambos y devuelve el comodin gastado`() {
        val g = partida()
        g.usar(1, 1, Comodin.MITAD, t)
        t += 9_000
        assertTrue(g.usar(0, 1, Comodin.CAMBIAR, t))
        val v = g.v(1)
        assertEquals("q100", v.preguntaId); assertEquals(0, v.transcurrido); assertEquals(1, v.numero)
        assertEquals(1, v.comodines[Comodin.MITAD]); assertNull(v.comodinUsado); assertTrue(v.eliminadas.isEmpty())
        assertEquals(0, g.v(0).comodines[Comodin.CAMBIAR])
        assertFalse("respuesta a la pregunta anterior", g.responder(1, 1, 0, 0, t))
        g.r(1, true)
        assertFalse("ya respondieron", Comodin.CAMBIAR in g.v(0).disponibles)
    }

    @Test fun `espiar requiere que el otro haya respondido`() {
        val g = partida()
        assertFalse(g.usar(0, 1, Comodin.ESPIAR, t))
        g.r(1, false)
        assertTrue(g.usar(0, 1, Comodin.ESPIAR, t))
        assertEquals(g.v(1).miRespuesta, g.v(0).espiada)
        assertNull(g.v(0).correcta)
    }

    @Test fun `en las propias responde solo el otro`() {
        val g = partida(listOf(p(0, "a")) + List(19) { p(it + 1) })
        assertTrue(g.v(0).soyAutor); assertFalse(g.v(1).soyAutor)
        assertNotNull(g.v(0).correcta); assertNull(g.v(1).correcta)
        assertFalse(g.r(0, true))
        assertEquals(setOf(Comodin.MITAD), g.v(1).disponibles)
        assertTrue(g.r(1, true))
        assertEquals(Fase.RESULTADO, g.fase)
        assertNull(g.v(0).miDetalle); assertEquals(0, g.v(0).yo.puntos)
    }

    @Test fun `tiempo agotado y margen de llegada`() {
        val g = partida()
        t += Partida.TIEMPO + 500
        assertFalse(g.avanzar(t))
        assertTrue("llegó tarde por la red", g.r(1, true, 14_900))
        t += Partida.GRACIA
        assertTrue(g.avanzar(t))
        assertNull(g.v(0).miDetalle!!.opcion)
        assertTrue(g.v(1).miDetalle!!.acierto)
        t += Partida.RESULTADO
        assertTrue(g.avanzar(t))
        assertEquals(2, g.v(0).numero)
    }

    @Test fun `la pausa conserva el tiempo`() {
        val g = partida()
        t += 5_000
        g.pausar(t)
        val reloj = g.v(0).reloj
        t += 60_000
        assertFalse(g.avanzar(t)); assertFalse(g.r(0, true))
        g.reanudar(t)
        assertEquals(5_000, g.v(1).transcurrido)
        assertNotEquals(reloj, g.v(1).reloj)
        assertTrue(g.r(0, true))
    }
}
