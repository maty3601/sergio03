package com.dupla.app.ui

import android.os.SystemClock
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameMillis
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.dupla.app.juego.Comodin
import com.dupla.app.juego.Detalle
import com.dupla.app.juego.Fase
import com.dupla.app.juego.Perfil
import com.dupla.app.juego.Vista
import com.dupla.app.red.EstadoSesion
import kotlin.math.ceil

class AccionesJuego(
    val responder: (Int) -> Unit = {},
    val usar: (Comodin) -> Unit = {},
    val listo: () -> Unit = {},
    val empezar: () -> Unit = {},
    val incluirPropias: (Boolean) -> Unit = {},
    val salir: () -> Unit = {},
)

private val letras @Composable get() = MaterialTheme.typography
private val colores @Composable get() = MaterialTheme.colorScheme

fun nombreComodin(c: Comodin) = when (c) {
    Comodin.MITAD -> "50/50"
    Comodin.CAMBIAR -> "Cambiar"
    Comodin.ESPIAR -> "Espiar"
}

@Composable
fun PantallaJuego(s: EstadoSesion, yo: Perfil, a: AccionesJuego, reloj: () -> Long = SystemClock::elapsedRealtime) {
    val otro = s.otro ?: return
    val v = s.vista
    var confirmando by remember { mutableStateOf(false) }
    val enCurso = s.fin == null && v != null && v.fase != Fase.FINAL
    val pedirSalir = { if (enCurso) confirmando = true else a.salir() }
    androidx.activity.compose.BackHandler(onBack = pedirSalir)

    val cm = colorJugador(yo.color)
    val co = colorOtro(yo.color, otro.color)
    Box(Modifier.fillMaxSize().background(colores.background).safeDrawingPadding()) {
        when {
            s.fin != null && v?.fase != Fase.FINAL -> Interrupcion(s.fin, null, a.salir)
            // El resultado final se queda en pantalla aunque la otra persona ya se haya ido.
            v?.fase == Fase.FINAL -> Final(s, v, yo, otro, cm, co, a)
            !s.conectado -> Interrupcion(
                "Se cortó la conexión con ${otro.nombre}",
                if (v != null) "La partida está en pausa. Acerquen los celulares y dejen Dupla abierta en los dos: seguirá sola." else "Intentando conectar otra vez.",
                pedirSalir,
            )
            v == null -> Sala(s, yo, otro, cm, co, a)
            v.fase == Fase.CUENTA -> Cuenta(s, v, yo, otro, cm, co, reloj)
            else -> Ronda(s, v, yo, otro, cm, co, a, reloj, pedirSalir)
        }
    }
    if (confirmando && enCurso) {
        Confirmar(
            "¿Salir de la partida?", "Se termina para los dos y no queda en el historial.", "Salir",
            { confirmando = false; a.salir() },
        ) { confirmando = false }
    }
}

@Composable
private fun Interrupcion(titulo: String, detalle: String?, alSalir: () -> Unit) {
    Column(Modifier.fillMaxSize().padding(24.dp)) {
        Column(Modifier.weight(1f).fillMaxWidth(), Arrangement.Center) {
            Text(titulo, style = letras.headlineMedium, color = colores.onBackground)
            if (detalle != null) {
                Spacer(Modifier.size(12.dp))
                Text(detalle, style = letras.bodyLarge, color = colores.onSurfaceVariant)
                Spacer(Modifier.size(24.dp))
                LinearProgressIndicator(Modifier.fillMaxWidth(), color = colores.onBackground, trackColor = colores.surfaceContainerHighest)
            }
        }
        Secundario(if (detalle == null) "Volver al inicio" else "Salir", alTocar = alSalir)
    }
}

@Composable
private fun Sala(s: EstadoSesion, yo: Perfil, otro: Perfil, cm: Color, co: Color, a: AccionesJuego) {
    Column(Modifier.fillMaxSize().padding(24.dp)) {
        Column(Modifier.weight(1f).fillMaxWidth(), Arrangement.Center) {
            Marca(cm, co, 84.dp)
            Spacer(Modifier.size(24.dp))
            Text("${yo.nombre} y ${otro.nombre}", style = letras.headlineMedium, color = colores.onBackground)
            Spacer(Modifier.size(6.dp))
            Text("20 preguntas, 15 segundos cada una.", style = letras.bodyLarge, color = colores.onSurfaceVariant)
        }
        val n = s.propiasPorJugador
        if (n == 0) {
            Text(
                "Para incluir preguntas de ustedes, cada uno debe escribir al menos una en «Mis preguntas».",
                style = letras.bodyMedium, color = colores.onSurfaceVariant,
            )
        } else {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f).padding(end = 16.dp)) {
                    Text("Incluir nuestras preguntas", style = letras.titleMedium, color = colores.onBackground)
                    Text("$n de cada uno", style = letras.bodyMedium, color = colores.onSurfaceVariant)
                }
                Switch(
                    s.incluirPropias, a.incluirPropias, enabled = s.anfitrion,
                    colors = SwitchDefaults.colors(checkedTrackColor = cm, checkedThumbColor = Color.White, disabledCheckedTrackColor = cm.copy(alpha = .4f)),
                )
            }
        }
        Spacer(Modifier.size(20.dp))
        if (s.anfitrion) {
            Principal("Empezar", alTocar = a.empezar)
        } else {
            Text(
                "${otro.nombre} inicia la partida.", Modifier.fillMaxWidth().padding(vertical = 18.dp),
                style = letras.labelLarge, color = colores.onSurfaceVariant, textAlign = TextAlign.Center,
            )
        }
    }
}

