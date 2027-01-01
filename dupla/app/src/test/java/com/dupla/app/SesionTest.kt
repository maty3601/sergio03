package com.dupla.app

import com.dupla.app.datos.Almacen
import com.dupla.app.juego.*
import com.dupla.app.red.*
import org.junit.Assert.*
import org.junit.Test
import java.io.File
import java.net.ServerSocket
import java.net.Socket
import java.nio.file.Files
import java.util.concurrent.ConcurrentLinkedQueue
import kotlin.random.Random

/** Dos sesiones completas hablando por sockets reales, con el mismo código que usa Bluetooth. */
class SesionTest {
    private val banco = Banco.leer(File("src/main/assets/preguntas.txt").readText())
    private fun propias(n: Int) = List(n) { Pregunta("p$it", "Nuestra", 1, "¿$it?", "ok", listOf("x", "y", "z")) }

    private inner class Mesa(semilla: Int, nA: Int = 3, nB: Int = 3) : AutoCloseable {
        var ahora = 1_000L
        val azar = Random(semilla)
        val cola = ConcurrentLinkedQueue<() -> Unit>()
        val ana = Perfil("ana", "Ana", 0)
        val leo = Perfil("leo", "Leo", 0)
        val a = SesionAnfitrion(ana, banco, propias(nA), { emptyMap() }, Random(semilla)) {}
        var b = SesionInvitado(leo, propias(nB), { emptyMap() }) {}
        val servidor = ServerSocket(0)
        var socketB: Socket? = null

        fun conectar(quien: SesionInvitado = b): EnlaceFlujo {
            val s = Socket("127.0.0.1", servidor.localPort)
            val r = servidor.accept()
            socketB = s
            val ea = EnlaceFlujo(r.getInputStream(), r.getOutputStream(), r)
            ea.iniciar({ m -> cola += { a.alRecibir(ea, m, ahora) } }, { cola += { a.alCerrarse(ea, ahora) } })
            val eb = EnlaceFlujo(s.getInputStream(), s.getOutputStream(), s)
            eb.iniciar({ m -> cola += { quien.alRecibir(eb, m, ahora) } }, { cola += { quien.alCerrarse(eb) } })
            quien.alConectar(eb)
            return eb
        }
        fun hasta(que: String, c: () -> Boolean) {
            val limite = System.nanoTime() + 5_000_000_000
            while (true) {
                while (true) (cola.poll() ?: break)()
                if (c()) return
                if (System.nanoTime() > limite) fail("no llegó: $que")
                Thread.sleep(1)
            }
        }
        fun iguales() = a.estado.vista?.let { x -> b.estado.vista?.let { y ->
            x.turno == y.turno && x.fase == y.fase && x.reloj == y.reloj && x.yo == y.otro && x.otro == y.yo &&
                x.listo == (x.listo) && (x.miRespuesta != null) == y.otroRespondio && (y.miRespuesta != null) == x.otroRespondio
        } } == true
        override fun close() { a.salir(); b.salir(); servidor.close() }
    }

    @Test fun `partidas completas al azar con cortes`() = repeat(12) { n ->
        Mesa(n).use { m ->
            m.conectar()
            m.hasta("sala") { m.a.estado.conectado && m.b.estado.conectado }
            assertEquals(3, m.b.estado.propiasPorJugador)
            m.a.empezar(m.ahora)
            m.hasta("inicio") { m.iguales() }
            var pasos = 0
            while (m.a.estado.vista!!.fase != Fase.FINAL) {
                assertTrue(++pasos < 3_000)
                m.ahora += m.azar.nextLong(200, 2_500)
                m.a.avanzar(m.ahora)
                m.hasta("avance") { m.iguales() }
                val s: Sesion = if (m.azar.nextBoolean()) m.a else m.b
                val v = s.estado.vista!!
                if (!v.soyAutor && v.fase == Fase.PREGUNTA) assertNull(v.correcta)
                when (m.azar.nextInt(10)) {
                    0, 1 -> v.disponibles.randomOrNull(m.azar)?.let { c ->
                        s.usar(c, m.ahora)
                        m.hasta("comodín $c") { s.estado.vista!!.let { it.comodinUsado == c } && m.iguales() }
                    }
                    2 -> if (m.azar.nextInt(4) == 0) {
                        m.socketB!!.close()
                        m.hasta("corte") { !m.a.estado.conectado && !m.b.estado.conectado }
                        val antes = m.a.estado.vista!!
                        m.ahora += 40_000
                        m.a.avanzar(m.ahora)
                        assertEquals(antes, m.a.estado.vista)
                        m.conectar()
                        m.hasta("reconexión") { m.b.estado.conectado && m.iguales() }
                        assertEquals(antes.turno, m.b.estado.vista!!.turno)
                    }
                    else -> if (v.fase == Fase.PREGUNTA && !v.soyAutor && v.miRespuesta == null && m.ahora - s.estado.inicio < v.duracion) {
                        val i = v.opciones.indices.filter { it !in v.eliminadas }.random(m.azar)
                        s.responder(i, m.ahora)
                        m.hasta("respuesta") { s.estado.vista!!.miRespuesta == i && m.iguales() }
                    } else if (v.fase == Fase.RESULTADO && !v.listo) {
                        s.listo(m.ahora)
                        m.hasta("listo") { s.estado.vista!!.let { it.listo || it.fase != Fase.RESULTADO } && m.iguales() }
                    }
                }
            }
            m.hasta("final") { m.iguales() }
            assertEquals(20, m.b.estado.vista!!.numero)
            val primera = m.a.estado.vista!!.partida
            m.a.empezar(m.ahora)
            m.hasta("revancha") { m.b.estado.vista!!.let { it.partida != primera && it.fase == Fase.CUENTA } && m.iguales() }
            assertEquals(0, m.b.estado.vista!!.yo.puntos)
        }
    }

