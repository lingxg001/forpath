const fs = require('fs');
const path = require('path');

const srcDir = 'D:\\forpath-refactor\\forpath-web\\src';

// 获取所有 .vue 文件
function getVueFiles(dir, files = []) {
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            getVueFiles(fullPath, files);
        } else if (item.endsWith('.vue')) {
            files.push(fullPath);
        }
    }
    return files;
}

// 检查单个文件
function checkFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const relativePath = filePath.replace(srcDir, '').replace(/^\\/, '');
    
    // 1. 找到所有导入的图标 (from '@element-plus/icons-vue')
    const importPattern = /import\s*\{([^}]+)\}\s*from\s*['"]@element-plus\/icons-vue['"]/g;
    const importMatches = [...content.matchAll(importPattern)];
    
    const importedIcons = [];
    const duplicateImports = [];
    
    for (const match of importMatches) {
        const importList = match[1];
        const icons = importList.split(',').map(s => s.trim()).filter(s => s);
        
        // 检查重复导入
        const iconCounts = {};
        for (const icon of icons) {
            iconCounts[icon] = (iconCounts[icon] || 0) + 1;
        }
        for (const [icon, count] of Object.entries(iconCounts)) {
            if (count > 1) {
                duplicateImports.push(icon);
            }
        }
        
        importedIcons.push(...icons);
    }
    
    const uniqueImportedIcons = [...new Set(importedIcons)];
    
    // 2. 找到所有 <el-icon> 标签中使用的图标
    const elIconPattern = /<el-icon[^>]*>([\s\S]*?)<\/el-icon>/g;
    const elIconMatches = [...content.matchAll(elIconPattern)];
    
    const usedIcons = [];
    
    for (const match of elIconMatches) {
        const innerContent = match[1].trim();
        
        // 匹配自闭合标签 <XXX /> 或 <XXX />
        const iconPattern = /<([A-Z][a-zA-Z0-9]*)\s*\/?>/g;
        const iconMatches = [...innerContent.matchAll(iconPattern)];
        
        for (const iconMatch of iconMatches) {
            const iconName = iconMatch[1];
            if (iconName) {
                usedIcons.push(iconName);
            }
        }
    }
    
    const uniqueUsedIcons = [...new Set(usedIcons)];
    
    // 3. 检查未导入但使用的图标
    const notImportedIcons = uniqueUsedIcons.filter(used => !uniqueImportedIcons.includes(used));
    
    // 检查是否有问题
    const errors = [];
    const suggestions = [];
    
    if (notImportedIcons.length > 0) {
        const missingList = notImportedIcons.join(', ');
        errors.push(`未导入但使用的图标: ${missingList}`);
        suggestions.push(`需要添加导入: import { ${missingList} } from '@element-plus/icons-vue'`);
    }
    
    if (duplicateImports.length > 0) {
        const dupUnique = [...new Set(duplicateImports)];
        const dupList = dupUnique.join(', ');
        errors.push(`重复导入的图标: ${dupList}`);
        suggestions.push('移除重复的导入项');
    }
    
    if (importedIcons.length === 0 && usedIcons.length > 0) {
        const usedList = uniqueUsedIcons.join(', ');
        errors.push('缺少 @element-plus/icons-vue 导入语句');
        suggestions.push(`添加导入: import { ${usedList} } from '@element-plus/icons-vue'`);
    }
    
    if (errors.length > 0) {
        return {
            filePath,
            relativePath,
            importedIcons: uniqueImportedIcons.join(', '),
            usedIcons: uniqueUsedIcons.join(', '),
            errors: errors.join('; '),
            suggestions: suggestions.join('; ')
        };
    }
    
    return null;
}

// 主程序
console.log('========================================');
console.log('Vue 文件图标检查结果');
console.log('========================================');
console.log('');

const vueFiles = getVueFiles(srcDir);
const results = [];

for (const file of vueFiles) {
    const result = checkFile(file);
    if (result) {
        results.push(result);
    }
}

if (results.length === 0) {
    console.log('✅ 未发现图标使用错误！所有 .vue 文件检查通过。');
} else {
    console.log(`⚠️ 发现 ${results.length} 个文件存在问题：`);
    console.log('');
    
    for (const result of results) {
        console.log('----------------------------------------');
        console.log(`文件: ${result.relativePath}`);
        console.log('----------------------------------------');
        console.log(`导入的图标: ${result.importedIcons || '(无)'}`);
        console.log(`使用的图标: ${result.usedIcons}`);
        console.log('');
        console.log('❌ 错误:');
        const errorLines = result.errors.split('; ');
        for (const err of errorLines) {
            console.log(`   - ${err}`);
        }
        console.log('');
        console.log('💡 修复建议:');
        const suggestionLines = result.suggestions.split('; ');
        for (const sugg of suggestionLines) {
            console.log(`   - ${sugg}`);
        }
        console.log('');
    }
    
    // 导出详细报告
    const reportPath = 'D:\\forpath-refactor\\icon-check-report.txt';
    const reportLines = [];
    reportLines.push('Vue 文件图标检查报告');
    reportLines.push(`生成时间: ${new Date().toISOString()}`);
    reportLines.push(`检查目录: ${srcDir}`);
    reportLines.push(`发现问题文件数: ${results.length}`);
    reportLines.push('');
    reportLines.push('========================================');
    reportLines.push('详细报告');
    reportLines.push('========================================');
    reportLines.push('');
    
    for (const result of results) {
        reportLines.push('----------------------------------------');
        reportLines.push(`文件: ${result.filePath}`);
        reportLines.push('----------------------------------------');
        reportLines.push(`导入的图标: ${result.importedIcons || '(无)'}`);
        reportLines.push(`使用的图标: ${result.usedIcons}`);
        reportLines.push(`错误: ${result.errors}`);
        reportLines.push(`修复建议: ${result.suggestions}`);
        reportLines.push('');
    }
    
    fs.writeFileSync(reportPath, reportLines.join('\n'), 'utf-8');
    console.log(`📄 详细报告已保存到: ${reportPath}`);
}

console.log('');
console.log('========================================');
console.log(`检查完成！共检查 ${vueFiles.length} 个 .vue 文件`);
console.log('========================================');
