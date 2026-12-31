from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from subprocess import check_output

def compare(file):
    route=str(file.relative_to('public')).removesuffix('index.html')
    data=check_output(['curl','-fsS','--max-time','20','https://sensitivity-manifest.org/'+route])
    if data!=file.read_bytes():
        raise ValueError(route)
    return route

with ThreadPoolExecutor(4) as pool:
    routes=list(pool.map(compare,[f for f in Path('public').rglob('*') if f.is_file()]))
print(len(routes),'files match the public site byte for byte')
