"""Ghép các file trong src/ thành một trang duy nhất: dist/index.html"""
import os
root=os.path.dirname(os.path.abspath(__file__))
src=lambda f: open(os.path.join(root,'src',f),encoding='utf-8').read()
h=src('shell.html')
for tag,f in [('ENGINE','engine.js'),('DATA','data.js'),('WORLD','world.js'),('MUSIC','music.js'),('APP','app.js')]:
    h=h.replace('/*'+tag+'*/',src(f))
os.makedirs(os.path.join(root,'dist'),exist_ok=True)
open(os.path.join(root,'dist','index.html'),'w',encoding='utf-8').write(h)
print('dist/index.html', len(h), 'bytes')
