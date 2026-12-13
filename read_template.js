const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = require('docx');
const fs = require('fs');

// 用解压方式读取docx
const path = require('path');
const AdmZip = require('adm-zip');

// 检查是否有adm-zip
let admZip;
try {
    admZip = require('adm-zip');
} catch (e) {
    console.log('Installing adm-zip...');
    process.exit(1);
}

// 读取docx（本质是zip）
const zip = new AdmZip('D:\\\\2025毕业论文\\\\TravelAI论文_English\\\\1_MainText.docx');
const docXml = zip.readAsText('word/document.xml');

// 提取纯文本
function extractText(xml) {
    // 移除XML标签，获取文本内容
    let text = xml.replace(/<[^>]+>/g, ' ');
    // 合并多余空格
    text = text.replace(/\\s+/g, ' ').trim();
    return text;
}

console.log('=== 模板内容（前5000字符）===');
console.log(extractText(docXml).substring(0, 5000));
