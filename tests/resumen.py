# Resume las tandas del robot: piso alcanzado, duración y qué golpea más. Uso: python3 tests/resumen.py salida.txt
import json, sys, collections
L = open(sys.argv[1]).read().split('\n'); k = None; R = {}; H = collections.Counter()
for l in L:
    if l.startswith('desde'): k = l; R.setdefault(k, [])
    elif '|' in l:
        p = [x.strip() for x in l.split('|')]; R[k].append((int(p[1]), int(p[2]), [int(x) for x in p[5].split(',') if x], p[0])); H.update(json.loads(p[7]))
    elif 'ERROR' in l or 'Error' in l: print(l[:400])
for k, v in R.items():
    f = [x for r in v for x in r[2]]; print(k, '| partidas', len(v), '| piso medio', round(sum(r[0] for r in v) / max(1, len(v)), 1), '| s por piso', round(sum(f) / max(1, len(f)), 1), '| s por partida', round(sum(r[1] for r in v) / max(1, len(v))), '| finales', sum(r[3] == 'final' for r in v))
for k, v in R.items():
    P = collections.defaultdict(list); p0 = int(k.split()[1]); [P[p0 + i].append(t) for r in v for i, t in enumerate(r[2])]; print(k[:9], 'por piso:', ' '.join(f'{p}:{sum(t) / len(t):.0f}' for p, t in sorted(P.items())))
print('golpes:', ', '.join(f'{a} {b}' for a, b in H.most_common(22)))
