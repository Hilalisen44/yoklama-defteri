package com.hilal.yoklama;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

public class Notif extends BroadcastReceiver {
    static final String ACTION = "com.hilal.yoklama.NOTIFY";
    static final String CHANNEL = "yoklama";
    static final int IMMUTABLE = 0x04000000;

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (ACTION.equals(intent.getAction())) {
            show(ctx, intent.getIntExtra("id", 1), intent.getStringExtra("title"), intent.getStringExtra("text"));
        } else {
            schedule(ctx, MainActivity.prefs(ctx).getString("plan", "[]"));
            Widget.updateAll(ctx);
        }
    }

    static Intent alarmIntent(Context ctx) {
        Intent i = new Intent(ctx, Notif.class);
        i.setAction(ACTION);
        return i;
    }

    static synchronized void schedule(Context ctx, String json) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        SharedPreferences p = MainActivity.prefs(ctx);
        String old = p.getString("ids", "");
        if (am != null && old.length() > 0) {
            for (String s : old.split(",")) {
                try {
                    PendingIntent pi = PendingIntent.getBroadcast(ctx, Integer.parseInt(s), alarmIntent(ctx), PendingIntent.FLAG_NO_CREATE | IMMUTABLE);
                    if (pi != null) { am.cancel(pi); pi.cancel(); }
                } catch (Exception e) { }
            }
        }
        StringBuilder ids = new StringBuilder();
        long now = System.currentTimeMillis();
        try {
            JSONArray arr = new JSONArray(json);
            for (int k = 0; k < arr.length() && k < 60; k++) {
                JSONObject o = arr.getJSONObject(k);
                long t = o.getLong("t");
                if (t <= now) continue;
                int id = o.getInt("id");
                Intent i = alarmIntent(ctx);
                i.putExtra("id", id);
                i.putExtra("title", o.optString("title"));
                i.putExtra("text", o.optString("text"));
                PendingIntent pi = PendingIntent.getBroadcast(ctx, id, i, PendingIntent.FLAG_UPDATE_CURRENT | IMMUTABLE);
                if (am != null) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
                if (ids.length() > 0) ids.append(',');
                ids.append(id);
            }
        } catch (Exception e) { }
        p.edit().putString("plan", json).putString("ids", ids.toString()).apply();
    }

    static void show(Context ctx, int id, String title, String text) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Hatırlatmalar", NotificationManager.IMPORTANCE_DEFAULT);
            nm.createNotificationChannel(ch);
            b = new Notification.Builder(ctx, CHANNEL);
        } else {
            b = new Notification.Builder(ctx);
        }
        int icon = ctx.getResources().getIdentifier("ic_notif", "drawable", ctx.getPackageName());
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        b.setSmallIcon(icon != 0 ? icon : android.R.drawable.ic_popup_reminder)
         .setContentTitle(title == null ? "Yoklama Defteri" : title)
         .setContentText(text)
         .setStyle(new Notification.BigTextStyle().bigText(text))
         .setColor(0xff2445c4)
         .setAutoCancel(true)
         .setContentIntent(PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | IMMUTABLE));
        try { nm.notify(id, b.build()); } catch (Exception e) { }
    }
}
