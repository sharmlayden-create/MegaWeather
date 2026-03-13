package com.megaweather.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class WeatherWidgetProvider extends AppWidgetProvider {

    private static final String PREFS_NAME = "MegaWeatherData";

    private static final int[] FORECAST_DAY_IDS = {
            R.id.forecast_day_0, R.id.forecast_day_1, R.id.forecast_day_2, R.id.forecast_day_3
    };
    private static final int[] FORECAST_ICON_IDS = {
            R.id.forecast_icon_0, R.id.forecast_icon_1, R.id.forecast_icon_2, R.id.forecast_icon_3
    };
    private static final int[] FORECAST_TEMP_IDS = {
            R.id.forecast_temp_0, R.id.forecast_temp_1, R.id.forecast_temp_2, R.id.forecast_temp_3
    };

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    static void updateWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);

        String city = prefs.getString("city", "北京市");
        String temp = prefs.getString("temperature", "--");
        String weather = prefs.getString("weather", "未知");
        String high = prefs.getString("high", "--");
        String low = prefs.getString("low", "--");

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.weather_widget);
        views.setTextViewText(R.id.widget_city, city);
        views.setTextViewText(R.id.widget_temp, temp + "°");
        views.setTextViewText(R.id.widget_weather, weather);
        views.setTextViewText(R.id.widget_high_low, "最高" + high + "° 最低" + low + "°");

        // 设置 4 天预报
        for (int i = 0; i < 4; i++) {
            String dayLabel = prefs.getString("forecast_day_" + i, "");
            String dayWeather = prefs.getString("forecast_weather_" + i, "");
            String dayTemp = prefs.getString("forecast_temp_" + i, "");

            if (!dayLabel.isEmpty()) {
                views.setTextViewText(FORECAST_DAY_IDS[i], dayLabel);
            }
            if (!dayTemp.isEmpty()) {
                views.setTextViewText(FORECAST_TEMP_IDS[i], dayTemp + "°");
            }
            views.setImageViewResource(FORECAST_ICON_IDS[i], mapWeatherToIcon(dayWeather));
        }

        // 点击小组件打开主应用
        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }

    /**
     * 天气现象 → 图标资源映射
     */
    private static int mapWeatherToIcon(String weather) {
        if (weather == null || weather.isEmpty()) {
            return R.drawable.ic_weather_cloudy;
        }
        if (weather.contains("雷")) return R.drawable.ic_weather_thunder;
        if (weather.contains("雨")) return R.drawable.ic_weather_rain;
        if (weather.contains("阴")) return R.drawable.ic_weather_cloudy;
        if (weather.contains("云")) return R.drawable.ic_weather_cloud_sun;
        if (weather.contains("晴")) return R.drawable.ic_weather_sunny;
        return R.drawable.ic_weather_cloudy;
    }

    /**
     * 供 Capacitor 插件调用，刷新所有小组件实例
     */
    public static void refreshAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(
                new ComponentName(context, WeatherWidgetProvider.class));
        for (int id : ids) {
            updateWidget(context, manager, id);
        }
    }
}
