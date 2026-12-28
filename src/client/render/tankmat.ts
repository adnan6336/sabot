import * as THREE from 'three';
import { DITH, HEAD, LIGHT, VLIGHT } from './glsl';
import { G, raw, U } from './globals';
import { tex2d, texArray } from './assets';

const BODY = /*glsl*/`in vec4 a0,a1,a2; uniform mat4 viewMatrix,projectionMatrix; uniform vec4 uBones[78]; uniform vec3 uRest[6]; uniform int uEra; uniform float uUnit;
#ifdef LINK
in vec4 iL; in float iS;
#endif
vec3 xf(int b,vec3 p,float w){b*=3;vec4 q=vec4(p,w);return vec3(dot(uBones[b],q),dot(uBones[b+1],q),dot(uBones[b+2],q));}
/* links sit on their path, everything else on its bone */
void place(out vec3 p,out vec3 n,out int b,out vec3 op){p=a0.xyz*uUnit;n=a1.xyz;
#ifdef LINK
 op=vec3(p.x+iS,iL.x,iL.y+p.z);p=vec3(p.x+iS,p.z*iL.w+p.y*iL.z+iL.x,p.z*iL.z-p.y*iL.w+iL.y);n=vec3(n.x,n.z*iL.w+n.y*iL.z,n.z*iL.z-n.y*iL.w);b=0;
#else
 b=int(a2.w*255.+.5);op=p+(b<6?uRest[b]:vec3(0.));
#endif
}`;
export const TANK_VS = HEAD + VLIGHT + BODY + /*glsl*/`uniform vec4 uPal[4]; uniform vec4 uCamoP,uDirt,uState,uGlow,uNum; uniform vec3 uSunC,uTopC; out vec4 vC,vP; out vec3 vN;
void main(){int k=int(a0.w+.5),g=k>>4,b;k&=15;vec3 p,n,op;place(p,n,b,op);vec3 w=xf(b,p,1.);vN=xf(b,n,0.);vec3 c=a2.rgb*a2.rgb;float ao=a1.w;vec3 e=vec3(0.),an=abs(a1.xyz);
 vec2 q=an.y>max(an.x,an.z)*.92?op.xz:an.x>an.z?vec2(op.z,-op.y):vec2(op.x,-op.y);vP=vec4(q*uCamoP.y+uNum.w*.137,0.,0.);if(k==1)vP.z=1.;else if(k==5)c*=uPal[0].rgb;
#ifdef LINK
 float md=uDirt.a*.8;
#else
 float md=uDirt.a*(b>=6?.75:b==0?smoothstep(1.35,.45,op.y):0.);
#endif
 if(k==3){vec3 V=normalize(uCam-w),R=reflect(-V,vN);float f=.30+.6*pow(sat(1.-dot(vN,V)),3.);e=(mix(uFogA,uTopC,sat(R.y*1.3+.1))*.9+uSunC*pow(max(dot(R,uSun),0.),30.)*2.)*f;c*=1.-f*.6;md*=.3;}
 if(k==4){e=vec3(1.2,1.05,.72)*(.45+uGlow.x*1.1);c*=.5;md=0.;}
 float bu=uState.x;c=mix(c,vec3(.050,.043,.058)*(1.+.8*fract(op.x*3.1+op.y*5.7+op.z*2.3)),bu*(k==1||k==5?.0:.85));e*=1.-bu;e+=vec3(1.,.28,.05)*bu*uGlow.z*.16*step(.62,fract(op.x*1.7+op.z*2.9+op.y*3.3))*(b<2?1.:0.);
 vP.w=md;vC=vec4(c,ao*(.55+.45*ao));haze(w,vN);vFog.rgb+=e*vFog.a;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(g>0&&((uEra>>(g-1))&1)==0)gl_Position=vec4(2.,2.,2.,1.);}`;
