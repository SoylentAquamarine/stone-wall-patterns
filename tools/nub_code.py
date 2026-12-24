"""Is there a code in the nubs? python tools/nub_code.py -> data/nub_test.json

Reads one long stretch of the Inca Roca palace wall in Cusco (Commons 62992333),
marked by eye on a 7552 px copy. Every stone whose lower edge is visible is
listed, with or without nubs, because the blanks matter as much as the marks.

Each row: left, right, top, bottom, row of wall, marks. A mark is (x, y, kind):
c = clear lump, b = broken stump or faint trace. Stones cut by the photo's top
edge have top = 0. Rough ledges along a lower edge are not counted as nubs.
"""
import json
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
S = [
 # upper row
 (205,680,240,550,"A",[(350,520,"b"),(490,515,"b")]), (685,1135,275,583,"A",[(770,530,"b"),(1070,540,"b")]),
 (1137,1300,285,583,"A",[]), (1303,1580,255,548,"A",[(1365,505,"b"),(1475,505,"b")]), (1575,1755,300,540,"A",[]),
 (1755,2313,200,568,"A",[(1845,510,"c"),(2145,515,"c")]), (2180,2420,0,262,"A",[(2385,215,"b")]),
 (2395,2700,0,215,"A",[(2520,175,"c")]), (2313,2990,135,560,"A",[(2450,510,"c"),(2890,490,"c")]),
 (2700,3185,0,140,"A",[]), (3010,3230,125,315,"A",[]), (3175,3515,0,122,"A",[(3300,80,"c"),(3440,65,"c")]),
 (3222,3475,115,298,"A",[(3265,280,"b")]), (3318,3455,275,440,"A",[(3385,420,"b")]),
 (3455,3968,55,420,"A",[(3565,380,"c"),(3850,365,"c")]), (3968,4245,10,405,"A",[]), (4247,4400,30,472,"A",[]),
 (4405,4770,50,545,"A",[(4480,465,"b"),(4700,515,"b")]), (4780,5090,0,125,"A",[(4965,75,"c")]),
 (4775,5150,120,500,"A",[(4925,450,"b"),(5100,440,"b")]), (5080,5500,0,163,"A",[(5160,122,"c"),(5380,100,"c")]),
 (5152,5650,155,525,"A",[(5245,465,"b")]), (5505,5820,0,158,"A",[]), (5635,5755,160,588,"A",[(5690,560,"c")]),
 (5750,6165,160,610,"A",[(6045,575,"b")]), (6040,6580,20,225,"A",[(6360,170,"b")]), (6140,6490,215,585,"A",[]),
 (6470,6610,195,503,"A",[]), (6580,7040,25,465,"A",[(6705,425,"c"),(6940,430,"c")]),
 (7005,7335,30,445,"A",[(7210,395,"c")]), (7210,7400,25,145,"A",[]),
 # middle row
 (220,520,545,835,"B",[(405,780,"b")]), (455,730,520,830,"B",[]), (675,1085,565,840,"B",[]), (985,1590,550,1130,"B",[]),
 (1535,1715,525,905,"B",[]), (1715,2085,540,915,"B",[(1780,880,"b")]), (2085,2395,560,925,"B",[]), (2355,2605,560,920,"B",[]),
 (2558,2880,540,888,"B",[]), (2840,3135,515,830,"B",[]), (3125,3645,415,828,"B",[]), (3610,3785,410,692,"B",[]),
 (3780,4065,390,685,"B",[(3870,635,"b")]), (4050,4440,400,857,"B",[(4090,805,"c"),(4355,805,"c")]),
 (4415,4650,480,890,"B",[]), (4635,5110,490,907,"B",[]), (5020,5480,500,653,"B",[(5230,605,"b")]), (5055,5450,640,975,"B",[]),
 (5410,5810,525,868,"B",[]), (5755,5990,600,920,"B",[]), (5960,6280,585,910,"B",[]), (6250,6565,500,765,"B",[(6380,720,"b")]),
 (6515,6910,460,712,"B",[(6750,670,"b")]), (6685,6870,695,878,"B",[]), (6870,7220,440,935,"B",[]), (7080,7345,430,590,"B",[]),
 (7170,7425,535,932,"B",[]),
 # lower row
 (45,735,825,1303,"C",[(135,1230,"c"),(565,1250,"c")]), (710,990,828,1138,"C",[(815,1075,"b"),(920,1075,"b")]),
 (1445,1565,1100,1333,"C",[]), (1560,1880,900,1315,"C",[]), (1780,2200,910,1307,"C",[(1930,1250,"b")]), (2195,2400,915,1250,"C",[]),
 (2395,2780,890,1268,"C",[]), (2715,3195,825,1233,"C",[]), (3170,3375,815,1265,"C",[]), (3370,3680,800,1308,"C",[(3560,1175,"b")]),
 (3640,4050,895,1362,"C",[(3685,1215,"b")]), (3970,4325,843,1155,"C",[]), (4320,4750,855,1168,"C",[]), (4680,5205,903,1278,"C",[]),
 (5150,5345,950,1270,"C",[]), (5330,5930,870,1240,"C",[(5440,1180,"b")]), (5910,6240,905,1133,"C",[]),
 (6210,6860,765,1148,"C",[]), (6840,7265,880,1148,"C",[]), (3000,3430,1215,1465,"C",[(3185,1410,"c")]),
]
rng = np.random.default_rng(7)
N = 20000
width = np.array([s[1] - s[0] for s in S], float)
out = dict(stones=len(S), marks=sum(len(s[5]) for s in S), clear=sum(m[2] == "c" for s in S for m in s[5]))

