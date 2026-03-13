<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Apple Style 2x2 Widget</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
  </style>
</head>
<body class="bg-[#e5e5ea] h-screen flex flex-col items-center justify-center relative overflow-hidden">

  <!-- Apple Small Widget 尺寸 (约 155x155) -->
  <div id="widget-container" class="w-[155px] h-[155px] bg-gradient-to-b from-[#2A73DB] to-[#1A509E] rounded-[22px] p-3.5 text-white shadow-xl shadow-blue-500/20 flex flex-col justify-between box-border relative overflow-hidden transition-colors duration-500">
    
    <!-- 顶部：城市名与天气图标 -->
    <div class="flex justify-between items-start z-10">
      <h2 id="ui-city" class="text-[15px] font-semibold tracking-wide drop-shadow-md">北京市</h2>
      <i data-lucide="sun" id="ui-icon" class="w-[20px] h-[20px] text-yellow-300 fill-yellow-300 drop-shadow-md"></i>
    </div>

    <!-- 中间：超大温度 -->
    <div class="z-10 mt-1">
      <div class="text-[48px] leading-[1] font-light tracking-tighter drop-shadow-md -ml-0.5"><span id="ui-temp">21</span>°</div>
    </div>
    
    <!-- 底部：天气描述与温区 -->
    <div class="flex flex-col gap-0.5 mt-auto z-10 drop-shadow-md">
      <div id="ui-weather" class="text-[13px] font-medium leading-none mb-0.5">晴</div>
      <div class="text-[12px] font-medium text-white/90 leading-none">
        最高<span id="ui-high">26</span>° 最低<span id="ui-low">11</span>°
      </div>
    </div>

  </div>

  <script>
    lucide.createIcons();
  </script>
</body>
</html>