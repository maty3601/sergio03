package com.dupla.app.red

import com.dupla.app.juego.Comodin
import com.dupla.app.juego.Perfil
import com.dupla.app.juego.Pregunta
import com.dupla.app.juego.Vista
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

/** Súbelo cuando cambien los mensajes o las reglas: los dos celulares deben tener la misma. */
const val VERSION_PROTOCOLO = 1

@Serializable
sealed class Mensaje {
    /** Mantiene viva la conexión; el silencio prolongado se trata como un corte. */
    @Serializable data object Latido : Mensaje()
    @Serializable data object Adios : Mensaje()

    // De quien se une a quien creó la partida
    @Serializable data class Hola(
        val version: Int,
        val perfil: Perfil,
        val propias: List<Pregunta>,
        val vistas: Map<String, Long>,
    ) : Mensaje()
    @Serializable data class Responder(val turno: Int, val opcion: Int, val demora: Long) : Mensaje()
    @Serializable data class Usar(val turno: Int, val comodin: Comodin) : Mensaje()
    @Serializable data class Listo(val turno: Int) : Mensaje()

    // De quien creó la partida a quien se une
    @Serializable data class Sala(val perfil: Perfil, val propiasPorJugador: Int, val incluirPropias: Boolean, val jugando: Boolean) : Mensaje()
    @Serializable data class Estado(val vista: Vista) : Mensaje()
    @Serializable data class Rechazo(val motivo: String) : Mensaje()
}

private val json = Json { ignoreUnknownKeys = true; encodeDefaults = false }
fun Mensaje.codificar(): ByteArray = json.encodeToString(this).encodeToByteArray()
fun decodificar(b: ByteArray): Mensaje = json.decodeFromString(b.decodeToString())
