package com.megaweather.app;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // 注册小组件数据同步插件
        registerPlugin(WeatherDataPlugin.class);
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        // 让内容延伸到系统栏区域
        WindowCompat.setDecorFitsSystemWindows(window, false);
        // 状态栏和导航栏完全透明
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);
        // 状态栏图标使用浅色（适配深色背景）
        WindowInsetsControllerCompat controller =
                WindowCompat.getInsetsController(window, window.getDecorView());
        controller.setAppearanceLightStatusBars(false);
        controller.setAppearanceLightNavigationBars(false);
    }
}
