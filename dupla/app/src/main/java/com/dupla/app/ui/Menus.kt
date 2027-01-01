package com.dupla.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.dupla.app.EstadoApp
import com.dupla.app.datos.Datos
import com.dupla.app.datos.Registro
import com.dupla.app.juego.Banco
import com.dupla.app.juego.Pregunta
import com.dupla.app.red.Cercano
import java.text.DateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

private val letras @Composable get() = MaterialTheme.typography
private val colores @Composable get() = MaterialTheme.colorScheme

/** Armazón común: título con «Volver», contenido que se desplaza y botones fijos abajo. */
@Composable
fun Marco(
    titulo: String?,
    alVolver: (() -> Unit)?,
    abajo: @Composable ColumnScope.() -> Unit = {},
    contenido: @Composable ColumnScope.() -> Unit,
) {
    Column(Modifier.fillMaxSize().background(colores.background).safeDrawingPadding().imePadding()) {
        if (alVolver != null) Enlazado("‹ Volver", Modifier.padding(start = 12.dp, top = 8.dp), alTocar = alVolver)
        Column(
            Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState())
                .padding(horizontal = 24.dp, vertical = 16.dp),
        ) {
            if (titulo != null) {
                Text(titulo, style = letras.headlineMedium, color = colores.onBackground)
                Spacer(Modifier.size(20.dp))
            }
            contenido()
        }
        Column(
            Modifier.fillMaxWidth().padding(start = 24.dp, end = 24.dp, bottom = 20.dp, top = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp), content = abajo,
        )
    }
}

@Composable
private fun Suave(texto: String, modifier: Modifier = Modifier) =
    Text(texto, modifier, style = letras.bodyLarge, color = colores.onSurfaceVariant)

@Composable
private fun AvisoError(texto: String?) {
    if (texto == null) return
    Text(
        texto, style = letras.bodyMedium, color = colores.error,
        modifier = Modifier.fillMaxWidth().border(1.dp, colores.error.copy(alpha = .5f), RoundedCornerShape(14.dp)).padding(14.dp),
    )
    Spacer(Modifier.size(16.dp))
}

@Composable
fun PantallaPerfil(datos: Datos, alVolver: (() -> Unit)?, alGuardar: (String, Int) -> Unit) {
    var nombre by remember { mutableStateOf(datos.perfil.nombre) }
    var color by remember { mutableIntStateOf(datos.perfil.color) }
    Marco(
        "¿Cómo te llamas?", alVolver,
        abajo = { Principal("Guardar", activo = nombre.isNotBlank()) { alGuardar(nombre, color) } },
    ) {
        Campo(nombre, "Nombre o apodo", 14) { nombre = it }
        Spacer(Modifier.size(32.dp))
        Text("Tu color", style = letras.titleLarge, color = colores.onBackground)
        Spacer(Modifier.size(14.dp))
        Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween) {
            Paleta.forEachIndexed { i, (n, c) ->
                Box(
                    Modifier.size(48.dp).clip(CircleShape)
                        .selectable(i == color, role = Role.RadioButton) { color = i }
                        .semantics { contentDescription = n }
                        .then(if (i == color) Modifier.border(3.dp, colores.onBackground, CircleShape) else Modifier)
                        .padding(7.dp).background(c, CircleShape),
                )
            }
        }
    }
}

@Composable
private fun Campo(valor: String, etiqueta: String, maximo: Int, modifier: Modifier = Modifier, alCambiar: (String) -> Unit) {
    OutlinedTextField(
        valor, { alCambiar(it.replace("\n", " ").take(maximo)) }, modifier.fillMaxWidth(),
        label = { Text(etiqueta) }, shape = RoundedCornerShape(14.dp), maxLines = 3, textStyle = letras.bodyLarge,
        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
    )
}

@Composable
fun PantallaInicio(
    e: EstadoApp, alCrear: () -> Unit, alUnirse: () -> Unit,
    alHistorial: () -> Unit, alPropias: () -> Unit, alPerfil: () -> Unit,
) {
    val p = e.datos.perfil
    Column(Modifier.fillMaxSize().background(colores.background).safeDrawingPadding().padding(24.dp)) {
        Row(
            Modifier.clip(RoundedCornerShape(24.dp)).clickable(onClickLabel = "Editar perfil", onClick = alPerfil)
                .heightIn(min = 48.dp).padding(end = 12.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Ficha(p.nombre, colorJugador(p.color))
            Text(p.nombre, style = letras.titleMedium, color = colores.onBackground)
        }
        Column(Modifier.weight(1f).fillMaxWidth(), Arrangement.Center) {
            Marca(colorJugador(p.color), colorJugador(p.color + 1), 84.dp)
            Spacer(Modifier.size(24.dp))
            Text("Dupla", style = letras.displayLarge, color = colores.onBackground)
            Suave("20 preguntas, dos celulares.")
        }
        AvisoError(e.error)
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Principal("Crear partida", alTocar = alCrear)
            Secundario("Unirse", alTocar = alUnirse)
            Row(Modifier.fillMaxWidth(), Arrangement.SpaceEvenly) {
                Enlazado("Historial", alTocar = alHistorial)
                Enlazado("Mis preguntas", alTocar = alPropias)
            }
        }
    }
}

