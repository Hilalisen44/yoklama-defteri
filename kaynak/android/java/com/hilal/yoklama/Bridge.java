package com.hilal.yoklama;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.webkit.JavascriptInterface;

public class Bridge {
    final MainActivity act;
    final Context app;
    final ClipboardManager cm;

    Bridge(MainActivity a) {
        act = a;
        app = a.getApplicationContext();
        cm = (ClipboardManager) a.getSystemService(Context.CLIPBOARD_SERVICE);
    }

    @JavascriptInterface
    public void share(String text) {
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType("text/plain");
        i.putExtra(Intent.EXTRA_TEXT, text);
        act.startActivity(Intent.createChooser(i, "Paylaş"));
    }

    @JavascriptInterface
    public void copy(String text) {
        if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Yoklama Defteri", text));
    }

    @JavascriptInterface
    public void saveFile(final String name, final String text) {
        act.runOnUiThread(new Runnable() { public void run() { act.saveDocument(name, text); } });
    }

    @JavascriptInterface
    public void saveFile2(final String name, final String text, final String mime) {
        act.runOnUiThread(new Runnable() { public void run() { act.saveDocument(name, text, mime); } });
    }

    @JavascriptInterface
    public void printHtml(final String html, final String title) {
        act.runOnUiThread(new Runnable() { public void run() { act.printHtml(html, title); } });
    }

    @JavascriptInterface
    public String takeMarks() { return Notif.takeMarks(app); }

    @JavascriptInterface
    public void schedule(String json) { Notif.schedule(app, json); }

    @JavascriptInterface
    public void updateWidget(String json) {
        MainActivity.prefs(app).edit().putString("widget", json).apply();
        Widget.updateAll(app);
    }

    @JavascriptInterface
    public void requestNotif() {
        act.runOnUiThread(new Runnable() { public void run() { act.requestNotif(); } });
    }

    @JavascriptInterface
    public String notifStatus() { return act.notifStatus(); }

    @JavascriptInterface
    public void vibrate(final int ms) { act.vibrate(Math.max(5, Math.min(ms, 80))); }

    @JavascriptInterface
    public void setBars(final boolean dark) {
        act.runOnUiThread(new Runnable() { public void run() { act.applyBars(dark); } });
    }
}
