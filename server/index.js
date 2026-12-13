const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3004;

// 中间件
app.use(cors());
app.use(express.json());

// ===================
// 🤖 千问API调用
// ===================
async function callQwen(prompt) {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  
  if (!apiKey || apiKey === '你的千问API密钥') {
    throw new Error('请在 .env 文件中配置 DASHSCOPE_API_KEY');
  }

  const response = await axios.post(
    'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
    {
      model: 'qwen-turbo',
      input: {
        messages: [
          {
            role: 'system',
            content: `你是一个专业的旅游规划师，帮助用户规划旅行行程。

重要提醒：
1. surroundingAttractions 必须推荐**目的地之外**的周边城市的景点，比如去杭州旅游，周边应该推荐乌镇、西塘、千岛湖、绍兴等城市的景点
2. **交通信息必须放在每天的activities里**，每个activity增加一个transit字段描述如何从上一个地点到达这里（如"地铁1号线"、"打车20分钟"、"公交K15路"等）
3. **surroundingAttractions里每个景点增加weather字段**，描述该景点所在城市的天气情况（如"晴，15-22°C，适合出游"）

请以JSON格式返回结果：
{"days":[{"day":1,"date":"第1天","theme":"主题","activities":[{"time":"时间","place":"地点","description":"活动描述","location":"具体区","transit":"交通方式（如地铁几号线、打车多久、公交线路）"}]}],"attractions":[{"name":"景点名","ticket":"门票价格","hours":"开放时间","highlight":"亮点","location":"具体位置"}],"foods":[{"name":"美食名","restaurant":"推荐餐厅","price":"价格","desc":"描述","location":"位置"}],"hotels":[{"name":"酒店名","price":"价格","location":"位置","feature":"特色","nearby":"附近景点"}],"surroundingAttractions":[{"name":"景点名","city":"所在城市（必须是其他城市）","distance":"距离主城公里数","description":"推荐理由","highlight":"亮点","ticket":"门票","weather":"该城市今天的天气情况（简短描述，如晴，15-22°C）"}],"tips":["提示1","提示2"],"totalBudget":总预算}`
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      },
      parameters: {
        result_format: 'message'
      }
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 120000 // 120秒超时
    }
  );

  return response.data.output.choices[0].message.content;
}

// ===================
// 🗺️ 高德地图API
// ===================

// 地理编码（地址转坐标）
async function geocode(address) {
  const key = process.env.AMAP_KEY;
  
  if (!key || key === '你的高德Web服务API密钥') {
    throw new Error('请在 .env 文件中配置 AMAP_KEY');
  }

  try {
    const response = await axios.get(`https://restapi.amap.com/v3/geocode/geo`, {
      params: {
        key,
        address
      },
      timeout: 5000 // 5秒超时
    });

  if (response.data.status === '1' && response.data.geocodes.length > 0) {
    const location = response.data.geocodes[0].location.split(',');
    return {
      lng: parseFloat(location[0]),
      lat: parseFloat(location[1]),
      name: response.data.geocodes[0].formatted_address
    };
  }
  return null;
  } catch (e) {
    console.error('地理编码失败:', e.message);
    return null;
  }
}

// 获取未来几天天气
async function getForecast(city) {
  const key = process.env.AMAP_KEY;
  
  if (!key || key === '你的高德Web服务API密钥') {
    return null; // 静默跳过天气
  }

  try {
    // 直接用城市名称查询天气预报
    const weatherResponse = await axios.get(`https://restapi.amap.com/v3/weather/weatherInfo`, {
      params: {
        key,
        city: city,
        extensions: 'all'
      },
      timeout: 5000
    });

    if (weatherResponse.data.status === '1' && weatherResponse.data.forecasts && weatherResponse.data.forecasts.length > 0) {
      const forecast = weatherResponse.data.forecasts[0];
      if (forecast.casts && forecast.casts.length > 0) {
        return forecast;
      }
    }
  } catch (e) {
    console.error('天气查询失败:', e.message);
  }
  return null;
}

// 计算两点之间的直线距离（km）
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // 地球半径，单位km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// 获取交通路线（驾车/公交）
async function getRoute(origin, destination, city) {
  const key = process.env.AMAP_KEY;
  
  if (!key || key === '你的高德Web服务API密钥') {
    return null;
  }

  try {
    // 先获取起点和终点的坐标
    const [originLoc, destLoc] = await Promise.all([
      geocode(origin),
      geocode(destination)
    ]);
    
    if (!originLoc || !destLoc) {
      console.log(`地理编码失败: ${origin} -> ${destination}`);
      return null;
    }

    // 计算直线距离，过滤掉不合理的路线
    const straightDistance = getDistance(originLoc.lat, originLoc.lng, destLoc.lat, destLoc.lng);
    if (straightDistance > 200) {
      console.log(`路线距离过远，跳过: ${origin} -> ${destination}, 直线距离${straightDistance.toFixed(1)}km`);
      return null;
    }

    const originStr = `${originLoc.lng},${originLoc.lat}`;
    const destStr = `${destLoc.lng},${destLoc.lat}`;

    // 尝试驾车路线
    try {
      const drivingResponse = await axios.get(`https://restapi.amap.com/v3/direction/driving`, {
        params: {
          key,
          origin: originStr,
          destination: destStr,
          strategy: 0 // 最快速
        },
        timeout: 5000
      });

      if (drivingResponse.data.status === '1' && drivingResponse.data.route && drivingResponse.data.route.paths && drivingResponse.data.route.paths.length > 0) {
        const path = drivingResponse.data.route.paths[0];
        return {
          type: 'driving',
          distance: parseInt(path.distance) > 1000 ? `${(parseInt(path.distance) / 1000).toFixed(1)}公里` : `${path.distance}米`,
          duration: formatDuration(parseInt(path.duration)),
          strategy: '最快速'
        };
      }
    } catch (e) {
      console.log('驾车路线获取失败:', e.message);
    }

    // 尝试公交路线
    try {
      const transitResponse = await axios.get(`https://restapi.amap.com/v3/direction/transit/integrated`, {
        params: {
          key,
          origin: originStr,
          destination: destStr,
          city,
          strategy: 0 // 最快捷
        },
        timeout: 5000
      });

      if (transitResponse.data.status === '1' && transitResponse.data.route && transitResponse.data.route.transits && transitResponse.data.route.transits.length > 0) {
        const transit = transitResponse.data.route.transits[0];
        return {
          type: 'transit',
          duration: formatDuration(parseInt(transit.duration)),
          segments: transit.segments.length,
          distance: parseInt(transit.distance) > 1000 ? `${(parseInt(transit.distance) / 1000).toFixed(1)}公里` : `${transit.distance}米`
        };
      }
    } catch (e) {
      console.log('公交路线获取失败:', e.message);
    }

    return null;
  } catch (e) {
    console.error('路径规划失败:', e.message);
    return null;
  }
}

// 格式化时间
function formatDuration(seconds) {
  if (seconds < 60) return `${seconds}秒`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}分钟`;
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  return `${hours}小时${mins}分钟`;
}

// ===================
// 🚀 API路由
// ===================

// AI规划行程
app.post('/api/plan', async (req, res) => {
  try {
    const { destination, days, budget, people, preferences, startDate } = req.body;
    
    // 处理日期
    let dateInfo = '';
    if (startDate) {
      const date = new Date(startDate);
      const month = date.getMonth() + 1;
      const day = date.getDate();
      dateInfo = `，出发日期：${month}月${day}日`;
    }
    
    const prompt = `请帮我规划一次旅行：
- 目的地：${destination}
- 天数：${days}天
- 预算：${budget}元（共${days}天，平均每天${Math.round(budget/days)}元）
- 人数：${people}人
- 偏好：${preferences || '无'}${dateInfo}

请务必严格按以下JSON格式返回（必须是一个合法的JSON对象，不要有其他文字）：

要求：
1. **重要**：根据预算来规划！
   - 总预算${budget}元，平均每天${Math.round(budget/days)}元
   - 酒店预算：每晚建议${Math.round(budget/days/2)}元以内（经济型/快捷酒店）
   - 餐饮预算：每人每餐建议${Math.round(budget/days/people/3)}元以内
   - 门票预算：选择性价比高的景点
2. 每天的行程要像小红书旅行攻略一样自然生动，不要像机器人写的！用第一人称分享的感觉，语气亲切有趣
3. 每个活动的description要用口语化的方式描述（不少于30字），比如"早上先去XX逛逛，这里YY很出片""中午在XX吃个饭，ZZ是招牌"
4. **location必须写具体的区/县/商圈**，比如北京写"海淀区"、"朝阳区"，杭州写"西湖区"、"上城区"，上海写"黄浦区"、"浦东新区"。禁止写"东部"、"西部"、"西北部"这种模糊方位！
5. 如果是国外城市，用英文区域如"Haidian District"、"Xicheng District"
6. 晚上住宿选在当天最后一个景点附近
7. 景点、美食、酒店都要有详细信息
8. **所有价格必须带单位"元"，如"400元/晚"、"80元"**
9. **totalBudget必须准确计算**：住宿${days-1}晚 + 餐饮${days*3}餐 + 景点门票(根据实际情况) + 交通，预估要合理！

JSON格式：
{
  "days": [
    {
      "day": 1,
      "theme": "主题",
      "activities": [
        {"time": "08:00", "place": "地点", "description": "像朋友推荐一样的口语化描述", "location": "具体区，如海淀区、西湖区"}
      ],
      "hotel": {"name": "酒店名", "price": "价格（必须带元）", "location": "具体区", "reason": "理由"}
    }
  ],
  "attractions": [
    {"name": "景点", "ticket": "价格", "hours": "开放时间", "highlight": "拍照出片点/必打卡理由", "location": "具体位置", "desc": "像小红书推荐一样热情生动的推荐理由（不少于50字）"}
  ],
  "foods": [
    {"name": "店名1", "specialty": "特色菜1,特色菜2", "price": "人均价格", "location": "位置", "desc": "像小红书推荐一样热情生动的推荐理由（不少于50字）"},
    {"name": "店名2", "specialty": "特色菜1,特色菜2", "price": "人均价格", "location": "位置", "desc": "像小红书推荐一样热情生动的推荐理由（不少于50字）"},
    {"name": "店名3", "specialty": "特色菜1,特色菜2", "price": "人均价格", "location": "位置", "desc": "像小红书推荐一样热情生动的推荐理由（不少于50字）"},
    {"name": "店名4", "specialty": "特色菜1,特色菜2", "price": "人均价格", "location": "位置", "desc": "像小红书推荐一样热情生动的推荐理由（不少于50字）"},
    {"name": "店名5", "specialty": "特色菜1,特色菜2", "price": "人均价格", "location": "位置", "desc": "像小红书推荐一样热情生动的推荐理由（不少于50字）"}
  ],
  "hotels": [
    {"name": "酒店", "price": "价格", "location": "位置", "feature": "特色亮点（拍照好看/位置绝佳/性价比高）", "nearby": "附近景点/商圈", "desc": "像小红书推荐一样的推荐理由（不少于50字）"}
  ],
  "surroundingAttractions": [
    {"name": "景点名", "city": "所在城市", "distance": "距离", "description": "像小红书推荐一样热情生动的推荐理由（不少于50字）", "highlight": "出片点/必打卡", "ticket": "门票"}
  ],
  "transportation": {
    "arrival": {"recommend": "推荐方式", "details": "像小红书推荐一样的详细建议（不少于50字）"},
    "city": {"recommend": "推荐方式", "details": "像小红书推荐一样的详细建议（不少于50字）"},
    "tips": ["建议1", "建议2", "建议3"],
    "estimatedCost": "预估费用"
  },
  "tips": ["提示1", "提示2"],
  "totalBudget": 数字
}`;

    const plan = await callQwen(prompt);
    
    // 尝试解析JSON
    let parsedPlan;
    try {
      // 提取JSON部分
      const jsonMatch = plan.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedPlan = JSON.parse(jsonMatch[0]);
      } else {
        parsedPlan = { raw: plan };
      }
    } catch (e) {
      parsedPlan = { raw: plan };
    }

    // 获取目的地坐标
    const location = await geocode(destination);
    
    // 获取目的地天气预报
    const forecast = await getForecast(destination);

    // 获取周边城市天气 - 只查询有效的城市名称
    let surroundingWeather = {};
    if (parsedPlan.surroundingCities && Array.isArray(parsedPlan.surroundingCities)) {
      // 常见的周边城市列表，用于过滤
      const validCities = ['乌镇', '西塘', '千岛湖', '绍兴', '苏州', '嘉兴', '湖州', '宁波', '上海', '南京', '黄山', '宏村'];
      const citiesToFetch = parsedPlan.surroundingCities
        .filter(city => validCities.includes(city))
        .slice(0, 3);
      
      for (const city of citiesToFetch) {
        try {
          const weather = await getForecast(city);
          if (weather) {
            surroundingWeather[city] = weather;
          }
        } catch (e) {
          console.log(`获取${city}天气失败:`, e.message);
        }
      }
    }

    res.json({
      success: true,
      plan: parsedPlan,
      location,
      forecast,
      surroundingWeather
    });
  } catch (error) {
    console.error('规划失败:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 天气查询
app.get('/api/weather/:city', async (req, res) => {
  try {
    const { city } = req.params;
    const weather = await getForecast(city);
    res.json({ success: true, weather });
  } catch (error) {
    console.error('天气查询失败:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 地理编码
app.get('/api/geocode', async (req, res) => {
  try {
    const { address } = req.query;
    const location = await geocode(address);
    res.json({ success: true, location });
  } catch (error) {
    console.error('地理编码失败:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===================
// 📊 数据统计路由
// ===================
const statsRouter = require('./routes/stats');
app.use('/api/stats', statsRouter);

// ===================
// 🧭 路线规划API
// ===================
app.post('/api/route', async (req, res) => {
  try {
    const { from, to, destination } = req.body;
    
    if (!from || !to) {
      return res.status(400).json({ success: false, error: '请提供出发地和目的地' });
    }

    const prompt = `用户现在在${from}，想要去${to}。请为用户提供从${from}到${to}的详细路线规划。

请根据以下JSON格式返回结果：
{
  "recommend": "推荐出行方式（打车/地铁/公交/步行等）",
  "routes": [
    {
      "way": "出行方式（如地铁1号线、打车、步行）",
      "from": "出发点",
      "to": "到达点",
      "duration": "耗时（如30分钟、15分钟）",
      "cost": "费用（如20元、5元）",
      "details": "详细路线说明（如从某站乘坐某线，在某站换乘等）"
    }
  ],
  "totalDuration": "总耗时",
  "totalCost": "总费用",
  "tips": ["注意事项1", "注意事项2"]
}

注意：
1. 如果距离较近（3公里以内），优先推荐步行或打车
2. 如果距离较远，优先推荐地铁或公交
3. 考虑早高峰/晚高峰影响，给出合理建议`;

    const result = await callQwen(prompt);
    
    // 尝试解析JSON
    let routeData;
    try {
      // 提取JSON部分
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        routeData = JSON.parse(jsonMatch);
      } else {
        routeData = { recommend: result, routes: [], tips: [] };
      }
    } catch (e) {
      routeData = { recommend: result, routes: [], tips: [] };
    }
    
    res.json({ success: true, route: routeData });
  } catch (error) {
    console.error('路线规划失败:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 启动服务
app.listen(PORT, () => {
  console.log(`
🎒 TravelAI 服务已启动
━━━━━━━━━━━━━━━━━━━━━━
📡 后端服务: http://localhost:${PORT}
🌐 前端请访问: http://localhost:5173

📝 请确保已在 server/.env 中配置API密钥
  `);
});