export const TANK_FS = HEAD + LIGHT + DITH + /*glsl*/`in vec4 vC,vP; in vec3 vN; out vec4 o; uniform mediump sampler2DArray uCamo,uSkin; uniform vec4 uPal[4],uCamoP,uDirt,uState,uGlow;
void main(){
#ifdef FADE
 if(dith()>uState.y)discard;
#endif
 vec3 N=normalize(vN);if(uThermal>.5){o=heat((.52+.14*uGlow.w)+.30*vC.a*sat(N.y*.4+.6));return;}vec3 c=vC.rgb;
 if(vP.z>.5){vec3 t;if(uCamoP.z>.5){t=texture(uSkin,vec3(vP.xy,uCamoP.x)).rgb;t*=t;}else{vec3 w=texture(uCamo,vec3(vP.xy,uCamoP.x)).rgb,f=clamp(fwidth(w)*.75,.03,.5);w=smoothstep(.5-f,.5+f,w);t=mix(mix(mix(uPal[0].rgb,uPal[1].rgb,w.r),uPal[2].rgb,w.g),uPal[3].rgb,w.b);}c*=mix(t,vec3(.052,.044,.060),uState.x*.93);}
 c=mix(c,uDirt.rgb,vP.w);o=outc(lit(c,N,vC.a,sunK()));}`;
