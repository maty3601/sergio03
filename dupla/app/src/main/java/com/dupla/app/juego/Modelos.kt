package com.dupla.app.juego

import kotlinx.serialization.Serializable

@Serializable
data class Perfil(val id: String, val nombre: String, val color: Int)

/** Una pregunta. En las escritas por los jugadores, [autor] es el id de quien la escribió. */
@Serializable
data class Pregunta(
    val id: String,
    val tema: String,
    val nivel: Int,
    val texto: String,
    val correcta: String,
    val malas: List<String>,
    val autor: String? = null,
)

@Serializable
enum class Comodin { MITAD, CAMBIAR, ESPIAR }

@Serializable
enum class Fase { CUENTA, PREGUNTA, RESULTADO, FINAL }

/** Lo que pasó con un jugador en la pregunta que se acaba de revelar. */
@Serializable
data class Detalle(
    val opcion: Int? = null,
    val acierto: Boolean = false,
    val base: Int = 0,
    val rapidez: Int = 0,
    val racha: Int = 0,
    val comodinGanado: Comodin? = null,
) {
    val total get() = base + rapidez + racha
}

@Serializable
data class Marcador(
    val puntos: Int = 0,
    val racha: Int = 0,
    val mejorRacha: Int = 0,
    val aciertos: Int = 0,
)

/**
 * Lo que un jugador puede ver de la partida. El celular que la creó arma una por jugador,
 * así la respuesta correcta nunca sale de él antes de tiempo.
 */
@Serializable
data class Vista(
    val partida: String,
    val fase: Fase,
    /** Cambia cada vez que el reloj parte de nuevo: pregunta nueva, cambio de pregunta o reconexión. */
    val reloj: Int,
    val transcurrido: Long,
    val duracion: Long,
    /** Identifica la pregunta mostrada; las respuestas a una anterior se descartan. */
    val turno: Int,
    val numero: Int,
    val total: Int,
    val preguntaId: String = "",
    val tema: String = "",
    val nivel: Int = 1,
    val texto: String = "",
    val opciones: List<String> = emptyList(),
    val eliminadas: List<Int> = emptyList(),
    val propia: Boolean = false,
    val soyAutor: Boolean = false,
    val miRespuesta: Int? = null,
    val otroRespondio: Boolean = false,
    val espiada: Int? = null,
    val correcta: Int? = null,
    val comodines: Map<Comodin, Int> = emptyMap(),
    val disponibles: Set<Comodin> = emptySet(),
    val comodinUsado: Comodin? = null,
    val aviso: String? = null,
    val yo: Marcador = Marcador(),
    val otro: Marcador = Marcador(),
    val miDetalle: Detalle? = null,
    val otroDetalle: Detalle? = null,
    val listo: Boolean = false,
)