    @Test fun `un tercero no entra y el mismo jugador vuelve`() = Mesa(1).use { m ->
        m.conectar()
        m.hasta("sala") { m.a.estado.conectado }
        val c = SesionInvitado(Perfil("otro", "Zoe", 2), emptyList(), { emptyMap() }) {}
        m.conectar(c)
        m.hasta("rechazo") { c.estado.fin != null }
        assertTrue(m.a.estado.conectado); assertEquals("leo", m.a.estado.otro!!.id)
        m.a.empezar(m.ahora)
        // Leo cerró y reabrió la app: sesión nueva, mismo perfil, sin que Ana notara el corte.
        m.b = SesionInvitado(m.leo, propias(3), { emptyMap() }) {}
        m.conectar()
        m.hasta("vuelta") { m.b.estado.conectado && m.iguales() }
        m.hasta("sigue conectada") { m.a.estado.conectado }
    }

    @Test fun `salir avisa al otro`() {
        Mesa(2).use { m ->
            m.conectar(); m.hasta("sala") { m.b.estado.conectado }
            m.a.empezar(m.ahora); m.hasta("inicio") { m.iguales() }
            m.b.salir()
            m.hasta("aviso") { m.a.estado.fin == "Leo salió de la partida." }
        }
        Mesa(3).use { m ->
            m.conectar(); m.hasta("sala") { m.b.estado.conectado }
            m.a.salir()
            m.hasta("aviso") { m.b.estado.fin == "Ana salió de la partida." }
        }
        Mesa(4, 0, 3).use { m ->
            m.conectar(); m.hasta("sala") { m.b.estado.conectado }
            assertEquals(0, m.a.estado.propiasPorJugador)
            m.b.salir()
            m.hasta("vuelve a esperar") { m.a.estado.otro == null && m.a.estado.fin == null }
        }
    }

    @Test fun `el silencio se trata como corte`() {
        val s = ServerSocket(0)
        val c = Socket("127.0.0.1", s.localPort)
        val mudo = s.accept()
        var cerrado = false
        EnlaceFlujo(c.getInputStream(), c.getOutputStream(), c, silencioMaximo = 300, cadaLatido = 50).iniciar({}, { cerrado = true })
        Thread.sleep(1_200)
        assertTrue(cerrado)
        mudo.close(); s.close()
    }

    @Test fun `almacen guarda, no duplica y aparta archivos dañados`() {
        val f = File(Files.createTempDirectory("dupla").toFile(), "d.json")
        val x = Almacen(f)
        x.perfil(" Ana ", 2)
        val v = Vista("g1", Fase.FINAL, 1, 0, 0, 1, 20, 20, yo = Marcador(500), otro = Marcador(300))
        repeat(2) { x.registrar(v, Perfil("l", "Leo", 1), 5) }
        x.marcarVista("q", 9)
        val y = Almacen(f)
        assertEquals(x.datos, y.datos); assertEquals("Ana", y.datos.perfil.nombre); assertEquals(1, y.datos.historial.size)
        f.writeText("{roto")
        assertEquals("", Almacen(f).datos.perfil.nombre)
        assertTrue(File(f.path + ".dañado").exists())
    }
}
