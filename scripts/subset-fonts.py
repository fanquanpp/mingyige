"""Regenerate checked-in WOFF2 subsets after copy changes (pip install fonttools brotli)."""
import re
from copy import deepcopy
from pathlib import Path
from shutil import copyfile

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont

source = Path('node_modules/@fontsource/ma-shan-zheng')
dest = Path('src/assets/fonts')
dest.mkdir(exist_ok=True)
copyfile(source / 'LICENSE', 'public/ma-shan-zheng-LICENSE.txt')
fonts = [TTFont(p) for p in sorted((source / 'files').glob('*.woff2'))]


def build(name, text):
    wanted = set(map(ord, text))
    glyphs = {'.notdef': TTGlyphPen(None).glyph()}
    metrics = {'.notdef': (1000, 0)}
    cmap = {}
    for font in fonts:
        mapping = font.getBestCmap()
        needed = wanted.intersection(mapping)
        if not needed:
            continue
        wanted -= needed
        outlines = font.getGlyphSet()
        for cp in sorted(needed):
            original = mapping[cp]
            key = f'uni{cp:04X}'
            cmap[cp] = key
            recording = DecomposingRecordingPen(outlines)
            outlines[original].draw(recording)
            pen = TTGlyphPen(None)
            recording.replay(pen)
            glyphs[key] = pen.glyph()
            metrics[key] = font['hmtx'][original]

    reference = fonts[0]
    builder = FontBuilder(reference['head'].unitsPerEm)
    builder.setupGlyphOrder(list(glyphs))
    builder.setupCharacterMap(cmap)
    builder.setupGlyf(glyphs)
    builder.setupHorizontalMetrics(metrics)
    for table in ['hhea', 'OS/2', 'name', 'post', 'head']:
        builder.font[table] = deepcopy(reference[table])
    builder.font.recalcTimestamp = False
    builder.font.flavor = 'woff2'
    builder.save(dest / (name + '.woff2'))
    print(name, len(cmap), 'glyphs')


def read(path):
    return Path(path).read_text(encoding='utf-8')


lines = re.findall("text: '([^']+)'", read('src/components/intro/introLines.ts'))
build('intro', '鸣依阁 Skip轻触共鸣正在加载…' + ''.join(lines))
# Cover the interface, catalog and first song. Other lyrics use Fontsource's ranges.
ui = ''.join(chr(i) for i in range(32, 127)) + read('public/lyrics/yiruchujian-01.json')
for path in sorted(Path('src').rglob('*.ts*')):
    ui += re.sub(r'/\*.*?\*/|//[^\n]*', '', read(path), flags=re.S)
build('site', ui)
