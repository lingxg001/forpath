#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
检查 Vue 文件中的图标使用错误
"""

import os
import re
from datetime import datetime

def get_vue_files(src_dir):
    """获取所有 .vue 文件"""
    vue_files = []
    for root, dirs, files in os.walk(src_dir):
        for file in files:
            if file.endswith('.vue'):
                vue_files.append(os.path.join(root, file))
    return vue_files

def check_file(file_path, src_dir):
    """检查单个文件"""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    relative_path = file_path.replace(src_dir, '').lstrip('\\/')
    
    # 1. 找到所有导入的图标 (from '@element-plus/icons-vue')
    import_pattern = r"import\s*\{([^}]+)\}\s*from\s*['\"]@element-plus/icons-vue['\"]"
    import_matches = re.findall(import_pattern, content)
    
    imported_icons = []
    duplicate_imports = []
    
    for import_list in import_matches:
        icons = [s.strip() for s in import_list.split(',') if s.strip()]
        
        # 检查重复导入
        icon_counts = {}
        for icon in icons:
            icon_counts[icon] = icon_counts.get(icon, 0) + 1
        for icon, count in icon_counts.items():
            if count > 1:
                duplicate_imports.append(icon)
        
        imported_icons.extend(icons)
    
    unique_imported_icons = list(set(imported_icons))
    
    # 2. 找到所有 <el-icon> 标签中使用的图标
    el_icon_pattern = r'<el-icon[^>]*>([\s\S]*?)</el-icon>'
    el_icon_matches = re.findall(el_icon_pattern, content)
    
    used_icons = []
    
    for inner_content in el_icon_matches:
        # 匹配自闭合标签 <XXX /> 或 <XXX />
        icon_pattern = r'<([A-Z][a-zA-Z0-9]*)\s*/?>'
        icon_matches = re.findall(icon_pattern, inner_content)
        used_icons.extend(icon_matches)
    
    unique_used_icons = list(set(used_icons))
    
    # 3. 检查未导入但使用的图标
    not_imported_icons = [used for used in unique_used_icons if used not in unique_imported_icons]
    
    # 检查是否有问题
    errors = []
    suggestions = []
    
    if not_imported_icons:
        missing_list = ', '.join(not_imported_icons)
        errors.append(f"未导入但使用的图标: {missing_list}")
        suggestions.append(f"需要添加导入: import {{ {missing_list} }} from '@element-plus/icons-vue'")
    
    if duplicate_imports:
        dup_unique = list(set(duplicate_imports))
        dup_list = ', '.join(dup_unique)
        errors.append(f"重复导入的图标: {dup_list}")
        suggestions.append("移除重复的导入项")
    
    if not imported_icons and used_icons:
        used_list = ', '.join(unique_used_icons)
        errors.append("缺少 @element-plus/icons-vue 导入语句")
        suggestions.append(f"添加导入: import {{ {used_list} }} from '@element-plus/icons-vue'")
    
    if errors:
        return {
            'file_path': file_path,
            'relative_path': relative_path,
            'imported_icons': ', '.join(unique_imported_icons) if unique_imported_icons else '(无)',
            'used_icons': ', '.join(unique_used_icons),
            'errors': '; '.join(errors),
            'suggestions': '; '.join(suggestions)
        }
    
    return None

def main():
    src_dir = r'D:\forpath-refactor\forpath-web\src'
    
    print('=' * 60)
    print('Vue 文件图标检查结果')
    print('=' * 60)
    print()
    
    vue_files = get_vue_files(src_dir)
    results = []
    
    for file_path in vue_files:
        result = check_file(file_path, src_dir)
        if result:
            results.append(result)
    
    if not results:
        print('✅ 未发现图标使用错误！所有 .vue 文件检查通过。')
    else:
        print(f'⚠️ 发现 {len(results)} 个文件存在问题：')
        print()
        
        for result in results:
            print('-' * 60)
            print(f"文件: {result['relative_path']}")
            print('-' * 60)
            print(f"导入的图标: {result['imported_icons']}")
            print(f"使用的图标: {result['used_icons']}")
            print()
            print('❌ 错误:')
            for err in result['errors'].split('; '):
                print(f'   - {err}')
            print()
            print('💡 修复建议:')
            for sugg in result['suggestions'].split('; '):
                print(f'   - {sugg}')
            print()
        
        # 导出详细报告
        report_path = r'D:\forpath-refactor\icon-check-report.txt'
        report_lines = []
        report_lines.append('Vue 文件图标检查报告')
        report_lines.append(f'生成时间: {datetime.now().isoformat()}')
        report_lines.append(f'检查目录: {src_dir}')
        report_lines.append(f'发现问题文件数: {len(results)}')
        report_lines.append('')
        report_lines.append('=' * 60)
        report_lines.append('详细报告')
        report_lines.append('=' * 60)
        report_lines.append('')
        
        for result in results:
            report_lines.append('-' * 60)
            report_lines.append(f"文件: {result['file_path']}")
            report_lines.append('-' * 60)
            report_lines.append(f"导入的图标: {result['imported_icons']}")
            report_lines.append(f"使用的图标: {result['used_icons']}")
            report_lines.append(f"错误: {result['errors']}")
            report_lines.append(f"修复建议: {result['suggestions']}")
            report_lines.append('')
        
        with open(report_path, 'w', encoding='utf-8') as f:
            f.write('\n'.join(report_lines))
        
        print(f'📄 详细报告已保存到: {report_path}')
    
    print()
    print('=' * 60)
    print(f'检查完成！共检查 {len(vue_files)} 个 .vue 文件')
    print('=' * 60)

if __name__ == '__main__':
    main()
