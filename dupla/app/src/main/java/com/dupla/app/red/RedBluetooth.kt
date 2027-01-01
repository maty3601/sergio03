package com.dupla.app.red

import android.annotation.SuppressLint
import android.bluetooth.BluetoothClass
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothServerSocket
import android.bluetooth.BluetoothSocket
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import androidx.core.content.ContextCompat
import androidx.core.content.IntentCompat
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import java.io.IOException
import java.util.UUID
import kotlin.concurrent.thread

data class Cercano(val direccion: String, val nombre: String, val vinculado: Boolean, val telefono: Boolean)

/** Bluetooth clásico (RFCOMM). Los permisos se piden en la pantalla antes de usar esta clase. */
@SuppressLint("MissingPermission")
class RedBluetooth(private val contexto: Context) {
    private val adaptador = contexto.getSystemService(BluetoothManager::class.java)?.adapter

    val existe get() = adaptador != null
    val encendido get() = adaptador?.isEnabled == true
    val nombre: String? get() = runCatching { adaptador?.name }.getOrNull()

    private val servidores = mutableListOf<BluetoothServerSocket>()

    /**
     * Espera conexiones hasta [dejarDeEsperar]; sigue abierto durante la partida para las reconexiones.
     * Abre dos servicios: sin vinculación previa y con ella, por si algún celular rechaza la primera.
     */
    @Synchronized
    fun esperar(alLlegar: (BluetoothSocket) -> Unit) {
        dejarDeEsperar()
        val a = adaptador ?: throw IOException("sin Bluetooth")
        servidores += a.listenUsingInsecureRfcommWithServiceRecord("Dupla", LIBRE)
        runCatching { servidores += a.listenUsingRfcommWithServiceRecord("Dupla", VINCULADA) }
        servidores.forEach { s ->
            thread(name = "dupla-espera", isDaemon = true) {
                try {
                    while (true) alLlegar(s.accept())
                } catch (_: IOException) { // Se cerró el servidor o se apagó el Bluetooth.
                }
            }
        }
    }

    @Synchronized
    fun dejarDeEsperar() {
        servidores.forEach { runCatching { it.close() } }
        servidores.clear()
    }

    /** Bloquea hasta conectar o fallar. */
    @Throws(IOException::class)
    fun conectar(direccion: String): BluetoothSocket {
        val a = adaptador ?: throw IOException("sin Bluetooth")
        a.cancelDiscovery() // Buscar mientras se conecta hace fallar la conexión.
        val d = a.getRemoteDevice(direccion)
        return try {
            abrir(d.createInsecureRfcommSocketToServiceRecord(LIBRE))
        } catch (_: IOException) {
            abrir(d.createRfcommSocketToServiceRecord(VINCULADA))
        }
    }

    private fun abrir(s: BluetoothSocket): BluetoothSocket = try {
        s.connect()
        s
    } catch (e: IOException) {
        runCatching { s.close() }
        throw e
    }

    /** Lista de celulares cercanos, que crece a medida que aparecen. Busca mientras alguien escuche. */
    fun buscar(): Flow<List<Cercano>> = callbackFlow {
        val a = adaptador ?: run { close(); return@callbackFlow }
        val vistos = linkedMapOf<String, Cercano>()
        fun agregar(d: BluetoothDevice, nombre: String?) {
            val clase = d.bluetoothClass?.majorDeviceClass
            // Audífonos, relojes y parlantes solo estorban en la lista.
            if (clase != null && clase !in POSIBLES) return
            val n = nombre ?: d.name ?: vistos[d.address]?.nombre ?: return
            vistos[d.address] = Cercano(
                d.address, n, d.bondState == BluetoothDevice.BOND_BONDED, clase == BluetoothClass.Device.Major.PHONE,
            )
            trySend(vistos.values.sortedWith(compareBy({ !it.telefono }, { !it.vinculado }, { it.nombre.lowercase() })))
        }
        a.bondedDevices.orEmpty().forEach { agregar(it, null) }
        val receptor = object : BroadcastReceiver() {
            override fun onReceive(c: Context, i: Intent) {
                if (i.action == android.bluetooth.BluetoothAdapter.ACTION_DISCOVERY_FINISHED) {
                    a.startDiscovery()
                    return
                }
                val d = IntentCompat.getParcelableExtra(i, BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)
                if (d != null) agregar(d, i.getStringExtra(BluetoothDevice.EXTRA_NAME))
            }
        }
        val filtro = IntentFilter(BluetoothDevice.ACTION_FOUND).apply {
            addAction(BluetoothDevice.ACTION_NAME_CHANGED)
            addAction(android.bluetooth.BluetoothAdapter.ACTION_DISCOVERY_FINISHED)
        }
        // Bluetooth no corre como el sistema sino como otra app, así que el receptor va exportado.
        ContextCompat.registerReceiver(contexto, receptor, filtro, ContextCompat.RECEIVER_EXPORTED)
        a.startDiscovery()
        awaitClose {
            contexto.unregisterReceiver(receptor)
            a.cancelDiscovery()
        }
    }

    private companion object {
        val LIBRE: UUID = UUID.fromString("6f1d0c52-7a0e-4f3b-9a55-2c1be0a7d101")
        val VINCULADA: UUID = UUID.fromString("6f1d0c52-7a0e-4f3b-9a55-2c1be0a7d102")
        val POSIBLES = setOf(
            BluetoothClass.Device.Major.PHONE, BluetoothClass.Device.Major.COMPUTER,
            BluetoothClass.Device.Major.UNCATEGORIZED, BluetoothClass.Device.Major.MISC,
        )
    }
}
