import React, { useState } from 'react';
import { 
  CloudSun, 
  CloudRain, 
  Sun, 
  Droplets, 
  AlertTriangle, 
  CloudRainWind, 
  Search, 
  Wind, 
  Compass, 
  Gauge, 
  ThermometerSun, 
  MapPin, 
  Info,
  Activity
} from 'lucide-react';
import { WeatherInfo, DayForecast } from '../types';

interface WeatherWidgetProps {
  weatherInfo: WeatherInfo;
  forecast: DayForecast[];
  soilType: string;
}

const AGRICULTURAL_HUBS = [
  {
    city: "Mandya, Karnataka",
    temp: 29,
    condition: "Scattered Monsoonal Rain",
    humidity: 78,
    soilMoisture: "Optimal (42%)",
    windSpeed: "14 km/h SW",
    windSafety: "Safe for Spraying",
    windColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    solarRad: "4.8 kWh/m²",
    uvIndex: "Low (3)",
    warning: "Light rain showers expected around 4:00 PM. Clean sub-drainage borders on sugarcane fields promptly.",
    hourly: [
      { time: "09:00 AM", temp: 26, cond: "Cloudy", rain: 10 },
      { time: "12:00 PM", temp: 31, cond: "Partly Cloudy", rain: 20 },
      { time: "03:00 PM", temp: 29, cond: "Light Rain", rain: 60 },
      { time: "06:00 PM", temp: 27, cond: "Scattered Rain", rain: 40 },
      { time: "09:00 PM", temp: 25, cond: "Clear Sky", rain: 5 }
    ],
    forecast: [
      { day: "Today", temp: 29, condition: "Scattered Rain", rainfallMm: 12 },
      { day: "Tomorrow", temp: 30, condition: "Partly Cloudy", rainfallMm: 2 },
      { day: "Monday", temp: 31, condition: "Sunny Sky", rainfallMm: 0 },
      { day: "Tuesday", temp: 32, condition: "Clear Sky", rainfallMm: 0 },
      { day: "Wednesday", temp: 28, condition: "Heavy Rain", rainfallMm: 35 },
      { day: "Thursday", temp: 29, condition: "Cloudy", rainfallMm: 8 },
      { day: "Friday", temp: 30, condition: "Partly Cloudy", rainfallMm: 1 }
    ]
  },
  {
    city: "Bengaluru, Karnataka",
    temp: 26,
    condition: "Partly Cloudy",
    humidity: 62,
    soilMoisture: "Optimal (38%)",
    windSpeed: "18 km/h E",
    windSafety: "Caution for Spraying",
    windColor: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    solarRad: "5.2 kWh/m²",
    uvIndex: "Medium (5)",
    warning: "Strong dry easterly wind currents. Postpone delicate pesticide sprays on tall cultivars until winds subside below 15 km/h.",
    hourly: [
      { time: "09:00 AM", temp: 24, cond: "Clear", rain: 0 },
      { time: "12:00 PM", temp: 28, cond: "Partly Cloudy", rain: 0 },
      { time: "03:00 PM", temp: 27, cond: "Cloudy", rain: 15 },
      { time: "06:00 PM", temp: 25, cond: "Overcast Sky", rain: 10 },
      { time: "09:00 PM", temp: 23, cond: "Clear Sky", rain: 0 }
    ],
    forecast: [
      { day: "Today", temp: 26, condition: "Partly Cloudy", rainfallMm: 2 },
      { day: "Tomorrow", temp: 28, condition: "Clear Sky", rainfallMm: 0 },
      { day: "Monday", temp: 29, condition: "Sunny Sky", rainfallMm: 0 },
      { day: "Tuesday", temp: 27, condition: "Light Shower", rainfallMm: 6 },
      { day: "Wednesday", temp: 26, condition: "Scattered Rain", rainfallMm: 15 },
      { day: "Thursday", temp: 28, condition: "Partly Cloudy", rainfallMm: 1 },
      { day: "Friday", temp: 28, condition: "Clear Sky", rainfallMm: 0 }
    ]
  },
  {
    city: "Pune, Maharashtra",
    temp: 34,
    condition: "Dry Heat & Solar Glare",
    humidity: 35,
    soilMoisture: "Dry Bed (12%)",
    windSpeed: "8 km/h N",
    windSafety: "Perfect for Spraying",
    windColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    solarRad: "6.8 kWh/m²",
    uvIndex: "Extreme (9)",
    warning: "Extremely high UV index. Evaporative stress high; schedule deep nighttime drip irrigation to prevent surface soil moisture cracking.",
    hourly: [
      { time: "09:00 AM", temp: 30, cond: "Sunny", rain: 0 },
      { time: "12:00 PM", temp: 35, cond: "Hot & Clear", rain: 0 },
      { time: "03:00 PM", temp: 34, cond: "Hot & Clear", rain: 0 },
      { time: "06:00 PM", temp: 31, cond: "Clear Key", rain: 0 },
      { time: "09:00 PM", temp: 28, cond: "Clear Sky", rain: 0 }
    ],
    forecast: [
      { day: "Today", temp: 34, condition: "Dry Heat & Solar Glare", rainfallMm: 0 },
      { day: "Tomorrow", temp: 35, condition: "Sunny Sky", rainfallMm: 0 },
      { day: "Monday", temp: 36, condition: "Severe Heat", rainfallMm: 0 },
      { day: "Tuesday", temp: 34, condition: "Sunny Sky", rainfallMm: 0 },
      { day: "Wednesday", temp: 33, condition: "Sunny Sky", rainfallMm: 0 },
      { day: "Thursday", temp: 32, condition: "Partly Cloudy", rainfallMm: 1 },
      { day: "Friday", temp: 34, condition: "Clear Sky", rainfallMm: 0 }
    ]
  },
  {
    city: "Guntur, Andhra Pradesh",
    temp: 36,
    condition: "Humid Heat & Overcast",
    humidity: 82,
    soilMoisture: "Saturated (72%)",
    windSpeed: "22 km/h S",
    windSafety: "Delay Spraying (Windy)",
    windColor: "text-rose-450 bg-rose-500/10 border-rose-500/20",
    solarRad: "4.1 kWh/m²",
    uvIndex: "High (7)",
    warning: "Heavy squall wind drafts. Soil moisture is highly saturated. Suspend general irrigation cycles to avoid root-rot in chili crops.",
    hourly: [
      { time: "09:00 AM", temp: 32, cond: "Overcast", rain: 10 },
      { time: "12:00 PM", temp: 37, cond: "Humid Heat", rain: 20 },
      { time: "03:00 PM", temp: 36, cond: "Squall Threat", rain: 50 },
      { time: "06:00 PM", temp: 33, cond: "Thundershower", rain: 90 },
      { time: "09:00 PM", temp: 29, cond: "Wet Roads", rain: 30 }
    ],
    forecast: [
      { day: "Today", temp: 36, condition: "Humid Heat & Overcast", rainfallMm: 45 },
      { day: "Tomorrow", temp: 33, condition: "Thundershower", rainfallMm: 60 },
      { day: "Monday", temp: 31, condition: "Heavy Rain", rainfallMm: 80 },
      { day: "Tuesday", temp: 32, condition: "Scattered Rain", rainfallMm: 15 },
      { day: "Wednesday", temp: 34, condition: "Cloudy", rainfallMm: 4 },
      { day: "Thursday", temp: 35, condition: "Partly Cloudy", rainfallMm: 2 },
      { day: "Friday", temp: 36, condition: "Clear Sky", rainfallMm: 0 }
    ]
  }
];

