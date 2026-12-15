package com.vanseuh.fastmsg;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.List;

/**
 * Manager & Setup screen for Fast msg on Android.
 * Lets the user enable/switch to the Fast msg Keyboard, grant media permission,
 * and manage saved messages/GIFs using their regular phone keyboard.
 */
public class MainActivity extends Activity {
    private static final int REQ_FILE_CHOOSER = 2001;
    private static final int REQ_MEDIA_PERM = 2002;

    private WebView _webView;
    private Button _permBtn;
    private ValueCallback<Uri[]> _fileCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.parseColor("#181A1D"));

        // Top Setup Bar
        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        int padH = dp(8);
        int padV = dp(6);
        bar.setPadding(padH, padV, padH, padV);
        bar.setBackgroundColor(Color.parseColor("#181A1D"));

        Button enableBtn = makeBarButton("1. Enable Keyboard", "#3D9941", "#FFFFFF");
        enableBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                try {
                    startActivity(new Intent(Settings.ACTION_INPUT_METHOD_SETTINGS));
                } catch (Throwable t) {
                    Toast.makeText(MainActivity.this, "Open System Settings > Keyboard", Toast.LENGTH_SHORT).show();
                }
            }
        });

        Button pickBtn = makeBarButton("2. Select Keyboard", "#2A2E34", "#E5E7EB");
        pickBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                InputMethodManager imm = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
                if (imm != null) {
                    imm.showInputMethodPicker();
                }
            }
        });

        _permBtn = makeBarButton("Allow Media", "#2A6F2E", "#FFFFFF");
        _permBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                requestPermissions(new String[]{DeviceMediaHelper.requiredPermission()}, REQ_MEDIA_PERM);
            }
        });

        LinearLayout.LayoutParams lp1 = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        lp1.rightMargin = dp(6);
        LinearLayout.LayoutParams lp2 = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        lp2.rightMargin = dp(6);
        LinearLayout.LayoutParams lp3 = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);

        bar.addView(enableBtn, lp1);
        bar.addView(pickBtn, lp2);
        bar.addView(_permBtn, lp3);

        // WebView sharing origin https://fastmsg.local/ with FastMsgImeService
        _webView = new WebView(this);
        FastMsgWebHelper.configure(_webView, this, new ManagerJsBridge());
        _webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> filePathCallback, FileChooserParams fileChooserParams) {
                if (_fileCallback != null) {
                    _fileCallback.onReceiveValue(null);
                }
                _fileCallback = filePathCallback;
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("image/*");
                intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    startActivityForResult(Intent.createChooser(intent, "Select GIFs or Stickers"), REQ_FILE_CHOOSER);
                    return true;
                } catch (Throwable t) {
                    _fileCallback = null;
                    return false;
                }
            }
        });

        root.addView(bar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        root.addView(_webView, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        setContentView(root);

        refreshPermissionButton();
        FastMsgWebHelper.loadAppHtml(_webView, this, false);
    }

    private Button makeBarButton(String label, String bgHex, String textHex) {
        Button btn = new Button(this);
        btn.setText(label);
        btn.setAllCaps(false);
        btn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        btn.setTextColor(Color.parseColor(textHex));
        btn.setPadding(dp(8), dp(6), dp(8), dp(6));
        btn.setMinHeight(0);
        btn.setMinimumHeight(0);
        GradientDrawable gd = new GradientDrawable();
        gd.setColor(Color.parseColor(bgHex));
        gd.setCornerRadius(dp(4));
        btn.setBackground(gd);
        return btn;
    }

    private void refreshPermissionButton() {
        if (_permBtn != null) {
            _permBtn.setVisibility(DeviceMediaHelper.hasReadPermission(this) ? View.GONE : View.VISIBLE);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        refreshPermissionButton();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_MEDIA_PERM) {
            refreshPermissionButton();
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                FastMsgWebHelper.loadAppHtml(_webView, this, false);
            }
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE_CHOOSER && _fileCallback != null) {
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                ClipData clip = data.getClipData();
                if (clip != null && clip.getItemCount() > 0) {
                    List<Uri> list = new ArrayList<Uri>();
                    for (int i = 0; i < clip.getItemCount(); i++) {
                        Uri u = clip.getItemAt(i).getUri();
                        if (u != null) list.add(u);
                    }
                    results = list.toArray(new Uri[0]);
                } else if (data.getData() != null) {
                    results = new Uri[]{data.getData()};
                }
            }
            _fileCallback.onReceiveValue(results);
            _fileCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (_webView != null && _webView.canGoBack()) {
            _webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private final class ManagerJsBridge {
        @JavascriptInterface
        public boolean isIme() {
            return false;
        }
    }
}
