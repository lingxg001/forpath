# 检查 Vue 文件中的图标使用错误
$srcDir = "D:\forpath-refactor\forpath-web\src"
$vueFiles = Get-ChildItem -Path $srcDir -Recurse -Filter "*.vue"

$results = @()

foreach ($file in $vueFiles) {
    $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
    $relativePath = $file.FullName.Replace($srcDir, "").TrimStart("\", "/")
    
    # 1. 找到所有导入的图标 (from '@element-plus/icons-vue')
    $importPattern = 'import\s*\{([^}]+)\}\s*from\s*["'']@element-plus/icons-vue["'']'
    $importMatches = [regex]::Matches($content, $importPattern)
    
    $importedIcons = [System.Collections.ArrayList]::new()
    $duplicateImports = [System.Collections.ArrayList]::new()
    
    foreach ($match in $importMatches) {
        $importList = $match.Groups[1].Value
        $icons = $importList -split "," | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne "" }
        
        # 检查重复导入
        $iconCounts = $icons | Group-Object | Where-Object { $_.Count -gt 1 }
        foreach ($dup in $iconCounts) {
            [void]$duplicateImports.Add($dup.Name)
        }
        
        foreach ($icon in $icons) {
            [void]$importedIcons.Add($icon)
        }
    }
    
    # 去重后的导入列表
    $uniqueImportedIcons = $importedIcons | Select-Object -Unique
    
    # 2. 找到所有 <el-icon> 标签中使用的图标
    $elIconPattern = '<el-icon[^>]*>([\s\S]*?)</el-icon>'
    $elIconMatches = [regex]::Matches($content, $elIconPattern, [System.Text.RegularExpressions.RegexOptions]::Singleline)
    
    $usedIcons = [System.Collections.ArrayList]::new()
    
    foreach ($match in $elIconMatches) {
        $innerContent = $match.Groups[1].Value.Trim()
        
        # 匹配自闭合标签 <XXX /> 或 <XXX />
        $iconPattern = '<([A-Z][a-zA-Z0-9]*)\s*/?>'
        $iconMatches = [regex]::Matches($innerContent, $iconPattern)
        
        foreach ($iconMatch in $iconMatches) {
            $iconName = $iconMatch.Groups[1].Value
            if ($iconName) {
                [void]$usedIcons.Add($iconName)
            }
        }
    }
    
    # 去重使用的图标
    $uniqueUsedIcons = $usedIcons | Select-Object -Unique
    
    # 3. 检查未导入但使用的图标
    $notImportedIcons = [System.Collections.ArrayList]::new()
    foreach ($used in $uniqueUsedIcons) {
        if ($uniqueImportedIcons -notcontains $used) {
            [void]$notImportedIcons.Add($used)
        }
    }
    
    # 构建结果
    $hasError = $false
    $errors = [System.Collections.ArrayList]::new()
    $suggestions = [System.Collections.ArrayList]::new()
    
    # 检查是否有任何问题
    if ($notImportedIcons.Count -gt 0) {
        $hasError = $true
        $missingList = $notImportedIcons -join ", "
        [void]$errors.Add("未导入但使用的图标: $missingList")
        [void]$suggestions.Add("需要添加导入: import { $missingList } from '@element-plus/icons-vue'")
    }
    
    if ($duplicateImports.Count -gt 0) {
        $hasError = $true
        $dupUnique = $duplicateImports | Select-Object -Unique
        $dupList = $dupUnique -join ", "
        [void]$errors.Add("重复导入的图标: $dupList")
        [void]$suggestions.Add("移除重复的导入项")
    }
    
    # 如果没有导入语句但有使用图标
    if ($importedIcons.Count -eq 0 -and $usedIcons.Count -gt 0) {
        $hasError = $true
        $usedList = $uniqueUsedIcons -join ", "
        [void]$errors.Add("缺少 @element-plus/icons-vue 导入语句")
        [void]$suggestions.Add("添加导入: import { $usedList } from '@element-plus/icons-vue'")
    }
    
    if ($hasError) {
        $result = @{
            FilePath = $file.FullName
            RelativePath = $relativePath
            ImportedIcons = ($uniqueImportedIcons -join ", ")
            UsedIcons = ($uniqueUsedIcons -join ", ")
            Errors = ($errors -join "; ")
            Suggestions = ($suggestions -join "; ")
        }
        [void]$results.Add($result)
    }
}

# 输出结果
Write-Host "========================================"
Write-Host "Vue 文件图标检查结果"
Write-Host "========================================"
Write-Host ""

if ($results.Count -eq 0) {
    Write-Host "✅ 未发现图标使用错误！所有 .vue 文件检查通过。"
} else {
    Write-Host "⚠️ 发现 $($results.Count) 个文件存在问题："
    Write-Host ""
    
    foreach ($result in $results) {
        Write-Host "----------------------------------------"
        Write-Host "文件: $($result.RelativePath)"
        Write-Host "----------------------------------------"
        Write-Host "导入的图标: $($result.ImportedIcons)"
        Write-Host "使用的图标: $($result.UsedIcons)"
        Write-Host ""
        Write-Host "❌ 错误:"
        $errorLines = $result.Errors -split "; "
        foreach ($err in $errorLines) {
            Write-Host "   - $err"
        }
        Write-Host ""
        Write-Host "💡 修复建议:"
        $suggestionLines = $result.Suggestions -split "; "
        foreach ($sugg in $suggestionLines) {
            Write-Host "   - $sugg"
        }
        Write-Host ""
    }
    
    # 导出详细报告
    $reportPath = "D:\forpath-refactor\icon-check-report.txt"
    $reportLines = @()
    $reportLines += "Vue 文件图标检查报告"
    $reportLines += "生成时间: $(Get-Date)"
    $reportLines += "检查目录: $srcDir"
    $reportLines += "发现问题文件数: $($results.Count)"
    $reportLines += ""
    $reportLines += "========================================"
    $reportLines += "详细报告"
    $reportLines += "========================================"
    $reportLines += ""
    
    foreach ($result in $results) {
        $reportLines += "----------------------------------------"
        $reportLines += "文件: $($result.FilePath)"
        $reportLines += "----------------------------------------"
        $reportLines += "导入的图标: $($result.ImportedIcons)"
        $reportLines += "使用的图标: $($result.UsedIcons)"
        $reportLines += "错误: $($result.Errors)"
        $reportLines += "修复建议: $($result.Suggestions)"
        $reportLines += ""
    }
    
    $reportLines | Out-File -FilePath $reportPath -Encoding UTF8
    Write-Host "📄 详细报告已保存到: $reportPath"
}

Write-Host ""
Write-Host "========================================"
Write-Host "检查完成！共检查 $($vueFiles.Count) 个 .vue 文件"
Write-Host "========================================"
