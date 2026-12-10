package com.mc88.note88.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.text.SpannableString
import android.text.Spanned
import android.text.style.StrikethroughSpan
import android.view.View
import android.widget.RemoteViews
import com.mc88.note88.R
import com.mc88.note88.data.NoteStore

class TaskStyle(
    val layout: Int,
    val textOn: Int,
    val textDone: Int,
    val checkOn: Int,
    val checkOff: Int
)

object TaskStyles {
    val LIST = TaskStyle(
        R.layout.widget_tasks_list,
        0xFF2C2C2C.toInt(),
        0xFFA0A0A0.toInt(),
        R.drawable.ic_wl_on,
        R.drawable.ic_wl_off
    )
    val STICKY = TaskStyle(
        R.layout.widget_tasks_sticky,
        0xFF3D3722.toInt(),
        0xFF8A7F4E.toInt(),
        R.drawable.ic_ws_on,
        R.drawable.ic_ws_off
    )
    val CARD = TaskStyle(
        R.layout.widget_tasks_card,
        0xFFE8EAF0.toInt(),
        0xFF6B7280.toInt(),
        R.drawable.ic_w_check_on,
        R.drawable.ic_w_check_off
    )
}

abstract class TasksWidgetBase : AppWidgetProvider() {

    abstract val style: TaskStyle

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        render(context, appWidgetManager, appWidgetIds, javaClass, style)
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == ACTION_TOGGLE) {
            val id = intent.getStringExtra(EXTRA_ID)
            if (!id.isNullOrEmpty()) NoteStore.toggleTask(context, id)
            WidgetUpdater.updateAll(context)
            return
        }
        super.onReceive(context, intent)
    }

    companion object {
        const val ACTION_TOGGLE = "com.mc88.note88.action.TOGGLE_TASK"
        const val EXTRA_ID = "task_id"

        private val ROWS = intArrayOf(R.id.row_0, R.id.row_1, R.id.row_2, R.id.row_3, R.id.row_4, R.id.row_5)
        private val CHECKS = intArrayOf(R.id.chk_0, R.id.chk_1, R.id.chk_2, R.id.chk_3, R.id.chk_4, R.id.chk_5)
        private val TEXTS = intArrayOf(R.id.txt_0, R.id.txt_1, R.id.txt_2, R.id.txt_3, R.id.txt_4, R.id.txt_5)

        private fun togglePending(context: Context, provider: Class<*>, id: String): PendingIntent {
            val intent = Intent(context, provider)
                .setAction(ACTION_TOGGLE)
                .putExtra(EXTRA_ID, id)
                .setData(Uri.parse("note88://task/" + Uri.encode(id)))
            return PendingIntent.getBroadcast(
                context,
                0,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        }

        fun render(context: Context, manager: AppWidgetManager, ids: IntArray, provider: Class<*>, style: TaskStyle) {
            val snapshot = NoteStore.snapshot(context)
            val localized = WidgetUpdater.localized(context, snapshot.lang)
            val active = snapshot.tasks.filter { !it.done }
            val ordered = active + snapshot.tasks.filter { it.done }
            val views = RemoteViews(context.packageName, style.layout)

            views.setTextViewText(R.id.wt_title, localized.getString(R.string.widget_tasks_title))
            views.setTextViewText(R.id.wt_count, localized.getString(R.string.widget_tasks_left, active.size))
            views.setOnClickPendingIntent(R.id.wt_add, WidgetUpdater.openApp(context, "add_task"))
            views.setOnClickPendingIntent(R.id.wt_title, WidgetUpdater.openApp(context, "tasks"))

            for (i in ROWS.indices) {
                if (i < ordered.size) {
                    val task = ordered[i]
                    val label = SpannableString(task.text)
                    if (task.done) {
                        label.setSpan(StrikethroughSpan(), 0, label.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
                    }
                    views.setViewVisibility(ROWS[i], View.VISIBLE)
                    views.setTextViewText(TEXTS[i], label)
                    views.setTextColor(TEXTS[i], if (task.done) style.textDone else style.textOn)
                    views.setImageViewResource(CHECKS[i], if (task.done) style.checkOn else style.checkOff)
                    views.setOnClickPendingIntent(CHECKS[i], togglePending(context, provider, task.id))
                    views.setOnClickPendingIntent(TEXTS[i], WidgetUpdater.openApp(context, "tasks"))
                } else {
                    views.setViewVisibility(ROWS[i], View.GONE)
                }
            }

            if (ordered.isEmpty()) {
                views.setViewVisibility(R.id.wt_empty, View.VISIBLE)
                views.setTextViewText(R.id.wt_empty, localized.getString(R.string.widget_tasks_empty))
            } else {
                views.setViewVisibility(R.id.wt_empty, View.GONE)
            }

            if (ordered.size > ROWS.size) {
                views.setViewVisibility(R.id.wt_more, View.VISIBLE)
                views.setTextViewText(
                    R.id.wt_more,
                    localized.getString(R.string.widget_tasks_more, ordered.size - ROWS.size)
                )
            } else {
                views.setViewVisibility(R.id.wt_more, View.GONE)
            }

            manager.updateAppWidget(ids, views)
        }
    }
}

class TasksListWidget : TasksWidgetBase() {
    override val style: TaskStyle = TaskStyles.LIST
}

class TasksStickyWidget : TasksWidgetBase() {
    override val style: TaskStyle = TaskStyles.STICKY
}

class TasksCardWidget : TasksWidgetBase() {
    override val style: TaskStyle = TaskStyles.CARD
}
