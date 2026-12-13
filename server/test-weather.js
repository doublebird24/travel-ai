const axios = require('axios');

async function test() {
  const key = '3e4d409e4c447c218388bbf70ee68584';
  const city = '杭州';
  
  const geoResponse = await axios.get('https://restapi.amap.com/v3/geocode/geo', {
    params: { key, address: city }
  });
  
  console.log('=== 地理编码返回 ===');
  console.log(JSON.stringify(geoResponse.data, null, 2));
  
  const cityCode = geoResponse.data.geocodes[0].citycode;
  console.log('\n城市编码:', cityCode);
  
  const weatherResponse = await axios.get('https://restapi.amap.com/v3/weather/weatherInfo', {
    params: { key, city: cityCode, extensions: 'all' }
  });
  
  console.log('\n=== 天气预报返回 ===');
  console.log(JSON.stringify(weatherResponse.data, null, 2));
}

test().catch(console.error);
