package com.dupla.app.datos

import com.dupla.app.juego.Perfil
import com.dupla.app.juego.Pregunta
import com.dupla.app.juego.Vista
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File
import java.util.UUID

@Serializable
data class Registro(
    val partida: String,
    val fecha: Long,
    val otroId: String,
    val otroNombre: String,
    val misPuntos: Int,
    val susPuntos: Int,
    val misAciertos: Int,
    val susAciertos: Int,
)

@Serializable
data class Datos(
    val perfil: Perfil,
    val propias: List<Pregunta> = emptyList(),
    val vistas: Map<String, Long> = emptyMap(),
    val historial: List<Registro> = emptyList(),
)

/** Todo lo que recuerda el celular, en un solo archivo JSON. */
class Almacen(private val archivo: File) {
    private val json = Json { ignoreUnknownKeys = true }

    var datos: Datos = leer()
        private set

    private fun leer(): Datos {
        if (archivo.exists()) {
            runCatching { return json.decodeFromString(archivo.readText()) }
            // Un archivo dañado se aparta en vez de pisarlo.
            archivo.renameTo(File(archivo.path + ".dañado"))
        }
        return Datos(Perfil(UUID.randomUUID().toString(), "", 0))
    }

    private fun guardar(d: Datos) {
        if (d == datos && archivo.exists()) return
        datos = d
        // Se escribe aparte y se renombra, para no quedar a medias si se apaga el celular.
        val tmp = File(archivo.path + ".tmp")
        tmp.writeText(json.encodeToString(d))
        tmp.renameTo(archivo)
    }

    fun perfil(nombre: String, color: Int) =
        guardar(datos.copy(perfil = datos.perfil.copy(nombre = nombre.trim(), color = color)))

    fun guardarPropia(p: Pregunta) =
        guardar(datos.copy(propias = datos.propias.filter { it.id != p.id } + p))

    fun borrarPropia(id: String) = guardar(datos.copy(propias = datos.propias.filter { it.id != id }))

    fun marcarVista(id: String, ahora: Long) = guardar(datos.copy(vistas = datos.vistas + (id to ahora)))

    fun registrar(v: Vista, otro: Perfil, ahora: Long) {
        if (datos.historial.any { it.partida == v.partida }) return
        val r = Registro(
            v.partida, ahora, otro.id, otro.nombre,
            v.yo.puntos, v.otro.puntos, v.yo.aciertos, v.otro.aciertos,
        )
        guardar(datos.copy(historial = datos.historial + r))
    }
}
