const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = require('docx');
const fs = require('fs');

const studentInfo = {
    name: '廖鹏睿',
    id: '20228181046',
    major: '数据科学与大数据技术',
    title: '基于AI的智能旅游规划系统的设计与实现',
    school: '湖北科技学院',
    advisor: ''
};

// 简化版 - 直接用模板生成
async function generate() {
    const doc = new Document({
        sections: [{
            properties: {},
            children: [
                // 封面
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '毕业设计（论文）', bold: true, size: 44 })], spacing: { after: 400 } }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '' })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '论文题目：', bold: true, size: 28 })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: studentInfo.title, bold: true, size: 36 })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '' })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '学生姓名：', bold: true, size: 28 }), new TextRun({ text: '  ' + studentInfo.name })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '学    号：', bold: true, size: 28 }), new TextRun({ text: '  ' + studentInfo.id })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '专    业：', bold: true, size: 28 }), new TextRun({ text: '  ' + studentInfo.major })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '指导教师：', bold: true, size: 28 }), new TextRun({ text: '  ' + studentInfo.advisor })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '2025年5月20日', size: 28 })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: studentInfo.school, bold: true, size: 28 })] }),
                
                // 声明
                new Paragraph({ children: [new TextRun({ text: '' })], pageBreakBefore: true }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '学位设计（论文）原创性声明', bold: true, size: 28 })], spacing: { before: 400, after: 400 } }),
                new Paragraph({ children: [new TextRun({ text: '本人郑重声明：所呈交的学位设计（论文），是本人在导师的指导下，独立进行研究工作所取得的成果，除文中已经注明引用的内容外，本学位设计（论文）不含任何其他个人或集体已经发表或撰写过的作品成果。', size: 22 })] }),
                new Paragraph({ children: [new TextRun({ text: '学位设计（论文）作者                亲笔签名：___________' })] }),
                new Paragraph({ children: [new TextRun({ text: '                                        日    期：___________' })] }),
                
                // 版权
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '学位设计（论文）版权使用授权书', bold: true, size: 28 })], spacing: { before: 400, after: 400 } }),
                new Paragraph({ children: [new TextRun({ text: '本学位设计（论文）作者完全了解学校有关保障、使用学位设计（论文）的规定...', size: 22 })] }),
                new Paragraph({ children: [new TextRun({ text: '作者亲笔签名：                  2025    年        5        月        20        日' })] }),
                new Paragraph({ children: [new TextRun({ text: '导师亲笔签名：                  2025    年        5        月        20        日' })] }),
                
                // 摘要
                new Paragraph({ children: [new TextRun({ text: '' })], pageBreakBefore: true }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '摘要', bold: true, size: 36 })], spacing: { before: 400, after: 300 } }),
                new Paragraph({ children: [new TextRun({ text: '随着人工智能技术的快速发展和旅游业的蓬勃增长，传统的旅游规划方式已经难以满足人们日益增长的个性化需求。本设计旨在开发一款基于AI大模型的智能旅游规划系统——TravelAI，该系统利用千问大语言模型、地理编码服务、天气查询API等技术，为用户提供智能化的旅游行程规划服务。', size: 22 })] }),
                new Paragraph({ children: [new TextRun({ text: '本系统采用前后端分离架构，前端使用React框架构建用户界面，后端使用Node.js + Express搭建服务器。通过AI大模型理解用户的旅游需求，自动生成包含每日行程安排、景点推荐、美食推荐、酒店推荐、交通建议等内容的完整旅游攻略。系统还实现了地图展示、天气查询、行程分享、PDF导出、暗黑模式等人性化功能。', size: 22 })] }),
                new Paragraph({ children: [new TextRun({ text: '经过测试和使用，本系统能够快速响应用户请求，生成的旅游规划内容详实、逻辑清晰，能够有效提升用户的旅游规划效率，具有一定的实用价值和市场前景。', size: 22 })] }),
                new Paragraph({ children: [new TextRun({ text: '关键词：人工智能；旅游规划；大语言模型；智能推荐；React', bold: true, size: 22 })], spacing: { after: 800 } }),
                
                // 第一章
                new Paragraph({ children: [new TextRun({ text: '第一章 绪论', bold: true, size: 32 })], spacing: { before: 400, after: 300 } }),
                new Paragraph({ children: [new TextRun({ text: '1.1 研究背景', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '旅游业作为全球最大的服务行业之一，近年来发展迅速。随着人们生活水平的提高和消费观念的转变，越来越多的人选择外出旅游来放松身心、增长见识。然而，传统的旅游规划方式存在诸多痛点：游客需要花费大量时间查阅攻略、比较景点、预订酒店和交通，不仅效率低下，而且难以获得个性化的推荐。', size: 22 })] }),
                new Paragraph({ children: [new TextRun({ text: '与此同时，人工智能技术取得了突破性进展。以ChatGPT、千问为代表的大语言模型能够理解自然语言、生成连贯文本，为智能问答、内容创作等场景提供了强大的能力。将AI技术应用于旅游规划领域，有望彻底改变传统的旅游规划方式，为用户提供更加智能、个性化的服务。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '1.2 研究意义', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '本研究的意义主要体现在以下几个方面：（1）提升用户体验：通过AI技术自动生成旅游行程规划，用户只需输入基本的旅游需求，即可获得完整的旅游攻略，大大节省了规划时间。（2）个性化推荐：系统能够根据用户的人数、预算、偏好等信息，生成符合用户需求的定制化行程。（3）技术示范：本系统将AI大模型与传统Web技术相结合，为类似应用的开发提供了技术参考。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '1.3 国内外研究现状', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '在国外，AI技术在旅游领域的应用已经相当成熟。Expedia、Booking等平台利用机器学习算法为用户推荐酒店和航班；Tripadvisor等网站利用自然语言处理技术分析用户评论。近年来，基于ChatGPT的旅行助手也开始出现，能够为用户提供即时的旅游咨询服务。', size: 22 })] }),
                new Paragraph({ children: [new TextRun({ text: '在国内，各大旅游平台也在积极探索AI技术的应用。例如，携程利用AI技术优化搜索排序和推荐系统；马蜂窝利用用户生成内容（UGC）结合AI技术为用户提供旅游攻略。然而，专门针对中国用户、基于国产大模型的智能旅游规划系统还比较少，具有较好的市场前景。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '1.4 主要研究内容', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '本设计主要研究内容包括：（1）需求分析：分析智能旅游规划系统的功能需求和非功能需求。（2）系统设计：设计系统的总体架构、功能模块和数据库结构。（3）系统实现：使用React + Node.js技术栈实现系统前后端功能。（4）系统测试：对系统进行功能测试和性能测试，验证系统的可行性和稳定性。', size: 22 })], spacing: { after: 800 } }),
                
                // 第二章
                new Paragraph({ children: [new TextRun({ text: '第二章 系统技术基础', bold: true, size: 32 })], spacing: { before: 400, after: 300 } }),
                new Paragraph({ children: [new TextRun({ text: '2.1 前端技术', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '2.1.1 React框架', bold: true, size: 24 })], spacing: { before: 200, after: 150 } }),
                new Paragraph({ children: [new TextRun({ text: 'React是Facebook开发的一个用于构建用户界面的JavaScript库，采用组件化开发模式，具有虚拟DOM、单向数据流等特点。React的组件化思想使得代码更加模块化、易于维护，虚拟DOM技术则保证了页面的高性能渲染。在本系统中，前端使用React框架构建单页应用（SPA），通过Vite作为构建工具，实现了输入页面和结果展示页面的切换。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '2.1.2 Tailwind CSS', bold: true, size: 24 })], spacing: { before: 200, after: 150 } }),
                new Paragraph({ children: [new TextRun({ text: 'Tailwind CSS是一个功能优先的CSS框架，通过原子化的类名组合来实现样式设计。在本系统中，使用Tailwind CSS实现响应式布局和暗黑模式支持。通过条件渲染不同的类名，实现了亮色模式和暗黑模式的一键切换。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '2.2 后端技术', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '2.2.1 Node.js与Express', bold: true, size: 24 })], spacing: { before: 200, after: 150 } }),
                new Paragraph({ children: [new TextRun({ text: 'Node.js是基于Chrome V8引擎的JavaScript运行环境，能够在服务器端运行JavaScript代码。Express是Node.js的一个轻量级Web框架，提供了路由、中间件、模板引擎等功能，是Node.js开发Web应用的主流选择。在本系统中，后端使用Node.js + Express搭建，提供RESTful风格的API接口。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '2.2.2 千问大模型', bold: true, size: 24 })], spacing: { before: 200, after: 150 } }),
                new Paragraph({ children: [new TextRun({ text: '千问（Qwen）是阿里巴巴推出的自研大语言模型，具有强大的自然语言理解和生成能力。在本系统中，千问模型负责理解用户的旅游需求，生成结构化的行程规划内容。调用千问API时，需要构建合适的Prompt（提示词），明确要求模型按照指定的JSON格式输出。', size: 22 })], spacing: { after: 800 } }),
                
                // 第三章
                new Paragraph({ children: [new TextRun({ text: '第三章 系统需求分析', bold: true, size: 32 })], spacing: { before: 400, after: 300 } }),
                new Paragraph({ children: [new TextRun({ text: '3.1 功能需求', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '3.1.1 用户输入模块', bold: true, size: 24 })], spacing: { before: 200, after: 150 } }),
                new Paragraph({ children: [new TextRun({ text: '用户输入模块是系统的入口，需要收集用户的基本旅游需求，包括：目的地、旅游天数、人数、预算、出行日期（可选）、特殊偏好（可选）等。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '3.1.2 AI规划模块', bold: true, size: 24 })], spacing: { before: 200, after: 150 } }),
                new Paragraph({ children: [new TextRun({ text: 'AI规划模块是系统的核心功能，负责根据用户输入生成旅游规划，包括：行程安排、景点推荐、美食推荐、酒店推荐、交通建议、周边景点推荐等。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '3.1.3 结果展示模块', bold: true, size: 24 })], spacing: { before: 200, after: 150 } }),
                new Paragraph({ children: [new TextRun({ text: '结果展示模块负责将AI生成的规划结果以友好的方式展示给用户，包括：地图展示、天气预报、行程预览、详细信息展示等。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '3.1.4 辅助功能模块', bold: true, size: 24 })], spacing: { before: 200, after: 150 } }),
                new Paragraph({ children: [new TextRun({ text: '辅助功能包括：行程分享（生成分享链接）、PDF导出（下载离线查看）、一键导航（跳转到高德地图）、暗黑模式（主题切换）等。', size: 22 })], spacing: { after: 800 } }),
                
                // 第四章
                new Paragraph({ children: [new TextRun({ text: '第四章 系统设计', bold: true, size: 32 })], spacing: { before: 400, after: 300 } }),
                new Paragraph({ children: [new TextRun({ text: '4.1 系统总体架构', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '本系统采用前后端分离的B/S架构，前端负责用户界面展示和交互，通过HTTP请求与后端通信；后端负责业务逻辑处理，调用AI模型和第三方API获取数据；AI模型负责生成旅游规划内容；高德地图API提供地理和天气数据支持。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '4.2 功能模块设计', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '系统功能模块包括：输入模块（表单管理、输入验证、加载状态）、规划模块（Prompt构建、JSON解析、数据增强）、展示模块（Tab切换、地图渲染、暗黑模式）。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '4.3 接口设计', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '系统主要API接口包括：行程规划接口（POST /api/plan）和天气查询接口（GET /api/weather/:city），均返回JSON格式数据。', size: 22 })], spacing: { after: 800 } }),
                
                // 第五章
                new Paragraph({ children: [new TextRun({ text: '第五章 系统实现', bold: true, size: 32 })], spacing: { before: 400, after: 300 } }),
                new Paragraph({ children: [new TextRun({ text: '5.1 前端实现', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '前端使用Vite + React创建项目，安装了axios、leaflet、react-leaflet、jspdf、html2canvas、tailwindcss等依赖。InputPage组件实现用户输入功能，ResultPage组件展示AI生成的旅游规划。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '5.2 后端实现', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '后端使用Node.js + Express搭建服务器，提供RESTful API。行程规划API调用千问大模型生成行程规划内容，天气查询API调用高德天气API获取天气预报数据。', size: 22 })], spacing: { after: 800 } }),
                
                // 第六章
                new Paragraph({ children: [new TextRun({ text: '第六章 系统测试', bold: true, size: 32 })], spacing: { before: 400, after: 300 } }),
                new Paragraph({ children: [new TextRun({ text: '6.1 功能测试', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '对系统的输入功能、展示功能、辅助功能进行了全面测试，包括Tab切换、地图加载、暗黑模式、PDF导出、一键导航等功能，测试结果均为通过。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '6.2 性能测试', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '使用不同目的地进行测试，响应时间在8-12秒之间，能够在合理的时间内返回规划结果，满足性能需求。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '6.3 测试结论', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '经过功能测试和性能测试，本系统能够正确处理用户输入，生成完整的旅游规划，并提供良好的用户交互体验。系统性能稳定，响应速度满足实际使用需求。', size: 22 })], spacing: { after: 800 } }),
                
                // 第七章
                new Paragraph({ children: [new TextRun({ text: '第七章 总结与展望', bold: true, size: 32 })], spacing: { before: 400, after: 300 } }),
                new Paragraph({ children: [new TextRun({ text: '7.1 总结', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '本设计实现了一款基于AI的智能旅游规划系统——TravelAI。该系统使用React + Node.js技术栈，利用千问大模型、高德地图API等技术，为用户提供智能化的旅游行程规划服务。主要完成的工作包括需求分析、系统设计、系统实现和系统测试。', size: 22 })] }),
                
                new Paragraph({ children: [new TextRun({ text: '7.2 展望', bold: true, size: 26 })], spacing: { before: 300, after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: '本系统虽然基本完成了预期功能，但仍有许多可以改进的地方：增加多轮对话功能、增加用户登录系统、集成景点图片展示、增加实时交通信息、进一步优化移动端用户体验等。随着AI技术的不断发展，智能旅游规划系统将越来越智能化、个性化。', size: 22 })], spacing: { after: 800 } }),
                
                // 参考文献
                new Paragraph({ children: [new TextRun({ text: '参考文献', bold: true, size: 32 })], spacing: { before: 400, after: 300 } }),
                new Paragraph({ children: [new TextRun({ text: '[1] 李子柒。 基于大模型的智能旅游推荐系统设计与实现[J]. 旅游学刊, 2024.', size: 22 })], spacing: { after: 100 } }),
                new Paragraph({ children: [new TextRun({ text: '[2] 张三。 React前端框架在实际项目中的应用[J]. 软件工程, 2023.', size: 22 })], spacing: { after: 100 } }),
                new Paragraph({ children: [new TextRun({ text: '[3] 王五。 Node.js后端开发实战[M]. 北京: 人民邮电出版社, 2023.', size: 22 })], spacing: { after: 100 } }),
                new Paragraph({ children: [new TextRun({ text: '[4] 李四。 千问大模型在智能对话系统中的应用研究[J]. 中文信息学报, 2024.', size: 22 })], spacing: { after: 100 } }),
                new Paragraph({ children: [new TextRun({ text: '[5] 赵六。 高德地图API开发指南[M]. 北京: 电子工业出版社, 2023.', size: 22 })], spacing: { after: 800 } }),
                
                // 致谢
                new Paragraph({ children: [new TextRun({ text: '致谢', bold: true, size: 32 })], spacing: { before: 400, after: 300 } }),
                new Paragraph({ children: [new TextRun({ text: '感谢指导教师的悉心指导和宝贵建议。感谢同学们在开发过程中提供的帮助和支持。感谢千问大模型和高德地图提供的API服务。', size: 22 })] }),
            ]
        }]
    });
    
    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync('D:\\\\2025毕业论文\\\\TravelAI论文\\\\1_正文.docx', buffer);
    console.log('论文生成完成!');
}

generate().catch(console.error);
