import React, { useState, useEffect } from 'react';
import {
  Search, MapPin, Sun, CloudRain, Cloud, Wind,
  Droplets, Eye, Sunrise, Sunset, Navigation, CloudLightning, X, AlertCircle, Clock, CalendarDays
} from 'lucide-react';
import { Capacitor, registerPlugin } from '@capacitor/core';

const WeatherData = registerPlugin('WeatherData');

const GAODE_KEY = '2bc7f30dc77ea6eda286775e99ce9cbb';

// 星期映射
const weekMap = { "1": "周一", "2": "周二", "3": "周三", "4": "周四", "5": "周五", "6": "周六", "7": "周日" };

// 同步天气数据到原生侧（供桌面小组件使用）
const syncToWidget = async (cityData) => {
  if (Capacitor.isNativePlatform()) {
    try {
      // 构造 4 天预报数组供小组件使用
      const forecast = (cityData.forecastCasts || []).slice(0, 4).map((cast, idx) => ({
        day: idx === 0 ? "今天" : weekMap[cast.week] || cast.week,
        dayweather: cast.dayweather,
        daytemp: cast.daytemp,
      }));
      await WeatherData.sync({
        city: cityData.city,
        temperature: String(cityData.temp),
        weather: cityData.condition,
        high: String(cityData.high),
        low: String(cityData.low),
        forecast: JSON.stringify(forecast),
      });
    } catch {}
  }
};

// 延迟函数：用于强制等待，防止 QPS 限制
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// 高德天气描述转换为 UI 数据
const getGaodeVisuals = (weatherStr, size = "large") => {
  const iconClass = size === "large" ? "w-8 h-8" : size === "medium" ? "w-6 h-6" : "w-5 h-5";
  
  if (weatherStr.includes("晴")) return { condition: weatherStr, icon: <Sun className={`${iconClass} text-yellow-300`} />, bg: "from-blue-400 to-blue-600", type: "clear" };
  if (weatherStr.includes("云")) return { condition: weatherStr, icon: <Cloud className={`${iconClass} text-gray-200`} />, bg: "from-blue-300 to-gray-500", type: "cloud" };
  if (weatherStr.includes("雷")) return { condition: weatherStr, icon: <CloudLightning className={`${iconClass} text-yellow-400`} />, bg: "from-slate-700 to-indigo-900", type: "thunder" };
  if (weatherStr.includes("雨")) return { condition: weatherStr, icon: <CloudRain className={`${iconClass} text-blue-300`} />, bg: "from-gray-600 to-gray-800", type: "rain" };
  if (weatherStr.includes("雾") || weatherStr.includes("霾")) return { condition: weatherStr, icon: <Wind className={`${iconClass} text-gray-300`} />, bg: "from-gray-400 to-gray-600", type: "fog" };
  
  return { condition: weatherStr || "未知", icon: <Cloud className={iconClass} />, bg: "from-gray-500 to-gray-700", type: "cloud" };
};

const DEFAULT_CITIES = [
  { id: 1, city: "北京市", adcode: "110100" },
  { id: 2, city: "上海市", adcode: "310100" },
  { id: 3, city: "深圳市", adcode: "440300" }
];

