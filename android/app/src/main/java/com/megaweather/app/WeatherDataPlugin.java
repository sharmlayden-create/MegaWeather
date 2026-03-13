package com.megaweather.app;

import android.content.SharedPreferences;
import android.content.Context;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

@CapacitorPlugin(name = "WeatherData")
public class WeatherDataPlugin extends Plugin {

    private static final String PREFS_NAME = "MegaWeatherData";

    @PluginMethod
    public void sync(PluginCall call) {
        String city = call.getString("city", "");
        String temperature = call.getString("temperature", "");
        String weather = call.getString("weather", "");
        String high = call.getString("high", "");
        String low = call.getString("low", "");
        String forecastStr = call.getString("forecast", "");

        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        SharedPreferences.Editor editor = prefs.edit();
        editor.putString("city", city);
        editor.putString("temperature", temperature);
        editor.putString("weather", weather);
        editor.putString("high", high);
        editor.putString("low", low);

        // 解析 4 天预报数据
        if (forecastStr != null && !forecastStr.isEmpty()) {
            try {
                JSONArray forecastArray = new JSONArray(forecastStr);
                int count = Math.min(forecastArray.length(), 4);
                for (int i = 0; i < count; i++) {
                    JSONObject item = forecastArray.getJSONObject(i);
                    editor.putString("forecast_day_" + i, item.optString("day", ""));
                    editor.putString("forecast_weather_" + i, item.optString("dayweather", ""));
                    editor.putString("forecast_temp_" + i, item.optString("daytemp", ""));
                }
            } catch (Exception e) {
                // 预报数据解析失败，忽略
            }
        }

        SimpleDateFormat sdf = new SimpleDateFormat("HH:mm", Locale.getDefault());
        editor.putString("updateTime", sdf.format(new Date()));
        editor.apply();

        // 刷新所有桌面小组件
        WeatherWidgetProvider.refreshAllWidgets(context);
        WeatherWidgetSmallProvider.refreshAllWidgets(context);

        JSObject ret = new JSObject();
        ret.put("success", true);
        call.resolve(ret);
    }
}
