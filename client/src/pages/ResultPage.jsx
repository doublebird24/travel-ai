import { useState, useEffect, useRef } from 'react'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'

const attractionIcons = ['🏰', '🗼', '🛕', '🏛️', '⛩️']
const foodIcons = ['🍜', '🍲', '🥘', '🍛', '🦆']
const hotelIcons = ['🏨', '🏩', '🛎️', '🏰', '🌇']

// 地图标记颜色配置
const MARKER_COLORS = {
  destination: '#ef4444',   // 红色 - 主目的地
  attraction: '#8b5cf6',     // 紫色 - 景点
  food: '#f97316',           // 橙色 - 美食
  hotel: '#0ea5e9',          // 浅蓝 - 酒店
}

const getAttractionIcon = (index) => attractionIcons[index % attractionIcons.length]
const getFoodIcon = (index) => foodIcons[index % foodIcons.length]
const getHotelIcon = (index) => hotelIcons[index % hotelIcons.length]

export default function ResultPage({ data, onBack }) {
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const [activeTab, setActiveTab] = useState('itinerary')
  const [selectedItem, setSelectedItem] = useState(null)
  const [routeResult, setRouteResult] = useState(null)
  const [routeLoading, setRouteLoading] = useState(false)

  const destination = data?.destination || ''
  const days = data?.days || 0
  const budget = data?.budget || 0
  const people = data?.people || 0
  const startDate = data?.startDate || ''  // 出行日期
  const plan = data?.plan
  const location = data?.location
  const forecast = data?.forecast
  const surroundingWeather = data?.surroundingWeather || {}  // 周边城市天气

  // 根据startDate计算具体日期
  const getDateForDay = (dayIndex) => {
    if (!startDate) return `第${dayIndex}天`
    const date = new Date(startDate)
    date.setDate(date.getDate() + dayIndex - 1)
    const month = date.getMonth() + 1
    const day = date.getDate()
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const weekDay = weekDays[date.getDay()]
    return `${month}月${day}日 ${weekDay}`
  }

  // 获取planData
  const getPlanData = () => plan?.raw ? null : plan
  // 兼容：如果plan是对象但没有raw，也使用它
  const planData = (plan && typeof plan === 'object' && !plan.raw) ? plan : (plan?.raw ? null : plan)
  
  const surroundingAttractions = planData?.surroundingAttractions || []

  // 使用Leaflet + OpenStreetMap
  useEffect(() => {
    if (!data || !location || !mapRef.current) return

    // 加载Leaflet CSS和JS
    const loadLeaflet = () => {
      if (window.L && mapInstance.current) return

      // 添加CSS
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link')
        link.id = 'leaflet-css'
        link.rel = 'stylesheet'
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
        document.head.appendChild(link)
      }

      // 添加JS
      if (!window.L) {
        const script = document.createElement('script')
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
        script.onload = initMap
        document.head.appendChild(script)
      } else {
        initMap()
      }
    }

    function initMap() {
      if (!window.L || !mapRef.current || !location) return

      // 如果地图已存在，先移除
      if (mapInstance.current) {
        mapInstance.current.remove()
      }

      // 创建地图
      mapInstance.current = window.L.map(mapRef.current).setView([location.lat, location.lng], 12)

      // 使用OpenStreetMap图层（免费）
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        subdomains: 'abc',
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapInstance.current)

      // 目的地标记（红色）
      window.L.marker([location.lat, location.lng], {
        icon: window.L.divIcon({
          className: 'custom-marker',
          html: '<div style="background:#ef4444;width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px4px rgba(0,0,0,0.3)"></div>',
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        })
      })
        .addTo(mapInstance.current)
        .bindPopup(`📍 ${destination}`)
        .openPopup()

      // 添加景点标记（需要获取坐标）
      const addAttractionMarkers = async () => {
        if (!planData?.attractions) return
        
        // 取前5个景点
        const attractions = planData.attractions.slice(0, 5)
        
        for (const attr of attractions) {
          const name = typeof attr === 'string' ? attr : attr.name
          if (!name || name === destination) continue
          
          try {
            // 用Nominatim获取坐标（免费地理编码）
            const resp = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(name + ' ' + destination)}&limit=1`)
            const data = await resp.json()
            if (data && data[0]) {
              const lat = parseFloat(data[0].lat)
              const lon = parseFloat(data[0].lon)
              
              window.L.marker([lat, lon], {
                icon: window.L.divIcon({
                  className: 'custom-marker',
                  html: '<div style="background:#8b5cf6;width:16px;height:16px;border-radius:50%;border:2px solid white;box-shadow:0 2px4px rgba(0,0,0,0.3)"></div>',
                  iconSize: [16, 16],
                  iconAnchor: [8, 8]
                })
              })
                .addTo(mapInstance.current)
                .bindPopup(`🏰 ${name}`)
            }
          } catch (e) {
            console.log('获取景点坐标失败:', name)
          }
        }
      }

      // 添加周边景点标记
      const addSurroundingAttractionMarkers = async () => {
        if (!planData?.surroundingAttractions || planData.surroundingAttractions.length === 0) return
        
        const attractions = planData.surroundingAttractions.slice(0, 5)
        
        for (const attr of attractions) {
          const name = attr.name
          const city = attr.city || destination
          if (!name) continue
          
          try {
            const resp = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(name + ' ' + city)}&limit=1`)
            const data = await resp.json()
            if (data && data[0]) {
              const lat = parseFloat(data[0].lat)
              const lon = parseFloat(data[0].lon)
              
              window.L.marker([lat, lon], {
                icon: window.L.divIcon({
                  className: 'custom-marker',
                  html: '<div style="background:#3b82f6;width:16px;height:16px;border-radius:50%;border:2px solid white;box-shadow:0 2px4px rgba(0,0,0,0.3)"></div>',
                  iconSize: [16, 16],
                  iconAnchor: [8, 8]
                })
              })
                .addTo(mapInstance.current)
                .bindPopup(`🌆 ${name} (${city})`)
            }
          } catch (e) {
            console.log('获取周边景点坐标失败:', name)
          }
        }
      }

      addAttractionMarkers()
      addSurroundingAttractionMarkers()
    }

    loadLeaflet()

    return () => {
      // 清理
    }
  }, [data, location, destination, plan])

  const getWeatherIcon = (weather) => {
    const map = { '晴': '☀️', '多云': '⛅', '阴': '☁️', '小雨': '🌧️', '中雨': '🌧️', '大雨': '⛈️', '雪': '❄️' }
    return map[weather] || '🌤️'
  }

  const handleItemClick = (type, item) => {
    const name = typeof item === 'string' ? item : (item.name || item)
    if (selectedItem?.name === name && selectedItem?.type === type) {
      setSelectedItem(null)
    } else {
      setSelectedItem({ type, name, data: item })
    }
  }

  const getItemName = (item) => typeof item === 'string' ? item : (item.name || item)

  // 打开高德地图网页版
  const handleNavigate = (name) => {
    if (!name) return
    const url = `https://www.amap.com/search?query=${encodeURIComponent(name)}`
    window.open(url, '_blank')
  }

  const handleShare = () => {
    const shareData = { destination, days, budget, people, startDate, plan, location, forecast }
    const encoded = encodeURIComponent(JSON.stringify(shareData))
    const url = `${window.location.origin}${window.location.pathname}?data=${encoded}`
    navigator.clipboard.writeText(url).then(() => {
      alert('分享链接已复制到剪贴板！')
    }).catch(() => {
      prompt('复制以下链接分享给朋友：', url)
    })
  }

  // 导出PDF功能
  const handleExportPDF = async () => {
    try {
      const pdfContent = document.createElement('div')
      pdfContent.style.position = 'absolute'
      pdfContent.style.left = '-9999px'
      pdfContent.style.width = '800px'
      pdfContent.style.background = 'white'
      pdfContent.style.padding = '40px'
      pdfContent.style.fontFamily = 'system-ui, -apple-system, sans-serif'
      
      let html = `
        <h1 style="color: #7c3aed; margin-bottom: 20px;">🎒 ${destination} ${days}天旅行攻略</h1>
        <p style="color: #666; margin-bottom: 30px;">💰 预算: ${budget}元 | 👥 ${people}人 | 📅 ${startDate || '待定'}</p>
      `
      
      if (planData?.days?.length > 0) {
        html += `<h2 style="color: #059669; margin: 20px 0 10px;">📅 每日行程</h2>`
        planData.days.forEach(day => {
          html += `<div style="margin-bottom: 20px; padding: 15px; background: #f0fdf4; border-radius: 8px;">`
          html += `<h3 style="color: #059669;">${day.day ? '第' + day.day + '天' : ''} - ${day.theme || ''}</h3>`
          if (day.activities?.length > 0) {
            day.activities.forEach(act => {
              html += `<div style="margin-bottom: 8px;"><p style="font-weight:bold">⏰ ${act.time || ''} - ${act.place || ''}</p><p style="color:#666">${act.description || ''}</p></div>`
            })
          }
          html += `</div>`
        })
      }
      
      if (planData?.attractions?.length > 0) {
        html += `<h2 style="color: #7c3aed; margin: 20px 0 10px;">🏰 景点推荐</h2>`
        planData.attractions.slice(0, 5).forEach(attr => {
          html += `<div style="margin-bottom: 10px; padding: 10px; background: #faf5ff; border-radius: 8px;">`
          html += `<p style="font-weight: bold;">${attr.name || ''}</p>`
          html += attr.ticket ? `<p style="font-size: 14px;">💰 门票: ${attr.ticket}</p>` : ''
          html += attr.highlight ? `<p style="font-size: 14px; color: #666;">✨ ${attr.highlight}</p>` : ''
          html += `</div>`
        })
      }
      
      if (planData?.hotels?.length > 0) {
        html += `<h2 style="color: #0891b2; margin: 20px 0 10px;">🏨 酒店推荐</h2>`
        planData.hotels.slice(0, 3).forEach(hotel => {
          html += `<div style="margin-bottom: 10px; padding: 10px; background: #f0f9ff; border-radius: 8px;">`
          html += `<p style="font-weight: bold;">${hotel.name || ''}</p>`
          html += hotel.price ? `<p style="font-size: 14px;">💰 ${typeof hotel.price === 'number' ? hotel.price + '元/晚' : hotel.price}</p>` : ''
          html += hotel.location ? `<p style="font-size: 14px;">📍 ${hotel.location}</p>` : ''
          html += `</div>`
        })
      }
      
      if (planData?.tips?.length > 0) {
        html += `<h2 style="color: #dc2626; margin: 20px 0 10px;">💡 旅行小贴士</h2>`
        planData.tips.forEach(tip => {
          html += `<p style="margin-bottom: 5px;">• ${tip}</p>`
        })
      }
      
      if (planData?.totalBudget) {
        html += `<div style="margin-top: 30px; padding: 20px; background: #fef3c7; border-radius: 8px;"><p style="font-size: 18px; font-weight: bold;">💵 预计总费用: ¥${planData.totalBudget}</p></div>`
      }
      
      pdfContent.innerHTML = html
      document.body.appendChild(pdfContent)
      
      const canvas = await html2canvas(pdfContent, { scale: 2, useCORS: true, logging: false })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save(`${destination}_${days}天行程.pdf`)
      
      document.body.removeChild(pdfContent)
    } catch (error) {
      console.error('导出PDF失败:', error)
      alert('导出PDF失败，请重试')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-500 text-white py-6 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <button onClick={onBack} className="text-white/80 hover:text-white flex items-center gap-2 mb-2">
              ← 重新规划
            </button>
            <h1 className="text-3xl font-bold">🎒 {destination}之旅</h1>
            <p className="text-white/80 mt-1">
              {startDate ? `${startDate} · ` : ''}{days}天 · {people}人 · 预算{budget}元
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleShare} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg flex items-center gap-2">
              <span>🔗 分享行程</span>
            </button>
            <button onClick={handleExportPDF} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg flex items-center gap-2">
              <span>📄 导出PDF</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 左侧 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 地图 - 用Leaflet + OpenStreetMap */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="font-semibold text-lg">🗺️ {destination}</h2>
            </div>
            <div ref={mapRef} className="h-80 w-full">
              {!location && (
                <div className="h-80 flex items-center justify-center text-gray-400">
                  地图加载中...
                </div>
              )}
            </div>
          </div>

          {/* 天气 */}
          {forecast && forecast.casts?.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-4">
              <h2 className="font-semibold text-lg mb-4">🌤️ {destination}天气预报</h2>
              <div className="grid grid-cols-4 gap-2">
                {forecast.casts.map((day, i) => (
                  <div key={i} className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">{i === 0 ? '今天' : `${i+1}天后`}</p>
                    <p className="text-2xl my-1">{getWeatherIcon(day.dayweather)}</p>
                    <p className="text-xs font-medium">{day.daytemp}°</p>
                    <p className="text-xs text-gray-400">{day.nighttemp}°</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 周边景点 - 放在天气下面 */}
          {surroundingAttractions.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-4">
              <h2 className="font-semibold text-lg mb-4">🌆 {destination}周边景点</h2>
              
              <div className="space-y-3">
                {surroundingAttractions.slice(0, 6).map((item, i) => {
                  // 获取对应城市的天气
                  const cityWeather = item.city ? surroundingWeather[item.city] : null;
                  const weatherInfo = cityWeather?.casts?.[0];
                  const weatherText = weatherInfo ? `${weatherInfo.dayweather} ${weatherInfo.nighttemp}°~${weatherInfo.daytemp}°` : null;
                  
                  return (
                  <div key={i} className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">🏰</span>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h4 className="font-semibold text-gray-800">{item.name}</h4>
                          {item.ticket && <span className="text-xs text-purple-500">{item.ticket}</span>}
                        </div>
                        {item.city && (
                          <p className="text-xs text-blue-600 mt-1">📍 {item.city} {item.distance && `· ${item.distance}`}</p>
                        )}
                        {weatherText && (
                          <p className="text-xs text-green-600 mt-1">🌤️ {weatherText}</p>
                        )}
                        {item.description && (
                          <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                        )}
                        {item.highlight && (
                          <p className="text-xs text-gray-500 mt-1">⭐ {item.highlight}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )})}
              </div>
            </div>
          )}
        </div>

        {/* 右侧 */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="flex border-b overflow-x-auto">
              {[
                { key: 'itinerary', label: '📅 行程' },
                { key: 'transport', label: '🚇 交通' },
                { key: 'attractions', label: '🏰 景点' },
                { key: 'foods', label: '🍜 美食' },
                { key: 'hotels', label: '🏨 酒店' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => { setActiveTab(tab.key); setSelectedItem(null); }}
                  className={`flex-1 py-3 text-sm font-medium ${
                    activeTab === tab.key ? 'bg-purple-50 text-purple-600 border-b-2 border-purple-600' : 'text-gray-500'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-4 max-h-[500px] overflow-y-auto">
              {activeTab === 'itinerary' && (
                <div className="space-y-4">
                  {planData?.days?.map((day, i) => (
                    <div key={i} className="border-l-4 border-purple-500 pl-4">
                      <h3 className="font-semibold text-purple-600">{getDateForDay(day.day)} - {day.theme}</h3>
                      <div className="space-y-2 mt-2">
                        {day.activities?.map((activity, j) => (
                          <div key={j} className="text-sm">
                            <span className="text-purple-500 font-medium">{activity.time}</span>
                            <span className="text-gray-700"> · {activity.place}</span>
                            {activity.location && <span className="text-xs text-gray-400 ml-1">({activity.location})</span>}
                            <p className="text-gray-500 text-xs mt-1">{activity.description}</p>
                          </div>
                        ))}
                      </div>
                      {day.hotel && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm font-medium text-blue-600">🏨 住宿：{day.hotel.name}</p>
                          <p className="text-xs text-gray-500">{day.hotel.location} · {typeof day.hotel.price === 'number' ? day.hotel.price + '元/晚' : day.hotel.price}</p>
                          {day.hotel.reason && <p className="text-xs text-gray-400">💡 {day.hotel.reason}</p>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'transport' && (
                <div className="space-y-4">
                  {/* 当前所在位置导航 */}
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-5 border border-blue-100">
                    <h3 className="font-bold text-lg text-blue-700 mb-4 flex items-center gap-2">
                      🧭 我的位置 → 目的地导航
                    </h3>
                    <div className="flex flex-col gap-3">
                      <input
                        type="text"
                        placeholder="请输入您当前位置（如：上海外滩）"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        id="currentLocationInput"
                      />
                      <input
                        type="text"
                        placeholder="请输入目的地（如：东方明珠）"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        id="navDestinationInput"
                      />
                      <button 
                        onClick={async () => {
                          const from = document.getElementById('currentLocationInput').value;
                          const to = document.getElementById('navDestinationInput').value;
                          if (!from || !to) {
                            alert('请输入当前位置和目的地');
                            return;
                          }
                          setRouteLoading(true);
                          try {
                            const res = await fetch('/api/route', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ from, to, destination })
                            });
                            const data = await res.json();
                            if (data.success) {
                              setRouteResult(data.route);
                              // 记录路线规划数据
                              try {
                                await fetch('/api/stats/route', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    from,
                                    to: document.getElementById('navDestinationInput').value,
                                    recommend: data.route.recommend,
                                    totalDuration: data.route.totalDuration,
                                    totalCost: data.route.totalCost
                                  })
                                })
                              } catch (e) {
                                console.log('记录路线数据失败:', e.message)
                              }
                            } else {
                              alert(data.error || '路线规划失败');
                            }
                          } catch (e) {
                            alert('路线规划失败: ' + e.message);
                          } finally {
                            setRouteLoading(false);
                          }
                        }}
                        disabled={routeLoading}
                        className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-bold py-3 px-4 rounded-lg transition-all"
                      >
                        {routeLoading ? '规划中...' : '🧭 开始导航'}
                      </button>
                    </div>
                    
                    {/* 路线结果 */}
                    {routeResult && (
                      <div className="mt-4 bg-white rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-2xl">🚗</span>
                          <span className="font-bold text-lg text-blue-700">推荐：{routeResult.recommend}</span>
                        </div>
                        
                        {routeResult.routes?.length > 0 && (
                          <div className="space-y-3 mb-4">
                            {routeResult.routes.map((r, i) => (
                              <div key={i} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                                <span className="text-xl">{i === 0 ? '🛫' : (i === routeResult.routes.length - 1 ? '🛬' : '➡️')}</span>
                                <div className="flex-1">
                                  <p className="font-medium">{r.way}</p>
                                  <p className="text-sm text-gray-600">{r.from} → {r.to}</p>
                                  {r.details && <p className="text-xs text-gray-500 mt-1">{r.details}</p>}
                                </div>
                                <div className="text-right text-sm">
                                  <p className="font-medium text-blue-600">{r.duration}</p>
                                  {r.cost && <p className="text-gray-500">{r.cost}</p>}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {(routeResult.totalDuration || routeResult.totalCost) && (
                          <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg mb-3">
                            <span className="font-medium">总计</span>
                            <div className="text-right">
                              {routeResult.totalDuration && <p className="text-blue-700">⏱️ {routeResult.totalDuration}</p>}
                              {routeResult.totalCost && <p className="text-green-600">💰 {routeResult.totalCost}</p>}
                            </div>
                          </div>
                        )}
                        
                        {routeResult.tips?.length > 0 && (
                          <div className="p-3 bg-yellow-50 rounded-lg">
                            <p className="font-medium text-yellow-700 mb-2">💡 温馨提示</p>
                            <ul className="text-sm text-gray-600 space-y-1">
                              {routeResult.tips.map((tip, i) => <li key={i}>• {tip}</li>)}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {planData?.transportation ? (
                    <>
                      {/* 到达方式 */}
                      {planData.transportation.arrival && (
                        <div className="bg-green-50 rounded-lg p-4">
                          <h3 className="font-semibold text-green-700 mb-2">✈️ 到达方式</h3>
                          <p className="font-medium">{planData.transportation.arrival.recommend}</p>
                          <p className="text-sm text-gray-600 mt-1">{planData.transportation.arrival.details}</p>
                        </div>
                      )}
                      
                      {/* 市内交通 */}
                      {planData.transportation.city && (
                        <div className="bg-blue-50 rounded-lg p-4">
                          <h3 className="font-semibold text-blue-700 mb-2">🚇 市内交通</h3>
                          <p className="font-medium">{planData.transportation.city.recommend}</p>
                          <p className="text-sm text-gray-600 mt-1">{planData.transportation.city.details}</p>
                        </div>
                      )}
                      
                      {/* 费用预估 */}
                      {planData.transportation.estimatedCost && (
                        <div className="bg-purple-50 rounded-lg p-4">
                          <h3 className="font-semibold text-purple-700 mb-2">💰 交通费用预估</h3>
                          <p className="font-medium text-purple-600">{planData.transportation.estimatedCost}</p>
                        </div>
                      )}
                      
                      {/* 交通提示 */}
                      {planData.transportation.tips?.length > 0 && (
                        <div className="bg-yellow-50 rounded-lg p-4">
                          <h3 className="font-semibold text-yellow-700 mb-2">⚠️ 交通提示</h3>
                          <ul className="space-y-1">
                            {planData.transportation.tips.map((tip, i) => (
                              <li key={i} className="text-sm text-gray-600 flex gap-2">
                                <span>•</span>{tip}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center text-gray-400 py-8">
                      暂无交通建议
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'attractions' && (
                <div className="space-y-2">
                  {planData?.attractions?.map((item, i) => {
                    const name = getItemName(item)
                    return (
                    <div key={i}>
                      <button
                        onClick={() => handleItemClick('attractions', item)}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${
                          selectedItem?.name === name ? 'bg-purple-100' : 'bg-gray-50'
                        }`}
                      >
                        <span className="text-2xl">{getAttractionIcon(i)}</span>
                        <div className="flex-1">
                          <span className="font-medium">{name}</span>
                          {item.location && <span className="text-xs text-gray-400 ml-1">({item.location})</span>}
                        </div>
                        {item.ticket && <span className="text-xs text-purple-500">{item.ticket}</span>}
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleNavigate(item.location || name); }}
                          className="text-xs bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded"
                        >
                          导航
                        </button>
                      </button>
                      {selectedItem?.name === name && (
                        <div className="bg-purple-50 rounded-lg p-4 mt-2">
                          <h4 className="font-semibold text-purple-700 mb-2">🏰 {name}</h4>
                          {item.ticket && <p className="text-sm"><span className="font-medium">💰 门票：</span>{item.ticket}</p>}
                          {item.hours && <p className="text-sm"><span className="font-medium">🕐 时间：</span>{item.hours}</p>}
                          {item.location && <p className="text-sm"><span className="font-medium">📍 地址：</span>{item.location}</p>}
                          {item.highlight && <p className="text-sm"><span className="font-medium">✨ 出片点：</span>{item.highlight}</p>}
                          {item.desc && <p className="text-sm mt-2 text-gray-600">{item.desc}</p>}
                        </div>
                      )}
                    </div>
                  )})}
                </div>
              )}

              {activeTab === 'foods' && (
                <div className="space-y-2">
                  {planData?.foods?.map((item, i) => {
                    const name = getItemName(item)
                    return (
                    <div key={i}>
                      <button
                        onClick={() => handleItemClick('foods', item)}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${
                          selectedItem?.name === name ? 'bg-orange-100' : 'bg-gray-50'
                        }`}
                      >
                        <span className="text-2xl">{getFoodIcon(i)}</span>
                        <div className="flex-1">
                          <span className="font-medium">{name}</span>
                          {item.location && <span className="text-xs text-gray-400 ml-1">({item.location})</span>}
                        </div>
                        {item.price && <span className="text-xs text-orange-500">{item.price}</span>}
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleNavigate(item.location || name); }}
                          className="text-xs bg-orange-500 hover:bg-orange-600 text-white px-2 py-1 rounded"
                        >
                          导航
                        </button>
                      </button>
                      {selectedItem?.name === name && (
                        <div className="bg-orange-50 rounded-lg p-4 mt-2">
                          <h4 className="font-semibold text-orange-700 mb-2">🍜 {name}</h4>
                          {item.price && <p className="text-sm"><span className="font-medium">💰 人均：</span>{item.price}</p>}
                          {item.specialty && <p className="text-sm"><span className="font-medium">🥘 招牌：</span>{item.specialty}</p>}
                          {item.location && <p className="text-sm"><span className="font-medium">📍 地址：</span>{item.location}</p>}
                          {item.desc && <p className="text-sm"><span className="font-medium">📝 推荐理由：</span>{item.desc}</p>}
                        </div>
                      )}
                    </div>
                  )})}
                </div>
              )}

              {activeTab === 'hotels' && (
                <div className="space-y-2">
                  {planData?.hotels?.map((item, i) => {
                    const name = getItemName(item)
                    const price = item.price ? (typeof item.price === 'number' ? item.price + '元/晚' : (String(item.price).includes('元') ? item.price : item.price + '元')) : ''
                    return (
                    <div key={i}>
                      <button
                        onClick={() => handleItemClick('hotels', item)}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${
                          selectedItem?.name === name ? 'bg-blue-100' : 'bg-gray-50'
                        }`}
                      >
                        <span className="text-2xl">{getHotelIcon(i)}</span>
                        <div className="flex-1">
                          <span className="font-medium">{name}</span>
                          {item.location && <span className="text-xs text-gray-400 ml-1">({item.location})</span>}
                        </div>
                        {price && <span className="text-xs text-blue-500">{price}</span>}
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleNavigate(item.location || name); }}
                          className="text-xs bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded"
                        >
                          导航
                        </button>
                      </button>
                      {selectedItem?.name === name && (
                        <div className="bg-blue-50 rounded-lg p-4 mt-2">
                          <h4 className="font-semibold text-blue-700 mb-2">🏨 {name}</h4>
                          {item.price && <p className="text-sm"><span className="font-medium">💰 价格：</span>{price}</p>}
                          {item.location && <p className="text-sm"><span className="font-medium">📍 地址：</span>{item.location}</p>}
                          {item.feature && <p className="text-sm"><span className="font-medium">✨ 亮点：</span>{item.feature}</p>}
                          {item.nearby && <p className="text-sm"><span className="font-medium">🏰 附近：</span>{item.nearby}</p>}
                          {item.desc && <p className="text-sm mt-2 text-gray-600">{item.desc}</p>}
                        </div>
                      )}
                    </div>
                  )})}
                </div>
              )}
            </div>
          </div>

          {planData?.totalBudget && (
            <div className="bg-white rounded-xl shadow-lg p-4">
              <h2 className="font-semibold text-lg mb-3">💰 预算总结</h2>
              <div className="flex justify-between">
                <span className="text-gray-600">预估总费用</span>
                <span className="font-bold text-purple-600">¥{planData.totalBudget}</span>
              </div>
            </div>
          )}

          {planData?.tips?.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-4">
              <h2 className="font-semibold text-lg mb-3">💡 旅行提示</h2>
              <ul className="space-y-2">
                {planData.tips.map((tip, i) => (
                  <li key={i} className="text-sm text-gray-600 flex gap-2">
                    <span>•</span>{tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
