package com.dupla.app

import android.Manifest
import android.bluetooth.BluetoothAdapter
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.dupla.app.ui.AccionesJuego
import com.dupla.app.ui.Confirmar
import com.dupla.app.ui.PantallaCrear
import com.dupla.app.ui.PantallaHistorial
import com.dupla.app.ui.PantallaInicio
import com.dupla.app.ui.PantallaJuego
import com.dupla.app.ui.PantallaPerfil
import com.dupla.app.ui.PantallaPropias
import com.dupla.app.ui.PantallaUnirse
import com.dupla.app.ui.Tema

class MainActivity : ComponentActivity() {
    private val modelo: ModeloApp by viewModels()
    private var pendiente: (() -> Unit)? = null
    private var faltaPermiso by mutableStateOf(false)

    private val permisos = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { r ->
        if (r.values.all { it }) asegurarEncendido() else faltaPermiso = true
    }
    private val encender = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {
        if (modelo.red.encendido) pendiente?.invoke()
        else modelo.error("Enciende el Bluetooth para jugar.")
    }
    private val visible = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {
        // Sin visibilidad igual se puede entrar desde un celular ya vinculado, así que se sigue.
        modelo.crear()
    }
    private val visibleOtraVez = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {}

    private val pedirVisible
        get() = Intent(BluetoothAdapter.ACTION_REQUEST_DISCOVERABLE)
            .putExtra(BluetoothAdapter.EXTRA_DISCOVERABLE_DURATION, 300)

    private fun conBluetooth(hacer: () -> Unit) {
        if (!modelo.red.existe) return modelo.error("Este celular no tiene Bluetooth.")
        pendiente = hacer
        val faltan = PERMISOS.filter { checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED }
        if (faltan.isEmpty()) asegurarEncendido() else permisos.launch(faltan.toTypedArray())
    }

    private fun asegurarEncendido() {
        if (modelo.red.encendido) pendiente?.invoke()
        else encender.launch(Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE))
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            Tema {
                val e by modelo.estado.collectAsStateWithLifecycle()
                val inicio = { modelo.ir(Pantalla.INICIO) }

                val despierta = e.pantalla in setOf(Pantalla.CREAR, Pantalla.UNIRSE, Pantalla.JUEGO)
                LaunchedEffect(despierta) {
                    if (despierta) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                    else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }

                when (e.pantalla) {
                    Pantalla.PERFIL -> {
                        val volver = inicio.takeIf { e.datos.perfil.nombre.isNotBlank() }
                        BackHandler(volver != null) { inicio() }
                        PantallaPerfil(e.datos, volver, modelo::guardarPerfil)
                    }
                    Pantalla.INICIO -> PantallaInicio(
                        e,
                        alCrear = { conBluetooth { visible.launch(pedirVisible) } },
                        alUnirse = { conBluetooth(modelo::buscar) },
                        alHistorial = { modelo.ir(Pantalla.HISTORIAL) },
                        alPropias = { modelo.ir(Pantalla.PROPIAS) },
                        alPerfil = { modelo.ir(Pantalla.PERFIL) },
                    )
                    Pantalla.CREAR -> {
                        BackHandler(onBack = modelo::salir)
                        PantallaCrear(e, { visibleOtraVez.launch(pedirVisible) }, modelo::salir)
                    }
                    Pantalla.UNIRSE -> {
                        BackHandler(onBack = modelo::salir)
                        PantallaUnirse(e, modelo::unirse, modelo::salir)
                    }
                    Pantalla.JUEGO -> e.sesion?.let {
                        PantallaJuego(
                            it, e.datos.perfil,
                            AccionesJuego(modelo::responder, modelo::usar, modelo::listo, modelo::empezar, modelo::incluirPropias, modelo::salir),
                        )
                    }
                    Pantalla.HISTORIAL -> { BackHandler(onBack = inicio); PantallaHistorial(e.datos, inicio) }
                    Pantalla.PROPIAS -> {
                        BackHandler(onBack = inicio)
                        PantallaPropias(e.datos, modelo::guardarPropia, modelo::borrarPropia, inicio)
                    }
                }

                if (faltaPermiso) Confirmar(
                    "Falta un permiso", "Dupla necesita «Dispositivos cercanos» para conectar los dos celulares. Puedes activarlo en los ajustes de la app.",
                    "Abrir ajustes",
                    {
                        faltaPermiso = false
                        startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", packageName, null)))
                    },
                ) { faltaPermiso = false }
            }
        }
    }

    private companion object {
        val PERMISOS = listOf(
            Manifest.permission.BLUETOOTH_CONNECT,
            Manifest.permission.BLUETOOTH_SCAN,
            Manifest.permission.BLUETOOTH_ADVERTISE,
        )
    }
}
