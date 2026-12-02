"""Sets PaperKit's version everywhere it appears.

    python tools/bump.py 1.2.0

Writes VERSION (the build reads it for PaperKit.exe), shell/app.manifest, the version labels in index.html,
and turns the "## [Unreleased]" heading in CHANGELOG.md into "## [1.2.0] - <today>" with a new empty
Unreleased section above it. Then build, test, commit and tag: see CONTRIBUTING.md, "Releasing".
"""
import datetime, io, os, re, sys

if len(sys.argv) != 2 or not re.fullmatch(r'\d+\.\d+\.\d+', sys.argv[1]):
    sys.exit('usage: python tools/bump.py MAJOR.MINOR.PATCH')
v = sys.argv[1]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

def edit(name, pattern, repl, count=0):
    p = os.path.join(root, name)
    s = io.open(p, encoding='utf-8').read()
    s2, n = re.subn(pattern, repl, s, count=count)
    if not n:
        sys.exit(f'{name}: nothing to change ({pattern})')
    io.open(p, 'w', encoding='utf-8', newline='\n').write(s2)

io.open(os.path.join(root, 'VERSION'), 'w', newline='\n').write(v + '\n')
edit('shell/app.manifest', r'(<assemblyIdentity version=")[\d.]+(")', rf'\g<1>{v}.0\2')
edit('index.html', r'(<span data-ver>)[^<]*(</span>)', rf'\g<1>{v}\2')
today = datetime.date.today().isoformat()
edit('CHANGELOG.md', r'## \[Unreleased\]\n', f'## [Unreleased]\n\n## [{v}] - {today}\n', count=1)
print(f'Version set to {v}. Fill in the CHANGELOG entry, then build, test, commit and tag v{v}.')
