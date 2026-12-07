package io.github.tutu2652.climbingfinder.ui

import android.content.Context
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.StopCircle
import androidx.compose.material.icons.outlined.Image
import androidx.compose.material.icons.outlined.Videocam
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.SwipeToDismissBox
import androidx.compose.material3.SwipeToDismissBoxValue
import androidx.compose.material3.rememberSwipeToDismissBoxState
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TimePicker
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.material3.rememberTimePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.key
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import io.github.tutu2652.climbingfinder.core.Climb
import io.github.tutu2652.climbingfinder.core.ClimbResult
import io.github.tutu2652.climbingfinder.core.ClimbSession
import io.github.tutu2652.climbingfinder.core.ColourGrade
import io.github.tutu2652.climbingfinder.core.Discipline
import io.github.tutu2652.climbingfinder.core.GymGrading
import io.github.tutu2652.climbingfinder.core.MediaFile
import io.github.tutu2652.climbingfinder.core.ClimbMedia
import io.github.tutu2652.climbingfinder.core.MediaKind
import io.github.tutu2652.climbingfinder.core.formatDuration
import io.github.tutu2652.climbingfinder.core.formatPrice
import io.github.tutu2652.climbingfinder.core.gradeRange
import io.github.tutu2652.climbingfinder.core.nowSecond
import io.github.tutu2652.climbingfinder.core.shortName
import io.github.tutu2652.climbingfinder.core.tallyGroups
import java.time.Instant
import java.time.ZoneOffset
import java.util.Locale

val ClimbResult.icon: ImageVector
    get() = when (this) {
        ClimbResult.FLASH -> Icons.Filled.Bolt
        ClimbResult.SEND -> Icons.Filled.Check
        ClimbResult.ATTEMPT -> Icons.Filled.Close
    }

/**
 * Opens a session the right way: the logging screen while it's live, the
 * read-only summary once it's finished.
 */
@Composable
fun SessionScreen(id: String) {
    val session = LocalModel.current.logbook.session(id)
    when {
        session == null -> Screen("Session") { section { RowItem(divider = false) { Text("This session was deleted.") } } }
        session.isActive -> SessionLogScreen(id)
        else -> VisitDetailScreen(session)
    }
}

/**
 * One session: tap a grade to log a climb (as a flash, send or attempt),
 * see the tally, and add notes. Works for live and past sessions.
 */
