package com.dupla.app.red

import com.dupla.app.juego.Banco
import com.dupla.app.juego.Comodin
import com.dupla.app.juego.Fase
import com.dupla.app.juego.Partida
import com.dupla.app.juego.Perfil
import com.dupla.app.juego.Pregunta
import com.dupla.app.juego.Vista
import java.util.UUID
import kotlin.random.Random

/** Lo que la pantalla necesita saber de la sesión, sea quien creó la partida o quien se unió. */
data class EstadoSesion(
    val anfitrion: Boolean,
    val otro: Perfil? = null,
    val conectado: Boolean = false,
    val propiasPorJugador: Int = 0,
    val incluirPropias: Boolean = true,
    val vista: Vista? = null,
    /** Hora local en que partió el reloj de la fase actual. */
    val inicio: Long = 0,
    /** Si no es null, la sesión terminó y este es el motivo. */
    val fin: String? = null,
)

/** Todos los métodos se llaman desde un mismo hilo. */
interface Sesion {
    val estado: EstadoSesion
    fun responder(opcion: Int, ahora: Long)
    fun usar(c: Comodin, ahora: Long)
    fun listo(ahora: Long)
    fun salir()
}

private fun EstadoSesion.con(v: Vista, ahora: Long): EstadoSesion {
    val mismo = vista?.reloj == v.reloj && vista.partida == v.partida
    return copy(vista = v, inicio = if (mismo) inicio else ahora - v.transcurrido)
}

/** Celular que creó la partida: lleva las reglas y manda a cada uno lo que puede ver. */
class SesionAnfitrion(
    private val perfil: Perfil,
    private val banco: List<Pregunta>,
    private val propias: List<Pregunta>,
    private val misVistas: () -> Map<String, Long>,
    private val azar: Random = Random.Default,
    private val alCambiar: (EstadoSesion) -> Unit,
) : Sesion {
    override var estado = EstadoSesion(anfitrion = true)
        private set(v) { if (field != v) { field = v; alCambiar(v) } }

    private var enlace: Enlace? = null
    private var hola: Mensaje.Hola? = null
    private var partida: Partida? = null

    fun alRecibir(de: Enlace, m: Mensaje, ahora: Long) {
        if (estado.fin != null) return
        if (m is Mensaje.Hola) return saludar(de, m, ahora)
        if (de !== enlace) return
        when (m) {
            is Mensaje.Responder -> partida?.responder(1, m.turno, m.opcion, m.demora, ahora).siCambio(ahora)
            is Mensaje.Usar -> partida?.usar(1, m.turno, m.comodin, ahora).siCambio(ahora)
            is Mensaje.Listo -> partida?.listo(1, m.turno, ahora).siCambio(ahora)
            Mensaje.Adios -> seFue()
            else -> Unit
        }
    }

    private fun saludar(de: Enlace, m: Mensaje.Hola, ahora: Long) {
        val otro = estado.otro
        val motivo = when {
            m.version != VERSION_PROTOCOLO -> "Los dos celulares deben tener la misma versión de Dupla."
            otro != null && otro.id != m.perfil.id && (estado.conectado || partida != null) -> "Esa partida ya tiene dos jugadores."
            else -> null
        }
        if (motivo != null) {
            de.enviar(Mensaje.Rechazo(motivo))
            de.cerrar()
            return
        }
        // El mismo jugador puede volver por un enlace nuevo antes de notarse el corte del anterior.
        enlace?.takeIf { it !== de }?.cerrar()
        enlace = de
        hola = m.copy(propias = m.propias.map { it.copy(autor = m.perfil.id) })
        estado = estado.copy(
            otro = m.perfil, conectado = true,
            propiasPorJugador = minOf(propias.size, m.propias.size, Banco.MAX_PROPIAS),
        )
        enviarSala()
        partida?.let { it.pausar(ahora); it.reanudar(ahora); publicar(ahora) }
    }

    fun alCerrarse(de: Enlace, ahora: Long) {
        if (de !== enlace) return
        enlace = null
        partida?.pausar(ahora)
        if (estado.fin == null) {
            estado = if (partida == null) estado.copy(otro = null, conectado = false) else estado.copy(conectado = false)
        }
    }

    fun incluirPropias(si: Boolean) {
        estado = estado.copy(incluirPropias = si)
        enviarSala()
    }

    private fun enviarSala() {
        enlace?.enviar(Mensaje.Sala(perfil, estado.propiasPorJugador, estado.incluirPropias, partida != null))
    }

    /** Sirve tanto para la primera partida como para la revancha. */
    fun empezar(ahora: Long) {
        val h = hola ?: return
        if (!estado.conectado || partida.let { it != null && it.fase != Fase.FINAL }) return
        val vistas = (misVistas().keys + h.vistas.keys).associateWith {
            maxOf(misVistas()[it] ?: 0, h.vistas[it] ?: 0)
        }
        val con = estado.incluirPropias
        val plan = Banco.planear(
            banco,
            if (con) propias.map { it.copy(autor = perfil.id) } else emptyList(),
            if (con) h.propias else emptyList(),
            vistas, azar,
        )
        partida = Partida(UUID.randomUUID().toString(), listOf(perfil, h.perfil), plan, azar, ahora)
        publicar(ahora)
    }

    fun avanzar(ahora: Long) { partida?.avanzar(ahora).siCambio(ahora) }

    private fun Boolean?.siCambio(ahora: Long) { if (this == true) publicar(ahora) }

    private fun publicar(ahora: Long) {
        val p = partida ?: return
        enlace?.enviar(Mensaje.Estado(p.vista(1, ahora)))
        estado = estado.con(p.vista(0, ahora), ahora)
    }

    override fun responder(opcion: Int, ahora: Long) {
        val v = estado.vista ?: return
        partida?.responder(0, v.turno, opcion, ahora - estado.inicio, ahora).siCambio(ahora)
    }

    override fun usar(c: Comodin, ahora: Long) {
        partida?.usar(0, estado.vista?.turno ?: return, c, ahora).siCambio(ahora)
    }

    override fun listo(ahora: Long) {
        partida?.listo(0, estado.vista?.turno ?: return, ahora).siCambio(ahora)
    }

    private fun seFue() {
        val nombre = estado.otro?.nombre ?: "La otra persona"
        enlace?.cerrar()
        enlace = null
        if (partida == null) {
            estado = estado.copy(otro = null, conectado = false)
        } else {
            estado = estado.copy(conectado = false, fin = "$nombre salió de la partida.")
        }
    }

    override fun salir() {
        enlace?.enviar(Mensaje.Adios)
        enlace?.cerrar()
        enlace = null
    }
}