export default function WeatherWidget({ weatherInfo, forecast, soilType }: WeatherWidgetProps) {
  const [selectedHubIndex, setSelectedHubIndex] = useState(0);
  const [useFahrenheit, setUseFahrenheit] = useState(false);
  
  const currentHub = AGRICULTURAL_HUBS[selectedHubIndex];

  const getWeatherIcon = (cond: string) => {
    const c = cond.toLowerCase();
    if (c.includes('rain') || c.includes('shower') || c.includes('wet')) return <CloudRain className="w-5 h-5 text-sky-400" />;
    if (c.includes('thunder')) return <CloudRainWind className="w-5 h-5 text-indigo-400" />;
    if (c.includes('cloud')) return <CloudSun className="w-5 h-5 text-gray-400" />;
    return <Sun className="w-5 h-5 text-amber-400" />;
  };

  const convertTemp = (celsius: number) => {
    if (useFahrenheit) {
      return Math.round((celsius * 9/5) + 32);
    }
    return celsius;
  };

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl relative text-left">
      
      {/* Search & Location Bar */}
      <div className="bg-gray-950/60 p-4 border-b border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <MapPin className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
          <span className="text-xs font-mono font-bold text-gray-300">HUB WEATHER MONITOR STATION</span>
        </div>

        {/* Interactive City Selector Dropdown */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <select 
              value={selectedHubIndex}
              onChange={(e) => setSelectedHubIndex(Number(e.target.value))}
              className="bg-gray-900 border border-gray-700 text-xs text-white rounded-xl px-3 py-1.5 focus:outline-none focus:border-emerald-500 cursor-pointer pr-8 font-semibold"
            >
              {AGRICULTURAL_HUBS.map((hub, idx) => (
                <option key={idx} value={idx}>{hub.city}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-2 flex items-center pointer-events-none text-gray-400 text-[10px]">
              ▼
            </div>
          </div>

          {/* Unit Switcher */}
          <button 
            type="button"
            onClick={() => setUseFahrenheit(!useFahrenheit)}
            className="px-2.5 py-1.5 bg-gray-900 border border-gray-750 hover:bg-gray-800 text-xs font-bold text-emerald-400 rounded-lg cursor-pointer"
          >
            Switch to {useFahrenheit ? "°C" : "°F"}
          </button>
        </div>
      </div>

      {/* Primary Climate Conditions Board */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Temperature and Icon Dial */}
        <div className="lg:col-span-5 flex flex-col justify-between p-5 bg-gray-950/30 border border-gray-850 rounded-2xl">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded border border-emerald-500/20 font-mono inline-block mb-2">LIVE CLIMATE FEED</span>
              <h2 className="text-4xl font-extrabold text-white tracking-tight leading-none">
                {convertTemp(currentHub.temp)}{useFahrenheit ? "°F" : "°C"}
              </h2>
              <span className="text-sm font-bold text-gray-300 block mt-1">{currentHub.condition}</span>
            </div>
            <div className="w-14 h-14 rounded-full bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center text-emerald-400">
              {getWeatherIcon(currentHub.condition)}
            </div>
          </div>

          <div className="border-t border-gray-850 mt-5 pt-4 grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] text-gray-500 block font-mono">HUMIDITY RANGE</span>
              <span className="text-xs font-bold text-gray-200 block mt-0.5">{currentHub.humidity}% Saturation</span>
            </div>
            <div>
              <span className="text-[10px] text-gray-500 block font-mono">SOIL MOISTURE ACC</span>
              <span className="text-xs font-bold text-emerald-400 block mt-0.5">{currentHub.soilMoisture}</span>
            </div>
          </div>
        </div>

        {/* Agricultural Safety Indicators (Bento Grid Style) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <div className="bg-gray-950/20 border border-gray-850 p-4 rounded-xl flex flex-col justify-between">
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-[10px] font-mono">SPRAYING THRESHOLD</span>
              <Wind className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <span className="text-lg font-bold text-white block tracking-tight">{currentHub.windSpeed}</span>
              <span className={`text-[10px] px-2 py-0.5 font-bold rounded-md block mt-1.5 text-center ${currentHub.windColor}`}>
                {currentHub.windSafety}
              </span>
            </div>
          </div>

          <div className="bg-gray-950/20 border border-gray-850 p-4 rounded-xl flex flex-col justify-between">
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-[10px] font-mono">SOLAR RADIATION</span>
              <Compass className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <span className="text-lg font-bold text-white block tracking-tight">{currentHub.solarRad}</span>
              <span className="text-[10px] text-gray-500 block mt-1 leading-relaxed">Optimal photosynthetic coefficients.</span>
            </div>
          </div>

          <div className="bg-gray-950/20 border border-gray-850 p-4 rounded-xl flex flex-col justify-between">
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-[10px] font-mono">UV INDEX METRIC</span>
              <Gauge className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <span className="text-lg font-bold text-white block tracking-tight">{currentHub.uvIndex}</span>
              <span className="text-[10px] text-gray-500 block mt-1 leading-relaxed">Radiation skin exposure warning layer.</span>
            </div>
          </div>

        </div>
      </div>

      {/* Immediate Warnings Panel */}
      <div className="px-6 mb-6">
        <div className="bg-amber-500/5 text-amber-300 p-4 rounded-xl border border-amber-500/15 flex gap-3 text-xs leading-relaxed">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-500 mt-0.5 animate-pulse" />
          <div>
            <span className="font-bold block text-amber-400">Meteorological Advisory Protocol</span>
            <p className="text-gray-300 mt-1">
              {currentHub.warning}
            </p>
            <div className="mt-3 text-[10px] text-amber-500/90 font-mono leading-relaxed border-t border-amber-900/10 pt-2 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" />
              <span>Advice for {soilType} plots: Monitor crop root infiltration and secure furrow channels.</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Hour Interval detailed strip */}
      <div className="px-6 pb-6 pt-1">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4.5 h-4.5 text-emerald-400" />
          <h4 className="text-xs text-gray-300 font-mono font-bold uppercase tracking-wider">3-Hour Precipitation Probability Outline</h4>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {currentHub.hourly.map((h, idx) => (
            <div key={idx} className="bg-gray-950/30 border border-gray-850/80 p-3 rounded-xl text-center space-y-1">
              <span className="text-[10px] text-gray-500 font-mono block">{h.time}</span>
              <span className="text-sm font-mono font-bold text-white">{convertTemp(h.temp)}{useFahrenheit ? "°" : "°"}</span>
              <div className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1 py-0.5 rounded-md inline-block">
                🌧 {h.rain}% Prob
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 7-Day Matrix Strip */}
      <div className="px-6 pb-6 pt-4 border-t border-gray-800/60 bg-gray-950/10">
        <h4 className="text-xs text-gray-400 font-mono uppercase tracking-wider mb-4">7-Day Irrigation Saturation Index Matrix</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {currentHub.forecast.map((day, idx) => (
            <div 
              key={idx} 
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 justify-between text-center transition-all ${
                day.rainfallMm > 20 
                  ? 'bg-blue-500/5 border-blue-500/20' 
                  : 'bg-gray-950/30 border-gray-800/80'
              }`}
            >
              <span className="text-gray-400 text-xs font-semibold">{day.day}</span>
              <div className="my-1">{getWeatherIcon(day.condition)}</div>
              <span className="text-white text-sm font-bold">{convertTemp(day.temp)}°</span>
              
              <div className="text-[10px] space-y-0.5 w-full">
                <span className="text-gray-500 block">Rainfall</span>
                <span className={`font-mono block font-bold ${day.rainfallMm > 15 ? 'text-blue-400' : 'text-gray-400'}`}>
                  {day.rainfallMm}mm
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