/** Milisegundos que quedan en la fase, actualizados en cada cuadro. */
@Composable
private fun restante(s: EstadoSesion, v: Vista, reloj: () -> Long): Long {
    var ahora by remember(v.reloj) { mutableLongStateOf(reloj()) }
    LaunchedEffect(v.reloj, s.inicio) {
        while (ahora - s.inicio < v.duracion) withFrameMillis { ahora = reloj() }
    }
    return (v.duracion - (ahora - s.inicio)).coerceIn(0, v.duracion)
}

@Composable
private fun Cuenta(s: EstadoSesion, v: Vista, yo: Perfil, otro: Perfil, cm: Color, co: Color, reloj: () -> Long) {
    val queda = restante(s, v, reloj)
    Column(Modifier.fillMaxSize().padding(24.dp), Arrangement.Center, Alignment.CenterHorizontally) {
        Marca(cm, co, 120.dp)
        Spacer(Modifier.size(32.dp))
        Text("${ceil(queda / 1000.0).toInt().coerceAtLeast(1)}", style = letras.displayLarge, color = colores.onBackground)
        Text("${yo.nombre} contra ${otro.nombre}", style = letras.bodyLarge, color = colores.onSurfaceVariant)
    }
}

@Composable
private fun Ronda(
    s: EstadoSesion, v: Vista, yo: Perfil, otro: Perfil, cm: Color, co: Color,
    a: AccionesJuego, reloj: () -> Long, alSalir: () -> Unit,
) {
    val queda = restante(s, v, reloj)
    val vibrar = LocalHapticFeedback.current
    val revelada = v.fase == Fase.RESULTADO
    val responder = { i: Int -> vibrar.performHapticFeedback(HapticFeedbackType.LongPress); a.responder(i) }

    Column(Modifier.fillMaxSize().padding(horizontal = 20.dp)) {
        Marcadores(v, yo, otro, cm, co, alSalir)
        Tiempo(if (revelada) 0f else queda / v.duracion.toFloat(), cm, co)
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) {
            Spacer(Modifier.size(18.dp))
            Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween) {
                val tema = when {
                    !v.propia -> v.tema
                    v.soyAutor -> "Escrita por ti"
                    else -> "Escrita por ${otro.nombre}"
                }
                Text(tema, style = letras.labelMedium, color = colores.onSurfaceVariant)
                if (!revelada) Text("${ceil(queda / 1000.0).toInt()} s", style = letras.labelMedium, color = colores.onSurfaceVariant)
            }
            Spacer(Modifier.size(8.dp))
            Text(v.texto, style = letras.headlineSmall, color = colores.onBackground)
            Spacer(Modifier.size(22.dp))
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                v.opciones.forEachIndexed { i, o ->
                    Opcion(
                        o, i, v, yo, otro, cm, co,
                        activa = !revelada && !v.soyAutor && v.miRespuesta == null && i !in v.eliminadas && queda > 0,
                    ) { responder(i) }
                }
            }
            Spacer(Modifier.size(14.dp))
            val estado = when {
                revelada -> null
                v.soyAutor -> "Ahora responde ${otro.nombre}."
                v.aviso != null && v.miRespuesta == null && !v.otroRespondio -> v.aviso
                v.miRespuesta != null && v.otroRespondio -> null
                v.miRespuesta != null && !v.propia -> "Esperando a ${otro.nombre}."
                v.otroRespondio -> "${otro.nombre} ya respondió."
                else -> null
            }
            Text(estado.orEmpty(), style = letras.bodyMedium, color = colores.onSurfaceVariant)
            Spacer(Modifier.size(8.dp))
        }
        if (revelada) Resultado(v, otro, co, a) else if (!v.soyAutor) Comodines(v, cm, queda > 0, a)
        Spacer(Modifier.size(16.dp))
    }
}

