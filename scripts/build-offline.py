"""Build the standalone HTML from this project's named ES module imports."""
from pathlib import Path
import base64
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'Kroniki-Granic-Powiat-Myslenicki.html'
IMPORT = re.compile(r"^import\s+\{([^}]+)\}\s+from\s+'([^']+)';\n", re.M)
EXPORT = re.compile(r'^export (?:const|function) (\w+)', re.M)


def bundle(entry):
    modules = {}
    visiting = set()

    def add(path):
        name = path.relative_to(ROOT).as_posix()
        if name in modules:
            return
        if path in visiting:
            raise ValueError(f'Cyclic import: {name}')
        visiting.add(path)
        source = path.read_text(encoding='utf-8')
        bindings = []
        for match in IMPORT.finditer(source):
            names, route = match.groups()
            dependency = (path.parent / route).resolve()
            add(dependency)
            dependency_name = dependency.relative_to(ROOT).as_posix()
            bindings.append('const { '+ names.strip()+' } = modules['+json.dumps(dependency_name)+'];')
        exports = ', '.join(EXPORT.findall(source))
        code = re.sub(r'^export ', '', IMPORT.sub('', source), flags=re.M).strip()
        if re.search(r'^(import|export)\b', code, flags=re.M):
            raise ValueError(f'Only named imports and exports are supported: {name}')
        module = f'modules[{json.dumps(name)}] = (() => {{\n'
        modules[name] = module + '\n'.join([*bindings, code, 'return { '+exports+' };', '})();'])
        visiting.remove(path)

    add(entry)
    return "'use strict';\n(() => {\nconst modules = Object.create(null);\n" + '\n\n'.join(modules.values()) + '\n})();'


def build():
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    icon = base64.b64encode((ROOT/'mark.svg').read_bytes()).decode('ascii')
    html = html.replace('href="mark.svg"', 'href="data:image/svg+xml;base64,' + icon + '"')
    html = re.sub(
        r'<link rel="stylesheet" href="([^"]+)">',
        lambda match: '<style>\n' + (ROOT / match[1]).read_text(encoding='utf-8') + '</style>',
        html
    )
    script_tag = '<script type="module" src="src/ui/main.mjs"></script>'
    if html.count(script_tag) != 1:
        raise ValueError('Entry script is missing or duplicated')
    javascript = bundle(ROOT / 'src/ui/main.mjs')
    if '</script' in javascript.lower():
        raise ValueError('A script contains an unescaped HTML closing tag')
    return html.replace('  ' + script_tag + '\n', '').replace(
        '</body>', '<script>\n' + javascript + '\n</script>\n</body>'
    )


if __name__ == '__main__':
    content = build()
    if '--check' in sys.argv:
        if OUTPUT.read_text(encoding='utf-8') != content:
            sys.exit('Plik offline różni się od źródeł. Uruchom skrypt bez --check.')
        print('Plik offline jest zgodny ze źródłami.')
    else:
        OUTPUT.write_text(content, encoding='utf-8')
        print(OUTPUT.name)
