"""يضع بصمة المحتوى في روابط ملفات بادر (?v=) حتى يجلب المتصفح النسخة الجديدة بعد كل تعديل.
يُشغَّل قبل الرفع: python3 tools/stamp.py"""
import hashlib, pathlib, re
B = pathlib.Path(__file__).resolve().parent.parent / 'badir'
h = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()[:8]

def stamp(f, pattern):
    old = f.read_text(encoding='utf-8')
    def sub(m):
        p = (f.parent / m[2]).resolve()
        return f'{m[1]}{m[2]}?v={h(p)}{m[3]}' if p.is_file() else m[0]
    new = re.sub(pattern, sub, old)
    if new != old: f.write_text(new, encoding='utf-8'); print('stamped', f.relative_to(B))

stamp(B / 'duel/data.js', r'("f": ")(img/[\w-]+\.webp)(?:\?v=\w+)?(")')      # الصور أولًا لأنها تغيّر بصمة data.js
for f in sorted(B.rglob('*.html')):
    stamp(f, r'((?:src|href)=")([\w./-]+\.(?:js|css))(?:\?v=\w+)?(")')
