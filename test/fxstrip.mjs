// one effect over time: node fxstrip.mjs map kind "t1,t2,.." out.png  (camera looks at the place from the side)
import { execSync } from 'child_process'; const [map = 'lehrbach', kind = 'kill', ts = '.1,.4,.9,1.6,2.4,3.4', out = '/tmp/fx.png', at = '-30,-70'] = process.argv.slice(2), [x, z] = at.split(',').map(Number); const jobs = ts.split(',').map((t, i) => `"/tmp/fxs${i}.png|${x + 16},4.5,${z - 22}|${x},4,${z}|52|${kind.split('+').map((k, j) => `${k},${x + j * 7},${z + j * 3}`).join(';')}|${t}"`).join(' '); console.log(execSync(`SIZE=640x360 Q=${process.env.Q || 'medium'} node shot.mjs ${map} ${jobs} | tail -1; python3 -c "
import cv2,numpy as np
o=[cv2.imread(f'/tmp/fxs{i}.png') for i in range(${ts.split(',').length})]
while len(o)%3: o.append(np.zeros_like(o[0]))
cv2.imwrite('${out}',np.vstack([np.hstack(o[i:i+3]) for i in range(0,len(o),3)]))"`).toString());
