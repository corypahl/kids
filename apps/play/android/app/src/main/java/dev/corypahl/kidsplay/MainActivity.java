package dev.corypahl.kidsplay;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

public final class MainActivity extends Activity {
    private static final String APP_URL = "https://kids.corypahl.dev/play/";
    private static final int PURPLE = Color.rgb(39, 34, 69);
    private WebView web;
    private View error;
    private ProgressBar progress;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(PURPLE);
        getWindow().setNavigationBarColor(PURPLE);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        setContentView(root);

        web = new WebView(this);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        if (Build.VERSION.SDK_INT >= 26) settings.setSafeBrowsingEnabled(true);
        settings.setUserAgentString(settings.getUserAgentString() + " KidsPlayAndroid/1.0");
        WebView.setWebContentsDebuggingEnabled(
            (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);

        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) return false;
                String url = request.getUrl().toString();
                if (NavigationPolicy.isApprovedBrowserCommand(url)
                        && NavigationPolicy.isPlayUrl(view.getUrl())) {
                    openApprovedBrowser();
                    return true;
                }
                // No arbitrary URLs or intent/deep-link escapes inside the WebView.
                return !NavigationPolicy.isPlayUrl(url);
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showError();
            }
            @Override public void onPageFinished(WebView view, String url) {
                progress.setVisibility(View.GONE);
                if (NavigationPolicy.isPlayUrl(url)) error.setVisibility(View.GONE);
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        root.addView(web, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setIndeterminate(true);
        root.addView(progress, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, dp(4), Gravity.TOP));

        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        panel.setPadding(dp(24), dp(24), dp(24), dp(24));
        panel.setBackgroundColor(Color.WHITE);
        TextView message = new TextView(this);
        message.setText("Play Studio couldn't connect. Check Wi-Fi, then try again.");
        message.setTextSize(19);
        message.setGravity(Gravity.CENTER);
        panel.addView(message);
        Button retry = new Button(this);
        retry.setText("Try again");
        retry.setOnClickListener(v -> openHome());
        panel.addView(retry);
        FrameLayout.LayoutParams panelParams = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT, Gravity.CENTER);
        root.addView(panel, panelParams);
        error = panel;
        error.setVisibility(View.GONE);
        if (state != null && web.restoreState(state) != null) return;
        openHome();
    }

    private int dp(int value) {
        return (int) (value * getResources().getDisplayMetrics().density + .5f);
    }

    private void showError() {
        progress.setVisibility(View.GONE);
        error.setVisibility(View.VISIBLE);
    }

    private void openHome() {
        error.setVisibility(View.GONE);
        progress.setVisibility(View.VISIBLE);
        web.loadUrl(APP_URL);
    }

    private void openApprovedBrowser() {
        // Parental Control owns pairing, allowlist, usage ledger and screen-time rules.
        // This app intentionally does not duplicate policy, credentials or snapshots.
        Intent intent = new Intent("dev.corypahl.parentalcontrol.OPEN_APPROVED_BROWSER");
        intent.setClassName("dev.corypahl.parentalcontrol",
            "dev.corypahl.parentalcontrol.BrowserActivity");
        try { startActivity(intent); }
        catch (ActivityNotFoundException ignored) {
            android.widget.Toast.makeText(this,
                "Install or update Parental Control to open approved websites.",
                android.widget.Toast.LENGTH_LONG).show();
        } catch (SecurityException ignored) {
            android.widget.Toast.makeText(this,
                "The parental browser isn't enabled yet.",
                android.widget.Toast.LENGTH_LONG).show();
        }
    }

    @Override public void onSaveInstanceState(Bundle out) {
        web.saveState(out);
        super.onSaveInstanceState(out);
    }

    @Override @Deprecated public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }
}
