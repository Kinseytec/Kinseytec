"""Voz única da Kim: grava cada fala do sistema com a mesma voz (pt-BR-FranciscaNeural) e atualiza o índice.

Uso (depois de "python3 ferramentas/construir.py reforma tributario"):
    node ferramentas/falas_kim.js > /tmp/falas.json
    python3 ferramentas/voz_kim.py /tmp/falas.json
    python3 ferramentas/construir.py reforma tributario

Grava só as falas novas ou alteradas (cada arquivo tem a chave do texto), apaga as que saíram do roteiro e escreve
o índice (chave -> duração) em reforma_voz.js. Requer edge-tts e ffmpeg; com proxy, usa HTTPS_PROXY."""
import json, os, re, subprocess, sys
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOZ = os.path.join(RAIZ, 'produtos/reforma/segmentos/tributario/voz')
MOD = os.path.join(RAIZ, 'produtos/ma/segmentos/capital/app/reforma_voz.js')
SUB = [(r'\bKinseyTec\b', 'Kinsey Tec'), (r'\bCSLL\b', 'C S L L'), (r'\bIRPJ\b', 'I R P J'), (r'\bLALUR\b', 'Lalur'), (r'\bSPED\b', 'Sped'),
       (r'\bOFX\b', 'O F X'), (r'\bLC\b', 'Lei Complementar'), (r'M&A', 'M e A')]
def norm(t): return re.sub(r'\s+', ' ', str(t or '')).strip()
def chave(t):
    s, h = norm(t).encode('utf-16-le'), 5381
    for i in range(0, len(s), 2): h = ((h << 5) + h + (s[i] | s[i + 1] << 8)) & 0xFFFFFFFF
    d, o = '0123456789abcdefghijklmnopqrstuvwxyz', ''
    while True:
        h, r = divmod(h, 36); o = d[r] + o
        if not h: return o
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
def gravar(t, out):
    falado = t
    for a, b in SUB: falado = re.sub(a, b, falado)
    tmp = out + '.tmp.mp3'; cmd = ['edge-tts', '--voice', 'pt-BR-FranciscaNeural', '--rate=-6%', '--text', falado, '--write-media', tmp]
    if os.environ.get('HTTPS_PROXY'): cmd[1:1] = ['--proxy', os.environ['HTTPS_PROXY']]
    for _ in range(4):
        if subprocess.run(cmd, capture_output=True).returncode == 0 and os.path.getsize(tmp) > 1000: break
    else: sys.exit('não foi possível gravar: ' + t[:60])
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-16:TP=-1.5',
                    '-ar', '24000', '-ac', '1', '-b:a', '40k', out], check=True); os.remove(tmp)
L = json.load(open(sys.argv[1])); os.makedirs(VOZ, exist_ok=True); IDX = {}
for n, t in enumerate(L, 1):
    k = chave(t); f = os.path.join(VOZ, k + '.mp3')
    if not (os.path.exists(f) and os.path.getsize(f) > 1000): print(f'{n}/{len(L)} gravando', k); gravar(t, f)
    IDX[k] = round(dur(f), 2)
for f in os.listdir(VOZ):
    if f.endswith('.mp3') and f[:-4] not in IDX: os.remove(os.path.join(VOZ, f))
s = open(MOD).read(); s = re.sub(r'/\*VOZ_IDX\*/.*?/\*FIM_VOZ_IDX\*/', '/*VOZ_IDX*/' + json.dumps(IDX, separators=(',', ':')) + '/*FIM_VOZ_IDX*/', s, flags=re.S); open(MOD, 'w').write(s)
print('falas', len(IDX), 'minutos', round(sum(IDX.values()) / 60, 1))
