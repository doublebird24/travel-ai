import { useState, useEffect } from 'react'
import axios from 'axios'

export default function InputPage({ onSubmit }) {
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState('')
  const [darkMode, setDarkMode] = useState(false)
  const [formData, setFormData] = useState({
    destination: '',
    days: 3,
    budget: 3000,
    people: 1,
    preferences: '',
    startDate: ''  // 新增：出行日期
  })
  const [error, setError] = useState('')

  // 检查URL是否有分享的数据
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const sharedData = params.get('data')
    if (sharedData) {
      try {
        const decoded = JSON.parse(decodeURIComponent(sharedData))
        if (decoded.destination) {
          // 解析分享数据时也处理日期
          const processedData = {
            ...decoded,
            days: decoded.days || 3,
            budget: decoded.budget || 3000,
            people: decoded.people || 1,
            startDate: decoded.startDate || ''
          }
          onSubmit(processedData)
        }
      } catch (e) {
        console.error('解析分享数据失败', e)
      }
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.destination) {
      setError('请输入目的地')
      return
    }

    setError('')
    setLoading(true)
    setLoadingStep('正在分析您的需求...')

    try {
      // 模拟步骤动画
      setLoadingStep('🗺️ 查找目的地位置...')
      await new Promise(r => setTimeout(r, 500))
      
      setLoadingStep('🤖 AI正在规划行程...')
      const response = await axios.post('/api/plan', formData)
      
      setLoadingStep('🌤️ 获取天气预报...')
      await new Promise(r => setTimeout(r, 300))
      
      if (response.data.success) {
        const result = {
          ...formData,
          ...response.data
        }
        
        // 记录统计数据
        try {
          const planData = response.data.plan || response.data
          await axios.post('/api/stats/record', {
            userInfo: { name: formData.destination },
            tripResult: {
              destinations: planData.destinations || [formData.destination],
              days: parseInt(formData.days) || 3,
              date: new Date().toISOString()
            },
            budget: parseInt(formData.budget) || 3000
          })
        } catch (e) {
          console.log('统计记录失败:', e.message)
        }
        
        onSubmit(result)
      } else {
        setError(response.data.error || '规划失败，请稍后重试')
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || '网络错误')
    } finally {
      setLoading(false)
      setLoadingStep('')
    }
  }

  const inputClass = `w-full px-4 py-3 rounded-lg border outline-none transition-all ${darkMode ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-400 focus:ring-purple-400' : 'border-gray-300 focus:border-purple-500 focus:ring-purple-200'}`

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* 加载遮罩 */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 text-center max-w-sm mx-4">
            <div className="mb-4">
              <div className="w-20 h-20 mx-auto border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-lg font-medium text-gray-800 animate-pulse">{loadingStep}</p>
            <p className="text-sm text-gray-500 mt-2">AI正在努力工作中...</p>
          </div>
        </div>
      )}

      <div className={`rounded-2xl shadow-2xl w-full max-w-lg p-8 animate-fadeIn ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
        {/* 标题 */}
        <div className="text-center mb-8">
          <div className="flex justify-end mb-2">
            <button 
              onClick={() => setDarkMode(!darkMode)} 
              className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-100 text-gray-600'}`}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent">
            🎒 TravelAI
          </h1>
          <p className={`mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>智能旅游规划助手</p>
        </div>

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 目的地 */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              🌍 目的地
            </label>
            <input
              type="text"
              value={formData.destination}
              onChange={(e) => setFormData({...formData, destination: e.target.value})}
              placeholder="例如：北京、上海、杭州"
              className={inputClass}
              disabled={loading}
            />
          </div>

          {/* 天数和人数 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                📅 天数
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={formData.days}
                onChange={(e) => setFormData({...formData, days: e.target.value})}
                className={inputClass}
                disabled={loading}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                👥 人数
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={formData.people}
                onChange={(e) => setFormData({...formData, people: e.target.value})}
                className={inputClass}
                disabled={loading}
              />
            </div>
          </div>

          {/* 出行日期 */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              📅 出行日期（可选）
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({...formData, startDate: e.target.value})}
              className={inputClass}
              disabled={loading}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          {/* 预算 */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              💰 预算（元）
            </label>
            <input
              type="number"
              min="0"
              value={formData.budget}
              onChange={(e) => setFormData({...formData, budget: e.target.value})}
              className={inputClass}
              disabled={loading}
            />
            <div className="flex gap-2 mt-2">
              {[1000, 3000, 5000, 10000].map(b => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setFormData({...formData, budget: b})}
                  disabled={loading}
                  className={`text-xs px-3 py-1 rounded-full transition-colors ${
                    formData.budget === b 
                      ? 'bg-purple-500 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {b}元
                </button>
              ))}
            </div>
          </div>

          {/* 偏好 */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              ✨ 特殊偏好（可选）
            </label>
            <textarea
              value={formData.preferences}
              onChange={(e) => setFormData({...formData, preferences: e.target.value})}
              placeholder="例如：喜欢历史古迹、美食之旅、亲子游..."
              rows={3}
              className={inputClass}
              disabled={loading}
            />
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* 提交按钮 */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-lg font-semibold text-lg transition-all ${
              loading
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-600 to-blue-500 text-white hover:shadow-lg hover:scale-[1.02]'
            }`}
          >
            {loading ? '规划中...' : '🚀 开始规划'}
          </button>
        </form>

        {/* 提示 */}
        <p className="text-center text-gray-400 text-xs mt-6">
          千问大模型驱动 · 高德地图提供数据支持
        </p>
      </div>
    </div>
  )
}
