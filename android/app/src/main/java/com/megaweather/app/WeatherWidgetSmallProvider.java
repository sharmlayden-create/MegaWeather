package com.megaweather.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class WeatherWidgetSmallProvider extends AppWidgetProvider {

    private static final String PREFS_NAME = "MegaWeatherData";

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

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.weather_widget_small);
        views.setTextViewText(R.id.widget_small_city, city);
        views.setTextViewText(R.id.widget_small_temp, temp + "°");
        views.setTextViewText(R.id.widget_small_weather, weather);
        views.setTextViewText(R.id.widget_small_high_low, "最高" + high + "° 最低" + low + "°");
        views.setImageViewResource(R.id.widget_small_icon, mapWeatherToIcon(weather));

        // 点击小组件打开主应用
        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_small_root, pendingIntent);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }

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

    public static void refreshAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(
                new ComponentName(context, WeatherWidgetSmallProvider.class));
        for (int id : ids) {
            updateWidget(context, manager, id);
        }
    }
}
