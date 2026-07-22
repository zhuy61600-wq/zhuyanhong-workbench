# 代理服务器 - 同域名转发抖音热搜 API
import http.server
import urllib.request
import urllib.parse
import json
import os
import sys

PORT = 8001
DIR = os.path.dirname(os.path.abspath(__file__))

class ProxyHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIR, **kwargs)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        # 代理抖音热搜 API（支持 time 参数 -> 时光机模式）
        if parsed.path == '/api/hotboard':
            try:
                params = urllib.parse.parse_qs(parsed.query)
                # 基础 URL
                url = 'https://uapis.cn/api/v1/misc/hotboard?type=douyin'
                # 如果有 time 参数，追加到请求
                if 'time' in params:
                    url += '&time=' + params['time'][0]
                req = urllib.request.Request(
                    url,
                    headers={'User-Agent': 'Mozilla/5.0'}
                )
                with urllib.request.urlopen(req, timeout=10) as resp:
                    data = resp.read()
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.send_header('Cache-Control', 'no-cache')
                self.end_headers()
                self.wfile.write(data)
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'error': str(e)}).encode())
            return
        # 静态文件
        super().do_GET()

    def log_message(self, fmt, *args):
        sys.stderr.write('[%s] %s\n' % (self.log_date_time_string(), fmt % args))

if __name__ == '__main__':
    server = http.server.HTTPServer(('0.0.0.0', PORT), ProxyHandler)
    print(f'Serving on http://0.0.0.0:{PORT}')
    sys.stdout.flush()
    server.serve_forever()
