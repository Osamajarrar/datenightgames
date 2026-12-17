# Date Night Games build. Run: python3 -I /mnt/project-files/site/build.py
# Sources: src/shell.html + src/games/*.js  ->  output: index.html (ONE self-contained file).
# PUBLISH ONLY THE OUTPUT index.html, mode "replace". Never publish src/ or any .js as its own file:
# on iPhones older than iOS 26.2 the Claude viewer refuses an artifact's extra files and shows
# "This browser isn't supported. Update iOS".
import re, pathlib
d = pathlib.Path(__file__).parent
html = (d / "src" / "shell.html").read_text()
def inline(m):
    js = (d / "src" / m.group(1)).read_text()
    assert "</script" not in js.lower() and "<!--" not in js, m.group(1)
    return "<script>/* " + m.group(1) + " */\n" + js + "\n</script>"
out = re.sub(r'<script src="((?:games/)?[a-z0-9_-]+\.js)"></script>', inline, html)
# nothing may load from the artifact's own address: no relative src/href to scripts or stylesheets
bad = re.findall(r'<(?:script|link)[^>]+(?:src|href)="(?!https://|data:|#)[^"]*"', out)
assert not bad, f"relative file reference left: {bad}"
import time
out = out.replace("__BUILD__", "b" + str(int(time.time())))
out = out.replace("<head>", "<head>\n<!-- BUILT FILE: edit src/ and run build.py. Publish this file alone. -->", 1)
(d / "index.html").write_text(out)
print("wrote index.html", len(out), "bytes")
