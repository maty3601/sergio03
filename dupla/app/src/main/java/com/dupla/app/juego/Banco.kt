package com.dupla.app.juego

import kotlin.random.Random

data class Plan(val preguntas: List<Pregunta>, val reserva: List<Pregunta>)

/** Lee el banco y elige las preguntas de cada partida. */
object Banco {
    const val POR_PARTIDA = 20
    const val MAX_PROPIAS = 3

    /** Una pregunta por línea: tema|nivel|pregunta|correcta|mala|mala|mala */
    fun leer(texto: String): List<Pregunta> = texto.lineSequence()
        .filter { it.isNotBlank() && !it.startsWith("#") }
        .map { linea ->
            val c = linea.split("|").map { it.trim() }
            require(c.size == 7) { "Línea mal escrita: $linea" }
            Pregunta("b" + Integer.toHexString(c[2].hashCode()), c[0], c[1].toInt(), c[2], c[3], c.subList(4, 7))
        }.toList()

    fun nivelPara(posicion: Int): Int = when {
        posicion < 7 -> 1
        posicion < 14 -> 2
        else -> 3
    }

    /**
     * @param vistas cuándo apareció por última vez cada pregunta en cualquiera de los dos celulares.
     * Las nunca vistas van primero; cuando se acaban, vuelven las más antiguas.
     */
    fun planear(
        banco: List<Pregunta>,
        propias0: List<Pregunta>,
        propias1: List<Pregunta>,
        vistas: Map<String, Long>,
        azar: Random = Random.Default,
    ): Plan {
        // Mezclar antes de ordenar deja al azar las que empatan.
        val porNivel = banco.shuffled(azar).sortedBy { vistas[it.id] ?: 0L }
            .groupBy { it.nivel }.mapValues { it.value.toMutableList() }
        val elegidas = mutableListOf<Pregunta>()
        val usos = mutableMapOf<String, Int>()
        repeat(POR_PARTIDA) { i ->
            val cola = porNivel.getValue(nivelPara(i))
            val antiguedad = vistas[cola.first().id] ?: 0L
            val previo = elegidas.lastOrNull()?.tema
            // Entre las igual de nuevas, la del tema menos usado y distinto del anterior.
            val p = cola.takeWhile { (vistas[it.id] ?: 0L) == antiguedad }
                .minBy { (usos[it.tema] ?: 0) + if (it.tema == previo) 100 else 0 }
            cola.remove(p)
            usos.merge(p.tema, 1, Int::plus)
            elegidas += p
        }

        val n = minOf(propias0.size, propias1.size, MAX_PROPIAS)
        val propias = (elegir(propias0, n, vistas, azar) + elegir(propias1, n, vistas, azar)).shuffled(azar)
        // Nunca en la primera: así la partida siempre abre con los dos respondiendo.
        val lugares = (1 until POR_PARTIDA).shuffled(azar).take(propias.size)
        val libres = mutableListOf<Pregunta>()
        lugares.zip(propias).forEach { (i, p) ->
            libres += elegidas[i]
            elegidas[i] = p
        }
        val reserva = libres + porNivel.values.flatMap { it.take(8) }
        return Plan(elegidas, reserva)
    }

    private fun elegir(de: List<Pregunta>, n: Int, vistas: Map<String, Long>, azar: Random) =
        de.shuffled(azar).sortedBy { vistas[it.id] ?: 0L }.take(n)
}
