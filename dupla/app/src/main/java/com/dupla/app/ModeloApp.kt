package com.dupla.app

import android.app.Application
import android.bluetooth.BluetoothSocket
import android.os.SystemClock
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.dupla.app.datos.Almacen
import com.dupla.app.datos.Datos
import com.dupla.app.juego.Banco
import com.dupla.app.juego.Comodin
import com.dupla.app.juego.Fase
import com.dupla.app.juego.Pregunta
import com.dupla.app.red.Cercano
import com.dupla.app.red.Enlace
import com.dupla.app.red.EnlaceFlujo
import com.dupla.app.red.EstadoSesion
import com.dupla.app.red.Mensaje
import com.dupla.app.red.RedBluetooth
import com.dupla.app.red.Sesion
import com.dupla.app.red.SesionAnfitrion
import com.dupla.app.red.SesionInvitado
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.io.IOException

enum class Pantalla { PERFIL, INICIO, CREAR, UNIRSE, JUEGO, HISTORIAL, PROPIAS }

data class EstadoApp(
    val pantalla: Pantalla,
    val datos: Datos,
    val sesion: EstadoSesion? = null,
    val miNombreBluetooth: String? = null,
    val cercanos: List<Cercano> = emptyList(),
    val conectandoA: String? = null,
    val error: String? = null,
)

class ModeloApp(app: Application) : AndroidViewModel(app) {
    private val almacen = Almacen(File(app.filesDir, "dupla.json"))
    private val banco by lazy { Banco.leer(app.assets.open("preguntas.txt").bufferedReader().readText()) }
    val red = RedBluetooth(app)

    private val _estado = MutableStateFlow(
        EstadoApp(if (almacen.datos.perfil.nombre.isBlank()) Pantalla.PERFIL else Pantalla.INICIO, almacen.datos),
    )
    val estado: StateFlow<EstadoApp> = _estado

    private var sesion: Sesion? = null
    private var trabajo: Job? = null
    private var busqueda: Job? = null

    private fun ahora() = SystemClock.elapsedRealtime()

    fun ir(p: Pantalla) = _estado.update { it.copy(pantalla = p, error = null) }
    fun error(texto: String?) = _estado.update { it.copy(error = texto) }

    // --- Datos locales ---

    private fun refrescar() = _estado.update { it.copy(datos = almacen.datos) }
    fun guardarPerfil(nombre: String, color: Int) { almacen.perfil(nombre, color); refrescar(); ir(Pantalla.INICIO) }
    fun guardarPropia(p: Pregunta) { almacen.guardarPropia(p); refrescar() }
    fun borrarPropia(id: String) { almacen.borrarPropia(id); refrescar() }

    // --- Crear partida ---

    fun crear() {
        cerrarSesion()
        val d = almacen.datos
        val s = SesionAnfitrion(d.perfil, banco, d.propias, { almacen.datos.vistas }, alCambiar = ::publicar)
        try {
            red.esperar { socket ->
                // Llega desde un hilo de Bluetooth; las reglas corren siempre en el principal.
                viewModelScope.launch {
                    if (sesion !== s) { runCatching { socket.close() }; return@launch }
                    abrir(socket, { e, m -> s.alRecibir(e, m, ahora()) }, { s.alCerrarse(it, ahora()) })
                }
            }
        } catch (_: Exception) {
            return error("No se pudo usar el Bluetooth. Apágalo, enciéndelo y prueba otra vez.")
        }
        sesion = s
        _estado.update { it.copy(pantalla = Pantalla.CREAR, sesion = s.estado, miNombreBluetooth = red.nombre, error = null) }
        trabajo = viewModelScope.launch {
            while (isActive) { s.avanzar(ahora()); delay(50) }
        }
    }

    // --- Unirse ---

    fun buscar() {
        cerrarSesion()
        _estado.update { it.copy(pantalla = Pantalla.UNIRSE, cercanos = emptyList(), error = null) }
        seguirBuscando()
    }

    private fun seguirBuscando() {
        busqueda?.cancel()
        busqueda = viewModelScope.launch {
            runCatching { red.buscar().collect { l -> _estado.update { it.copy(cercanos = l) } } }
        }
    }