@Composable
fun PantallaCrear(e: EstadoApp, alHacerVisible: () -> Unit, alVolver: () -> Unit) {
    Marco("Esperando a tu dupla", alVolver, abajo = { Secundario("Hacer visible otra vez", alTocar = alHacerVisible) }) {
        LinearProgressIndicator(Modifier.fillMaxWidth(), color = colorJugador(e.datos.perfil.color), trackColor = colores.surfaceContainerHighest)
        Spacer(Modifier.size(28.dp))
        Suave("En el otro celular, abre Dupla, toca «Unirse» y elige:")
        Spacer(Modifier.size(12.dp))
        Text(e.miNombreBluetooth ?: "este celular", style = letras.headlineSmall, color = colores.onBackground)
        Spacer(Modifier.size(28.dp))
        Suave("Si no aparece en la lista, toca «Hacer visible otra vez». La visibilidad dura 5 minutos.")
    }
}

@Composable
fun PantallaUnirse(e: EstadoApp, alElegir: (Cercano) -> Unit, alVolver: () -> Unit) {
    Marco(if (e.conectandoA != null) "Conectando" else "Elige el celular", alVolver) {
        AvisoError(e.error)
        val color = colorJugador(e.datos.perfil.color)
        LinearProgressIndicator(Modifier.fillMaxWidth(), color = color, trackColor = colores.surfaceContainerHighest)
        Spacer(Modifier.size(20.dp))
        if (e.conectandoA != null) {
            Suave("Entrando a la partida de ${e.conectandoA}. Si aparece un aviso para vincular, acéptalo en los dos celulares.")
            return@Marco
        }
        if (e.cercanos.isEmpty()) {
            Suave("Buscando celulares cerca. El otro tiene que estar en «Crear partida».")
        }
        e.cercanos.forEach { c ->
            Column(
                Modifier.fillMaxWidth().clickable(role = Role.Button) { alElegir(c) }.heightIn(min = 64.dp).padding(vertical = 12.dp),
                Arrangement.Center,
            ) {
                Text(c.nombre, style = letras.titleMedium, color = colores.onBackground)
                if (c.vinculado) Text("Ya vinculado con este celular", style = letras.bodyMedium, color = colores.onSurfaceVariant)
            }
            HorizontalDivider(color = colores.outlineVariant)
        }
    }
}

@Composable
fun PantallaHistorial(datos: Datos, alVolver: () -> Unit) {
    Marco("Historial", alVolver) {
        if (datos.historial.isEmpty()) {
            Suave("Aquí aparecerán las partidas que terminen.")
            return@Marco
        }
        val fecha = remember { DateFormat.getDateInstance(DateFormat.MEDIUM, Locale("es")) }
        datos.historial.groupBy { it.otroId }.values.sortedByDescending { it.last().fecha }.forEach { l ->
            Duelo(datos.perfil.nombre, l)
            Spacer(Modifier.size(20.dp))
            l.reversed().take(50).forEach { r ->
                Row(Modifier.fillMaxWidth().padding(vertical = 12.dp), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                    Column {
                        Text(
                            when { r.misPuntos > r.susPuntos -> "Ganaste"; r.misPuntos < r.susPuntos -> "Ganó ${r.otroNombre}"; else -> "Empate" },
                            style = letras.titleMedium, color = colores.onBackground,
                        )
                        Text(fecha.format(Date(r.fecha)), style = letras.bodyMedium, color = colores.onSurfaceVariant)
                    }
                    Text("${r.misPuntos} – ${r.susPuntos}", style = letras.titleMedium, color = colores.onBackground)
                }
                HorizontalDivider(color = colores.outlineVariant)
            }
            Spacer(Modifier.size(36.dp))
        }
    }
}

