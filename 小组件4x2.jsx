<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Apple Style Widget with Amap Data</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <style>
    /* 严格模拟 Apple 系统字体体系 */
    body {
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
  </style>
</head>
<body class="bg-[#e5e5ea] h-screen flex flex-col items-center justify-center relative overflow-hidden">

  <!-- Apple Medium Widget 尺寸 (约 348x155) -->
  <div id="widget-container" class="w-[348px] h-[155px] bg-gradient-to-b from-[#2A73DB] to-[#1A509E] rounded-[24px] p-[18px] text-white shadow-xl shadow-blue-500/20 flex justify-between box-border relative overflow-hidden transition-colors duration-500">
    
    <!-- 左侧：高现实况 (lives[0]) -->
    <div class="flex flex-col justify-between h-full w-[45%] z-10">
      <div class="flex flex-col">
        <h2 id="ui-city" class="text-[15px] font-semibold tracking-wide drop-shadow-md">--</h2>
        <div class="text-[54px] leading-[1.1] font-light tracking-tighter drop-shadow-md -ml-1 mt-0.5"><span id="ui-temp">--</span>°</div>
      </div>
      
      <div class="flex flex-col gap-0.5 mt-auto drop-shadow-md">
        <div id="ui-weather" class="text-[13px] font-medium">--</div>
        <div class="text-[13px] font-medium text-white/90">
          最高<span id="ui-high">--</span>° 最低<span id="ui-low">--</span>°
        </div>
      </div>
    </div>

    <!-- 右侧：预报 -->
    <div class="flex justify-between items-center h-full w-[55%] pl-2 z-10" id="ui-forecast">
      <!-- JS 动态渲染 -->
    </div>

  </div>

  <script>
    lucide.createIcons();

    // 模拟高德 API 返回数据
    const amapMockData = {
      live: {
        city: "北京市",
        weather: "晴",
        temperature: "21",
      },
      forecast: [
        { date: "2026-03-12", week: "4", dayweather: "晴", daytemp: "26", nighttemp: "11" },
        { date: "2026-03-13", week: "5", dayweather: "多云", daytemp: "24", nighttemp: "13" },
        { date: "2026-03-14", week: "6", dayweather: "阴", daytemp: "20", nighttemp: "10" },
        { date: "2026-03-15", week: "7", dayweather: "小雨", daytemp: "18", nighttemp: "9" }
      ]
    };

    const weatherIcons = {
      "晴": { icon: "sun", color: "text-yellow-300 fill-yellow-300" },
      "多云": { icon: "cloud-sun", color: "text-gray-100 fill-gray-200" },
      "阴": { icon: "cloud", color: "text-gray-300 fill-gray-300" },
      "小雨": { icon: "cloud-rain", color: "text-blue-200 fill-blue-300" },
      "雷阵雨": { icon: "cloud-lightning", color: "text-purple-200 fill-purple-300" },
      "default": { icon: "cloud", color: "text-white" }
    };

    const weekMap = { "1": "周一", "2": "周二", "3": "周三", "4": "周四", "5": "周五", "6": "周六", "7": "周日" };

    function renderWidget(data) {
      document.getElementById('ui-city').innerText = data.live.city;
      document.getElementById('ui-temp').innerText = data.live.temperature;
      document.getElementById('ui-weather').innerText = data.live.weather;
      document.getElementById('ui-high').innerText = data.forecast[0].daytemp;
      document.getElementById('ui-low').innerText = data.forecast[0].nighttemp;

      const forecastContainer = document.getElementById('ui-forecast');
      forecastContainer.innerHTML = ''; 

      data.forecast.slice(0, 4).forEach((cast, index) => {
        const isToday = index === 0;
        const dayLabel = isToday ? '今天' : weekMap[cast.week];
        const iconInfo = weatherIcons[cast.dayweather] || weatherIcons['default'];

        const colHtml = `
          <div class="flex flex-col items-center justify-between h-full py-1">
            <span class="text-[13px] font-semibold drop-shadow-md">${dayLabel}</span>
            <i data-lucide="${iconInfo.icon}" class="w-[22px] h-[22px] ${iconInfo.color} drop-shadow-md my-1"></i>
            <span class="text-[15px] font-semibold drop-shadow-md">${cast.daytemp}°</span>
          </div>
        `;
        forecastContainer.innerHTML += colHtml;
      });

      lucide.createIcons();
    }

    window.onload = () => {
      renderWidget(amapMockData);
    };
  </script>
</body>
</html>