@Composable
private fun Marcadores(v: Vista, yo: Perfil, otro: Perfil, cm: Color, co: Color, alSalir: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(vertical = 14.dp), verticalAlignment = Alignment.CenterVertically) {
        Row(Modifier.weight(1f), Arrangement.spacedBy(10.dp), Alignment.CenterVertically) {
            Ficha(yo.nombre, cm)
            Column {
                Text("${v.yo.puntos}", style = letras.titleLarge, color = colores.onBackground)
                Racha(yo.nombre, v.yo.racha)
            }
        }
        Column(
            Modifier.clip(RoundedCornerShape(12.dp)).clickable(onClickLabel = "Salir de la partida", onClick = alSalir)
                .heightIn(min = 48.dp).padding(horizontal = 8.dp),
            Arrangement.Center, Alignment.CenterHorizontally,
        ) {
            Text("${v.numero} de ${v.total}", style = letras.labelMedium, color = colores.onBackground)
            Text("Salir", style = letras.labelSmall, color = colores.onSurfaceVariant)
        }
        Row(Modifier.weight(1f), Arrangement.spacedBy(10.dp, Alignment.End), Alignment.CenterVertically) {
            Column(horizontalAlignment = Alignment.End) {
                Text("${v.otro.puntos}", style = letras.titleLarge, color = colores.onBackground)
                Racha(otro.nombre, v.otro.racha)
            }
            Ficha(otro.nombre, co)
        }
    }
}

@Composable
private fun Racha(nombre: String, racha: Int) = Text(
    if (racha >= 2) "Racha de $racha" else nombre, style = letras.labelSmall, color = colores.onSurfaceVariant,
    maxLines = 1, overflow = TextOverflow.Ellipsis,
)

/** El tiempo se acaba hacia el centro: cada mitad lleva el color de un jugador. */
@Composable
private fun Tiempo(f: Float, cm: Color, co: Color) {
    val fondo = colores.surfaceContainerHighest
    Canvas(Modifier.fillMaxWidth().height(6.dp).semantics { contentDescription = "Tiempo restante" }) {
        val r = CornerRadius(size.height / 2)
        drawRoundRect(fondo, cornerRadius = r)
        val largo = size.width / 2 * f
        if (largo > 0) {
            drawRoundRect(cm, Offset(size.width / 2 - largo, 0f), Size(largo, size.height), r)
            drawRoundRect(co, Offset(size.width / 2, 0f), Size(largo, size.height), r)
        }
    }
}

@Composable
private fun Opcion(
    texto: String, i: Int, v: Vista, yo: Perfil, otro: Perfil, cm: Color, co: Color, activa: Boolean, alTocar: () -> Unit,
) {
    val revelada = v.fase == Fase.RESULTADO
    val mia = v.miRespuesta == i
    val suya = if (revelada) v.otroDetalle?.opcion == i else v.espiada == i
    val buena = v.correcta == i
    val eliminada = i in v.eliminadas && !buena
    val forma = RoundedCornerShape(18.dp)
    val (fondo, borde) = when {
        buena -> colores.tertiary.copy(alpha = .14f) to colores.tertiary
        revelada && mia -> colores.error.copy(alpha = .10f) to colores.error
        mia -> cm.copy(alpha = .14f) to cm
        else -> colores.surface to colores.outlineVariant
    }
    val apagada = eliminada || (revelada && !buena && !mia && !suya)
    Row(
        Modifier.fillMaxWidth().alpha(if (apagada) .45f else 1f).clip(forma).background(fondo)
            .border(if (buena || mia) 2.dp else 1.dp, borde, forma)
            .clickable(activa, role = Role.Button, onClick = alTocar)
            .heightIn(min = 62.dp).padding(horizontal = 18.dp, vertical = 12.dp),
        Arrangement.spacedBy(8.dp), Alignment.CenterVertically,
    ) {
        Text(
            texto, Modifier.weight(1f), style = letras.titleMedium, color = colores.onSurface,
            textDecoration = if (eliminada) TextDecoration.LineThrough else null,
        )
        if (mia) Ficha(yo.nombre, cm, 26.dp)
        if (suya) Ficha(otro.nombre, co, 26.dp)
        // No basta con el color: la marca distingue acierto y error a simple vista.
        if (buena) Text("✓", color = colores.tertiary, style = letras.titleLarge, fontWeight = FontWeight.Bold)
        else if (revelada && mia) Text("✕", color = colores.error, style = letras.titleLarge, fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun Comodines(v: Vista, cm: Color, hayTiempo: Boolean, a: AccionesJuego) {
    Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(10.dp)) {
        Comodin.entries.forEach { c ->
            val activo = c in v.disponibles && hayTiempo
            val usado = v.comodinUsado == c
            val forma = RoundedCornerShape(16.dp)
            Column(
                Modifier.weight(1f).alpha(if (activo || usado) 1f else .45f).clip(forma)
                    .border(if (usado) 2.dp else 1.dp, if (usado) cm else colores.outline, forma)
                    .clickable(activo, role = Role.Button) { a.usar(c) }
                    .heightIn(min = 60.dp).padding(vertical = 8.dp),
                Arrangement.Center, Alignment.CenterHorizontally,
            ) {
                Text(nombreComodin(c), style = letras.labelLarge, color = colores.onBackground)
                val n = v.comodines[c] ?: 0
                Text(
                    if (usado) "En uso" else if (n == 1) "Queda 1" else "Quedan $n",
                    style = letras.labelSmall, color = colores.onSurfaceVariant,
                )
            }
        }
    }
}

@Composable
private fun Resultado(v: Vista, otro: Perfil, co: Color, a: AccionesJuego) {
    Column(Modifier.fillMaxWidth()) {
        v.miDetalle?.let { d ->
            Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        when { d.acierto -> "+${d.total} puntos"; d.opcion == null -> "Se acabó el tiempo"; else -> "Esta vez no" },
                        style = letras.titleLarge, color = colores.onBackground,
                    )
                    if (d.acierto) Text(desglose(d), style = letras.bodyMedium, color = colores.onSurfaceVariant)
                    d.comodinGanado?.let {
                        Text("Racha de ${v.yo.racha}: ganaste un comodín «${nombreComodin(it)}»", style = letras.bodyMedium, color = colores.onBackground)
                    }
                }
            }
            Spacer(Modifier.size(4.dp))
        }
        v.otroDetalle?.let { d ->
            Text(
                when {
                    d.acierto -> "${otro.nombre}: +${d.total}"
                    d.opcion == null -> "${otro.nombre} no alcanzó a responder"
                    else -> "${otro.nombre} falló"
                },
                style = letras.bodyMedium, color = colores.onSurfaceVariant,
            )
        }
        Spacer(Modifier.size(14.dp))
        Principal(
            if (v.listo) "Esperando a ${otro.nombre}" else if (v.numero == v.total) "Ver resultado" else "Siguiente",
            activo = !v.listo, alTocar = a.listo,
        )
    }
}

