"""把網頁用到的中文字做成小字型檔。網頁新增標題文字後執行：python3 tools/make-font.py
改完要把 index.html 與 sw.js 裡字型網址的 ?v= 加一，並把 sw.js 的 VERSION 加一。"""
import pathlib, re, urllib.parse, urllib.request
root = pathlib.Path(__file__).resolve().parent.parent
chars = ''.join(sorted(set(re.findall(r'[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]', (root/'index.html').read_text('utf-8')))))
url = 'https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@700&text=' + urllib.parse.quote(chars)
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/120.0 Safari/537.36'})).read()
css = get(url).decode()
found = re.findall(r"url\((https://[^)]+)\) format\('woff2'\)", css)
assert len(found) == 1, css
data = get(found[0])
assert data[:4] == b'wOF2'
(root/'fonts/kai.woff2').write_bytes(data)
print(len(chars), '字', len(data)//1024, 'KB')
