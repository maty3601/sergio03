package com.dupla.app.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathOperation
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.ExperimentalTextApi
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dupla.app.R

@OptIn(ExperimentalTextApi::class)
private fun peso(w: FontWeight) =
    Font(R.font.instrument_sans, w, variationSettings = FontVariation.Settings(FontVariation.weight(w.weight)))

private val Fuente = FontFamily(peso(FontWeight.Normal), peso(FontWeight.Medium), peso(FontWeight.SemiBold), peso(FontWeight.Bold))

private fun estilo(tam: Int, alto: Int, w: FontWeight, letra: Double = 0.0) =
    TextStyle(fontFamily = Fuente, fontSize = tam.sp, lineHeight = alto.sp, fontWeight = w, letterSpacing = letra.sp)

private val Letras = Typography(
    displayLarge = estilo(56, 60, FontWeight.Bold, -2.0),
    headlineMedium = estilo(28, 34, FontWeight.SemiBold, -0.6),
    headlineSmall = estilo(24, 31, FontWeight.SemiBold, -0.4),
    titleLarge = estilo(20, 26, FontWeight.SemiBold, -0.2),
    titleMedium = estilo(17, 23, FontWeight.Medium),
    bodyLarge = estilo(16, 23, FontWeight.Normal),
    bodyMedium = estilo(14, 20, FontWeight.Normal),
    labelLarge = estilo(16, 20, FontWeight.SemiBold),
    labelMedium = estilo(13, 17, FontWeight.Medium),
    labelSmall = estilo(12, 16, FontWeight.Medium),
)

@Composable
fun Tema(oscuro: Boolean = isSystemInDarkTheme(), contenido: @Composable () -> Unit) {
    val colores = if (oscuro) {
        darkColorScheme(
            background = Color(0xFF111317), surface = Color(0xFF1A1D23), onSurface = Color(0xFFF1F3F6),
            onBackground = Color(0xFFF1F3F6), onSurfaceVariant = Color(0xFFA3A9B4), outline = Color(0xFF6A717E),
            outlineVariant = Color(0xFF2E333C), primary = Color(0xFFF1F3F6), onPrimary = Color(0xFF111317),
            surfaceContainerHigh = Color(0xFF1F232A), error = Color(0xFFFF8A80),
            tertiary = Color(0xFF4CC38A), surfaceContainerHighest = Color(0xFF2A2F37),
        )
    } else {
        lightColorScheme(
            background = Color(0xFFF5F6F8), surface = Color.White, onSurface = Color(0xFF14161B),
            onBackground = Color(0xFF14161B), onSurfaceVariant = Color(0xFF5D6470), outline = Color(0xFF868D99),
            outlineVariant = Color(0xFFDFE2E7), primary = Color(0xFF14161B), onPrimary = Color.White,
            surfaceContainerHigh = Color.White, error = Color(0xFFC62F2F),
            tertiary = Color(0xFF12804F), surfaceContainerHighest = Color(0xFFE8EAEE),
        )
    }
    MaterialTheme(colorScheme = colores, typography = Letras, content = contenido)
}

/** Colores de jugador. No hay verde ni rojo: se reservan para acierto y error. */
val Paleta = listOf(
    "Azul" to Color(0xFF3D6BFF), "Naranja" to Color(0xFFFF7A45), "Violeta" to Color(0xFF8B5CF6),
    "Rosa" to Color(0xFFEC4899), "Turquesa" to Color(0xFF12A5B5), "Mostaza" to Color(0xFFE0A100),
)

fun colorJugador(i: Int) = Paleta[i.mod(Paleta.size)].second

/** Si los dos eligieron el mismo color, cada uno conserva el suyo y ve al otro con el siguiente. */
fun colorOtro(mio: Int, suyo: Int) = colorJugador(if (mio == suyo) suyo + 1 else suyo)

fun sobre(c: Color) = if (c.luminance() > 0.35f) Color(0xFF14161B) else Color.White

/** La marca: dos círculos que se cruzan, uno por jugador. */
@Composable
fun Marca(a: Color, b: Color, alto: Dp, modifier: Modifier = Modifier) {
    val cruce = MaterialTheme.colorScheme.onBackground
    Canvas(modifier.size(alto * 1.56f, alto)) {
        val r = size.height / 2
        val c1 = Path().apply { addOval(Rect(Offset(r, r), r)) }
        val c2 = Path().apply { addOval(Rect(Offset(size.width - r, r), r)) }
        drawPath(c1, a)
        drawPath(c2, b)
        drawPath(Path.combine(PathOperation.Intersect, c1, c2), cruce)
    }
}

@Composable
fun Ficha(nombre: String, color: Color, tam: Dp = 36.dp) {
    Box(Modifier.size(tam).background(color, CircleShape), Alignment.Center) {
        Text(
            nombre.trim().take(1).uppercase(), color = sobre(color), fontWeight = FontWeight.Bold,
            fontSize = (tam.value * 0.44f).sp, fontFamily = Fuente,
        )
    }
}

@Composable
fun Principal(texto: String, modifier: Modifier = Modifier, activo: Boolean = true, alTocar: () -> Unit) {
    Button(
        alTocar, modifier.fillMaxWidth().heightIn(min = 58.dp), enabled = activo,
        shape = RoundedCornerShape(18.dp),
        colors = ButtonDefaults.buttonColors(
            disabledContainerColor = MaterialTheme.colorScheme.surfaceContainerHighest,
            disabledContentColor = MaterialTheme.colorScheme.onSurfaceVariant,
        ),
    ) { Text(texto, style = MaterialTheme.typography.labelLarge, textAlign = TextAlign.Center) }
}

@Composable
fun Secundario(texto: String, modifier: Modifier = Modifier, alTocar: () -> Unit) {
    OutlinedButton(
        alTocar, modifier.fillMaxWidth().heightIn(min = 58.dp), shape = RoundedCornerShape(18.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        colors = ButtonDefaults.outlinedButtonColors(contentColor = MaterialTheme.colorScheme.onBackground),
    ) { Text(texto, style = MaterialTheme.typography.labelLarge, textAlign = TextAlign.Center) }
}

@Composable
fun Enlazado(texto: String, modifier: Modifier = Modifier, color: Color = MaterialTheme.colorScheme.onSurfaceVariant, alTocar: () -> Unit) {
    Box(
        modifier.clip(RoundedCornerShape(12.dp)).clickable(role = Role.Button, onClick = alTocar)
            .heightIn(min = 48.dp).padding(horizontal = 12.dp),
        Alignment.Center,
    ) { Text(texto, style = MaterialTheme.typography.labelLarge, color = color) }
}
