# Graba las frases fijas de Vicente y del loro con Piper y las mete dentro de index.html
# (para que suenen aunque no esté el programa del PC). Uso: python3 grabar_voces.py frases.json
import json, re, sys, subprocess, base64, unicodedata, os, tempfile
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PIPER, MODEL, HTML = f'{BASE}/voz/piper/piper', f'{BASE}/voz/vicente.onnx', f'{BASE}/index.html'
def key(t):
    t = re.sub(r'@[\w.]+[,!]?', ' ', t)
    t = ''.join(c for c in unicodedata.normalize('NFD', t) if unicodedata.category(c) != 'Mn').lower()
    return re.sub(r'[^a-z]+', ' ', t).strip()
def gen_text(t):
    t = re.sub(r'@[\w.N]+', '', t)
    t = re.sub(r'[\U0001F000-\U0001FFFF☀-➿️]', '', t)
    t = re.sub(r'([¡¿])\s*,\s*', r'\1', t); t = re.sub(r'\s*,\s*([!?])', r'\1', t); t = re.sub(r',\s*,', ',', t)
    return t.replace('…', '.').strip(' ,')
f = json.load(open(sys.argv[1], encoding='utf-8'))
items = [(t.replace('@N', '@x'), None) for t in f['FRASES'] + f['OPA'] + f['VIP'] + f.get('ESC', [])] + [(t, None) for t in f['OPB'] + f['OPP'] + f['OPC'] + f['RESP'] + f['RESP_OTRA'] + f['LORO_FRASES'] + f.get('IDLE', [])]
items += [(tpl.replace('[c]', c), None) for tpl in f['OPB_COLOR'] for c in f['COLORS']]
items += [(t, None) for t in ['Un retoquito…', 'Mira qué bigote más elegante te he puesto', 'Que es broma, hombre, que es broma',
          '¡Hemos llegado a la meta de likes! ¡Fiesta en la playa!', '¡Bon dia! Soy Vicente, de Torrevieja. Sígueme y te pinto, nano.']]
items += [('¡Una rosa de @x! ¡A bailar todos!', '¡Una rosa! ¡A bailar todos!'), ('¡Hola, @x! 👋', '¡Hola!'),
          ('¡Apuntado, @x! A la cola, nano', '¡Apuntado! A la cola, nano.'), ('¡Tranqui, @x, que ya estás en la cola!', '¡Tranqui, que ya estás en la cola!'),
          ('¡La cola está llena! Síguenos y entras seguro.', None), ('¡Gracias por el regalo, @x!', '¡Gracias por el regalo!')]
voces = {}
with tempfile.TemporaryDirectory() as d:
    for i, (t, g) in enumerate(items):
        txt = (g or gen_text(t)).replace('EH', 'Eh').replace('MI PINCEL', 'mi pincel')
        wav, mp3 = f'{d}/{i}.wav', f'{d}/{i}.ogg'
        subprocess.run([PIPER, '--model', MODEL, '--length_scale', '1.18', '--output_file', wav], input=txt.encode(), capture_output=True, check=True, cwd=os.path.dirname(PIPER))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-ac', '1', '-c:a', 'libopus', '-b:a', '12k', '-application', 'voip', mp3], check=True)
        voces[key(t)] = base64.b64encode(open(mp3, 'rb').read()).decode()
s = open(HTML, encoding='utf-8').read()
s = re.sub(r'window\.VOCES = \{.*?\}; /\*VOCES\*/', lambda m: 'window.VOCES = ' + json.dumps(voces) + '; /*VOCES*/', s, count=1, flags=re.S)
open(HTML, 'w', encoding='utf-8').write(s)
print(len(voces), 'frases grabadas,', sum(len(v) for v in voces.values()) // 1024, 'KB')