// 从 localStorage 读取城市列表，无则用默认
const loadCities = () => {
  try {
    const saved = localStorage.getItem('megaweather_cities');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return DEFAULT_CITIES;
};

// 保存城市列表到 localStorage
const saveCities = (weatherList) => {
  try {
    const cityList = weatherList.map(w => ({ id: w.id, city: w.city, adcode: w.adcode }));
    localStorage.setItem('megaweather_cities', JSON.stringify(cityList));
  } catch {}
};

export default function App() {
  const [weatherData, setWeatherData] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [globalError, setGlobalError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchError, setSearchError] = useState("");

  const fetchCityWeather = async (adcode, cityName, id) => {
    const liveRes = await fetch(`https://restapi.amap.com/v3/weather/weatherInfo?city=${adcode}&key=${GAODE_KEY}&extensions=base`);
    const liveData = await liveRes.json();
    
    await sleep(500);
    
    const forecastRes = await fetch(`https://restapi.amap.com/v3/weather/weatherInfo?city=${adcode}&key=${GAODE_KEY}&extensions=all`);
    const forecastData = await forecastRes.json();
    
    if (liveData.status !== "1") throw new Error(`[${liveData.infocode}] ${liveData.info}`);
    if (forecastData.status !== "1") throw new Error(`[${forecastData.infocode}] ${forecastData.info}`);

    const live = liveData.lives[0];
    const forecast = forecastData.forecasts[0];
    const visuals = getGaodeVisuals(live.weather);
    
    const currentTemp = parseInt(live.temperature, 10);
    const hourly = Array.from({ length: 6 }).map((_, idx) => ({
      time: idx === 0 ? "现在" : `${(new Date().getHours() + idx * 2) % 24}时`,
      temp: currentTemp + Math.round(Math.sin(idx) * 2),
      icon: getGaodeVisuals(live.weather, "medium").icon
    }));

    const daily = forecast.casts.map((cast, idx) => {
      const dateParts = cast.date.split("-");
      return {
        day: idx === 0 ? "今天" : `${dateParts[1]}/${dateParts[2]}`,
        min: parseInt(cast.nighttemp, 10),
        max: parseInt(cast.daytemp, 10),
        icon: getGaodeVisuals(cast.dayweather, "small").icon,
        progress: 40 + Math.random() * 40 
      };
    });

    return {
      id, city: cityName || live.city, adcode, temp: currentTemp,
      high: parseInt(forecast.casts[0].daytemp, 10), low: parseInt(forecast.casts[0].nighttemp, 10),
      condition: live.weather, bg: visuals.bg, icon: visuals.icon, weatherType: visuals.type,
      hourly, daily, forecastCasts: forecast.casts,
      details: {
        uv: "中", windDir: live.winddirection, windPower: live.windpower,
        humidity: `${live.humidity}%`, feel: currentTemp, visibility: "10 km", 
        pressure: "1010 hPa", sunrise: "06:00", sunset: "18:00" 
      }
    };
  };

  useEffect(() => {
    const fetchWeather = async () => {
      const cities = loadCities();
      try {
        const responses = [];
        for (const loc of cities) {
          responses.push(await fetchCityWeather(loc.adcode, loc.city, loc.id));
          await sleep(1000);
        }
        setWeatherData(responses);
        setSelectedCity(responses[0]);
        syncToWidget(responses[0]);
        setLoading(false);
      } catch (error) {
        // 若持久化的城市加载失败，清除本地存储并用默认城市重试
        if (cities !== DEFAULT_CITIES) {
          localStorage.removeItem('megaweather_cities');
          try {
            const responses = [];
            for (const loc of DEFAULT_CITIES) {
              responses.push(await fetchCityWeather(loc.adcode, loc.city, loc.id));
              await sleep(1000);
            }
            setWeatherData(responses);
            setSelectedCity(responses[0]);
            setLoading(false);
            return;
          } catch {}
        }
        setGlobalError(error.message);
        setLoading(false);
      }
    };
    fetchWeather();
  }, []);

  const handleSearch = async (e) => {
    if (e.key === 'Enter' && searchQuery.trim() !== '') {
      setSearchError("");
      try {
        const geoRes = await fetch(`https://restapi.amap.com/v3/geocode/geo?address=${encodeURIComponent(searchQuery)}&key=${GAODE_KEY}`);
        const geoData = await geoRes.json();
        if (geoData.status === "1" && geoData.geocodes.length > 0) {
          const result = geoData.geocodes[0];
          // 仅接受城市级结果，拒绝省份、国家等
          const level = (result.level || '').toLowerCase();
          const allowedLevels = ['市', '城市', '地区', '县', 'city', 'district'];
          const isCityLevel = allowedLevels.some(l => level.includes(l));
          if (!isCityLevel) {
            setSearchError('请输入具体城市名称，不支持省份或国家级查询。');
            return;
          }
          const cityName = typeof result.city === 'string' && result.city.length > 0 ? result.city : result.province;
          const newCityWeather = await fetchCityWeather(result.adcode, cityName, Date.now());
          setWeatherData(prev => {
            const updated = [newCityWeather, ...prev];
            saveCities(updated);
            return updated;
          });
          setSelectedCity(newCityWeather);
          syncToWidget(newCityWeather);
          setSearchQuery("");
        } else {
          setSearchError("抱歉，未能匹配到该城市，请尝试输入更精确的名称。");
        }
      } catch (error) {
        setSearchError("网络搜索出现异常，请稍后再试。");
      }
    }
  };

  const handleDeleteCity = (id, e) => {
    e.stopPropagation();
    const newWeatherData = weatherData.filter(city => city.id !== id);
    setWeatherData(newWeatherData);
    saveCities(newWeatherData);
    if (selectedCity?.id === id) setSelectedCity(newWeatherData[0]);
  };

  if (loading) return (
    <div className="flex h-screen w-full bg-slate-900 text-white items-center justify-center">
      <div className="flex flex-col items-center animate-pulse">
        <Cloud className="w-12 h-12 mb-4 text-blue-400" />
        <h2 className="text-xl">正在同步气象数据...</h2>
      </div>
    </div>
  );

  if (globalError) return (
    <div className="flex h-screen w-full bg-slate-900 text-white items-center justify-center p-6">
      <div className="bg-black/30 p-8 rounded-3xl border border-white/10 text-center">
        <CloudLightning className="w-16 h-16 mb-4 text-red-400 mx-auto" />
        <h2 className="text-2xl font-bold mb-2">高德 API 错误</h2>
        <p className="text-red-300 font-mono mb-4">{globalError}</p>
      </div>
    </div>
  );

  if (!selectedCity) return null;

  const WeatherBackground = ({ type }) => (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {type === 'clear' && <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-yellow-300/20 rounded-full blur-[100px] animate-pulse"></div>}
      {(type === 'cloud' || type === 'fog') && (
        <>
          <div className="absolute top-[10%] left-[-20%] w-[60%] h-[40%] bg-white/10 rounded-full blur-[80px] animate-float"></div>
          <div className="absolute top-[40%] right-[-10%] w-[50%] h-[50%] bg-white/10 rounded-full blur-[100px]"></div>
        </>
      )}
      {(type === 'rain' || type === 'thunder') && (
        <div className="absolute inset-0 flex justify-around">
          {[...Array(15)].map((_, i) => (
            <div key={i} className="w-[1px] h-[15vh] bg-white/20 rounded-full animate-rain" style={{ animationDelay: `${Math.random() * 2}s` }}></div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className={`flex w-full bg-gradient-to-br ${selectedCity.bg} text-white font-sans overflow-hidden transition-colors duration-1000 relative`} style={{ height: '100vh', paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 10px; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        @keyframes rain { 0% { transform: translateY(-20vh); } 100% { transform: translateY(120vh); } }
        .animate-rain { animation: rain 0.8s linear infinite; }
        @keyframes float { 0%, 100% { transform: translate(0,0); } 50% { transform: translate(5%, 2%); } }
        .animate-float { animation: float 15s ease-in-out infinite; }
      `}</style>

      <WeatherBackground type={selectedCity.weatherType} />

      <div className="w-80 h-full bg-black/20 backdrop-blur-xl border-r border-white/10 flex flex-col z-10 relative">
        <div className="p-6 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-white/50" />
            <input 
              type="text" 
              placeholder="搜索城市..." 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setSearchError(""); }}
              onKeyDown={handleSearch}
              className="w-full bg-black/30 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white placeholder-white/50 focus:outline-none"
            />
          </div>
          {searchError && (
            <div className="mt-3 flex items-start bg-red-500/20 border border-red-500/30 rounded-xl p-3 backdrop-blur-md">
              <AlertCircle className="w-4 h-4 text-red-300 mr-2 mt-0.5 shrink-0" />
              <p className="text-red-200 text-sm">{searchError}</p>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-4 space-y-3 pb-6 custom-scrollbar">
          {weatherData.map((city) => (
            <div 
              key={city.id}
              onClick={() => { setSelectedCity(city); syncToWidget(city); }}
              className={`relative p-4 rounded-2xl cursor-pointer transition-all duration-300 ${
                selectedCity.id === city.id ? 'bg-white/20 border border-white/30 shadow-lg' : 'bg-black/10 hover:bg-white/10'
              }`}
            >
              {weatherData.length > 1 && (
                <button onClick={(e) => handleDeleteCity(city.id, e)} className="absolute top-2 right-2 p-1 rounded-full text-white/40 hover:text-red-400 z-20">
                  <X className="w-4 h-4" />
                </button>
              )}
              <div className="flex justify-between items-start pr-4">
                <div><h3 className="text-xl font-bold">{city.city}</h3><p className="text-sm text-white/70">{city.condition}</p></div>
                <div className="text-3xl font-light">{city.temp}°</div>
              </div>
              <div className="flex justify-between items-center mt-6 text-sm">
                <span className="text-white/70">H:{city.high}° L:{city.low}°</span>
                {city.icon}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 h-full overflow-y-auto pb-12 hide-scrollbar relative z-10">
        <div className="flex flex-col items-center justify-center pt-20 pb-16 text-center">
          <h1 className="text-4xl font-normal mb-2">{selectedCity.city}</h1>
          <div className="text-[120px] font-extralight leading-none">{selectedCity.temp}°</div>
          <p className="text-2xl font-medium mt-2">{selectedCity.condition}</p>
          <p className="text-lg text-white/80 mt-1">最高 {selectedCity.high}° · 最低 {selectedCity.low}°</p>
        </div>

        <div className="max-w-5xl mx-auto px-8 grid grid-cols-12 gap-6">
          <div className="col-span-12 bg-black/20 backdrop-blur-md rounded-3xl p-6 border border-white/10 shadow-lg">
            <div className="flex items-center text-white/70 text-sm font-medium mb-4"><Clock className="w-4 h-4 mr-2" /> 24小时预测</div>
            <div className="flex justify-between overflow-x-auto pb-2 hide-scrollbar">
              {selectedCity.hourly.map((hour, idx) => (
                <div key={idx} className="flex flex-col items-center min-w-[70px]">
                  <span className="text-sm mb-3">{hour.time}</span>
                  {hour.icon}
                  <span className="text-xl font-medium mt-3">{hour.temp}°</span>
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-12 lg:col-span-6 bg-black/20 backdrop-blur-md rounded-3xl p-6 border border-white/10 shadow-lg">
            <div className="flex items-center text-white/70 text-sm font-medium mb-4"><CalendarDays className="w-4 h-4 mr-2" /> 4天预报</div>
            <div className="space-y-4">
              {selectedCity.daily.map((day, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0 last:pb-0">
                  <span className="w-12 text-lg">{day.day}</span>
                  {day.icon}
                  <div className="flex items-center w-1/2">
                    <span className="text-white/60 w-8 text-right mr-3">{day.min}°</span>
                    <div className="flex-1 h-1 bg-white/10 rounded-full relative">
                      <div className="absolute h-full bg-gradient-to-r from-blue-400 to-yellow-400 rounded-full" style={{ width: `${day.progress}%`, left: '10%' }}></div>
                    </div>
                    <span className="w-8 text-left ml-3 font-medium">{day.max}°</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-12 lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="bg-black/20 backdrop-blur-md rounded-3xl p-5 border border-white/10 flex flex-col">
              <div className="flex items-center text-white/70 text-sm font-medium mb-2"><Sun className="w-4 h-4 mr-2" /> 紫外线</div>
              <div className="text-3xl font-semibold mt-2">{selectedCity.details.uv}</div>
              <div className="text-sm mt-3 text-white/50">低</div>
            </div>
            <div className="bg-black/20 backdrop-blur-md rounded-3xl p-5 border border-white/10 flex flex-col">
              <div className="flex items-center text-white/70 text-sm font-medium mb-2"><Wind className="w-4 h-4 mr-2" /> 风力</div>
              <div className="text-2xl font-semibold mt-2">{selectedCity.details.windDir}</div>
              <div className="text-sm mt-auto text-white/50">{selectedCity.details.windPower}</div>
            </div>
            <div className="bg-black/20 backdrop-blur-md rounded-3xl p-5 border border-white/10 flex flex-col">
              <div className="flex items-center text-white/70 text-sm font-medium mb-2"><Droplets className="w-4 h-4 mr-2" /> 湿度</div>
              <div className="text-3xl font-semibold mt-2">{selectedCity.details.humidity}</div>
              <div className="text-sm mt-auto text-white/50">当前露点 14°</div>
            </div>
            <div className="bg-black/20 backdrop-blur-md rounded-3xl p-5 border border-white/10 flex flex-col">
              <div className="flex items-center text-white/70 text-sm font-medium mb-2"><Navigation className="w-4 h-4 mr-2" /> 气压</div>
              <div className="text-2xl font-semibold mt-2">{selectedCity.details.pressure}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}