@Composable
private fun Duelo(yo: String, l: List<Registro>) {
    val ganadas = l.count { it.misPuntos > it.susPuntos }
    val perdidas = l.count { it.misPuntos < it.susPuntos }
    val empates = l.size - ganadas - perdidas
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text("$ganadas", style = letras.displayLarge, color = colores.onBackground)
            Text(yo, style = letras.labelMedium, color = colores.onSurfaceVariant)
        }
        Column(Modifier.weight(1f), horizontalAlignment = Alignment.End) {
            Text("$perdidas", style = letras.displayLarge, color = colores.onBackground)
            Text(l.last().otroNombre, style = letras.labelMedium, color = colores.onSurfaceVariant)
        }
    }
    if (empates > 0) Text(
        if (empates == 1) "1 empate" else "$empates empates", Modifier.fillMaxWidth(),
        style = letras.labelMedium, color = colores.onSurfaceVariant, textAlign = TextAlign.Center,
    )
}

@Composable
fun PantallaPropias(datos: Datos, alGuardar: (Pregunta) -> Unit, alBorrar: (String) -> Unit, alVolver: () -> Unit) {
    var editando by remember { mutableStateOf<Pregunta?>(null) }
    var borrando by remember { mutableStateOf<Pregunta?>(null) }
    editando?.let { p ->
        EditarPropia(p, { alGuardar(it); editando = null }) { editando = null }
        return
    }
    Marco(
        "Mis preguntas", alVolver,
        abajo = { Principal("Escribir pregunta") { editando = Pregunta(UUID.randomUUID().toString(), "Nuestra", 1, "", "", listOf("", "", "")) } },
    ) {
        Suave(
            "Las que escribas aquí las responde solo la otra persona. Entran hasta ${Banco.MAX_PROPIAS} de cada uno por partida, " +
                "siempre la misma cantidad: los dos tienen que haber escrito alguna.",
        )
        Spacer(Modifier.size(16.dp))
        datos.propias.forEach { p ->
            Row(Modifier.fillMaxWidth().padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f).clickable(onClickLabel = "Editar") { editando = p }.padding(vertical = 8.dp)) {
                    Text(p.texto, style = letras.titleMedium, color = colores.onBackground, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    Text(p.correcta, style = letras.bodyMedium, color = colores.onSurfaceVariant)
                }
                Enlazado("Borrar") { borrando = p }
            }
            HorizontalDivider(color = colores.outlineVariant)
        }
    }
    borrando?.let { p ->
        Confirmar("¿Borrar esta pregunta?", p.texto, "Borrar", { alBorrar(p.id); borrando = null }) { borrando = null }
    }
}

@Composable
private fun EditarPropia(p: Pregunta, alGuardar: (Pregunta) -> Unit, alVolver: () -> Unit) {
    androidx.activity.compose.BackHandler(onBack = alVolver)
    var texto by remember { mutableStateOf(p.texto) }
    var correcta by remember { mutableStateOf(p.correcta) }
    val malas = remember { mutableStateListOf(*p.malas.toTypedArray()) }
    val todas = (malas + correcta).map { it.trim().lowercase() }
    val completas = texto.isNotBlank() && todas.none { it.isEmpty() }
    val repetidas = todas.filter { it.isNotEmpty() }.let { it.distinct().size < it.size }
    Marco(
        if (p.texto.isEmpty()) "Nueva pregunta" else "Editar pregunta", alVolver,
        abajo = {
            Principal("Guardar", activo = completas && !repetidas) {
                alGuardar(p.copy(texto = texto.trim(), correcta = correcta.trim(), malas = malas.map { it.trim() }))
            }
        },
    ) {
        Campo(texto, "Pregunta", 120) { texto = it }
        Spacer(Modifier.size(20.dp))
        Campo(correcta, "Respuesta correcta", 45) { correcta = it }
        malas.forEachIndexed { i, m ->
            Spacer(Modifier.size(12.dp))
            Campo(m, "Respuesta incorrecta ${i + 1}", 45) { malas[i] = it }
        }
        if (repetidas) {
            Spacer(Modifier.size(12.dp))
            Text("Hay dos respuestas iguales.", style = letras.bodyMedium, color = colores.error)
        }
    }
}

@Composable
fun Confirmar(titulo: String, texto: String, si: String, alConfirmar: () -> Unit, alCancelar: () -> Unit) {
    AlertDialog(
        onDismissRequest = alCancelar,
        title = { Text(titulo, style = letras.titleLarge) },
        text = { Text(texto, style = letras.bodyLarge) },
        confirmButton = { Enlazado(si, color = colores.error, alTocar = alConfirmar) },
        dismissButton = { Enlazado("Cancelar", color = colores.onSurface, alTocar = alCancelar) },
    )
}