const SH_VS = 'precision highp float; precision highp int;' + BODY + /*glsl*/`void main(){vec3 p,n,op;int b,g=int(a0.w+.5)>>4;place(p,n,b,op);gl_Position=projectionMatrix*viewMatrix*vec4(xf(b,p,1.),1.);if(g>0&&((uEra>>(g-1))&1)==0)gl_Position=vec4(2.,2.,2.,1.);}`, SH_FS = 'precision mediump float; out vec4 o; void main(){o=vec4(1.);}';
/** emblem and numbers: small pictures lying on the plates */
const DEC_VS = HEAD + VLIGHT + /*glsl*/`in vec3 position; in vec3 normal; in vec4 aD; uniform mat4 viewMatrix,projectionMatrix; uniform vec4 uBones[78],uNum; uniform float uCell; out vec3 vN; out vec2 vU; vec3 xf(int b,vec3 p,float w){b*=3;vec4 q=vec4(p,w);return vec3(dot(uBones[b],q),dot(uBones[b+1],q),dot(uBones[b+2],q));}
void main(){int b=int(aD.x+.5),k=int(aD.y+.5);float c=k==0?uCell:k==1?uNum.x:k==2?uNum.y:uNum.z;vec3 w=xf(b,position,1.);vN=xf(b,normal,0.);vU=(vec2(mod(c,8.),floor(c/8.))+aD.zw)/vec2(8.,4.);haze(w,vN);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(c<0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const DEC_FS = HEAD + LIGHT + /*glsl*/`in vec3 vN; in vec2 vU; out vec4 o; uniform sampler2D uDecal; uniform vec4 uState; void main(){vec4 t=texture(uDecal,vU);if(uThermal>.5||t.a<.02)discard;vec3 c=t.rgb*t.rgb;c=mix(c,vec3(.05),uState.x*.8);o=vec4(outc(lit(c,normalize(vN),1.,sunK())).rgb,t.a*(1.-uState.x*.5));}`;
/** marks of hits: a star of bare metal around a dark dent */
const SC_VS = HEAD + VLIGHT + /*glsl*/`in vec4 position; in vec4 iP,iN; uniform mat4 viewMatrix,projectionMatrix; uniform vec4 uBones[78]; out vec3 vN,vC; vec3 xf(int b,vec3 p,float w){b*=3;vec4 q=vec4(p,w);return vec3(dot(uBones[b],q),dot(uBones[b+1],q),dot(uBones[b+2],q));}
void main(){int b=int(iP.w+.5);vec3 n=iN.xyz,u=normalize(abs(n.y)<.9?cross(vec3(0,1,0),n):cross(vec3(1,0,0),n)),v=cross(n,u);float a=iP.x*17.+iP.z*9.,c=cos(a),s=sin(a);vec2 q=mat2(c,s,-s,c)*position.xy*iN.w;vec3 p=iP.xyz+u*q.x+v*q.y+n*(.020+position.z*.006);vec3 w=xf(b,p,1.);vN=xf(b,n,0.);vC=position.w>1.5?vec3(.030,.024,.036):position.w>.5?vec3(.15,.10,.09):vec3(.50,.55,.64);haze(w,vN);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const SC_FS = HEAD + LIGHT + /*glsl*/`in vec3 vN,vC; out vec4 o; void main(){if(uThermal>.5)discard;o=outc(lit(vC,normalize(vN),1.,sunK()));}`;

export interface TankTex { camo: THREE.DataArrayTexture; skin: THREE.DataArrayTexture; decal: THREE.Texture }
export async function loadTankTex(): Promise<TankTex> { const a = { aniso: 4 }; const [camo, skin, decal] = await Promise.all([texArray(Array.from({ length: 12 }, (_, i) => `tex/camo${i}.webp`), 512, a), texArray(Array.from({ length: 6 }, (_, i) => `tex/skin${i}.webp`), 512, a), tex2d('tex/decals.webp', { aniso: 4 })]); return { camo, skin, decal }; }
export const topC = { value: new THREE.Vector3(.1, .4, .8) };
export function makeTankMaterials(tex: TankTex, unit: number) {
  const v4 = (n: number) => Array.from({ length: n }, () => new THREE.Vector4());
  const u: U = { ...G, uUnit: { value: unit }, uTopC: topC, uBones: { value: new Float32Array(78 * 4) }, uRest: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, uEra: { value: -1 }, uCamo: { value: tex.camo }, uSkin: { value: tex.skin }, uDecal: { value: tex.decal }, uPal: { value: v4(4) }, uCamoP: { value: new THREE.Vector4(0, .16, 0, .6) }, uDirt: { value: new THREE.Vector4(.5, .4, .28, .1) }, uState: { value: new THREE.Vector4() }, uNum: { value: new THREE.Vector4(1, 0, 1, 0) }, uCell: { value: -1 }, uLook: { value: new THREE.Vector4() }, uGlow: { value: new THREE.Vector4(.3, .3, 0, 0) } };
  const off = { polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3, side: THREE.DoubleSide } as const;
  return { u, main: raw(TANK_VS, TANK_FS, u), link: raw(TANK_VS, TANK_FS, u, { defines: { LINK: 1 } }), /* the same while a tank comes into sight or goes out of it */ mainF: raw(TANK_VS, TANK_FS, u, { defines: { FADE: 1 } }), linkF: raw(TANK_VS, TANK_FS, u, { defines: { FADE: 1, LINK: 1 } }), shadow: raw(SH_VS, SH_FS, u, off), linkShadow: raw(SH_VS, SH_FS, u, { ...off, defines: { LINK: 1 } }), decal: raw(DEC_VS, DEC_FS, u, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), scar: raw(SC_VS, SC_FS, u, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }) };
}
/** garage: armour chart (colours against the chosen gun) and the look inside */
const AR_FS = (xray: boolean) => HEAD + LIGHT + /*glsl*/`in vec4 vC,vP; in vec3 vN; out vec4 o; uniform sampler2D uPlates; uniform vec4 uAP;
${xray ? `void main(){vec3 N=normalize(vN);float d=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(d>.16+.30*pow(sat(1.-abs(N.y)),2.)*.5)discard;o=outc(lit(vec3(.55,.66,.82),N,vC.a,1.));}`
  : `vec3 ramp(float r){vec3 a=vec3(1.,.30,.22),b=vec3(1.,.72,.25),c=vec3(.42,.80,.42),d=vec3(.24,.62,.86);a*=a;b*=b;c*=c;d*=d;return r<.85?mix(a,b,smoothstep(.55,.85,r)):r<1.05?mix(b,c,smoothstep(.92,1.05,r)):mix(c,d,smoothstep(1.2,2.,r));}
void main(){vec3 N=normalize(vN);vec4 q=texelFetch(uPlates,ivec2(gl_FragCoord.xy),0);vec3 c=q.a>.5?ramp(q.r/max(1.,uAP.x)):vec3(.42,.44,.52);o=outc(lit(c,N,mix(1.,vC.a,.7),1.));}`}`;
export function makeArmourMaterials(u: U, x: U, xray: boolean) { const U_ = { ...u, ...x }; return { main: raw(TANK_VS, AR_FS(xray), U_), link: raw(TANK_VS, AR_FS(xray), U_, { defines: { LINK: 1 } }) }; }
