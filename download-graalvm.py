import urllib.request
import os
import sys

url = 'https://github.com/graalvm/graalvm-ce-builds/releases/download/jdk-17.0.9/graalvm-community-jdk-17.0.9_windows-x64_bin.zip'
output = 'graalvm-ce-17.zip'

# 检查是否已有部分下载
if os.path.exists(output):
    current_size = os.path.getsize(output)
    print(f'发现部分下载: {current_size / 1024 / 1024:.2f} MB')
    headers = {'Range': f'bytes={current_size}-'}
else:
    current_size = 0
    headers = {}

print(f'下载GraalVM...')
print(f'URL: {url}')
print(f'保存到: {output}')

req = urllib.request.Request(url, headers=headers)

class DownloadProgress:
    def __init__(self):
        self.downloaded = current_size
        self.last_report = 0
    
    def report(self, block_num, block_size, total_size):
        self.downloaded = current_size + block_num * block_size
        percent = min(self.downloaded * 100 / total_size, 100)
        mb = self.downloaded / 1024 / 1024
        total_mb = total_size / 1024 / 1024
        
        if percent - self.last_report >= 5:  # 每5%报告一次
            print(f'下载进度: {percent:.1f}% ({mb:.1f} / {total_mb:.1f} MB)')
            self.last_report = percent

try:
    urllib.request.urlretrieve(url, output, DownloadProgress().report)
    print('下载完成!')
except Exception as e:
    print(f'下载失败: {e}')
    sys.exit(1)
