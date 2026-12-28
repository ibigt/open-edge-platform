import tomllib
from packaging.markers import Marker
from importlib.metadata import version
p={i['name']:i for i in tomllib.load(open('application/backend/uv.lock','rb'))['package']}
seen=set()
def walk(name,extra=''):
 if (name,extra) in seen or name in ('torch','torchvision','opencv-python','triton','ultralytics','ultralytics-thop') or name.startswith('nvidia-'):return
 seen.add((name,extra))
 i=p[name]
 for d in (i.get('optional-dependencies',{}).get(extra,[]) if extra else i.get('dependencies',[])):
  if 'marker' in d and 'extra-' not in d['marker'] and not Marker(d['marker']).evaluate({'python_full_version':'3.13.5','python_version':'3.13'}): continue
  walk(d['name'])
  for e in d.get('extra',[]):walk(d['name'],e)
for n in ['geti','getitune']:walk(n)
walk('geti','mqtt')
for n in sorted(set(n for n,e in seen)-{'geti','getitune'}):
 print(n+'=='+p[n]['version'])
