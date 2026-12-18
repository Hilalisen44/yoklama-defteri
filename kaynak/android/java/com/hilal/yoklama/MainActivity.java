package com.hilal.yoklama;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.widget.LinearLayout;
import android.content.res.Configuration;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.widget.Toast;
import java.io.OutputStream;

public class MainActivity extends Activity {
    static final int REQ_FILE = 2, REQ_SAVE = 3, REQ_CAM = 10, REQ_NOTIF = 11;
    static final String NOTIF_PERM = "android.permission.POST_NOTIFICATIONS";
    WebView web;
    View topBar, bottomBar;
    boolean darkBars;
    ValueCallback<Uri[]> fileCb;
    PermissionRequest pendingPerm;
    String pendingSave, pendingName;
    WebView printView;
    static MainActivity current;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        current = this;
        darkBars = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        Window w = getWindow();
        w.setStatusBarColor(0);
        w.setNavigationBarColor(0);
        try { Window.class.getMethod("setDecorFitsSystemWindows", boolean.class).invoke(w, false); }
        catch (Exception e) { w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION); }
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        topBar = new View(this);
        bottomBar = new View(this);
        web = new WebView(this);
        web.setBackgroundColor(darkBars ? 0xff0b1020 : 0xffe7ebf3);
        root.addView(topBar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0));
        root.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        root.addView(bottomBar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0));
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            public WindowInsets onApplyWindowInsets(View v, WindowInsets ins) {
                topBar.getLayoutParams().height = ins.getSystemWindowInsetTop();
                bottomBar.getLayoutParams().height = ins.getSystemWindowInsetBottom();
                v.setPadding(ins.getSystemWindowInsetLeft(), 0, ins.getSystemWindowInsetRight(), 0);
                topBar.requestLayout();
                bottomBar.requestLayout();
                return ins;
            }
        });
        applyBars(darkBars);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { }
                    return true;
                }
                return false;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest r) {
                runOnUiThread(new Runnable() { public void run() { handlePermission(r); } });
            }
            @Override
            public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try {
                    startActivityForResult(p.createIntent(), REQ_FILE);
                } catch (Exception e) {
                    fileCb = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(this), "YoklamaApp");
        setContentView(root);
        web.loadUrl("file:///android_asset/index.html");
    }

    void applyBars(boolean dark) {
        darkBars = dark;
        if (topBar == null) return;
        topBar.setBackgroundColor(dark ? 0xff0b1020 : 0xffe7ebf3);
        bottomBar.setBackgroundColor(dark ? 0xff141b2f : 0xffffffff);
        web.setBackgroundColor(dark ? 0xff0b1020 : 0xffe7ebf3);
        View d = getWindow().getDecorView();
        int f = View.SYSTEM_UI_FLAG_LAYOUT_STABLE;
        if (!dark) f |= 0x2000; // açık durum çubuğu: koyu simgeler
        if (!dark && Build.VERSION.SDK_INT >= 26) f |= 0x10; // açık gezinme çubuğu: koyu simgeler
        if (Build.VERSION.SDK_INT < 30) f |= View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
        d.setSystemUiVisibility(f);
        if (Build.VERSION.SDK_INT >= 30) {
            try {
                Object c = Window.class.getMethod("getInsetsController").invoke(getWindow());
                // 0x08 açık durum çubuğu, 0x10 açık gezinme çubuğu: açık temada ikisi de koyu simgeli
                c.getClass().getMethod("setSystemBarsAppearance", int.class, int.class).invoke(c, dark ? 0 : 0x18, 0x18);
            } catch (Exception e) { }
        }
    }

    void vibrate(int ms) {
        try {
            android.os.Vibrator v = (android.os.Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null) return;
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(android.os.VibrationEffect.createOneShot(ms, android.os.VibrationEffect.DEFAULT_AMPLITUDE));
            else v.vibrate(ms);
        } catch (Exception e) { }
    }

    void handlePermission(PermissionRequest r) {
        boolean wantsCam = false;
        for (String res : r.getResources()) if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(res)) wantsCam = true;
        if (!wantsCam) { r.deny(); return; }
        if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
        } else {
            if (pendingPerm != null) pendingPerm.deny();
            pendingPerm = r;
            requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAM);
        }
    }

    void saveDocument(String name, String text) { saveDocument(name, text, "application/json"); }

    void saveDocument(String name, String text, String mime) {
        pendingSave = text;
        pendingName = name;
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(mime == null || mime.length() == 0 ? "application/octet-stream" : mime);
        i.putExtra(Intent.EXTRA_TITLE, name);
        try { startActivityForResult(i, REQ_SAVE); }
        catch (Exception e) { pendingSave = null; Toast.makeText(this, "Dosya kaydedilemedi", Toast.LENGTH_LONG).show(); }
    }

    void requestNotif() {
        if (Build.VERSION.SDK_INT >= 33) {
            prefs(this).edit().putBoolean("notifAsked", true).apply();
            requestPermissions(new String[]{NOTIF_PERM}, REQ_NOTIF);
        } else {
            js("window.YoklamaNotifResult&&YoklamaNotifResult(" + notifEnabled(this) + ")");
        }
    }

    String notifStatus() {
        if (Build.VERSION.SDK_INT >= 33) {
            if (checkSelfPermission(NOTIF_PERM) == PackageManager.PERMISSION_GRANTED) return notifEnabled(this) ? "granted" : "denied";
            return prefs(this).getBoolean("notifAsked", false) ? "denied" : "default";
        }
        return notifEnabled(this) ? "granted" : "denied";
    }

    static boolean notifEnabled(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        return nm != null && nm.areNotificationsEnabled();
    }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("yd", Context.MODE_PRIVATE); }

    void js(String code) { if (web != null) web.evaluateJavascript(code, null); }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == REQ_FILE) {
            if (fileCb != null) fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            fileCb = null;
        } else if (req == REQ_SAVE) {
            String text = pendingSave;
            pendingSave = null;
            if (res == RESULT_OK && data != null && data.getData() != null && text != null) {
                try {
                    OutputStream os = getContentResolver().openOutputStream(data.getData());
                    os.write(text.getBytes("UTF-8"));
                    os.close();
                    Toast.makeText(this, "Kaydedildi", Toast.LENGTH_SHORT).show();
                    String n = pendingName == null ? "" : pendingName.replace("\\", "").replace("'", "");
                    js("window.YoklamaSaved&&YoklamaSaved('" + n + "')");
                } catch (Exception e) {
                    Toast.makeText(this, "Dosya kaydedilemedi", Toast.LENGTH_LONG).show();
                }
            }
        }
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] results) {
        boolean ok = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
        if (req == REQ_CAM && pendingPerm != null) {
            if (ok) pendingPerm.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else pendingPerm.deny();
            pendingPerm = null;
        } else if (req == REQ_NOTIF) {
            js("window.YoklamaNotifResult&&YoklamaNotifResult(" + ok + ")");
        }
    }

    /* Dönem raporunu Android'in yazdırma ekranına gönderir; oradan "PDF olarak kaydet" seçilir */
    void printHtml(String html, final String title) {
        final WebView pv = new WebView(this);
        printView = pv;
        pv.getSettings().setJavaScriptEnabled(false);
        pv.setWebViewClient(new WebViewClient() {
            boolean done;
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }
            @Override
            public void onPageFinished(WebView v, String url) {
                if (done) return;
                done = true;
                try {
                    PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    PrintDocumentAdapter ad = v.createPrintDocumentAdapter(title);
                    pm.print(title, ad, new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Yazdırma açılamadı", Toast.LENGTH_LONG).show();
                }
            }
        });
        pv.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "UTF-8", null);
    }

    @Override
    protected void onDestroy() {
        if (current == this) current = null;
        super.onDestroy();
    }

    @Override
    protected void onResume() {
        super.onResume();
        current = this;
        js("window.YoklamaResume&&YoklamaResume()");
    }

    @Override
    public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("!!(window.YoklamaBack&&window.YoklamaBack())", new ValueCallback<String>() {
            public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); }
        });
    }
}
