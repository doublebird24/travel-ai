import { useState, useEffect } from 'react'
import ReactECharts from 'echarts-for-react'
import axios from 'axios'

const API_BASE = '/api'

export default function StatsPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [timeRange, setTimeRange] = useState('30')

  useEffect(() => {
    fetchStats()
  }, [timeRange])

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_BASE}/stats`)
      setStats(res.data)
      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  const handleExport = async () => {
    try {
      const res = await axios.get(`${API_BASE}/stats/export`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'travel_stats.csv')
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      alert('导出失败: ' + err.message)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-2xl text-gray-600">加载中...</div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-2xl text-red-600">错误: {error}</div>
    </div>
  )

  // 图表配置
  const destinationOption = {
    title: { text: '热门目的地TOP10', left: 'center', textStyle: { fontSize: 18 } },
    tooltip: { trigger: 'item' },
    xAxis: { type: 'category', data: stats.topDestinations.map(d => d.name), axisLabel: { rotate: 45 } },
    yAxis: { type: 'value' },
    series: [{
      data: stats.topDestinations.map(d => d.count),
      type: 'bar',
      itemStyle: { color: '#3b82f6' },
      showBackground: true,
      backgroundStyle: { color: 'rgba(180, 180, 180, 0.2)' }
    }]
  }

  const budgetOption = {
    title: { text: '预算分布', left: 'center', textStyle: { fontSize: 18 } },
    tooltip: { trigger: 'item', formatter: '{b}: {c}人 ({d}%)' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: stats.budgetDistribution.map(b => ({ name: b.range, value: b.count })),
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
    }]
  }

  const dailyOption = {
    title: { text: '近30天行程生成趋势', left: 'center', textStyle: { fontSize: 18 } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: stats.dailyStats.map(d => d.date) },
    yAxis: { type: 'value' },
    series: [{
      data: stats.dailyStats.map(d => d.count),
      type: 'line',
      smooth: true,
      areaStyle: { color: 'rgba(59, 130, 246, 0.3)' },
      itemStyle: { color: '#3b82f6' }
    }]
  }

  // 导航目的地统计（使用路线规划数据）
  const navDestOption = {
    title: { text: '路线规划热门目的地TOP10', left: 'center', textStyle: { fontSize: 16 } },
    tooltip: { trigger: 'item' },
    xAxis: { type: 'category', data: stats.routeStats?.topDestinations?.map(d => d.name) || [], axisLabel: { rotate: 45 } },
    yAxis: { type: 'value' },
    series: [{
      data: stats.routeStats?.topDestinations?.map(d => d.count) || [],
      type: 'bar',
      itemStyle: { color: '#10b981' }
    }]
  }

  // 出行方式统计
  const routeWayOption = {
    title: { text: '推荐出行方式分布', left: 'center', textStyle: { fontSize: 16 } },
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: ['30%', '60%'],
      data: stats.routeStats?.topWays?.map(w => ({ name: w.way, value: w.count })) || [],
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
    }]
  }

  // 月度统计
  const monthlyOption = {
    title: { text: '月度行程生成趋势', left: 'center', textStyle: { fontSize: 18 } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: stats.monthlyStats?.map(m => m.month) || [] },
    yAxis: { type: 'value' },
    series: [{
      data: stats.monthlyStats?.map(m => m.count) || [],
      type: 'bar',
      itemStyle: { color: '#8b5cf6' }
    }]
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* 头部 */}
      <div className="max-w-7xl mx-auto mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">📊 TravelAI 数据统计后台</h1>
          <p className="text-gray-500">基于大数据分析的可视化面板</p>
        </div>
        <div className="flex gap-3">
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg"
          >
            <option value="7">最近7天</option>
            <option value="30">最近30天</option>
            <option value="90">最近90天</option>
            <option value="365">全部</option>
          </select>
          <button 
            onClick={handleExport}
            className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            📥 导出数据
          </button>
        </div>
      </div>

      {/* 核心指标 */}
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-blue-500">
          <div className="text-gray-500 text-sm">总行程数</div>
          <div className="text-3xl font-bold text-gray-800 mt-1">{stats.totalTrips}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-green-500">
          <div className="text-gray-500 text-sm">总用户数</div>
          <div className="text-3xl font-bold text-gray-800 mt-1">{stats.totalUsers}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-orange-500">
          <div className="text-gray-500 text-sm">平均预算</div>
          <div className="text-3xl font-bold text-gray-800 mt-1">¥{stats.avgBudget.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-purple-500">
          <div className="text-gray-500 text-sm">导航次数</div>
          <div className="text-3xl font-bold text-gray-800 mt-1">{stats.totalNavigations || 0}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-cyan-500">
          <div className="text-gray-500 text-sm">路线规划</div>
          <div className="text-3xl font-bold text-gray-800 mt-1">{stats.totalRoutes || 0}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-pink-500">
          <div className="text-gray-500 text-sm">今日生成</div>
          <div className="text-3xl font-bold text-gray-800 mt-1">
            {stats.dailyStats.find(d => d.date === new Date().toISOString().split('T')[0])?.count || 0}
          </div>
        </div>
      </div>

      {/* 行程相关图表 */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* 热门目的地 */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <ReactECharts option={destinationOption} style={{ height: '350px' }} />
        </div>

        {/* 预算分布 */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <ReactECharts option={budgetOption} style={{ height: '350px' }} />
        </div>

        {/* 趋势图 */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <ReactECharts option={dailyOption} style={{ height: '350px' }} />
        </div>

        {/* 月度趋势 */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <ReactECharts option={monthlyOption} style={{ height: '350px' }} />
        </div>
      </div>

      {/* 导航和路线统计 */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* 导航热门目的地 */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <ReactECharts option={navDestOption} style={{ height: '350px' }} />
        </div>

        {/* 出行方式分布 */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <ReactECharts option={routeWayOption} style={{ height: '350px' }} />
        </div>
      </div>

      {/* 路线费用统计 */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
              <div className="text-gray-500 text-sm">路线规划总数</div>
              <div className="text-2xl font-bold text-blue-600">{stats.totalRoutes || 0}</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
              <div className="text-gray-500 text-sm">平均出行费用</div>
              <div className="text-2xl font-bold text-green-600">¥{stats.routeStats?.avgCost || 0}</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
              <div className="text-gray-500 text-sm">新用户</div>
              <div className="text-2xl font-bold text-purple-600">{stats.totalUsers}</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg">
              <div className="text-gray-500 text-sm">老用户复访</div>
              <div className="text-2xl font-bold text-orange-600">0</div>
            </div>
          </div>
        </div>
      </div>

      {/* 最近行程 */}
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">📋 最近生成的行程</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-600">时间</th>
                  <th className="px-4 py-3 text-left text-gray-600">目的地</th>
                  <th className="px-4 py-3 text-left text-gray-600">天数</th>
                  <th className="px-4 py-3 text-left text-gray-600">预算</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentTrips.map(trip => (
                  <tr key={trip.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 text-gray-600">{trip.date.replace('T', ' ').slice(0, 16)}</td>
                    <td className="px-4 py-3 text-gray-800 font-medium">{trip.destinations.join(', ')}</td>
                    <td className="px-4 py-3 text-gray-600">{trip.days}天</td>
                    <td className="px-4 py-3 text-green-600 font-medium">¥{trip.budget.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 返回按钮 */}
      <div className="max-w-7xl mx-auto mt-8">
        <a href="/" className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
          ← 返回首页
        </a>
      </div>
    </div>
  )
}
