package com.hilal.yoklama;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONObject;

public class Widget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) { update(ctx, mgr, ids); }

    static void updateAll(Context ctx) {
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, Widget.class));
            if (ids != null && ids.length > 0) update(ctx, mgr, ids);
        } catch (Exception e) { }
    }

    static void update(Context ctx, AppWidgetManager mgr, int[] ids) {
        String pkg = ctx.getPackageName();
        String title = "Yoklama Defteri", body = "Uygulamayı bir kez açınca bugünkü derslerin burada görünür.";
        try {
            JSONObject o = new JSONObject(MainActivity.prefs(ctx).getString("widget", "{}"));
            String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
            JSONObject days = o.optJSONObject("days");
            JSONObject d = days != null ? days.optJSONObject(today) : null;
            if (d == null) d = o.optJSONObject("fallback");
            if (d != null) { title = d.optString("t", title); body = d.optString("b", ""); }
        } catch (Exception e) { }
        int layout = ctx.getResources().getIdentifier("widget", "layout", pkg);
        int tId = ctx.getResources().getIdentifier("w_title", "id", pkg);
        int bId = ctx.getResources().getIdentifier("w_body", "id", pkg);
        int rId = ctx.getResources().getIdentifier("w_root", "id", pkg);
        RemoteViews rv = new RemoteViews(pkg, layout);
        rv.setTextViewText(tId, title);
        rv.setTextViewText(bId, body);
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        rv.setOnClickPendingIntent(rId, PendingIntent.getActivity(ctx, 1, open, PendingIntent.FLAG_UPDATE_CURRENT | Notif.IMMUTABLE));
        mgr.updateAppWidget(ids, rv);
    }
}