# 1. does the number of nubs follow the width of the stone?
for label, keep in (("clear_only", "c"), ("all_marks", "cb")):
    n = np.array([sum(m[2] in keep for m in s[5]) for s in S])
    one, two = width[n == 1], width[n == 2]
    gap = two.mean() - one.mean()
    pool = np.concatenate([one, two])
    p = np.mean([(lambda q: q[:len(two)].mean() - q[len(two):].mean())(rng.permutation(pool)) >= gap for _ in range(N)])
    out[label] = dict(none=int((n == 0).sum()), one=len(one), two=len(two),
                      width_one=sorted(one.astype(int).tolist()), width_two=sorted(two.astype(int).tolist()),
                      mean_one=round(one.mean()), mean_two=round(two.mean()), chance_of_gap=round(float(p), 4))

# 2. where on the stone do they sit?  (height only where the stone's top is visible)
h = [(s[3] - m[1]) / (s[3] - s[2]) for s in S if s[2] > 0 for m in s[5]]
out["height"] = dict(n=len(h), median=round(float(np.median(h)), 2), highest=round(max(h), 2), within_bottom_quarter=sum(v <= .25 for v in h))
pairs = [sorted((m[0] - s[0]) / (s[1] - s[0]) for m in s[5]) for s in S if len(s[5]) == 2]
out["pair_positions"] = dict(left=round(float(np.median([p[0] for p in pairs])), 2), right=round(float(np.median([p[1] for p in pairs])), 2))
single = [(m[0] - s[0]) / (s[1] - s[0]) for s in S if len(s[5]) == 1 for m in s[5]]
out["single_positions"] = sorted(round(v, 2) for v in single)
gaps = [abs(s[5][1][0] - s[5][0][0]) for s in S if len(s[5]) == 2]
out["pair_spacing_px"] = sorted(gaps)

# 3. which row?
out["rows"] = {r: dict(stones=sum(s[4] == r for s in S), with_marks=sum(s[4] == r and bool(s[5]) for s in S)) for r in "ABC"}

# 4. read left to right, does one stone's count help predict the next one's?
def link(seqs):
    t = np.zeros((3, 3))
    for q in seqs:
        for a, b in zip(q, q[1:]):
            t[a, b] += 1
    p = t / t.sum()
    e = p.sum(1, keepdims=True) @ p.sum(0, keepdims=True)
    return float(np.sum(p[p > 0] * np.log2(p[p > 0] / e[p > 0])))
seqs = [[len(s[5]) for s in sorted((s for s in S if s[4] == r), key=lambda s: s[0] + s[1])] for r in "ABC"]
real = link(seqs)
fake = np.array([link([rng.permutation(q).tolist() for q in seqs]) for _ in range(N)])
out["sequence"] = dict(rows={r: "".join(map(str, q)) for r, q in zip("ABC", seqs)}, link_bits=round(real, 3),
                       shuffled_average=round(float(fake.mean()), 3), chance=round(float(np.mean(fake >= real)), 3))
(ROOT / "data" / "nub_test.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
print(json.dumps(out))