@Composable
fun SessionLogScreen(id: String) {
    val model = LocalModel.current
    val nav = LocalNav.current
    val ctx = LocalContext.current
    val haptic = LocalHapticFeedback.current
    val prefs = remember { ctx.getSharedPreferences("climbing", Context.MODE_PRIVATE) }
    val session = model.logbook.session(id) ?: return SessionScreen(id)
    val gym = model.gym(session.gymID)
    val ropesHere = gym?.type?.contains("ropes") == true || session.climbs.any { it.discipline == Discipline.ROPE }
    var discipline by remember { mutableStateOf(Discipline.of(prefs.getString("logDiscipline", "boulder")!!) ?: Discipline.BOULDER) }
    val ropesOnly = gym?.type == "ropes" && session.climbs.none { it.discipline == Discipline.BOULDER }
    if (ropesOnly) discipline = Discipline.ROPE
    else if (!ropesHere) discipline = Discipline.BOULDER
    var mode by remember { mutableStateOf(ClimbResult.of(prefs.getString("logMode", "send")!!) ?: ClimbResult.SEND) }
    var attemptCount by rememberSaveable(id, mode) { mutableStateOf<Int?>(null) }
    var allGrades by remember { mutableStateOf(false) }
    // Carry on in comp mode, or by V grade, if that's what you were last logging.
    val last = session.lastClimb
    var comp by remember { mutableStateOf(last?.comp ?: false) }
    /** At a gym with colour grades: log by colour (true) or by V grade. */
    val addedGym = model.addedGym(session.gymID)
    var byColour by remember {
        mutableStateOf(addedGym?.boulderGrading == GymGrading.COLOUR ||
            last == null || last.discipline != Discipline.BOULDER || last.comp || last.colour != null)
    }
    val scale = model.colourScale(session.gymID)
    val alternateGrades = addedGym?.alternateGrades(discipline).orEmpty()
    val grades = alternateGrades.ifEmpty { discipline.grades }
    val colourGradable = discipline == Discipline.BOULDER && !comp && alternateGrades.isEmpty() && addedGym?.boulderGrading != GymGrading.V
    val usingColours = colourGradable && byColour && scale.isNotEmpty()
    var confirmDelete by remember { mutableStateOf(false) }
    var menu by remember { mutableStateOf(false) }
    val now by rememberNow(1000)

    fun record(climbAt: (Instant) -> Climb) {
        model.logbook.update(id) {
            val climb = climbAt(it.nextLogTime()).copy(attemptCount = if (mode == ClimbResult.SEND) attemptCount else null)
            it.copy(climbs = it.climbs + climb)
        }
        attemptCount = null
        haptic.performHapticFeedback(HapticFeedbackType.LongPress)
    }
    fun log(grade: Int) = record { Climb.of(discipline, grade, mode, it, comp, alternateGrades.getOrNull(grade)) }
    fun log(colour: ColourGrade) = record { Climb.of(colour, mode, it) }

    Screen(if (session.isActive) "Session" else dayFormat.onPhone(session.start), actions = {
        if (session.isActive) {
            IconButton(onClick = { menu = true }) { Icon(Icons.Filled.MoreVert, "More") }
            DropdownMenu(menu, { menu = false }) {
                DropdownMenuItem({ Text("Delete session") }, { menu = false; confirmDelete = true }, leadingIcon = { Icon(Icons.Filled.Delete, null) })
            }
        } else {
            TextButton(onClick = { nav.popBackStack() }) { Text("Done") }
        }
    }) {
        section {
            RowItem(divider = false) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    gym?.let { GymLogo(it, 48.dp) }
                    Column(Modifier.weight(1f)) {
                        Text(gym?.name ?: "Unknown gym", style = MaterialTheme.typography.titleMedium)
                        Text(dateTimeFormat.format(session.start), style = MaterialTheme.typography.bodySmall, color = secondaryText)
                    }
                    Text(formatDuration(session.durationSeconds(now)), style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.SemiBold, color = if (session.isActive) Brand else secondaryText)
                }
            }
        }

        section(if (comp) "Tap the grade it felt, or No grade, to log a comp ${mode.title.lowercase()}"
        else "Tap ${if (usingColours) "a colour" else "a grade"} to log ${if (mode == ClimbResult.ATTEMPT) "an" else "a"} ${mode.title.lowercase()}") {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                if (ropesHere && !ropesOnly) {
                    Segmented(Discipline.entries, discipline, { it.title }) { discipline = it; prefs.edit().putString("logDiscipline", it.raw).apply() }
                }
                Segmented(ClimbResult.entries, mode, { it.title }) { mode = it; prefs.edit().putString("logMode", it.raw).apply() }
                if (mode == ClimbResult.SEND) AttemptCountField(attemptCount) { attemptCount = it }
                Row(Modifier.clickable { comp = !comp }, verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.EmojiEvents, null, tint = secondaryText)
                    Text("  Comp routes", modifier = Modifier.weight(1f))
                    Switch(comp, { comp = it })
                }
                if (colourGradable && scale.isNotEmpty()) {
                    Segmented(listOf(true, false), byColour, { if (it) "Colour" else "V grade" }) { byColour = it }
                }
                val shown = if (allGrades) grades.size else minOf(discipline.commonCount, grades.size)
                val tiles = (if (comp) listOf(Climb.UNGRADED to "No grade") else emptyList()) + (0 until shown).map { it to grades[it] }
                if (usingColours) for (row in scale.chunked(3)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        for (c in row) {
                            val count = session.climbs.count { it.colour == c.name && it.result.isSend }
                            ColourTile(c, count, Modifier.weight(1f), "Log ${mode.title.lowercase()} on ${c.name}" + (if (c.hasRange) ", ${c.range}" else "")) { log(c) }
                        }
                        repeat(3 - row.size) { Spacer(Modifier.weight(1f)) }
                    }
                } else for (row in tiles.chunked(5)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        for ((g, title) in row) {
                            val label = alternateGrades.getOrNull(g)
                            val count = session.climbs.count {
                                it.discipline == discipline && it.grade == (if (label == null) g else Climb.UNGRADED) &&
                                    it.gymGrade == label && it.comp == comp && it.colour == null && it.result.isSend
                            }
                            GradeTile(title, count, Modifier.weight(1f),
                                if (g == Climb.UNGRADED) "Log comp ${mode.title.lowercase()} with no grade"
                                else "Log ${if (comp) "comp " else ""}${mode.title.lowercase()} at $title") { log(g) }
                        }
                        repeat(5 - row.size) { Spacer(Modifier.weight(1f)) }
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (!usingColours && grades.size > discipline.commonCount) TextButton(onClick = { allGrades = !allGrades }) { Text(if (allGrades) "Fewer grades" else "More grades") }
                    Spacer(Modifier.weight(1f))
                    last?.let { last ->
                        TextButton(onClick = { model.logbook.update(id) { s -> s.copy(climbs = s.climbs.filterNot { it.id == last.id }) } }) {
                            Text("Undo ${last.result.title.lowercase()} ${last.label}", color = Warn)
                        }
                    }
                }
            }
            if (colourGradable) {
                ActionRow(Icons.Filled.Palette, if (scale.isEmpty()) "Gym grades by colour? Set up colours" else "Edit colour grades") {
                    nav.navigate("colours/${session.gymID}")
                }
            }
        }

        if (session.climbs.isNotEmpty()) {
            section("This session") { RowItem(divider = false) { SessionTally(session) } }
            section("Climbs, newest first", footer = "Swipe left to delete a climb. Tap one to change it.") {
                session.climbs.sortedByDescending { it.loggedAt }.forEachIndexed { i, c ->
                    SwipeToDelete(c.id, onDelete = { deleteClimb(model, session.id, c.id) }) {
                        RowItem(onClick = { nav.navigate("climb/${session.id}/${c.id}") }, divider = i > 0) { ClimbRow(c) }
                    }
                }
            }
        }

        section("Notes") {
            RowItem(divider = false) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Felt", color = secondaryText)
                    StarPicker(session.feeling, 28) { k -> model.logbook.update(id) { it.copy(feeling = k) } }
                }
            }
            RowItem {
                OutlinedTextField(session.notes, { t -> model.logbook.update(id) { it.copy(notes = t) } },
                    placeholder = { Text("Projects, beta, how it went…") }, minLines = 2, maxLines = 6, modifier = Modifier.fillMaxWidth())
            }
        }

        section("Details") {
            DateTimeRow("Started", session.start, max = session.end ?: Instant.now(), divider = false) { t -> model.logbook.update(id) { it.copy(start = t) } }
            session.end?.let { end ->
                DateTimeRow("Finished", end, min = session.start) { t -> model.logbook.update(id) { it.copy(end = t) } }
            }
            PriceRow(session.price) { p -> model.logbook.update(id) { it.copy(price = p) } }
        }

        if (session.isActive) {
            item {
                Button(onClick = {
                    model.logbook.update(id) { it.copy(end = nowSecond()) }
                    nav.popBackStack()
                }, modifier = Modifier.fillMaxWidth().padding(14.dp)) {
                    Icon(Icons.Filled.StopCircle, null); Text("  End session")
                }
            }
        }
    }
    if (confirmDelete) {
        AlertDialog(
            onDismissRequest = { confirmDelete = false },
            title = { Text("Delete this session and its ${session.climbs.size} climbs?") },
            confirmButton = { TextButton(onClick = { confirmDelete = false; nav.popBackStack(); model.logbook.delete(id) }) { Text("Delete", color = Warn) } },
            dismissButton = { TextButton(onClick = { confirmDelete = false }) { Text("Cancel") } },
        )
    }
}

