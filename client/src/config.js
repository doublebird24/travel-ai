// ===================
// 🎒 TravelAI 前端配置
// ===================

// 高德地图JS API Key（国内）
// 获取地址: https://console.amap.com/
export const AMAP_JS_KEY = '3e4d409e4c447c218388bbf70ee68584';

// 谷歌地图JS API Key（国外）
// 获取地址: https://console.cloud.google.com/google/maps-apis
export const GOOGLE_MAPS_KEY = 'AIzaSyDnvzIn_FL0c5Wl7nJNIZrQGPSu979EiJA'; // 填入你的谷歌地图API Key

// 高德地图配置
export const AMAP_CONFIG = {
  zoom: 12,
  center: [116.397428, 39.90923],
};

// 谷歌地图配置
export const GOOGLE_CONFIG = {
  zoom: 12,
  center: { lat: 39.90423, lng: 116.407428 },
};

// 判断是否国外城市（简单判断）
export const isForeignCity = (city) => {
  const foreignKeywords = ['东京', '首尔', '曼谷', '巴黎', '伦敦', '纽约', '悉尼', '墨尔本', 
    'Rome', 'Paris', 'London', 'New York', 'Tokyo', 'Seoul', 'Bangkok', 'Sydney',
    'Hong Kong', 'HK', 'USA', 'UK', 'Japan', 'Korea', 'Thailand']
  return foreignKeywords.some(k => city.toLowerCase().includes(k.toLowerCase()))
}

// API基础路径
export const API_BASE = '/api';
