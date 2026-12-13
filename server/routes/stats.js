const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const DATA_FILE = path.join(__dirname, '../data/stats.json');

// 确保数据文件存在
if (!fs.existsSync(path.dirname(DATA_FILE))) {
  fs.mkdirSync(path.dirname(DATA_FILE));
}
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({
    users: [],
    trips: [],
    destinations: {},
    budgets: [],
    navigations: [],
    routes: []
  }, null, 2));
}

// 获取统计数据
router.get('/', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    
    // 计算统计数据
    const stats = {
      totalTrips: data.trips.length,
      totalUsers: data.users.length,
      topDestinations: Object.entries(data.destinations)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([name, count]) => ({ name, count })),
      avgBudget: data.budgets.length > 0 
        ? Math.round(data.budgets.reduce((a, b) => a + b, 0) / data.budgets.length)
        : 0,
      budgetDistribution: calculateBudgetDistribution(data.budgets),
      recentTrips: data.trips.slice(-20).reverse(),
      dailyStats: calculateDailyStats(data.trips),
      // 导航统计
      totalNavigations: data.navigations.length,
      navigationStats: calculateNavigationStats(data.navigations),
      navigationDaily: calculateDailyStats(data.navigations),
      // 路线规划统计
      totalRoutes: data.routes.length,
      routeStats: calculateRouteStats(data.routes),
      routeDaily: calculateDailyStats(data.routes),
      // 月度统计
      monthlyStats: calculateMonthlyStats(data.trips),
      // 导出数据
      exportData: data
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 记录用户行程
router.post('/record', (req, res) => {
  try {
    const { userInfo, tripResult, budget } = req.body;
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    
    // 记录用户
    if (userInfo && userInfo.name) {
      const existingUser = data.users.find(u => u.name === userInfo.name);
      if (!existingUser) {
        data.users.push({
          name: userInfo.name,
          firstVisit: new Date().toISOString(),
          visitCount: 1
        });
      } else {
        existingUser.visitCount++;
      }
    }
    
    // 记录行程
    if (tripResult && tripResult.destinations) {
      const trip = {
        id: Date.now(),
        date: new Date().toISOString(),
        destinations: tripResult.destinations,
        days: tripResult.days,
        budget: budget
      };
      data.trips.push(trip);
      
      // 统计目的地
      tripResult.destinations.forEach(dest => {
        data.destinations[dest] = (data.destinations[dest] || 0) + 1;
      });
    }
    
    // 记录预算
    if (budget) {
      data.budgets.push(budget);
    }
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 记录导航
router.post('/navigation', (req, res) => {
  try {
    const { from, to, destination } = req.body;
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    
    const nav = {
      id: Date.now(),
      date: new Date().toISOString(),
      from,
      to,
      destination
    };
    data.navigations.push(nav);
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 记录路线规划
router.post('/route', (req, res) => {
  try {
    const { from, to, recommend, totalDuration, totalCost } = req.body;
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    
    const route = {
      id: Date.now(),
      date: new Date().toISOString(),
      from,
      to,
      recommend,
      totalDuration,
      totalCost
    };
    data.routes.push(route);
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 计算预算分布
function calculateBudgetDistribution(budgets) {
  const ranges = {
    '0-2000': 0,
    '2000-5000': 0,
    '5000-10000': 0,
    '10000-20000': 0,
    '20000+': 0
  };
  
  budgets.forEach(b => {
    if (b < 2000) ranges['0-2000']++;
    else if (b < 5000) ranges['2000-5000']++;
    else if (b < 10000) ranges['5000-10000']++;
    else if (b < 20000) ranges['10000-20000']++;
    else ranges['20000+']++;
  });
  
  return Object.entries(ranges).map(([range, count]) => ({ range, count }));
}

// 计算每日统计
function calculateDailyStats(items) {
  const daily = {};
  items.forEach(item => {
    const date = item.date.split('T')[0];
    daily[date] = (daily[date] || 0) + 1;
  });
  
  return Object.entries(daily)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30);
}

// 计算导航统计
function calculateNavigationStats(navigations) {
  const destinations = {};
  const sources = {};
  
  navigations.forEach(nav => {
    if (nav.to) {
      destinations[nav.to] = (destinations[nav.to] || 0) + 1;
    }
    if (nav.from) {
      sources[nav.from] = (sources[nav.from] || 0) + 1;
    }
  });
  
  return {
    topDestinations: Object.entries(destinations)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count })),
    topSources: Object.entries(sources)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }))
  };
}

// 计算路线统计
function calculateRouteStats(routes) {
  const ways = {};
  const costs = [];
  const destinations = {};
  
  routes.forEach(route => {
    if (route.recommend) {
      ways[route.recommend] = (ways[route.recommend] || 0) + 1;
    }
    if (route.to) {
      destinations[route.to] = (destinations[route.to] || 0) + 1;
    }
    if (route.totalCost) {
      const cost = parseInt(route.totalCost.replace(/[^0-9]/g, ''));
      if (!isNaN(cost)) {
        costs.push(cost);
      }
    }
  });
  
  return {
    topWays: Object.entries(ways)
      .sort((a, b) => b[1] - a[1])
      .map(([way, count]) => ({ way, count })),
    topDestinations: Object.entries(destinations)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count })),
    avgCost: costs.length > 0 
      ? Math.round(costs.reduce((a, b) => a + b, 0) / costs.length)
      : 0
  };
}

// 计算月度统计
function calculateMonthlyStats(trips) {
  const monthly = {};
  
  trips.forEach(trip => {
    const month = trip.date.split('T')[0].slice(0, 7); // YYYY-MM
    monthly[month] = (monthly[month] || 0) + 1;
  });
  
  return Object.entries(monthly)
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

// 导出数据
router.get('/export', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    
    // 生成CSV（添加BOM解决Excel中文乱码问题）
    let csv = '\uFEFF日期,目的地,天数,预算\n';
    data.trips.forEach(trip => {
      csv += `${trip.date.split('T')[0]},${trip.destinations.join(';')},${trip.days},${trip.budget}\n`;
    });
    
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=travel_stats.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
