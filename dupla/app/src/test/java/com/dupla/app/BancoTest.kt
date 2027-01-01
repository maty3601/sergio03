package com.dupla.app

import com.dupla.app.juego.*
import org.junit.Assert.*
import org.junit.Test
import java.io.File
import kotlin.random.Random

class BancoTest {
    private val banco = Banco.leer(File("src/main/assets/preguntas.txt").readText())
    private fun propias(de: String, n: Int) = List(n) { Pregunta("$de$it", "Nuestra", 1, "¿?", "a", listOf("b", "c", "d"), de) }

    @Test fun `banco bien formado`() {
        assertTrue(banco.size >= 300)
        assertEquals(banco.size, banco.map { it.id }.toSet().size)
        banco.forEach { assertEquals(it.texto, 4, (it.malas + it.correcta).map(String::lowercase).toSet().size) }
        assertFalse(banco.any { it.tema.contains("eporte") })
    }

    @Test fun `dificultad creciente y temas variados`() = repeat(200) { s ->
        val q = Banco.planear(banco, emptyList(), emptyList(), emptyMap(), Random(s)).preguntas
        assertEquals(20, q.toSet().size)
        assertEquals(q.map { it.nivel }.sorted(), q.map { it.nivel })
        assertTrue(q.groupBy { it.tema }.values.all { it.size <= 3 })
        assertTrue(q.zipWithNext().none { (a, b) -> a.tema == b.tema })
    }

    @Test fun `no repite hasta agotar y luego sigue funcionando`() {
        val vistas = mutableMapOf<String, Long>()
        repeat(40) { n ->
            val q = Banco.planear(banco, emptyList(), emptyList(), vistas, Random(n)).preguntas
            if (n < 15) assertTrue("partida $n", q.none { it.id in vistas })
            q.forEach { vistas[it.id] = n + 1L }
        }
        assertEquals(banco.size, vistas.size)
    }

    @Test fun `propias en igual cantidad`() {
        listOf(Triple(0, 5, 0), Triple(1, 5, 1), Triple(2, 2, 2), Triple(9, 4, 3)).forEach { (a, b, n) ->
            val plan = Banco.planear(banco, propias("a", a), propias("l", b), emptyMap(), Random(a))
            assertEquals(20, plan.preguntas.size)
            assertEquals(n, plan.preguntas.count { it.autor == "a" })
            assertEquals(n, plan.preguntas.count { it.autor == "l" })
            assertNull(plan.preguntas.first().autor)
            assertTrue(plan.reserva.none { it.autor != null || it in plan.preguntas })
        }
    }
}