private fun desglose(d: Detalle) = buildString {
    append("${d.base} por acertar")
    if (d.rapidez > 0) append(", ${d.rapidez} por rapidez")
    if (d.racha > 0) append(", ${d.racha} por racha")
}

@Composable
private fun Final(s: EstadoSesion, v: Vista, yo: Perfil, otro: Perfil, cm: Color, co: Color, a: AccionesJuego) {
    Column(Modifier.fillMaxSize().padding(24.dp)) {
        Column(Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()), Arrangement.Center) {
            Marca(cm, co, 84.dp)
            Spacer(Modifier.size(24.dp))
            Text(
                when {
                    v.yo.puntos > v.otro.puntos -> "Ganaste"
                    v.yo.puntos < v.otro.puntos -> "Ganó ${otro.nombre}"
                    else -> "Empate"
                },
                style = letras.displayLarge, color = colores.onBackground,
            )
            Spacer(Modifier.size(28.dp))
            Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(12.dp)) {
                Box(Modifier.weight(1.4f))
                listOf(yo.nombre to cm, otro.nombre to co).forEach { (n, c) ->
                    Row(Modifier.weight(1f), Arrangement.End, Alignment.CenterVertically) { Ficha(n, c, 30.dp) }
                }
            }
            Spacer(Modifier.size(8.dp))
            Fila("Puntos", v.yo.puntos, v.otro.puntos, true)
            Fila("Aciertos", v.yo.aciertos, v.otro.aciertos)
            Fila("Mejor racha", v.yo.mejorRacha, v.otro.mejorRacha)
        }
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            when {
                s.fin != null -> Nota("${otro.nombre} ya salió.")
                !s.conectado -> Nota("Se cortó la conexión con ${otro.nombre}.")
                s.anfitrion -> Principal("Revancha", alTocar = a.empezar)
                else -> Nota("${otro.nombre} puede empezar la revancha.")
            }
            Secundario("Volver al inicio", alTocar = a.salir)
        }
    }
}

@Composable
private fun Nota(t: String) = Text(
    t, Modifier.fillMaxWidth().padding(vertical = 12.dp), style = letras.bodyLarge,
    color = colores.onSurfaceVariant, textAlign = TextAlign.Center,
)

@Composable
private fun Fila(nombre: String, mio: Int, suyo: Int, grande: Boolean = false) {
    val e = if (grande) letras.titleLarge else letras.titleMedium
    Row(Modifier.fillMaxWidth().padding(vertical = 10.dp), Arrangement.spacedBy(12.dp), Alignment.CenterVertically) {
        Text(nombre, Modifier.weight(1.4f), style = letras.bodyLarge, color = colores.onSurfaceVariant)
        listOf(mio, suyo).forEach { Text("$it", Modifier.weight(1f), style = e, color = colores.onBackground, textAlign = TextAlign.End) }
    }
}
