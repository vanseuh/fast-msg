package com.vanseuh.fastmsg;

import android.content.ClipDescription;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.inputmethodservice.InputMethodService;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import android.view.inputmethod.InputContentInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;

/**
 * Android Keyboard (InputMethodService) that embeds Fast msg directly inside
 * the phone's keyboard area and inserts messages, emojis, GIFs, and pictures
 * straight into the active app (WhatsApp, Instagram, Messages, etc.).
 */
public class FastMsgImeService extends InputMethodService {
    private WebView _webView;
    private final Handler _mainHandler = new Handler(Looper.getMainLooper());

    @Override
    public View onCreateInputView() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.parseColor("#181A1D"));

        // Compact Keyboard Header Strip
        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(dp(8), dp(4), dp(8), dp(4));
        bar.setBackgroundColor(Color.parseColor("#181A1D"));

        TextView badge = new TextView(this);
        badge.setText("msg");
        badge.setTextColor(Color.WHITE);
        badge.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
        badge.setPadding(dp(6), dp(2), dp(6), dp(2));
        GradientDrawable badgeBg = new GradientDrawable();
        badgeBg.setColor(Color.parseColor("#3D9941"));
        badgeBg.setCornerRadius(dp(4));
        badge.setBackground(badgeBg);

        TextView title = new TextView(this);
        title.setText("Fast msg");
        title.setTextColor(Color.parseColor("#E5E7EB"));
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        titleLp.leftMargin = dp(7);

        Button settingsBtn = makeKeyButton("Manage", "#2A2E34");
        settingsBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent i = new Intent(FastMsgImeService.this, MainActivity.class);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            }
        });

        Button switchBtn = makeKeyButton("⌨", "#2A2E34");
        switchBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                switchKeyboard();
            }
        });

        Button backBtn = makeKeyButton("⌫", "#2A2E34");
        backBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                sendBackspace();
            }
        });

        Button enterBtn = makeKeyButton("↵", "#3D9941");
        enterBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                sendEnterOrAction();
            }
        });

        bar.addView(badge);
        bar.addView(title, titleLp);
        bar.addView(settingsBtn, makeKeyLp());
        bar.addView(switchBtn, makeKeyLp());
        bar.addView(backBtn, makeKeyLp());
        bar.addView(enterBtn, makeKeyLpLast());

        _webView = new WebView(this);
        FastMsgWebHelper.configure(_webView, this, new ImeJsBridge());
        FastMsgWebHelper.loadAppHtml(_webView, this, true);

        root.addView(bar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(38)));
        root.addView(_webView, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(290)));
        return root;
    }

    @Override
    public void onStartInputView(EditorInfo info, boolean restarting) {
        super.onStartInputView(info, restarting);
        if (_webView != null) {
            _webView.onResume();
        }
    }

    @Override
    public void onFinishInputView(boolean finishingInput) {
        super.onFinishInputView(finishingInput);
        if (_webView != null) {
            _webView.onPause();
        }
    }

    private Button makeKeyButton(String label, String bgHex) {
        Button b = new Button(this);
        b.setText(label);
        b.setAllCaps(false);
        b.setTextColor(Color.WHITE);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        b.setPadding(dp(9), dp(3), dp(9), dp(3));
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        b.setMinHeight(0);
        b.setMinimumHeight(0);
        GradientDrawable gd = new GradientDrawable();
        gd.setColor(Color.parseColor(bgHex));
        gd.setCornerRadius(dp(4));
        b.setBackground(gd);
        return b;
    }

    private LinearLayout.LayoutParams makeKeyLp() {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(28));
        lp.rightMargin = dp(5);
        return lp;
    }

    private LinearLayout.LayoutParams makeKeyLpLast() {
        return new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(28));
    }

    private void switchKeyboard() {
        try {
            if (Build.VERSION.SDK_INT >= 28 && switchToPreviousInputMethod()) {
                return;
            }
        } catch (Throwable ignored) {}
        InputMethodManager imm = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
        if (imm != null) {
            imm.showInputMethodPicker();
        }
    }

    private void sendBackspace() {
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return;
        CharSequence selected = ic.getSelectedText(0);
        if (selected != null && selected.length() > 0) {
            ic.commitText("", 1);
        } else {
            ic.deleteSurroundingText(1, 0);
        }
    }

    private void sendEnterOrAction() {
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return;
        EditorInfo ei = getCurrentInputEditorInfo();
        if (ei != null) {
            int action = ei.imeOptions & EditorInfo.IME_MASK_ACTION;
            if (action != EditorInfo.IME_ACTION_NONE && action != EditorInfo.IME_ACTION_UNSPECIFIED && (ei.imeOptions & EditorInfo.IME_FLAG_NO_ENTER_ACTION) == 0) {
                ic.performEditorAction(action);
                return;
            }
        }
        ic.sendKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ENTER));
        ic.sendKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_ENTER));
    }

    private void commitMediaFile(File file, String name, String mime) {
        if (file == null || !file.exists()) {
            Toast.makeText(this, "Could not prepare media file", Toast.LENGTH_SHORT).show();
            return;
        }
        InputConnection ic = getCurrentInputConnection();
        EditorInfo ei = getCurrentInputEditorInfo();
        if (ic == null || ei == null) return;

        String effectiveMime = (mime == null || mime.isEmpty()) ? "image/png" : mime;
        if (!isMimeSupported(ei, effectiveMime)) {
            Toast.makeText(this, "This input box only accepts text", Toast.LENGTH_SHORT).show();
            return;
        }

        Uri contentUri = Uri.parse("content://" + FastMsgContentProvider.AUTHORITY + "/" + Uri.encode(file.getName()));
        ClipDescription desc = new ClipDescription(name != null ? name : "Fast msg media", new String[]{effectiveMime});
        InputContentInfo info = new InputContentInfo(contentUri, desc, null);
        boolean ok = ic.commitContent(info, InputConnection.INPUT_CONTENT_GRANT_READ_URI_PERMISSION, null);
        if (!ok) {
            Toast.makeText(this, "App rejected media insert", Toast.LENGTH_SHORT).show();
        }
    }

    private static boolean isMimeSupported(EditorInfo ei, String mime) {
        if (ei == null || ei.contentMimeTypes == null) return false;
        for (String supported : ei.contentMimeTypes) {
            if (ClipDescription.compareMimeTypes(mime, supported)) {
                return true;
            }
        }
        return false;
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private final class ImeJsBridge {
        @JavascriptInterface
        public void insertText(final String text) {
            if (text == null) return;
            _mainHandler.post(new Runnable() {
                @Override
                public void run() {
                    InputConnection ic = getCurrentInputConnection();
                    if (ic != null) {
                        ic.commitText(text, 1);
                    }
                }
            });
        }

        @JavascriptInterface
        public void insertDeviceMedia(final String devId, final String name, final String mime) {
            _mainHandler.post(new Runnable() {
                @Override
                public void run() {
                    File cached = DeviceMediaHelper.copyEntryToShareCache(FastMsgImeService.this, devId, name, mime);
                    commitMediaFile(cached, name, mime);
                }
            });
        }

        @JavascriptInterface
        public void insertMediaBase64(final String name, final String mime, final String base64) {
            if (base64 == null) return;
            _mainHandler.post(new Runnable() {
                @Override
                public void run() {
                    try {
                        byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                        File dir = new File(getCacheDir(), "shared_media");
                        if (!dir.exists()) dir.mkdirs();
                        File out = new File(dir, DeviceMediaHelper.sanitizeFilename(name, mime));
                        FileOutputStream fos = new FileOutputStream(out);
                        fos.write(bytes);
                        fos.flush();
                        fos.close();
                        commitMediaFile(out, name, mime);
                    } catch (Throwable t) {
                        Toast.makeText(FastMsgImeService.this, "Failed to insert media", Toast.LENGTH_SHORT).show();
                    }
                }
            });
        }
    }
}
