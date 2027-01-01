package com.dupla.app.red

import java.io.Closeable
import java.io.DataInputStream
import java.io.DataOutputStream
import java.io.InputStream
import java.io.OutputStream
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.concurrent.thread

interface Enlace {
    fun enviar(m: Mensaje)
    /** Cierra después de despachar lo que ya estaba en cola. */
    fun cerrar()
}

/**
 * Conversa por un par de flujos de bytes, sin saber que detrás hay Bluetooth.
 * Cada mensaje viaja como su largo (4 bytes) seguido del JSON.
 * [alRecibir] y [alCerrar] se llaman desde hilos propios; [alCerrar], una sola vez.
 */
class EnlaceFlujo(
    private val entrada: InputStream,
    private val salida: OutputStream,
    private val conexion: Closeable,
    private val silencioMaximo: Long = 7_000,
    private val cadaLatido: Long = 1_500,
) : Enlace {
    private val cola = LinkedBlockingQueue<Mensaje>()
    private val terminado = AtomicBoolean()
    @Volatile private var cerrando = false
    @Volatile private var ultimo = System.nanoTime()
    private lateinit var alCerrar: () -> Unit

    fun iniciar(alRecibir: (Mensaje) -> Unit, alCerrar: () -> Unit) {
        this.alCerrar = alCerrar
        ultimo = System.nanoTime()
        thread(name = "dupla-lee", isDaemon = true) {
            try {
                val d = DataInputStream(entrada.buffered())
                while (true) {
                    val n = d.readInt()
                    require(n in 1..MAXIMO)
                    val m = decodificar(ByteArray(n).also(d::readFully))
                    ultimo = System.nanoTime()
                    if (m != Mensaje.Latido) alRecibir(m)
                }
            } catch (_: Exception) {
            } finally { terminar() }
        }
        thread(name = "dupla-escribe", isDaemon = true) {
            try {
                val d = DataOutputStream(salida.buffered())
                while (!terminado.get()) {
                    val m = if (cerrando) cola.poll() ?: break else cola.poll(cadaLatido, TimeUnit.MILLISECONDS)
                    if ((System.nanoTime() - ultimo) / 1_000_000 > silencioMaximo) break
                    val b = (m ?: Mensaje.Latido).codificar()
                    d.writeInt(b.size)
                    d.write(b)
                    d.flush()
                }
                // Cerrar un socket Bluetooth puede botar lo que aún no sale por la radio.
                if (cerrando) Thread.sleep(300)
            } catch (_: Exception) {
            } finally { terminar() }
        }
    }

    override fun enviar(m: Mensaje) { cola.offer(m) }

    override fun cerrar() {
        cerrando = true
        cola.offer(Mensaje.Latido)
    }

    private fun terminar() {
        if (!terminado.compareAndSet(false, true)) return
        runCatching { conexion.close() }
        alCerrar()
    }

    private companion object { const val MAXIMO = 4_000_000 }
}