private fun deleteClimb(model: io.github.tutu2652.climbingfinder.AppModel, sessionID: String, climbID: String) =
    model.logbook.update(sessionID) { s -> s.copy(climbs = s.climbs.filterNot { it.id == climbID }) }

/** A row you can swipe left to delete. */
@Composable
private fun SwipeToDelete(id: String, onDelete: () -> Unit, content: @Composable () -> Unit) = key(id) {
    val state = rememberSwipeToDismissBoxState(confirmValueChange = {
        if (it == SwipeToDismissBoxValue.EndToStart) onDelete()
        it == SwipeToDismissBoxValue.EndToStart
    })
    SwipeToDismissBox(
        state,
        enableDismissFromStartToEnd = false,
        backgroundContent = {
            Box(Modifier.fillMaxSize().background(Warn).padding(horizontal = 20.dp), contentAlignment = Alignment.CenterEnd) {
                Icon(Icons.Filled.Delete, "Delete", tint = androidx.compose.ui.graphics.Color.White)
            }
        },
    ) {
        Box(Modifier.background(MaterialTheme.colorScheme.surfaceContainerLowest)) { content() }
    }
}

@Composable
private fun ColourTile(c: ColourGrade, count: Int, modifier: Modifier, description: String, onTap: () -> Unit) {
    Column(
        modifier.heightIn(min = 60.dp)
            .background(Brand.copy(alpha = if (count > 0) 0.16f else 0.07f), RoundedCornerShape(10.dp))
            .clickable(onClick = onTap)
            .semantics { contentDescription = description }
            .padding(vertical = 6.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
            ColourSwatch(c.name)
            Text(c.name, style = MaterialTheme.typography.titleSmall, maxLines = 1)
        }
        Text(c.range.ifEmpty { " " }, style = MaterialTheme.typography.labelSmall, color = secondaryText, maxLines = 1)
        Text(if (count > 0) "$count" else " ", style = MaterialTheme.typography.labelSmall, color = Brand, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun GradeTile(title: String, count: Int, modifier: Modifier, description: String, onTap: () -> Unit) {
    Column(
        modifier.heightIn(min = 52.dp)
            .background(Brand.copy(alpha = if (count > 0) 0.16f else 0.07f), RoundedCornerShape(10.dp))
            .clickable(onClick = onTap)
            .semantics { contentDescription = description }
            .padding(vertical = 6.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text(title, style = MaterialTheme.typography.titleSmall, maxLines = 1)
        Text(if (count > 0) "$count" else " ", style = MaterialTheme.typography.labelSmall, color = Brand, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun AttemptCountField(count: Int?, onChange: (Int?) -> Unit) {
    OutlinedTextField(count?.toString().orEmpty(), { text ->
        if (text.isEmpty()) onChange(null)
        else text.toIntOrNull()?.takeIf { it > 0 }?.let(onChange)
    }, label = { Text("Attempts (optional)") }, singleLine = true,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), modifier = Modifier.fillMaxWidth())
}

/** Entry price; empty means a membership or pass. */
@Composable
private fun PriceRow(price: Double?, onChange: (Double?) -> Unit) {
    var text by remember { mutableStateOf(price?.let { String.format(Locale.ROOT, "%.2f", it) } ?: "") }
    RowItem {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("Entry", modifier = Modifier.weight(1f))
            OutlinedTextField(text, { t ->
                text = t
                val v = t.trim().toDoubleOrNull()
                if (t.isBlank() || (v != null && v >= 0)) onChange(v)
            }, singleLine = true, prefix = { Text("£") }, placeholder = { Text("Membership / pass") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), modifier = Modifier.fillMaxWidth(0.55f))
        }
    }
}

/** A labelled date and time; tapping picks the date, then the time. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DateTimeRow(label: String, value: Instant, min: Instant? = null, max: Instant? = null, divider: Boolean = true, onChange: (Instant) -> Unit) {
    var step by remember { mutableStateOf(0) }   // 0 closed, 1 date, 2 time
    var picked by remember { mutableStateOf(value) }
    LabeledRow(label, dayFormat.onPhone(value) + ", " + timeFormat.onPhone(value), divider = divider) { picked = value; step = 1 }
    fun clamp(t: Instant): Instant {
        var r = t
        if (min != null && r < min) r = min
        if (max != null && r > max) r = max
        return r
    }
    if (step == 1) {
        val local = picked.atZone(phoneZone())
        val state = rememberDatePickerState(local.toLocalDate().atStartOfDay(ZoneOffset.UTC).toInstant().toEpochMilli())
        DatePickerDialog(
            onDismissRequest = { step = 0 },
            confirmButton = {
                TextButton(onClick = {
                    state.selectedDateMillis?.let { picked = local.with(Instant.ofEpochMilli(it).atZone(ZoneOffset.UTC).toLocalDate()).toInstant() }
                    step = 2
                }) { Text("Next") }
            },
            dismissButton = { TextButton(onClick = { step = 0 }) { Text("Cancel") } },
        ) { DatePicker(state) }
    }
    if (step == 2) {
        val local = picked.atZone(phoneZone())
        val state = rememberTimePickerState(local.hour, local.minute, is24Hour = true)
        AlertDialog(
            onDismissRequest = { step = 0 },
            confirmButton = {
                TextButton(onClick = {
                    onChange(clamp(local.withHour(state.hour).withMinute(state.minute).withSecond(0).toInstant()))
                    step = 0
                }) { Text("OK") }
            },
            dismissButton = { TextButton(onClick = { step = 0 }) { Text("Cancel") } },
            text = { TimePicker(state) },
        )
    }
}

@Composable
fun ClimbRow(climb: Climb) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Icon(climb.result.icon, null, tint = if (climb.result == ClimbResult.FLASH) Amber else if (climb.result == ClimbResult.SEND) Brand else secondaryText,
            modifier = Modifier.size(20.dp))
        ClimbGradeLabel(climb)
        Column {
            Text(climb.result.title, color = secondaryText, maxLines = 1)
            climb.attemptCount?.let { count ->
                Text("$count ${if (count == 1) "attempt" else "attempts"}", style = MaterialTheme.typography.bodySmall, color = secondaryText)
            }
        }
        if (climb.comp) Pill("Comp", Amber)
        Spacer(Modifier.weight(1f))
        if (climb.androidPhotoURI != null) Icon(Icons.Outlined.Image, "Route photo linked", tint = secondaryText, modifier = Modifier.size(18.dp))
        if (climb.androidVideoURI != null) Icon(Icons.Outlined.Videocam, "Video linked", tint = secondaryText, modifier = Modifier.size(18.dp))
        Text(timeFormat.onPhone(climb.loggedAt), style = MaterialTheme.typography.bodySmall, color = secondaryText)
    }
}

/** Per-grade counts, hardest first, plus totals. */
@Composable
fun SessionTally(session: ClimbSession) {
    val climbs = session.climbs
    val sends = climbs.filter { it.result.isSend }
    val flashes = climbs.count { it.result == ClimbResult.FLASH }
    val attempts = climbs.size - sends.size
    val comps = climbs.count { it.comp }
    data class TallyRow(val label: String, val sample: Climb, val comp: Boolean, val flash: Int, val send: Int, val attempt: Int)
    // In the order tallyGroups gives: hardest first, colours in the gym's order.
    val rows = tallyGroups(climbs, LocalModel.current.colourScale(session.gymID)).map { cs ->
        val c = cs.first()
        TallyRow((c.colour ?: "") + c.listGrade, c, c.comp, cs.count { it.result == ClimbResult.FLASH },
            cs.count { it.result == ClimbResult.SEND }, cs.count { it.result == ClimbResult.ATTEMPT })
    }
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("${sends.size} sends" + (if (flashes > 0) " ($flashes flashed)" else "") +
            (if (attempts > 0) " · $attempts attempt${if (attempts == 1) "" else "s"}" else "") +
            (if (comps > 0) " · $comps comp" else ""), fontWeight = FontWeight.SemiBold)
        for (r in rows) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                // A fixed-width label column keeps the counts lined up.
                Box(Modifier.width(if (climbs.any { it.colour != null }) 112.dp else 44.dp)) {
                    if (r.sample.colour != null) ClimbGradeLabel(r.sample) else Text(r.label, fontWeight = FontWeight.SemiBold)
                }
                if (r.comp) Icon(Icons.Filled.EmojiEvents, "Comp", tint = secondaryText, modifier = Modifier.size(16.dp))
                if (r.flash > 0) IconText(Icons.Filled.Bolt, "${r.flash}", MaterialTheme.typography.bodyMedium, Amber)
                if (r.send > 0) IconText(Icons.Filled.Check, "${r.send}", MaterialTheme.typography.bodyMedium, Brand)
                if (r.attempt > 0) IconText(Icons.Filled.Close, "${r.attempt}", MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

/** Everything about one finished visit. Edit opens the logging screen. */
@Composable
private fun VisitDetailScreen(session: ClimbSession) {
    val model = LocalModel.current
    val nav = LocalNav.current
    val gym = model.gym(session.gymID)
    val climbs = session.climbs.sortedBy { it.loggedAt }
    var menu by remember { mutableStateOf(false) }
    var confirmDelete by remember { mutableStateOf(false) }
    Screen(dayFormat.onPhone(session.start), actions = {
        TextButton(onClick = { nav.navigate("session/${session.id}/log") }) { Text("Edit") }
        IconButton(onClick = { menu = true }) { Icon(Icons.Filled.MoreVert, "More") }
        DropdownMenu(menu, { menu = false }) {
            if (gym != null) DropdownMenuItem({ Text("Gym details") }, { menu = false; nav.navigate("gym/${gym.id}") })
            DropdownMenuItem({ Text("Delete visit") }, { menu = false; confirmDelete = true }, leadingIcon = { Icon(Icons.Filled.Delete, null) })
        }
    }) {
        section {
            RowItem(divider = false) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    gym?.let { GymLogo(it, 48.dp) }
                    Column {
                        Text(gym?.name ?: "Unknown gym", style = MaterialTheme.typography.titleMedium)
                        Text(longDayFormat.onPhone(session.start) + " " + session.start.atZone(phoneZone()).year,
                            style = MaterialTheme.typography.bodySmall, color = secondaryText)
                    }
                }
            }
            LabeledRow("Time", timeFormat.onPhone(session.start) + (session.end?.let { "–" + timeFormat.onPhone(it) } ?: ""))
            LabeledRow("Length", formatDuration(session.durationSeconds()))
            LabeledRow("Entry", session.price?.let { formatPrice(it) } ?: "Membership / pass")
            if (session.feeling > 0) RowItem { Row { Text("Felt", Modifier.weight(1f)); Stars(session.feeling) } }
            if (gym != null) {
                val all = model.logbook.sessions.filter { it.gymID == gym.id }.sortedBy { it.start }
                val n = all.indexOfFirst { it.id == session.id } + 1
                if (n > 0) LabeledRow("Visit", "${ordinal(n)} of ${all.size} at ${gym.shortName}")
            }
        }
        if (session.notes.isNotEmpty()) section("Notes") { RowItem(divider = false) { Text(session.notes) } }
        if (climbs.isEmpty()) {
            section { RowItem(divider = false) { Text("No climbs logged.", color = secondaryText) } }
        } else {
            section("Summary") { RowItem(divider = false) { SessionTally(session) } }
            section("Climbs in order") {
                climbs.forEachIndexed { i, c ->
                    SwipeToDelete(c.id, onDelete = { deleteClimb(model, session.id, c.id) }) {
                        RowItem(onClick = { nav.navigate("climb/${session.id}/${c.id}") }, divider = i > 0) { ClimbRow(c) }
                    }
                }
            }
        }
    }
    if (confirmDelete) {
        AlertDialog(
            onDismissRequest = { confirmDelete = false },
            title = { Text("Delete this visit and its ${session.climbs.size} climbs?") },
            confirmButton = { TextButton(onClick = { confirmDelete = false; nav.popBackStack(); model.logbook.delete(session.id) }) { Text("Delete", color = Warn) } },
            dismissButton = { TextButton(onClick = { confirmDelete = false }) { Text("Cancel") } },
        )
    }
}

/** 1st, 2nd, 3rd, 11th… */
fun ordinal(n: Int): String {
    val suffix = if (n % 100 in 11..13) "th" else when (n % 10) { 1 -> "st"; 2 -> "nd"; 3 -> "rd"; else -> "th" }
    return "$n$suffix"
}

/**
 * One climb: change its grade or comp tag, or delete it. With [playVideo] (from Highlights), its video plays full
 * screen on opening, muted unless [withSound], and can be swiped to the next or previous Highlights video.
 */
@Composable
fun ClimbScreen(sessionID: String, climbID: String, playVideo: Boolean = false, withSound: Boolean = false) {
    val model = LocalModel.current
    val nav = LocalNav.current
    val session = model.logbook.session(sessionID)
    val climb = session?.climbs?.firstOrNull { it.id == climbID }
        ?: return Screen("Climb") { section { RowItem(divider = false) { Text("This climb was deleted.") } } }
    fun change(f: (Climb) -> Climb) = model.logbook.update(sessionID) { s -> s.copy(climbs = s.climbs.map { if (it.id == climbID) f(it) else it }) }
    var gradeMenu by remember { mutableStateOf(false) }
    var colourMenu by remember { mutableStateOf(false) }
    val ctx = LocalContext.current
    // Which kind the gallery picker is open for; kept if Android recreates the screen meanwhile.
    var picking by rememberSaveable { mutableStateOf<MediaKind?>(null) }
    val viewer = LocalMediaViewer.current
    var linkMessage by remember { mutableStateOf<Pair<MediaKind, String>?>(null) }
    fun current() = model.logbook.session(sessionID)?.climbs?.firstOrNull { it.id == climbID }
    /** Links a picked item (or, with null, removes the link), giving back access to the old one if nothing else uses it. */
    fun setLink(kind: MediaKind, uri: String?, file: MediaFile? = null) {
        val old = current()?.mediaURI(kind)
        change { it.withMedia(kind, uri, file) }
        if (old != null && old != uri) MediaLinks.releaseIfUnused(ctx, old, model.logbook.sessions)
    }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        val kind = picking ?: return@rememberLauncherForActivityResult
        picking = null
        if (uri == null) return@rememberLauncherForActivityResult
        val kept = MediaLinks.keep(ctx, uri)
        // The file's name and size let the app find it again after a reinstall and restore.
        setLink(kind, uri.toString(), fileDetails(ctx, uri))
        linkMessage = if (kept) null else kind to "Linked, but Android didn't let the app keep access, so it may not open after the app restarts."
    }
    fun choose(kind: MediaKind) {
        viewer.shown = null
        picking = kind
        picker.launch(PickVisualMediaRequest(if (kind == MediaKind.PHOTO) ActivityResultContracts.PickVisualMedia.ImageOnly
            else ActivityResultContracts.PickVisualMedia.VideoOnly))
    }
    // The viewer request this screen last made, so leaving it closes only its own.
    val mine = remember { arrayOfNulls<ViewerRequest>(1) }
    fun view(kind: MediaKind, muted: Boolean = false) {
        val uri = current()?.mediaURI(kind) ?: return
        // From Highlights, a video can be swiped to the ones beside it there, if they're still linked.
        val videos = if (playVideo && kind == MediaKind.VIDEO) viewer.videos.mapNotNull { m ->
            val s = model.logbook.session(m.session.id) ?: return@mapNotNull null
            val c = s.climbs.firstOrNull { it.id == m.climb.id } ?: return@mapNotNull null
            c.androidVideoURI?.let { ClimbMedia(s, c, MediaKind.VIDEO, it) }
        } else emptyList()
        val i = videos.indexOfFirst { it.climb.id == climbID }
        val subtitle = if (i >= 0 && videos.size > 1) {
            listOfNotNull(current()?.label, model.gym(model.logbook.session(sessionID)?.gymID ?: "")?.shortName, "${i + 1} of ${videos.size}")
                .joinToString(" · ")
        } else null
        val request = ViewerRequest(kind, uri, current()?.mediaFile(kind), onReplace = { choose(kind) }, onRemove = { viewer.shown = null; setLink(kind, null) },
            muted = muted, subtitle = subtitle,
            previous = videos.getOrNull(i - 1).takeIf { i >= 0 }, next = videos.getOrNull(i + 1).takeIf { i >= 0 },
            onSwipe = { other, sound ->
                // That climb's screen takes this one's place underneath, and plays its video over itself.
                nav.navigate("climb/${other.session.id}/${other.climb.id}?play=true&sound=$sound") {
                    nav.currentBackStackEntry?.destination?.route?.let { popUpTo(it) { inclusive = true } }
                }
            })
        mine[0] = request
        viewer.shown = request
    }
    // Only once: not again on coming back from the gallery picker, or after rotating.
    var playedVideo by rememberSaveable { mutableStateOf(false) }
    LaunchedEffect(Unit) {
        if (playVideo && !playedVideo) { playedVideo = true; view(MediaKind.VIDEO, muted = !withSound) }
    }
    val gymID = model.logbook.session(sessionID)?.gymID ?: ""
    // Boulders and ropes only matter where the gym has ropes, or the climb is already a rope.
    val showsDiscipline = climb.discipline == Discipline.ROPE || model.gym(gymID)?.type?.contains("ropes") == true
    val colourGrade = climb.colourGrade
    // The gym's colours, with this climb's own colour (as logged) in place of the chart's.
    val colourChoices = model.colourScale(gymID).let { chart ->
        if (colourGrade == null) chart
        else if (chart.any { it.name == colourGrade.name }) chart.map { if (it.name == colourGrade.name) colourGrade else it }
        else chart + colourGrade
    }
    val low = colourGrade?.low
    val footer = when {
        colourGrade != null && low == null && climb.isGraded ->
            "This gym's colours have no V grades. Stats count this climb as ${climb.gradeLabel}, the grade you said it felt."
        colourGrade != null && low == null ->
            "This gym's colours have no V grades, so this climb counts as a send but not in grade stats. Set a felt grade to count it."
        low != null && climb.feltGrade != null -> "Stats count this climb as ${climb.gradeLabel}, the grade you said it felt."
        colourGrade != null -> "Stats count this climb as ${climb.gradeLabel}, the bottom of the range. Set a felt grade if it felt different."
        climb.comp && !climb.isGraded && climb.gymGrade == null -> "Add a grade to count this climb in grade stats, or to untag it as comp."
        else -> null
    }
    Screen(climb.label + " · " + climb.result.title) {
        section(footer = footer) {
            RowItem(divider = false) {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Outcome", style = MaterialTheme.typography.labelMedium, color = secondaryText)
                    Segmented(ClimbResult.entries, climb.result, { it.title }) { r ->
                        change { it.copy(resultRaw = r.raw, attemptCount = if (r == ClimbResult.SEND) it.attemptCount else null) }
                    }
                    if (climb.result == ClimbResult.SEND) {
                        AttemptCountField(climb.attemptCount) { count -> change { it.copy(attemptCount = count) } }
                    }
                }
            }
            LabeledRow("Logged", dayFormat.onPhone(climb.loggedAt) + ", " + timeFormat.onPhone(climb.loggedAt))
            if (showsDiscipline && climb.gymGrade == null) {
                RowItem {
                    Segmented(Discipline.entries, climb.discipline, { it.title }) { d -> change { it.withDiscipline(d) } }
                }
            }
            if (climb.gymGrade == null && climb.discipline == Discipline.BOULDER && colourChoices.isNotEmpty()) {
                Box {
                    RowItem(onClick = { colourMenu = true }) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Colour", Modifier.weight(1f))
                            if (colourGrade != null) ColourLabel(climb, detail = false) else Text("None (V grade)", color = secondaryText)
                        }
                    }
                    DropdownMenu(colourMenu, { colourMenu = false }) {
                        DropdownMenuItem({ Text("None (V grade)") }, { colourMenu = false; change { it.withColour(null) } })
                        for (c in colourChoices) {
                            DropdownMenuItem({ Text(c.name + c.range.let { r -> if (r.isEmpty()) "" else "  $r" }) },
                                { colourMenu = false; change { it.withColour(c) } }, leadingIcon = { ColourSwatch(c.name) })
                        }
                    }
                }
            }
            if (colourGrade != null) {
                LabeledRow("Range", colourGrade.range.ifEmpty { "No V grade" })
            } else RowItem(onClick = if (climb.comp && !climb.isGraded) null else ({ change { it.copy(isComp = !it.comp) } }), chevron = false) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Comp route", Modifier.weight(1f))
                    Switch(climb.comp, { on -> change { it.copy(isComp = on) } }, enabled = !(climb.comp && !climb.isGraded && climb.gymGrade == null))
                }
            }
            if (colourGrade != null) Box {
                LabeledRow("Felt grade", climb.feltGrade?.let { climb.gradeLabel } ?: "Not set") { gradeMenu = true }
                DropdownMenu(gradeMenu, { gradeMenu = false }) {
                    DropdownMenuItem({ Text("Not set") }, { gradeMenu = false; change { it.withFeltGrade(null) } })
                    climb.discipline.grades.forEachIndexed { i, g ->
                        DropdownMenuItem({ Text(g) }, { gradeMenu = false; change { it.withFeltGrade(i) } })
                    }
                }
            } else if (climb.gymGrade != null) Box {
                val grades = session?.let { model.addedGym(it.gymID) }?.alternateGrades(climb.discipline).orEmpty()
                val choices = (listOfNotNull(climb.gymGrade) + grades).distinct()
                LabeledRow("Grade", climb.gradeLabel) { gradeMenu = true }
                DropdownMenu(gradeMenu, { gradeMenu = false }) {
                    for (label in choices) {
                        DropdownMenuItem({ Text(label) }, { gradeMenu = false; change { it.copy(gymGrade = label) } })
                    }
                }
            } else Box {
                LabeledRow(if (climb.comp) "Felt grade" else "Grade", climb.gradeLabel.let { if (it == "–") "No grade" else it }) { gradeMenu = true }
                DropdownMenu(gradeMenu, { gradeMenu = false }) {
                    if (climb.comp) DropdownMenuItem({ Text("No grade") }, { gradeMenu = false; change { it.copy(grade = Climb.UNGRADED) } })
                    climb.discipline.grades.forEachIndexed { i, g ->
                        DropdownMenuItem({ Text(g) }, { gradeMenu = false; change { it.copy(grade = i) } })
                    }
                }
            }
        }
        for (kind in MediaKind.entries) {
            item(key = kind.name) {
                ClimbMediaSection(kind, climb.mediaURI(kind), climb.mediaFile(kind), linkMessage?.takeIf { it.first == kind }?.second,
                    onView = { view(kind) }, onChoose = { choose(kind) }, onRemove = { linkMessage = null; setLink(kind, null) })
            }
        }
        item { Explainer(MEDIA_FOOTER) }
        if (climb.routePhotoAssetID != null || climb.videoAssetID != null) {
            item { Explainer("This climb has a photo or video linked on an iPhone. The link is kept in backups but can't be opened on Android.") }
        }
        section {
            RowItem(onClick = {
                nav.popBackStack()
                model.logbook.update(sessionID) { s -> s.copy(climbs = s.climbs.filterNot { it.id == climbID }) }
            }, divider = false, chevron = false) { Text("Delete climb", color = Warn) }
        }
    }
    // Close the viewer when leaving this climb, unless it's already showing the next climb's video.
    DisposableEffect(Unit) { onDispose { if (viewer.shown === mine[0]) viewer.shown = null } }
}
