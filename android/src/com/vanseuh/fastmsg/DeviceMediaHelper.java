package com.vanseuh.fastmsg;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.Context;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Scans device GIFs and pictures from Android MediaStore (read-only)
 * and serves them to the WebView or ContentProvider on demand.
 */
public final class DeviceMediaHelper {
    public static final class MediaEntry {
        public final String id;
        public final Uri contentUri;
        public final String name;
        public final String mime;
        public final String kind;

        public MediaEntry(String id, Uri contentUri, String name, String mime, String kind) {
            this.id = id;
            this.contentUri = contentUri;
            this.name = name;
            this.mime = mime;
            this.kind = kind;
        }
    }

    private static final Object LOCK = new Object();
    private static final Map<String, MediaEntry> CACHE = new HashMap<String, MediaEntry>();

    private DeviceMediaHelper() {}

    public static String requiredPermission() {
        return Build.VERSION.SDK_INT >= 33
            ? Manifest.permission.READ_MEDIA_IMAGES
            : Manifest.permission.READ_EXTERNAL_STORAGE;
    }

    public static boolean hasReadPermission(Context ctx) {
        return ctx.checkSelfPermission(requiredPermission()) == PackageManager.PERMISSION_GRANTED;
    }

    public static String scanDeviceMediaJson(Context ctx) {
        if (!hasReadPermission(ctx)) {
            return "[]";
        }
        ContentResolver cr = ctx.getContentResolver();
        String[] projection = new String[]{
            MediaStore.Images.Media._ID,
            MediaStore.Images.Media.DISPLAY_NAME,
            MediaStore.Images.Media.MIME_TYPE,
            MediaStore.Images.Media.DATE_MODIFIED
        };
        String sortOrder = MediaStore.Images.Media.DATE_MODIFIED + " DESC";

        StringBuilder sb = new StringBuilder();
        sb.append('[');
        Map<String, MediaEntry> nextMap = new HashMap<String, MediaEntry>();
        int idx = 0;

        Cursor c = null;
        try {
            c = cr.query(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, projection, null, null, sortOrder);
            if (c != null) {
                int idCol = c.getColumnIndexOrThrow(MediaStore.Images.Media._ID);
                int nameCol = c.getColumnIndex(MediaStore.Images.Media.DISPLAY_NAME);
                int mimeCol = c.getColumnIndex(MediaStore.Images.Media.MIME_TYPE);

                while (c.moveToNext() && idx < 200) {
                    long rowId = c.getLong(idCol);
                    String name = nameCol >= 0 ? c.getString(nameCol) : null;
                    String mime = mimeCol >= 0 ? c.getString(mimeCol) : null;
                    if (name == null || name.isEmpty()) name = "image_" + rowId + ".jpg";
                    if (mime == null || mime.isEmpty()) {
                        mime = name.toLowerCase().endsWith(".gif") ? "image/gif" : "image/jpeg";
                    }
                    String lowerMime = mime.toLowerCase();
                    if (!lowerMime.startsWith("image/")) continue;

                    boolean isGif = "image/gif".equals(lowerMime) || name.toLowerCase().endsWith(".gif");
                    String kind = isGif ? "gif" : "sticker";
                    String devId = "dev-" + idx;
                    Uri contentUri = ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, rowId);
                    nextMap.put(devId, new MediaEntry(devId, contentUri, name, mime, kind));

                    if (idx > 0) sb.append(',');
                    sb.append("{\"id\":\"").append(devId)
                      .append("\",\"name\":\"").append(escapeJson(name))
                      .append("\",\"kind\":\"").append(kind)
                      .append("\",\"mime\":\"").append(escapeJson(mime))
                      .append("\"}");
                    idx++;
                }
            }
        } catch (Throwable ignored) {
        } finally {
            if (c != null) {
                try { c.close(); } catch (Throwable ignored) {}
            }
        }

        sb.append(']');
        synchronized (LOCK) {
            CACHE.clear();
            CACHE.putAll(nextMap);
        }
        return sb.toString();
    }

    public static MediaEntry getEntry(String id) {
        if (id == null) return null;
        synchronized (LOCK) {
            return CACHE.get(id);
        }
    }

    public static InputStream openEntryStream(Context ctx, MediaEntry entry) {
        if (entry == null) return null;
        try {
            return ctx.getContentResolver().openInputStream(entry.contentUri);
        } catch (Throwable ignored) {
            return null;
        }
    }

    public static File copyEntryToShareCache(Context ctx, String devId, String fallbackName, String mime) {
        MediaEntry entry = getEntry(devId);
        if (entry == null) return null;
        InputStream in = openEntryStream(ctx, entry);
        if (in == null) return null;
        try {
            String safeName = sanitizeFilename(entry.name != null ? entry.name : fallbackName, mime);
            File dir = new File(ctx.getCacheDir(), "shared_media");
            if (!dir.exists()) dir.mkdirs();
            File out = new File(dir, safeName);
            FileOutputStream fos = new FileOutputStream(out);
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) {
                fos.write(buf, 0, n);
            }
            fos.flush();
            fos.close();
            return out;
        } catch (Throwable ignored) {
            return null;
        } finally {
            try { in.close(); } catch (Throwable ignored) {}
        }
    }

    public static String sanitizeFilename(String name, String mime) {
        String clean = (name == null ? "" : name).replaceAll("[^a-zA-Z0-9._-]", "_");
        if (clean.isEmpty()) {
            clean = "image/gif".equalsIgnoreCase(mime) ? "fastmsg.gif" : "fastmsg.png";
        }
        return "share_" + clean;
    }

    private static String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\r", "").replace("\n", "");
    }
}
