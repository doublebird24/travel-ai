import { useState } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import InputPage from './pages/InputPage'
import ResultPage from './pages/ResultPage'
import StatsPage from './pages/StatsPage'

function App() {
  const [tripData, setTripData] = useState(null)

  return (
    <BrowserRouter>
      <div className="min-h-screen">
        {/* 统计后台入口按钮 */}
        <Link 
          to="/stats" 
          className="fixed top-4 right-4 z-50 px-4 py-2 bg-gray-800 text-white rounded-lg shadow-lg hover:bg-gray-700 transition text-sm"
        >
          📊 数据统计
        </Link>

        <Routes>
          <Route path="/" element={
            tripData ? (
              <ResultPage 
                data={tripData} 
                onBack={() => setTripData(null)} 
              />
            ) : (
              <InputPage 
                onSubmit={(data) => setTripData(data)} 
              />
            )
          } />
          <Route path="/stats" element={<StatsPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
