@echo off
echo ========================================
echo   🎒 TravelAI 项目启动
echo ========================================
echo.

echo [1/2] 正在启动后端服务...
cd /d "%~dp0server"
start "TravelAI Server" cmd /k "npm start"

timeout /t 2 /nobreak >nul

echo [2/2] 正在启动前端服务...
cd /d "%~dp0client"
start "TravelAI Client" cmd /k "npm run dev"

echo.
echo ========================================
echo   ✅ 启动完成！
echo ========================================
echo.
echo 📍 请访问: http://localhost:5173
echo.
echo ⚠️  请确保已在以下文件中配置API密钥：
echo    - server/.env
echo    - client/.env.local (optional map configuration)
echo.
pause
