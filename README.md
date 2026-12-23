# 🎒 TravelAI - 智能旅游规划助手

毕设项目：基于千问API的智能旅游规划系统

## 功能特性

- 📝 用户信息收集（预算、目的地、旅行天数、人数等）
- 🤖 AI智能行程规划（接入千问大模型）
- 🗺️ 交互式地图展示（高德地图SDK）
- 🌤️ 目的地天气预报
- 🏨 景点、美食、酒店推荐

## 技术栈

- **前端**: React + Vite + TailwindCSS
- **后端**: Node.js + Express
- **AI**: 阿里云千问API (Qwen)
- **地图**: 高德地图Web JS API
- **天气**: 高德天气API

## 项目结构

```
travel-ai/
├── server/           # 后端服务
│   ├── index.js
│   └── package.json
├── client/          # 前端应用
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

## 快速开始

### 1. 安装依赖

```bash
# 后端
cd server
npm install

# 前端
cd ../client
npm install
```

### 2. 配置API

复制 `server/.env.example` 为 `server/.env`，仅在本地填入 API 密钥（不要提交）：

```env
# 千问API配置 (阿里云DashScope)
DASHSCOPE_API_KEY=你的千问API密钥

# 高德地图API Key (Web服务key)
AMAP_KEY=你的高德Web服务API密钥


# 服务器端口
PORT=3005
```

### 3. 启动服务

```bash
# 终端1: 启动后端
cd server
npm start

# 终端2: 启动前端
cd client
npm run dev
```

### 4. 访问

打开浏览器访问 http://localhost:5173

## API配置获取

### 千问API (DashScope)
1. 访问 https://dashscope.console.aliyun.com/
2. 注册/登录后获取API Key

### 高德地图API
1. 访问 https://console.amap.com/
2. 创建应用，获取Web服务API Key和JS API Key
3. 需要开通"天气查询"和"地理编码"服务

## 开发说明

- 前端运行在 http://localhost:5173
- 后端运行在 http://localhost:3005
- 开发模式下前端使用代理转发API请求到后端

## 预留配置位置

### 后端 (server/.env)
```env
DASHSCOPE_API_KEY=这里填千问API Key
AMAP_KEY=这里填高德Web服务Key
```

### 前端（可选地图配置）
复制 `client/.env.example` 为 `client/.env.local`，仅填写受域名限制、可公开给浏览器的地图 Key：
```env
VITE_AMAP_JS_KEY=
VITE_GOOGLE_MAPS_KEY=
```
不要将实际密钥写入源码或提交本地环境文件。

---

Made with ❤️ for 毕业设计