/** Celular que se unió: muestra lo que le manda el otro y devuelve lo que se toca. */
class SesionInvitado(
    private val perfil: Perfil,
    private val propias: List<Pregunta>,
    private val misVistas: () -> Map<String, Long>,
    private val alCambiar: (EstadoSesion) -> Unit,
) : Sesion {
    override var estado = EstadoSesion(anfitrion = false)
        private set(v) { if (field != v) { field = v; alCambiar(v) } }

    private var enlace: Enlace? = null

    fun alConectar(e: Enlace) {
        enlace = e
        e.enviar(Mensaje.Hola(VERSION_PROTOCOLO, perfil, propias, misVistas()))
    }

    fun alRecibir(de: Enlace, m: Mensaje, ahora: Long) {
        if (de !== enlace || estado.fin != null) return
        when (m) {
            // Si el otro celular reinició la app, la partida que mostrábamos ya no existe.
            is Mensaje.Sala -> estado = estado.copy(
                otro = m.perfil, conectado = true,
                propiasPorJugador = m.propiasPorJugador, incluirPropias = m.incluirPropias,
                vista = estado.vista.takeIf { m.jugando },
            )
            is Mensaje.Estado -> estado = estado.con(m.vista, ahora)
            is Mensaje.Rechazo -> terminar(m.motivo)
            Mensaje.Adios -> terminar("${estado.otro?.nombre ?: "La otra persona"} salió de la partida.")
            else -> Unit
        }
    }

    private fun terminar(motivo: String) {
        enlace?.cerrar()
        enlace = null
        estado = estado.copy(conectado = false, fin = motivo)
    }

    fun alCerrarse(de: Enlace) {
        if (de !== enlace) return
        enlace = null
        estado = estado.copy(conectado = false)
    }

    private fun mandar(m: Mensaje) { if (estado.conectado) enlace?.enviar(m) }

    override fun responder(opcion: Int, ahora: Long) {
        mandar(Mensaje.Responder(estado.vista?.turno ?: return, opcion, ahora - estado.inicio))
    }

    override fun usar(c: Comodin, ahora: Long) {
        mandar(Mensaje.Usar(estado.vista?.turno ?: return, c))
    }

    override fun listo(ahora: Long) {
        mandar(Mensaje.Listo(estado.vista?.turno ?: return))
    }

    override fun salir() {
        enlace?.enviar(Mensaje.Adios)
        enlace?.cerrar()
        enlace = null
    }
}
