package com.vanseuh.fastmsg;

import android.annotation.SuppressLint;
import android.content.Context;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Shared offline WebView configuration for both MainActivity and FastMsgImeService.
 * Uses origin https://fastmsg.local/ so localStorage & IndexedDB are shared seamlessly.
 */
public final class FastMsgWebHelper {
    public static final String ORIGIN = "https://fastmsg.local/";

    private FastMsgWebHelper() {}

    @SuppressLint("SetJavaScriptEnabled")
    public static void configure(WebView wv, final Context ctx, Object jsBridge) {
        WebSettings ws = wv.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setAllowFileAccess(false);
        ws.setAllowContentAccess(true);
        ws.setBuiltInZoomControls(false);
        ws.setDisplayZoomControls(false);
        ws.setLoadWithOverviewMode(true);
        ws.setUseWideViewPort(true);

        wv.addJavascriptInterface(jsBridge, "FastMsgAndroid");

        wv.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null || !"fastmsg.local".equalsIgnoreCase(uri.getHost())) {
                    return new WebResourceResponse("text/plain", "UTF-8", 403, "Offline", null, new ByteArrayInputStream(new byte[0]));
                }
                String path = uri.getPath();
                if ("/api/device-media".equals(path)) {
                    String json = DeviceMediaHelper.scanDeviceMediaJson(ctx);
                    return noCacheResponse("application/json", "UTF-8", new ByteArrayInputStream(json.getBytes(StandardCharsets.UTF_8)));
                }
                if ("/api/device-media-file".equals(path)) {
                    String id = uri.getQueryParameter("id");
                    DeviceMediaHelper.MediaEntry entry = DeviceMediaHelper.getEntry(id);
                    InputStream stream = DeviceMediaHelper.openEntryStream(ctx, entry);
                    if (entry != null && stream != null) {
                        Map<String, String> headers = new HashMap<String, String>();
                        headers.put("Cache-Control", "max-age=60");
                        return new WebResourceResponse(entry.mime, null, 200, "OK", headers, stream);
                    }
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
                }
                return super.shouldInterceptRequest(view, request);
            }
        });
    }

    private static WebResourceResponse noCacheResponse(String mime, String encoding, InputStream data) {
        Map<String, String> headers = new HashMap<String, String>();
        headers.put("Cache-Control", "no-store");
        return new WebResourceResponse(mime, encoding, 200, "OK", headers, data);
    }

    public static void loadAppHtml(WebView wv, Context ctx, boolean imeMode) {
        String html = readAssetHtml(ctx);
        String url = imeMode ? (ORIGIN + "index.html?ime=1") : (ORIGIN + "index.html");
        wv.loadDataWithBaseURL(url, html, "text/html", "UTF-8", null);
    }

    private static String readAssetHtml(Context ctx) {
        try {
            InputStream in = ctx.getAssets().open("Fast-msg.html");
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
            }
            in.close();
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        } catch (Throwable e) {
            return "<html><body style='background:#181a1d;color:#fff;font-family:sans-serif;padding:16px'>Failed to load Fast msg</body></html>";
        }
    }
}
