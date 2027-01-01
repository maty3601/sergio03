package com.dupla.app.juego

import kotlin.math.min
import kotlin.random.Random

/**
 * Reglas de Dupla. Vive solo en el celular que creó la partida.
 * No usa relojes ni hilos propios: todo el que la llama entrega la hora, en milisegundos.
 * El jugador 0 es quien creó la partida y el 1 quien se unió.
 */
class Partida(
    val id: String,
    private val jugadores: List<Perfil>,
    private val plan: Plan,
    private val azar: Random = Random.Default,
    ahora: Long,
) {
    companion object {
        const val TIEMPO = 15_000L
        /** Margen para que alcance a llegar una respuesta marcada en el último instante. */
        const val GRACIA = 1_500L
        const val CUENTA = 3_000L
        const val RESULTADO = 6_000L
        const val PUNTOS = 100
        const val MAX_RAPIDEZ = 50
        const val RACHA_COMODIN = 3

        fun bonoRapidez(ms: Long): Int =
            Math.round(MAX_RAPIDEZ * (TIEMPO - ms.coerceIn(0, TIEMPO)) / TIEMPO.toDouble()).toInt()

        fun bonoRacha(racha: Int): Int = when {
            racha >= 4 -> 60
            racha == 3 -> 40
            racha == 2 -> 20
            else -> 0
        }
    }

    private class Jugador {
        var marcador = Marcador()
        val comodines = Comodin.entries.associateWith { 1 }.toMutableMap()
        var respuesta: Int? = null
        var demora = 0L
        var eliminadas = emptyList<Int>()
        var usado: Comodin? = null
        var espio = false
        var listo = false
        var detalle: Detalle? = null
    }

    private val js = listOf(Jugador(), Jugador())
    private val preguntas = plan.preguntas.toMutableList()
    private val reserva = plan.reserva.toMutableList()
    private var indice = 0
    private var opciones = emptyList<String>()
    private var turno = 0
    private var reloj = 0
    private var inicio = ahora
    private var aviso: String? = null
    private var pausadaEn: Long? = null

    var fase = Fase.CUENTA
        private set
    val pausada get() = pausadaEn != null

    private val actual get() = preguntas[indice]
    private fun responde(j: Int) = actual.autor != jugadores[j].id
    private val quienes get() = listOf(0, 1).filter { responde(it) }
    private fun duracion() = when (fase) {
        Fase.CUENTA -> CUENTA
        Fase.PREGUNTA -> TIEMPO
        Fase.RESULTADO -> RESULTADO
        Fase.FINAL -> 0
    }

    /** Avanza el reloj. Devuelve true si algo cambió y hay que avisar a los jugadores. */
    fun avanzar(ahora: Long): Boolean {
        if (pausada) return false
        val t = ahora - inicio
        when (fase) {
            Fase.CUENTA -> if (t >= CUENTA) { mostrar(ahora); return true }
            Fase.PREGUNTA -> if (t >= TIEMPO + GRACIA) { revelar(ahora); return true }
            Fase.RESULTADO -> if (t >= RESULTADO) { siguiente(ahora); return true }
            Fase.FINAL -> Unit
        }
        return false
    }

    fun responder(j: Int, turno: Int, opcion: Int, demora: Long, ahora: Long): Boolean {
        val p = js[j]
        if (pausada || fase != Fase.PREGUNTA || turno != this.turno || !responde(j)) return false
        if (p.respuesta != null || opcion !in opciones.indices || opcion in p.eliminadas) return false
        p.respuesta = opcion
        p.demora = demora.coerceIn(0, TIEMPO)
        if (quienes.all { js[it].respuesta != null }) revelar(ahora)
        return true
    }

    private fun puedeUsar(j: Int, c: Comodin): Boolean {
        val p = js[j]
        if (pausada || fase != Fase.PREGUNTA || !responde(j)) return false
        if (p.respuesta != null || p.usado != null || (p.comodines[c] ?: 0) < 1) return false
        return when (c) {
            Comodin.MITAD -> true
            // En las preguntas propias responde uno solo: no hay a quién espiar, y cambiarla
            // rompería el reparto parejo entre los dos.
            Comodin.CAMBIAR -> actual.autor == null && js.all { it.respuesta == null } && reserva.isNotEmpty()
            Comodin.ESPIAR -> actual.autor == null && js[1 - j].respuesta != null
        }
    }

    fun usar(j: Int, turno: Int, c: Comodin, ahora: Long): Boolean {
        if (turno != this.turno || !puedeUsar(j, c)) return false
        val p = js[j]
        p.comodines[c] = p.comodines.getValue(c) - 1
        p.usado = c
        when (c) {
            Comodin.MITAD -> {
                val buena = opciones.indexOf(actual.correcta)
                p.eliminadas = opciones.indices.filter { it != buena }.shuffled(azar).take(2)
            }
            Comodin.ESPIAR -> p.espio = true
            Comodin.CAMBIAR -> {
                // Si el otro ya había gastado el 50/50 en la pregunta que se va, lo recupera.
                val o = js[1 - j]
                o.usado?.let { if (it != Comodin.CAMBIAR) { o.comodines.merge(it, 1, Int::plus); o.usado = null } }
                val i = reserva.indexOfFirst { it.nivel == actual.nivel }.coerceAtLeast(0)
                preguntas[indice] = reserva.removeAt(i)
                js.forEach { it.eliminadas = emptyList() }
                aviso = "${jugadores[j].nombre} cambió la pregunta"
                plantear(ahora)
            }
        }
        return true
    }

    /** Toque en "Siguiente". Se avanza cuando lo tocan los dos. */
    fun listo(j: Int, turno: Int, ahora: Long): Boolean {
        if (pausada || fase != Fase.RESULTADO || turno != this.turno || js[j].listo) return false
        js[j].listo = true
        if (js.all { it.listo }) siguiente(ahora)
        return true
    }

    fun pausar(ahora: Long) {
        if (pausadaEn == null && fase != Fase.FINAL) pausadaEn = ahora
    }

    fun reanudar(ahora: Long) {
        pausadaEn?.let { inicio += ahora - it; reloj++ }
        pausadaEn = null
    }

    private fun mostrar(ahora: Long) {
        js.forEach {
            it.usado = null
            it.eliminadas = emptyList()
            it.detalle = null
            it.listo = false
        }
        aviso = null
        fase = Fase.PREGUNTA
        plantear(ahora)
    }

    private fun plantear(ahora: Long) {
        js.forEach { it.respuesta = null; it.espio = false }
        opciones = (actual.malas + actual.correcta).shuffled(azar)
        turno++
        reiniciarReloj(ahora)
    }

    private fun reiniciarReloj(ahora: Long) {
        inicio = ahora
        reloj++
    }

    private fun revelar(ahora: Long) {
        quienes.forEach { j ->
            val p = js[j]
            val m = p.marcador
            val acierto = p.respuesta?.let { opciones[it] == actual.correcta } ?: false
            if (acierto) {
                val racha = m.racha + 1
                val gana = if (racha % RACHA_COMODIN == 0) Comodin.entries.random(azar) else null
                gana?.let { p.comodines.merge(it, 1, Int::plus) }
                val d = Detalle(p.respuesta, true, PUNTOS, bonoRapidez(p.demora), bonoRacha(racha), gana)
                p.detalle = d
                p.marcador = Marcador(m.puntos + d.total, racha, maxOf(m.mejorRacha, racha), m.aciertos + 1)
            } else {
                p.detalle = Detalle(p.respuesta)
                p.marcador = m.copy(racha = 0)
            }
        }
        fase = Fase.RESULTADO
        reiniciarReloj(ahora)
    }

    private fun siguiente(ahora: Long) {
        if (indice + 1 >= preguntas.size) {
            fase = Fase.FINAL
            reiniciarReloj(ahora)
        } else {
            indice++
            mostrar(ahora)
        }
    }

    fun vista(j: Int, ahora: Long): Vista {
        val p = js[j]
        val o = js[1 - j]
        val revelada = fase == Fase.RESULTADO || fase == Fase.FINAL
        val base = Vista(
            partida = id, fase = fase, reloj = reloj,
            transcurrido = min((pausadaEn ?: ahora) - inicio, duracion()), duracion = duracion(),
            turno = turno, numero = indice + 1, total = preguntas.size,
            comodines = p.comodines.toMap(), yo = p.marcador, otro = o.marcador,
        )
        if (fase == Fase.CUENTA) return base
        return base.copy(
            preguntaId = actual.id, tema = actual.tema, nivel = actual.nivel, texto = actual.texto,
            opciones = opciones, eliminadas = p.eliminadas,
            propia = actual.autor != null, soyAutor = !responde(j),
            miRespuesta = p.respuesta, otroRespondio = o.respuesta != null,
            espiada = if (p.espio) o.respuesta else null,
            // Quien escribió la pregunta ya sabe la respuesta: puede verla desde el principio.
            correcta = if (revelada || !responde(j)) opciones.indexOf(actual.correcta) else null,
            disponibles = Comodin.entries.filter { puedeUsar(j, it) }.toSet(),
            comodinUsado = p.usado, aviso = aviso,
            miDetalle = p.detalle.takeIf { revelada }, otroDetalle = o.detalle.takeIf { revelada },
            listo = p.listo,
        )
    }
}
