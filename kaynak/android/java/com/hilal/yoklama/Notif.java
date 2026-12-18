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
    static final String MARK = "com.hilal.yoklama.MARK";
    static final String[] STS = {"present", "absent", "cancelled"};
    static final String CHANNEL = "yoklama";
    static final int IMMUTABLE = 0x04000000;

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (ACTION.equals(intent.getAction())) {
            show(ctx, intent.getIntExtra("id", 1), intent.getStringExtra("title"), intent.getStringExtra("text"), intent.getStringExtra("mark"), intent.getStringExtra("acts"));
        } else if (MARK.equals(intent.getAction())) {
            mark(ctx, intent);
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
                JSONObject mk = o.optJSONObject("mark");
                JSONArray acts = o.optJSONArray("acts");
                if (mk != null && acts != null && acts.length() == 3) {
                    i.putExtra("mark", mk.toString());
                    i.putExtra("acts", acts.optString(0) + "\n" + acts.optString(1) + "\n" + acts.optString(2));
                }
                PendingIntent pi = PendingIntent.getBroadcast(ctx, id, i, PendingIntent.FLAG_UPDATE_CURRENT | IMMUTABLE);
                if (am != null) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
                if (ids.length() > 0) ids.append(',');
                ids.append(id);
            }
        } catch (Exception e) { }
        p.edit().putString("plan", json).putString("ids", ids.toString()).apply();
    }

    /* Bildirimdeki düğmeye basılınca yoklamayı kaydet; uygulama açılınca JS bunları alır */
    static void mark(Context ctx, Intent intent) {
        int id = intent.getIntExtra("id", 0);
        String st = intent.getStringExtra("st");
        try {
            JSONObject m = new JSONObject(intent.getStringExtra("mark"));
            m.put("st", st);
            synchronized (Notif.class) {
                SharedPreferences p = MainActivity.prefs(ctx);
                JSONArray arr = new JSONArray(p.getString("marks", "[]"));
                arr.put(m);
                p.edit().putString("marks", arr.toString()).commit();
            }
        } catch (Exception e) { }
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(id);
        String label = intent.getStringExtra("label");
        try { android.widget.Toast.makeText(ctx, label == null ? "Kaydedildi" : "Kaydedildi: " + label, android.widget.Toast.LENGTH_SHORT).show(); } catch (Exception e) { }
        final MainActivity a = MainActivity.current;
        if (a != null) a.runOnUiThread(new Runnable() { public void run() { a.js("window.YoklamaPullMarks&&YoklamaPullMarks()"); } });
    }

    static String takeMarks(Context ctx) {
        synchronized (Notif.class) {
            SharedPreferences p = MainActivity.prefs(ctx);
            String s = p.getString("marks", "[]");
            p.edit().remove("marks").commit();
            return s;
        }
    }

    static void show(Context ctx, int id, String title, String text) { show(ctx, id, title, text, null, null); }

    static void show(Context ctx, int id, String title, String text, String mark, String acts) {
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
        if (mark != null && acts != null && Build.VERSION.SDK_INT >= 23) {
            String[] labels = acts.split("\n");
            for (int k = 0; k < STS.length && k < labels.length; k++) {
                Intent a = new Intent(ctx, Notif.class);
                a.setAction(MARK);
                a.putExtra("id", id);
                a.putExtra("mark", mark);
                a.putExtra("st", STS[k]);
                a.putExtra("label", labels[k]);
                PendingIntent pi = PendingIntent.getBroadcast(ctx, (id % 500000000) * 4 + k + 1, a, PendingIntent.FLAG_UPDATE_CURRENT | IMMUTABLE);
                b.addAction(new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(ctx, icon != 0 ? icon : android.R.drawable.ic_popup_reminder), labels[k], pi).build());
            }
        }
        try { nm.notify(id, b.build()); } catch (Exception e) { }
    }
}