    fun unirse(c: Cercano) {
        busqueda?.cancel()
        trabajo?.cancel()
        val d = almacen.datos
        val s = SesionInvitado(d.perfil, d.propias, { almacen.datos.vistas }, ::publicar)
        sesion = s
        _estado.update { it.copy(conectandoA = c.nombre, error = null) }
        trabajo = viewModelScope.launch {
            var fallos = 0
            var entro = false
            while (isActive && s.estado.fin == null) {
                val socket = withContext(Dispatchers.IO) {
                    try {
                        // Conectar no se puede interrumpir: si se canceló mientras tanto, se cierra lo abierto.
                        red.conectar(c.direccion).let { if (isActive) it else { it.close(); null } }
                    } catch (_: IOException) { null } catch (_: SecurityException) { null }
                }
                if (sesion !== s) { runCatching { socket?.close() }; return@launch }
                if (socket != null) {
                    fallos = 0
                    var vivo = true
                    val e = abrir(socket, { e, m -> s.alRecibir(e, m, ahora()) }, { s.alCerrarse(it); vivo = false })
                    s.alConectar(e)
                    while (vivo && s.estado.fin == null) {
                        if (s.estado.otro != null) entro = true
                        delay(150)
                    }
                } else if (!entro && ++fallos >= 3) {
                    // Antes de entrar se avisa; con la partida en curso se insiste hasta que alguien salga.
                    sesion = null
                    _estado.update {
                        it.copy(
                            conectandoA = null, sesion = null,
                            error = "No se pudo conectar con ${c.nombre}. Revisa que tenga abierta la pantalla «Crear partida».",
                        )
                    }
                    seguirBuscando()
                    return@launch
                }
                delay(1_000)
            }
            if (s.estado.otro == null && sesion === s) { // Rechazado: vuelve a la lista con el motivo a la vista.
                sesion = null
                seguirBuscando()
            }
        }
    }

    private fun abrir(s: BluetoothSocket, alRecibir: (Enlace, Mensaje) -> Unit, alCerrar: (Enlace) -> Unit): Enlace {
        val e = EnlaceFlujo(s.inputStream, s.outputStream, s)
        e.iniciar(
            { m -> viewModelScope.launch { alRecibir(e, m) } },
            { viewModelScope.launch { alCerrar(e) } },
        )
        return e
    }

    // --- En partida ---

    private fun publicar(s: EstadoSesion) {
        val v = s.vista
        if (v != null && s.otro != null) {
            val hoy = System.currentTimeMillis()
            if (v.fase == Fase.RESULTADO && _estado.value.sesion?.vista?.let { it.turno == v.turno && it.fase == v.fase } != true) {
                almacen.marcarVista(v.preguntaId, hoy)
            }
            if (v.fase == Fase.FINAL) almacen.registrar(v, s.otro, hoy)
        }
        _estado.update {
            val dentro = s.otro != null && (s.conectado || v != null)
            it.copy(
                sesion = s, datos = almacen.datos,
                conectandoA = if (dentro || s.fin != null) null else it.conectandoA,
                pantalla = when {
                    s.fin != null && s.otro == null -> Pantalla.UNIRSE
                    dentro || s.fin != null -> Pantalla.JUEGO
                    s.anfitrion -> Pantalla.CREAR
                    else -> it.pantalla
                },
                error = if (s.fin != null && s.otro == null) s.fin else it.error,
            )
        }
    }

    fun incluirPropias(si: Boolean) { (sesion as? SesionAnfitrion)?.incluirPropias(si) }
    fun empezar() { (sesion as? SesionAnfitrion)?.empezar(ahora()) }
    fun responder(i: Int) { sesion?.responder(i, ahora()) }
    fun usar(c: Comodin) { sesion?.usar(c, ahora()) }
    fun listo() { sesion?.listo(ahora()) }

    fun salir() {
        cerrarSesion()
        ir(Pantalla.INICIO)
    }

    private fun cerrarSesion() {
        trabajo?.cancel()
        busqueda?.cancel()
        sesion?.salir()
        sesion = null
        red.dejarDeEsperar()
        _estado.update { it.copy(sesion = null, conectandoA = null, cercanos = emptyList()) }
    }

    override fun onCleared() = cerrarSesion()
}
