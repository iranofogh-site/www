import re
from pathlib import Path
text = Path('F:/www/src/data/blog.ts').read_text(encoding='utf-8')
img_uses = sorted(set(re.findall(r'/images/[^\s"\']+', text)))
base = Path('F:/www/public')
missing = []
for p in img_uses:
    if not (base / p.lstrip('/')).exists():
        missing.append(p)
report = Path('F:/www/scripts/blog_image_report.txt')
report.write_text('MISSING_COUNT ' + str(len(missing)) + '\n' + '\n'.join(missing), encoding='utf-8')
print('done', len(missing))
