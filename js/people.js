// İnsanlar ve silahlar: giydirilmiş manken, teçhizat, tabanca + kendi tasarımımız iki uzun silah.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import * as SK from 'three/addons/utils/SkeletonUtils.js';
import { probeLit } from './gfx.js';
import { bytes, within, again } from './load.js';
import { EKIP, ekipNo } from './ekip.js';
import * as Dur from './durbun.js'; import * as Gv from './govde.js'; import { techizat, birlestir } from './techizat.js'; import { kumas, DESEN } from './kumas.js';

export const gl = new GLTFLoader();
// modeller düz metin (base64 glb) olarak gelir: her tarayıcı ve paylaşım türünde yüklenir
export const model = async n => { const s = atob(new TextDecoder().decode(await bytes(`m/${n}.txt`)).trim()), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return again(() => within(gl.parseAsync(a.buffer.slice(0), 'm/'), 45000), 2); };
const V3 = T.Vector3, Q = T.Quaternion;
export const NOISE = `uniform highp sampler2D uNz;float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 g=texture2D(uNz,(i.xy+vec2(37,17)*i.z+f.xy+.5)/256.).rg;return mix(g.x,g.y,f.z);}
vec3 bump(vec3 n,vec3 p,float h){vec3 dx=dFdx(p),dy=dFdy(p);vec3 r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(max(abs(d),1e-9)*n-g);}`;

// kumaş/deri: bölge numarası (zone) ve durağan konuma göre desen
// kıyafetteki kan izi: xyz durağan konum, w büyüklük
export const W0 = Array.from({ length: 5 }, () => new T.Vector4(0, 0, 0, 0)), STAIN = (p, a, b, c, r) => `float bl=0.,bc=0.,br2=0.;if(uW[0].w>0.){float sA=${a},sB=${b};for(int i=0;i<5;i++){vec4 w=uW[i];if(w.w>0.){vec3 q=${p}-w.xyz;float l=length(q),hd=step(1.56,w.y);q.y*=q.y<0.?mix(.5,.32,hd):1.3;float e=length(q)+(sA-.5)*.035+(sB-.5)*.03;bl=max(bl,1.-smoothstep(w.w*.5,w.w,e));bc=max(bc,1.-smoothstep(mix(.0045,.0065,hd),mix(.009,.0115,hd),l+(sB-.5)*.004));br2=max(br2,1.-smoothstep(mix(.010,.014,hd),mix(.020,.030,hd),l+(sA-.5)*.012));}}}${c}=mix(${c},mix(vec3(.105,.007,.006),vec3(.045,.003,.003),smoothstep(.3,1.,bl)),bl*.95);${c}=mix(${c},vec3(.17,.013,.010),br2*.9);${c}=mix(${c},vec3(.005,.001,.001),bc);${r}=mix(${r},.3,bl*.8);`;
// parçalanan yer: uG yeri ve büyüklüğü, uKop içeri çöken yön ve derinlik. Bedende et görünür, kaskın ve yeleğin o parçası kopar
export const G0 = Array.from({ length: 3 }, () => new T.Vector4(0, 0, 0, 0)), GD0 = Array.from({ length: 3 }, () => new T.Vector3());
export const GOREV_ = 'if(uG[0].w>0.){float hs=fract(sin(dot(floor(rest*60.),vec3(12.99,78.23,37.72)))*43758.55);for(int i=0;i<3;i++){vec4 g=uG[i];if(g.w>0.){float e=distance(rest,g.xyz)/g.w+(hs-.5)*.34;transformed+=uKop[i]*(1.-smoothstep(.22,.98,e))*(.7+.6*hs);}}}';
export const GORE = (p, a, b, c, r, kit) => `if(uG[0].w>0.){float sA=${a},sB=${b};for(int i=0;i<3;i++){vec4 g=uG[i];if(g.w>0.){float e=length(${p}-g.xyz)/g.w+(sA-.5)*.34+(sB-.5)*.30;${kit ? 'if(e<.90)discard;' : `float f=1.-smoothstep(.74,.82,e);if(f>0.){float m1=n3(${p}*64.),m2=n3(${p}*150.),hd=step(1.56,g.y);vec3 fl=mix(vec3(.030,.002,.002),vec3(.19,.016,.013),smoothstep(.25,.75,m1))*(.7+.6*m2);fl=mix(fl,vec3(.27,.11,.07),smoothstep(.66,.74,n3(${p}*90.+5.))*.6);fl=mix(fl,vec3(.40,.33,.25),hd*smoothstep(.60,.68,n3(${p}*46.+9.))*smoothstep(.34,.52,e)*.85);${c}=mix(${c},fl,f);${r}=mix(${r},.20+.25*m2,f);gH+=f*(m1*.0075+m2*.0022);gA=mix(gA,.55+.45*smoothstep(.0,.7,e),f);gFz*=1.-f;}`}float k=(1.-smoothstep(.85,1.55,e))*smoothstep(.72,.84,e);${c}=mix(${c},vec3(.075,.005,.004)*(.7+.6*sB),k*.92);${r}=mix(${r},.30,k*.8);}}}`;
// kumaşın kenarı ışıkta hafifçe ağarır, bedenin birbirine yakın yerleri kararır
export const FUZZ = '#include <opaque_fragment>', FUZZ2 = 'outgoingLight=mix(vec3(dot(outgoingLight,vec3(.3,.55,.15))),outgoingLight,.94);outgoingLight*=gA*(1.+gFz*2.*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4));if(gGs>0.){float fr=1.-abs(dot(normal,normalize(vViewPosition))),nt=step(uPrM,2.);fr*=fr;fr*=fr;outgoingLight=mix(outgoingLight,outgoingLight*mix(mix(1.3,.34,smoothstep(.8,3.,gL))+.8*fr,1.5+3.*fr,nt)*(1.+2.*min(1.,dot(gBd,vec3(9.))))+gBd*mix(.22,.08,nt)*(.3+gL),gGs);/* gölgede koyu kıyafet belli bir parlaklığın altına inmez */float lm=dot(outgoingLight,vec3(.3,.6,.1));outgoingLight*=mix(1.,pow(clamp(uGor.z*smoothstep(1.6,.5,gL)/(lm+.01),1.,10.),.85),min(1.,gGs*1.25)*(1.-nt));}\n#include <opaque_fragment>', GSD = 'gGs=uGor.x*smoothstep(36.,13.,uGor.y/max(length(vViewPosition),.1));gBd=vec3(0.);', FGF = ['#include <fog_fragment>', T.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix(', 'fogFactor*=1.-.45*gGs;gl_FragColor.rgb = mix(')];
// desenler: 1 orman, 2 kare desen, 3 iri lekeli havacı deseni, 4 çizgili, 5 geçişli; cE1 ve cE2 desenin öteki renkleri
const CAMO = `vec3 camo(vec3 c,vec3 r,float t){vec3 o=c;if(t<1.5){float a=n3(r*vec3(13.,17.,13.)+3.)*.65+n3(r*41.)*.35,b=n3(r*vec3(17.,12.,17.)+40.)*.6+n3(r*37.+9.)*.4;o=mix(o,o*vec3(.55,.60,.52),smoothstep(.52,.55,a));o=mix(o,o*vec3(1.45,1.32,1.12),smoothstep(.57,.6,b));o=mix(o,o*.32,smoothstep(.66,.68,n3(r*vec3(21.,16.,21.)+77.)));}
 else if(t<2.5){vec3 q=floor(r*78.)/78.;float a=n3(q*vec3(15.,19.,15.)+3.)*.7+n3(q*47.)*.3,b=n3(q*vec3(19.,14.,19.)+40.)*.7+n3(q*43.+9.)*.3;o=mix(o,cE2,step(.56,b));o=mix(o,cE1,step(.54,a));o=mix(o,cE1*.45,step(.70,n3(q*vec3(23.,18.,23.)+77.)));}
 else if(t<3.5){float w=n3(r*19.)*.9,a=n3(r*vec3(8.,10.,8.)+w+3.),b=n3(r*vec3(10.,7.,10.)-w+40.);o=mix(o,cE2,smoothstep(.53,.555,b));o=mix(o,cE1,smoothstep(.54,.565,a));o=mix(o,cE1*.5,smoothstep(.69,.71,n3(r*vec3(14.,11.,14.)+w+77.)));}
 else if(t<4.5){float w=n3(r*vec3(9.,5.,9.))*2.4,a=n3(vec3(r.x*8.,r.y*42.+w*3.,r.z*8.)+3.),b=n3(vec3(r.x*7.,r.y*30.-w*2.,r.z*7.)+40.);o=mix(o,cE2,smoothstep(.56,.60,b));o=mix(o,cE1,smoothstep(.52,.55,a));}
 else{float a=n3(r*vec3(9.,12.,9.)+3.),b=n3(r*vec3(12.,8.,12.)+40.),d=n3(r*52.);o=mix(o,cE2,smoothstep(.40,.72,b));o=mix(o,cE1,smoothstep(.46,.66,a));o=mix(o,cE1*.55,smoothstep(.70,.73,d));}return o;}`;
const ekU = o => ({ cE1: { value: new T.Color(o.e1 ?? 0x222222) }, cE2: { value: new T.Color(o.e2 ?? 0x888888) }, cT: { value: new T.Color(o.b ?? 0) }, cT2: { value: new T.Color(o.b2 ?? o.b ?? 0) } });
// kalite düştükçe insan, arkasındaki zeminden biraz daha ayrılır (game.js ayarlar); duvarın arkasını göstermez
export const GOR = { value: new T.Vector3(0, 0, .7) };
const clothU = o => ({ ...ekU(o), uB: { value: o.b === undefined ? 0 : 1 }, cJ: { value: new T.Color(o.jacket) }, cP: { value: new T.Color(o.pants) }, cG: { value: new T.Color(o.glove ?? 0x36373a) }, cB: { value: new T.Color(o.boot ?? 0x3a322a) }, cM: { value: new T.Color(o.mask ?? 0x2a2b2e) }, cS: { value: new T.Color(o.skin ?? 0x8f6a56) }, uK: { value: new T.Vector4(o.plaid || 0, o.camo || 0, o.bare || 0, o.vest ? 1 : 0) } });
export const clothMat = (o, W, Gr, Gd) => kumas(clothU(o), W || W0, Gr || G0, Gd || GD0);
function eskiKumas(o, W, Gr, Gd) {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9, metalness: 0, envMapIntensity: .3, side: T.DoubleSide, shadowSide: T.FrontSide }), cu = m.userData.u = clothU(o);
  probeLit(m, sh => {
    Object.assign(sh.uniforms, cu, { uGor: GOR, uW: { value: W || W0 }, uG: { value: Gr || G0 }, uKop: { value: Gd || GD0 } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float zone;attribute vec3 rest;varying float vZ;varying vec3 vR;uniform vec4 uG[3];uniform vec3 uKop[3];').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZ=zone;vR=rest;' + GOREV_);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vZ;varying vec3 vR;uniform vec3 cJ,cP,cG,cB,cM,cS,cE1,cE2,cT,cT2;uniform float uB;uniform vec3 uGor;uniform vec4 uW[5],uG[3],uK;float gH,gR,gA,gFz,gGs;vec3 gBd;\n${NOISE}
${CAMO}
float bx(vec2 p,vec2 h){vec2 q=abs(p)-h;return max(q.x,q.y);}`)
      .replace('#include <map_fragment>', `${GSD}float z=vZ;vec3 r=vR;float ax=abs(r.x),d1=n3(r*9.),d2=n3(r*38.),d3=n3(r*120.);gR=.95;gA=1.;gFz=.34;gH=0.;vec3 col;
 if(z<1.5)z=ax>.6?(ax>.716?2.:1.):r.y-ax*ax*3.+(d2-.5)*.004>1.499?0.:1.;
 float dc=clamp(1.-length(fwidth(r))*160.,0.,1.),nr=clamp(1.-length(fwidth(r))*60.,0.,1.),weave=(sin(r.x*1900.+r.z*1900.)*.5+sin(r.y*1900.)*.5)*dc;
 // kırışıklar: gövdede yatay, kolda kolu saran, eklemde sık
 float arm=smoothstep(.17,.25,ax)*step(1.,r.y),jo=arm*exp(-pow((ax-.466)/.09,2.))+(1.-arm)*step(r.y,.95)*exp(-pow((r.y-.53)/.09,2.));float fold=0.;if(z>=.5){float w1=n3(r*7.)*2.6,w2=n3(r*19.)*1.6;vec3 f1=vec3(9.,21.,9.),f2=vec3(27.,9.,9.);fold=arm<.99?n3(r*f1+w1)*.62+n3(r*f1*2.3+w2)*.38:.5;float fo2=arm>.01?n3(r*f2+w1)*.62+n3(r*f2*2.3+w2)*.38:.5;fold=mix(1.-abs(fold-.5)*2.,1.-abs(fo2-.5)*2.,arm);fold=smoothstep(.45,1.,fold);}float fa=.55+.65*jo;gH=fold*.0052*fa+weave*.00012;
 if(z<.5){float md=(1.-uK.z);float e0=length(vec2(r.x/.066,(r.y-1.6900)/.0150)),br=mix(1.,smoothstep(1.12,.98,e0+(d2-.5)*.06),md)*step(.02,r.z+uK.z);
  vec3 sk=cS*(.80+.24*d2+.12*d3)*mix(vec3(1.10,.94,.88),vec3(.98,1.,1.),d1);float ex=ax-.0325,ey=r.y-1.6885;vec2 q=vec2(ex/.0128,(ey+ex*ex*9.)/.0049);float ql=length(q),in1=1.-smoothstep(.92,1.04,ql);
  sk*=mix(.50,1.,smoothstep(.7,2.6,length(vec2(ex/.0165,(ey-.002)/.0085))));sk*=1.-.75*smoothstep(1.45,1.02,ql)*step(0.,ey);float bw=length(vec2((ex-.002)/.019,(r.y-1.7030-ex*.10)/.0036))+(n3(r*vec3(500.,130.,60.))-.5)*.7;sk=mix(sk,vec3(.028,.020,.015),(1.-smoothstep(.75,1.1,bw))*.85);
  if(uK.z>.5){float lp=length(vec2(r.x/.024,(r.y-1.6235)/.0075));sk=mix(sk,cS*vec3(.82,.46,.42),(1.-smoothstep(.75,1.05,lp))*.8);sk*=1.-.6*(1.-smoothstep(.0,.0016,abs(r.y-1.6235)))*step(ax,.021);float sb=smoothstep(1.665,1.625,r.y+(d2-.5)*.02)*step(-.02,r.z);sk*=1.-sb*(.20+.22*n3(r*300.));float hl=mix(1.665,1.752,smoothstep(-.01,.075,r.z))+(d2-.5)*.016+abs(r.x)*-.12;float hr=smoothstep(hl-.008,hl+.012,r.y);sk=mix(sk,vec3(.020,.015,.012)*(.6+.9*n3(r*vec3(260.,40.,260.))),hr*.94);}
  vec3 wh=vec3(.30,.27,.245)*(1.-.62*smoothstep(-.5,1.,q.y))*(1.-.35*smoothstep(.5,1.,abs(q.x)));float ir=length(vec2(ex,ey-.0004));wh=mix(vec3(.052,.030,.017)*(.7+.9*smoothstep(.0014,.0042,ir)),wh,smoothstep(.0043,.0050,ir));wh=mix(vec3(.003),wh,smoothstep(.0017,.0022,ir));sk=mix(sk,wh,in1*step(.02,r.z));
  float rib=n3(r*vec3(34.,110.,34.))*.55+n3(r*vec3(190.,60.,190.))*.45*nr;vec3 mc=cM*(.72+.5*rib);float hem=smoothstep(1.42,1.16,e0)*step(.02,r.z);mc*=mix(1.,.72,smoothstep(1.02,1.1,e0)*smoothstep(1.2,1.12,e0));col=mix(mc,sk,br);gR=mix(.96,mix(.52,.10,in1),br);gFz=mix(.9,.15,br);gH=mix(rib*.0016+hem*.0016+weave*.0002+n3(r*vec3(16.,30.,16.))*.003,d3*.00022*nr,br);gA=mix(.50,1.,smoothstep(1.485,1.585,r.y+max(0.,-r.z)*.35));}
 else if(z<1.5){vec3 cj=cJ;if(uK.y>.5)cj=mix(camo(cj,r,uK.y),cj*.8,gGs*.8);col=cj*(.80+.34*d1);if(uK.x>.5){float a=step(.5,fract(r.x*13.+r.z*13.)),b=step(.5,fract(r.y*13.));col*=.58+.44*(a+b)*.5;col=mix(col,vec3(.03),.5*a*b);}
  float ln=0.;if(ax<.2){ln=smoothstep(.0035,.0,ax)*step(0.,r.z);float pk=bx(vec2(ax-.088,r.y-1.292),vec2(.046,.060)),f1=step(0.,r.z);ln=max(ln,f1*smoothstep(.0028,.0,abs(pk))*.8);ln=max(ln,f1*step(pk,0.)*smoothstep(.0028,.0,abs(r.y-1.322)));gH+=f1*step(pk,0.)*.0010;ln=max(ln,smoothstep(.0025,.0,abs(r.y-1.405+r.z*.2))*.6);}
  ln=max(ln,smoothstep(.0028,.0,abs(ax-.205))*.8);float cf=smoothstep(.672,.676,ax);gH+=cf*.0012;ln=max(ln,smoothstep(.003,.0,abs(ax-.674))*.8);float cl=smoothstep(1.462,1.468,r.y-ax*ax*3.);gH+=cl*.0025;col*=1.-ln*.55;gH-=ln*.0022;col*=mix(1.,1.09,fold*fa*.7);
  gA=1.-.55*exp(-pow((ax-.185)/.055,2.)-pow((r.y-1.315)/.075,2.));gA*=1.-.45*smoothstep(1.455,1.50,r.y);gA*=mix(1.,.62,uK.w*step(ax,.2)*smoothstep(1.13,1.06,r.y));
   if(uB>.5&&r.x>0.){/* kol bandajı: yalnız sol kolda (8.3-bulut), dirsekle omuz arasında */float u=abs(ax-.318)-.072,e=smoothstep(.003,-.001,u);if(e>0.){float s=abs(ax-.318);vec3 bc=mix(cT,cT2,smoothstep(.026,.023,s));bc*=(.64+.18*d1)*(1.-.35*smoothstep(.0032,.0,abs(u+.008)));col=mix(col,bc,e);gBd=bc*e;gH=mix(gH,.0045+weave*.00012,e);gA=mix(gA,1.,e);}}}
 else if(z<2.5){col=cG*(.74+.55*d1);gR=.74;gFz=.35;gH=n3(r*70.)*.0010+weave*.00018;if(uK.z<.5){float kn=bx(vec2(ax-.838,r.z+.058),vec2(.013,.036));float kp=step(1.44,r.y)*smoothstep(.002,-.002,kn);gH+=kp*.0026;col=mix(col,cG*.42,kp);gR=mix(gR,.5,kp);float st=smoothstep(.0010,.0,abs(fract(ax*21.+d2*.06)-.5)*.048)*nr;gH-=st*.0008;col*=1.-st*.3;float wr=smoothstep(.0,.004,.744-ax);col*=1.-.35*wr;gH+=wr*.0014;}else{col=cS*(.8+.3*d2);gR=.55;}gA=.86;}
 else if(r.y>.185){vec3 cp=cP;if(uK.y>.5)cp=mix(camo(cp,r+5.,uK.y),cp*.8,gGs*.8);col=cp*(.76+.40*d1);float ln=smoothstep(.0025,.0,abs(r.z+.02))*.7,pk=bx(vec2(r.y-.700,r.z+.012),vec2(.080,.062)),sd=step(.125,ax);ln=max(ln,sd*smoothstep(.003,.0,abs(pk)));ln=max(ln,sd*step(pk,0.)*smoothstep(.003,.0,abs(r.y-.742)));gH+=sd*step(pk,0.)*.0035;float kp=bx(vec2(r.y-.520,ax-.09),vec2(.100,.060))*1.;ln=max(ln,step(0.,r.z)*smoothstep(.003,.0,abs(kp))*.7);col*=1.-ln*.5;gH-=ln*.0022;col*=mix(1.,1.18,fold*fa*.7);col=mix(col,col*1.25,step(0.,r.z)*smoothstep(.09,.0,abs(r.y-.52))*.5);gA=1.-.6*exp(-pow(ax/.05,2.)-pow((r.y-.86)/.09,2.));gA*=1.-.3*smoothstep(.26,.185,r.y);}
 else {col=cB*(.70+.55*d1);gR=.58;gFz=.12;gH=n3(r*70.)*.0012;float lc=smoothstep(.024,.018,abs(ax-.095))*step(.05,r.y)*step(0.,r.z);float ls=step(.55,fract(r.y*52.+abs(ax-.095)*9.));gH+=lc*ls*.0018;col=mix(col,col*.55,lc*(1.-ls));float cuff=smoothstep(.160,.18,r.y);col*=1.-cuff*.45;float so=1.-smoothstep(.026,.031,r.y);col=mix(col,vec3(.022),so);gH+=so*.002;gA=mix(.6,1.,smoothstep(.0,.05,r.y));}
 float dust=smoothstep(.50,.0,r.y)*.55+.10*d1+.10*fold;col=mix(col,vec3(.215,.190,.155),dust*(.30+.45*d2)*step(.5,z)*(1.-uK.z*.6));col*=mix(1.,.70,(1.-fold)*fa*.55*step(.5,z)*step(abs(z-2.)+.5,1.5));col*=.90+.2*d3;${STAIN('r', 'd1', 'd2', 'col', 'gR')}${GORE('r', 'd1', 'd2', 'col', 'gR', false)}/* 8.3-bulut: uzaktaki asker karartıya dönmesin: 15 m'den 90 m'ye doğru hafifçe aydınlanır (PUBG gibi şekil ve renk korunur) */col*=1.+.32*smoothstep(15.,90.,length(vViewPosition));diffuseColor.rgb=col;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bump(normal,-vViewPosition,gH);').replace(FUZZ, FUZZ2).replace(...FGF);
  });
  m.customProgramCacheKey = () => 'cloth'; return m;
}
// teçhizat: bütün parçalar tek ağ; her köşe kendi rengini ve cinsini taşır
// 0 naylon, 1 yelek dokuması, 2 örgü, 3 sert kabuk, 4 polimer, 5 kumaş, 6 saç, 7 çelik
// ekip rengi alan parçalar: cins + 8 (yelek), + 16 (başlık), + 24 (bandaj rengi), + 32 (ceket kumaşı)
const kitU = o => ({ ...ekU(o), cV: { value: new T.Color(o.v ?? 0x333333) }, cH: { value: new T.Color(o.h ?? 0x333333) }, cJ: { value: new T.Color(o.j ?? 0x333333) }, uD: { value: o.d ?? 0 } });
export function kitMat(W, Gr, o = {}) {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, envMapIntensity: .5, side: T.DoubleSide, shadowSide: T.FrontSide });
  const ku = m.userData.u = kitU(o); probeLit(m, sh => {
    Object.assign(sh.uniforms, ku); sh.uniforms.uGor = GOR; sh.uniforms.uW = { value: W || W0 }; sh.uniforms.uG = { value: Gr || G0 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 kc;varying vec4 vK;varying vec3 vR,vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;vOn=normal;vK=kc;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vK;varying vec3 vR,vOn;uniform vec4 uW[5],uG[3];uniform vec3 cE1,cE2,cT,cT2,cV,cH,cJ;uniform float uD;uniform vec3 uGor;float gH,gR,gM,gA,gFz,gGs;vec3 gBd;\n${NOISE}\n${DESEN}`)
      .replace('#include <map_fragment>', `${GSD}vec3 r=vR,c=vK.rgb;float ty=floor(vK.w+.5),sl=floor(ty/8.+.01);ty-=sl*8.;if(sl>.5){if(sl<1.5)c=cV;else if(sl<2.5){c=cH;if(uD>.5&&ty>1.5)c=camo(c,r,uD);}else if(sl<3.5){if(r.y>1.6)c=cH;else if(r.x<0.){c=cJ;if(uD>.5)c=camo(c,r,uD);}else{c=.78*mix(cT,cT2,step(abs(r.y-1.392),.0125));gBd=c;}}else{c=cJ;if(uD>.5)c=camo(c,r,uD);}}float f=n3(r*26.),g=n3(r*150.),fw=length(fwidth(r)),nr=clamp(1.-fw*60.,0.,1.),wv=sin(r.x*1500.+r.z*1500.)*sin(r.y*1500.)*clamp(1.-fw*150.,0.,1.);gM=0.;gA=1.;gFz=.4;gR=.95;gH=0.;
 float edg=1.-smoothstep(.62,.97,max(abs(vOn.x),max(abs(vOn.y),abs(vOn.z))));
 if(ty<.5){c*=.72+.5*f;gH=f*.0024+wv*.00008;c*=1.+.35*edg*g;}
 else if(ty<1.5){float u=abs(vOn.z)>.55?r.x:r.z,b=fract(r.y*20.),band=smoothstep(.06,.12,b)*smoothstep(.62,.56,b),st=smoothstep(.045,.0,abs(fract(u*26.)-.5));c*=(.72+.45*f)*mix(.92,1.06,band)*(1.-.30*band*st*nr);gH=band*.0011-band*st*.0012*nr+wv*.00008+f*.0012;c*=1.+.3*edg*g;gA=1.-.12*(1.-band);}
 else if(ty<2.5){float a=atan(r.x,r.z),k=sin(a*70.)*nr*clamp(1.-fw*110.,0.,1.);c*=.74+.35*f+.14*k;gH=k*.00045+sin(r.y*900.)*.0001*nr+f*.0016;gFz=1.;gR=.98;}
 else if(ty<3.5){float sc=smoothstep(.78,.86,n3(r*vec3(40.,190.,70.))),w=edg*smoothstep(.45,.75,n3(r*60.));c*=.82+.3*f;c=mix(c,c*1.9+.02,max(w*.5,sc*.35));gR=.62+.22*g;gFz=.05;gH=g*.00025;}
 else if(ty<4.5){float w=edg*smoothstep(.4,.75,n3(r*55.));c*=.78+.4*f;c=mix(c,vec3(.20,.195,.185),w*.2);gR=.56+.25*f;gFz=0.;gH=g*.0002;}
 else if(ty<5.5){float q=1.-abs(n3(r*vec3(11.,24.,11.)+n3(r*7.)*2.5)-.5)*2.;q=smoothstep(.4,1.,q);c*=(.68+.38*f)*(.82+.3*q);gH=q*.0022+wv*.00006;gFz=.55;}
 else if(ty<6.5){float s=n3(r*vec3(260.,24.,260.));c*=.55+.95*s;gH=s*.0016*nr;gR=.62;gFz=.3;}
 else{float w=edg*smoothstep(.35,.75,n3(r*55.)),sc=smoothstep(.80,.86,n3(r*vec3(30.,240.,90.)));c*=.75+.5*f;c=mix(c,vec3(.34,.33,.31),max(w*.4,sc*.1));gM=.8;gR=(.32+.18*f)*(1.-w*.35);gFz=0.;gH=g*.0002;}
 c=mix(c,vec3(.215,.190,.155),(.10*f+.12*smoothstep(1.,.2,r.y))*step(ty,5.5));${STAIN('r', 'n3(r*9.)', 'n3(r*38.)', 'c', 'gR')}${GORE('r', 'n3(r*9.)', 'n3(r*38.)', 'c', 'gR', true)}c*=1.+.32*smoothstep(15.,90.,length(vViewPosition));diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(gR,.12,1.);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=gM;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bump(normal,-vViewPosition,gH);').replace(FUZZ, FUZZ2).replace(...FGF);
  });
  m.customProgramCacheKey = () => 'kit'; return m;
}
const KC = new T.Color();
// [kemik, ağ, renk, cins] listesini tek ağa çevirir; idx verilirse iskelete bağlar
export function kitGeo(L, idx) {
  const G = L.map(([b, g0, col, ty]) => { const g = g0.index ? g0.toNonIndexed() : g0.clone(), n = g.attributes.position.count; for (const k in g.attributes) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); KC.set(col); const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([KC.r, KC.g, KC.b, ty], i * 4); g.setAttribute('kc', new T.BufferAttribute(a, 4)); if (idx) { const s = new Uint16Array(n * 4), w = new Float32Array(n * 4), q = idx(b); for (let i = 0; i < n; i++) { s[i * 4] = q; w[i * 4] = 1; } g.setAttribute('skinIndex', new T.BufferAttribute(s, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(w, 4)); } return g; });
  return mergeVertices(mergeGeometries(G), 1e-4);
}
// silah / teçhizat: aşınmış metal, polimer ya da naylon
export function gearMat(col, rough, metal, nylon = 0, W) {
  const m = new T.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal, envMapIntensity: .6 });
  probeLit(m, sh => {
    if (nylon === 2) sh.uniforms.uW = { value: W || W0 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;varying vec3 vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;vOn=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vR,vOn;float gH2,gRr;${nylon === 2 ? 'uniform vec4 uW[5];' : ''}\n${NOISE}`)
      .replace('#include <map_fragment>', nylon === 4 ? 'float f=n3(vR*vec3(70.,46.,5.)+n3(vR*vec3(9.,9.,3.))*2.2),g=n3(vR*vec3(420.,300.,16.));diffuseColor.rgb*=.50+.62*f+.22*g;gRr=.8+.4*g;gH2=g*.00012;' : nylon === 3 ? 'float f=n3(vR*34.),g=n3(vR*420.);diffuseColor.rgb*=.86+.28*f;gRr=.86+.28*f;gH2=g*.00010;' : nylon ? `float f=n3(vR*26.);float w=sin(vR.x*1500.+vR.z*1500.)*sin(vR.y*1500.)*clamp(1.-length(fwidth(vR))*150.,0.,1.);gH2=f*.003+w*.0002;gRr=1.;float strap=step(.5,fract(vR.y*24.));diffuseColor.rgb*=(.75+.5*f)*mix(.82,1.,strap);gH2+=strap*.0012;${nylon === 2 ? STAIN('vR', 'n3(vR*9.)', 'n3(vR*38.)', 'diffuseColor.rgb', 'gRr') : ''}`
        : `float f=n3(vR*30.),g=n3(vR*160.),e=1.-smoothstep(.62,.97,max(abs(vOn.x),max(abs(vOn.y),abs(vOn.z))));float wear=e*smoothstep(.35,.75,n3(vR*55.));float sc=smoothstep(.80,.86,n3(vR*vec3(30.,240.,90.)));diffuseColor.rgb*=.75+.5*f;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.33,.31),max(wear*.4,sc*.10));gRr=(.8+.45*f)*(1.-wear*.35);gH2=g*.00022;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*gRr,.12,1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bump(normal,-vViewPosition,gH2);');
  });
  m.customProgramCacheKey = () => 'gear' + nylon; return m;
}

let RS = 2; const RB = (w, h, d, r = .004, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const g = new RoundedBoxGeometry(w, h, d, RS, Math.min(r, w / 2.05, h / 2.05, d / 2.05)); g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z); return g; };
const CY = (r, l, x, y, z, seg = 14, r2 = r) => { const g = new T.CylinderGeometry(r2, r, l, seg).rotateX(Math.PI / 2); g.translate(x, y, z); return g; };
const J = gs => mergeGeometries(gs.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k in n.attributes) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; }));

// uzak görünüş: köşeler c metrelik kutularda birleşir, kapanan üçgenler atılır; renk ve yüzey bilgisi asıl ağla ortaktır
const DOK = matchMedia('(pointer:coarse)').matches, uzakAg = (g, c) => g.userData.uz ??= (() => { const p = g.attributes.position, n = p.count, id = new Int32Array(n), m = new Map(), S = [], z = g.attributes.zone; for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), w = p.getZ(i), k = ((Math.round(x / c) + 500) * 1048576 + (Math.round(y / c) + 500) * 1024 + Math.round(w / c) + 500) * 8 + (z ? z.getX(i) : 0); let j = m.get(k); if (j === undefined) { m.set(k, j = m.size); S.push([0, 0, 0, 0, i]); } const s = S[j]; s[0] += x; s[1] += y; s[2] += w; s[3]++; id[i] = j; }
  const r = new T.BufferGeometry(), ix = [], gor = new Set(), q = g.index, N = q ? q.count : n, P = new Float32Array(n * 3); for (let i = 0; i < N; i += 3) { const a = q ? q.getX(i) : i, b = q ? q.getX(i + 1) : i + 1, d = q ? q.getX(i + 2) : i + 2, u = id[a], v = id[b], w = id[d]; if (u === v || v === w || u === w) continue; const k = [u, v, w].sort((e, f) => e - f).join(); if (gor.has(k)) continue; gor.add(k); ix.push(a, b, d); }
  for (const k in g.attributes) r.setAttribute(k, g.attributes[k]); for (let i = 0; i < n; i++) { const s = S[id[i]]; P[i * 3] = s[0] / s[3]; P[i * 3 + 1] = s[1] / s[3]; P[i * 3 + 2] = s[2] / s[3]; } r.setAttribute('position', new T.BufferAttribute(P, 3)); for (const k of ['skinIndex', 'skinWeight']) if (g.attributes[k]) { const a = g.attributes[k].clone(), t = a.itemSize; for (let i = 0; i < n; i++) { const e = S[id[i]][4]; for (let h = 0; h < t; h++) a.array[i * t + h] = g.attributes[k].array[e * t + h]; } r.setAttribute(k, a); }
  r.setIndex(ix); r.userData.tam = g; r.boundingSphere = g.boundingSphere; return r; })(), tamAg = g => g.userData.tam || g;
// dürbün yakınlaştırınca uzaklık da ona göre sayılır
// üç sıklık tek ağda durur, çizimden hemen önce yalnız çizilecek üçgen aralığı seçilir; gölge bir kat sadesiyle düşer
const tekAg = L => L.tek ??= (() => { const A = L[0].attributes, r = new T.BufferGeometry(), I = [], K = [], ar = []; let n = 0; for (const g of L) { const q = g.index, m = new Int32Array(g.attributes.position.count).fill(-1), k = [], s = I.length; for (let i = 0; i < q.count; i++) { const v = q.getX(i); if (m[v] < 0) { m[v] = n++; k.push(v); } I.push(m[v]); } ar.push([s, q.count]); K.push(k); }
  for (const k in A) { const t = A[k].itemSize, d = new A[k].array.constructor(n * t); let o = 0; L.forEach((g, j) => { const a = g.attributes[k].array; for (const v of K[j]) for (let h = 0; h < t; h++) d[o++] = a[v * t + h]; }); r.setAttribute(k, new T.BufferAttribute(d, t, A[k].normalized)); }
  r.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); r.userData.tam = L[0]; r.userData.ar = ar; r.boundingSphere = new T.Sphere(new V3(0, .95, 0), 1.5); r.setDrawRange(...ar[0]); return r; })();
const katman = (o, L, M) => { const G = o.geometry = tekAg(L), ar = G.userData.ar, sec = i => { const a = ar[Math.min(i, ar.length - 1)]; G.setDrawRange(a[0], a[1]); }; o.boundingSphere = G.boundingSphere.clone(); o.kt = 0; o.onBeforeShadow = () => sec(o.kt + 1); o.onBeforeRender = (r, s, cam) => { if (!cam.isPerspectiveCamera) return sec(o.kt + 1); const e = o.matrixWorld.elements, k = cam.matrixWorld.elements, u = Math.hypot(e[12] - k[12], e[13] - k[13], e[14] - k[14]) * 1.5 / cam.projectionMatrix.elements[5]; let i = 0; o.uzk = u; while (i < M.length && u > M[i]) i++; sec(o.kt = i); }; }, YAK = 15, UZ = 50; /* 8.3-bulut: Faruk'un istediği kademeler: 15 m'ye kadar tam detay, 15-50 m sade, 50 m sonrası daha sade (eskiden telefonda 3.6 ve 15 m) */
const uzakla = (o, c, lim) => { const a = o.geometry, b = uzakAg(a, c); o.onBeforeRender = (r, s, cam) => { const e = o.matrixWorld.elements, k = cam.matrixWorld.elements; o.geometry = Math.hypot(e[12] - k[12], e[13] - k[13], e[14] - k[14]) * 1.5 > lim * cam.projectionMatrix.elements[5] ? b : a; }; };
const SLU = DOK ? 11 : 21, KSU = DOK ? 17 : 32;
// düşmanların silahı: aynı biçim, tek ağ (şarjör ayrı)
const LG = {}; let kitS; export const kitShared = () => kitS ??= kitMat(), kitM = [], kitMal = i => LOOKS[i].ek ? kitM[i] ??= kitMat(null, null, LOOKS[i]) : kitShared();
function lowGun(kind, du) {
  if (du === undefined || (du && !Dur.uyar(kind, du))) du = Dur.gelen(kind);
  const c = LG[kind + du] ??= (() => { RS = 1; const g = makeGun(kind, true, true); RS = 2; if (kind !== 'pistol') Dur.giydir(g, kind, du, true); g.updateMatrixWorld(true); const p = g.userData, L = [[], []]; let mt = null; g.traverse(o => { if (!o.isMesh || !o.visible || o.name === 'glass' || o.name === 'dot') return; let q = o, mg = false; while (q) { if (q === p.mag) mg = true; q = q.parent; } const ge = o.geometry.clone().applyMatrix4(o.matrixWorld), k = o.material.userData.k; if (k) L[mg ? 1 : 0].push([0, ge, ...k]); else { mt = o.material; L[mg ? 1 : 0].push(ge.index ? ge.toNonIndexed() : ge); } }); const f = l => !l.length ? null : mt ? mergeVertices(mergeGeometries(l)) : kitGeo(l); return { b: f(L[0]), m: f(L[1]), mt, v: { muzzle: p.muzzle, eject: p.eject, sight: p.sight, lh: p.lh } }; })();
  const g = new T.Group(), p = g.userData, mt = c.mt || kitShared(); for (const k in c.v) p[k] = c.v[k].clone(); for (const [n, q] of [['frame', c.b], ['mag', c.m]]) if (q) { const o = p[n] = new T.Mesh(q, mt); o.name = n; o.castShadow = true; uzakla(o, .017, SLU); g.add(o); } p.du = du; return kind === 'pistol' && du ? Dur.tabancaya(g) : g;
}
// ---- silahlar: +Z namlu yönü, köken = kabza
let pistolSrc; export const GM = {};
export function makeGun(kind, low = false, raw = false, du) {
  if (low && !raw) return lowGun(kind, du);
  const tg = (m, c, t) => { m.userData.k = [c, t]; return m; };
  const g = new T.Group(), p = {}; g.userData = p; const add = (n, geo, m) => { const o = new T.Mesh(geo, m); o.name = n; p[n] = o; g.add(o); return o; };
  GM.poly ??= gearMat(0x2f3133, .66, 0, 3); GM.steel ??= gearMat(0x54565a, .4, .8); GM.fde ??= gearMat(0x35352f, .7, 0, 3); GM.brass ??= gearMat(0x8a6a2c, .35, 1); GM.glass ??= new T.MeshBasicMaterial({ color: 0x0a1418, transparent: true, opacity: .32 }); GM.red ??= new T.MeshBasicMaterial({ color: new T.Color(9, .4, .2) }); GM.lens ??= new T.MeshBasicMaterial({ color: 0x222222 });
  GM.black ??= gearMat(0x26282b, .62, .15, 3); GM.gunm ??= gearMat(0x4a4e53, .42, .75, 3); GM.olive ??= gearMat(0x3c3d34, .7, 0, 3); GM.bolt ??= gearMat(0x90959a, .27, .95, 3); GM.hole ??= gearMat(0x070809, .9, 0, 3); GM.coat ??= gearMat(0x24406e, .1, .85, 3); GM.rub ??= gearMat(0x212325, .92, 0, 3); GM.wood ??= gearMat(0x4e2a17, .52, 0, 4); GM.mavi ??= gearMat(0x24272b, .50, .5, 3);
  const BX = (w, h, l, x, y, z, rx = 0, rz = 0) => new T.BoxGeometry(w, h, l).rotateX(rx).rotateZ(rz).translate(x, y, z), VC = (r, h, x, y, z, s = 18, rz = 0) => new T.CylinderGeometry(r, r, h, s).rotateZ(rz).translate(x, y, z), HP = Math.PI / 2, TG = z => J([RB(.0055, .021, .0045, .002, 0, .003, z, .28), RB(.0055, .009, .0045, .002, 0, -.0085, z - .0005, -.35)]);
  const LT = (pts, s = 28) => new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), low ? 14 : s).rotateX(Math.PI / 2);
  // yandan görünüşü verilen parça: [z, y] noktaları, kalınlık, pah
  const PR = (pts, w, b = .004, hole) => { const s = new T.Shape(pts.map(q => new T.Vector2(q[0], q[1]))); if (hole) s.holes.push(new T.Path(hole.map(q => new T.Vector2(q[0], q[1])))); return new T.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * .7, bevelSegments: low ? 1 : 3 }).translate(0, 0, b - w / 2).rotateY(-Math.PI / 2); };
  // önden kesiti verilen uzun parça
  const EX = (pts, l, z) => new T.ExtrudeGeometry(new T.Shape(pts.map(q => new T.Vector2(q[0], q[1]))), { depth: l, bevelEnabled: true, bevelThickness: .0025, bevelSize: .0015, bevelSegments: 2 }).translate(0, 0, z), six = (r, n, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, a]; });
  if (kind === 'pistol') {
    const s = pistolSrc.clone(true), r = new T.Group(); r.rotation.y = -Math.PI / 2; g.add(r); const take = (n, k) => { const o = s.getObjectByName('service_pistol_' + n); o.position.y -= 0; r.add(o); p[k] = o; return o; };
    take('pistol_a', 'frame'); take('slide_a', 'slide'); take('trigger_a', 'trigger'); take('hammer_a', 'hammer'); const m = take('magazine_empty', 'mag'); m.position.set(0, 0, 0); p.slideAx = 'x'; p.slideD = -.032; p.slide0 = p.slide.position.x;
    if (!low) { add('light', J([RB(.026, .024, .058, .004, 0, .012, .118), CY(.0125, .02, 0, .012, .152)]), GM.poly); }
    p.muzzle = new V3(0, .062, .18); p.eject = new V3(-.014, .072, .05); p.sight = new V3(0, .0835, -.03); p.lh = new V3(.03, -.01, .02); p.trg = new V3(0, .012, .036);
  } else if (kind === 'smg') {
    // VARGA: kısa hafif makineli (özgün tasarım)
    add('body', J([RB(.038, .058, .235, .006, 0, .062, .05), RB(.034, .03, .15, .005, 0, .022, .03), RB(.03, .012, .33, .002, 0, .1, .085), ...Array.from({ length: 13 }, (_, i) => RB(.032, .005, .0065, .001, 0, .108, -.055 + i * .0235)), RB(.006, .03, .006, .001, 0, -.0, .072), RB(.006, .005, .055, .001, 0, -.016, .047)]), GM.steel);
    add('grip', J([RB(.03, .105, .043, .011, 0, -.045, -.012, .24), RB(.028, .075, .035, .008, 0, -.002, .098)]), GM.poly);
    add('hand', J([RB(.043, .052, .17, .011, 0, .062, .245), ...Array.from({ length: 5 }, (_, i) => RB(.0445, .012, .018, .004, 0, .062, .185 + i * .03)), RB(.024, .012, .15, .003, 0, .033, .245)]), GM.fde);
    add('barrel', J([CY(.0085, .1, 0, .064, .37), CY(.0125, .045, 0, .064, .405, 12)]), GM.steel);
    add('stock', J([RB(.02, .02, .19, .005, 0, .066, -.16), RB(.02, .014, .17, .004, 0, .018, -.17, .12), RB(.028, .125, .024, .008, 0, .03, -.262)]), GM.poly);
    add('mag', J([RB(.0215, .115, .034, .004, 0, -.075, .1, -.06), RB(.0215, .085, .034, .004, 0, -.16, .11, -.2), RB(.027, .012, .042, .004, 0, -.203, .119, -.2)]), GM.poly);
    add('slide', J([RB(.012, .012, .02, .003, .025, .076, .13), RB(.004, .018, .05, .001, -.0185, .066, .055)]), GM.steel); p.slideAx = 'z'; p.slideD = -.05; p.slide0 = 0;
    add('sight', J([RB(.036, .012, .058, .003, 0, .117, .045), RB(.004, .034, .02, .002, .0165, .14, .055), RB(.004, .034, .02, .002, -.0165, .14, .055), RB(.037, .004, .02, .002, 0, .158, .055)]), GM.poly);
    const gl2 = add('glass', new T.PlaneGeometry(.029, .03), GM.glass); gl2.position.set(0, .14, .055); const dot = add('dot', new T.CircleGeometry(.0007, 10), GM.red); dot.position.set(0, .14, .0535); dot.rotation.y = Math.PI;
    if (!low) add('light', J([RB(.02, .02, .05, .005, -.034, .072, .3), CY(.0135, .06, -.036, .072, .335)]), GM.poly);
    add('trig', TG(.04), GM.bolt);
    add('dark', J([BX(.002, .021, .066, -.0186, .067, .055), ...[0, 1, 2, 3, 4].map(i => BX(.0455, .009, .013, 0, .062, .185 + i * .03)), ...[0, 1, 2].map(i => BX(.026, .0045, .0065, 0, .064, .392 + i * .0115)), ...[0, 1, 2, 3, 4, 5].map(i => BX(.0308, .0022, .026, 0, -.024 - i * .0105, -.014 - i * .0026, .24)), ...[0, 1, 2, 3].map(i => BX(.0222, .0026, .024, 0, -.11 - i * .02, .1025 + i * .003, -.12)), CY(.0055, .002, 0, .064, .4285, 14)]), GM.hole);
    add('pins', J([...[[.0, .052], [.118, .045], [.03, .024]].map(([z, y]) => VC(.0034, .0392, 0, y, z, 14, HP)), ...[-.03, .27].flatMap(z => [1, -1].map(s => VC(.0024, .005, s * .0145, .1, z, 8, HP))), VC(.0065, .043, 0, .04, -.018, 16, HP), RB(.004, .006, .024, .0015, -.0215, .043, -.008, .35), RB(.004, .006, .024, .0015, .0215, .043, -.008, .35), VC(.004, .034, 0, .09, .142, 12, HP)]), GM.bolt);
    add('trim', J([RB(.0325, .02, .052, .004, 0, -.012, .1), RB(.004, .02, .075, .0015, -.0195, .046, .055), RB(.005, .012, .02, .002, -.0205, .087, .012), RB(.031, .008, .02, .003, 0, .035, -.072), RB(.0045, .016, .02, .002, .0205, .062, -.062), ...[.09, .13, .17].map(z => BX(.0392, .0016, .003, 0, .083, z)), CY(.0142, .008, 0, .064, .378, 20), RB(.021, .008, .024, .003, 0, .112, .27), RB(.021, .008, .018, .003, 0, .112, -.045)]), GM.black);
    add('pad', J([RB(.0305, .129, .011, .005, 0, .03, -.277), ...[0, 1, 2, 3, 4].map(i => BX(.031, .0025, .0112, 0, -.012 + i * .021, -.2775)), RB(.024, .012, .085, .005, 0, .0785, -.17)]), GM.rub);
    p.muzzle = new V3(0, .064, .43); p.trg = new V3(0, -.002, .044); p.eject = new V3(-.02, .068, .06); p.sight = new V3(0, .14, .055); p.lh = new V3(.006, .028, .245);
  } else if (kind === 'sniper') {
    // TUYGUN: sürgülü keskin nişancı tüfeği (özgün tasarım): alüminyum gövde, iskelet dipçik, ağır yivli namlu
    add('body', J([CY(.0172, .24, 0, .066, .062, 28), BX(.026, .012, .23, 0, .079, .062), BX(.0205, .006, .25, 0, .0885, .062), ...Array.from({ length: 22 }, (_, i) => BX(.0212, .0032, .0056, 0, .093, -.053 + i * .0112)), CY(.0182, .018, 0, .066, .19, 28), PR([[.0, .02], [.075, .02], [.075, .0165], [.062, .016], [.058, -.012], [.05, -.0185], [.022, -.0185], [.012, -.012], [.0, .012]], .011, .0015, [[.017, .016], [.056, .016], [.053, -.01], [.047, -.0145], [.025, -.0145], [.017, -.008]])]), GM.gunm);
    add('trg', J([RB(.0055, .02, .0045, .002, 0, .006, .037, .28), RB(.0055, .009, .0045, .002, 0, -.005, .0365, -.35)]), GM.bolt);
    add('port', J([BX(.003, .0155, .064, -.0163, .0715, .058), ...[0, 1, 2, 3, 4].flatMap(i => [BX(.0462, .0085, .031, 0, .043, .232 + i * .05), BX(.0095, .003, .031, 0, .0195, .232 + i * .05)]), ...[0, 1, 2].map(i => BX(.0312, .0115, .0068, 0, .066, .812 + i * .0155)), CY(.0046, .002, 0, .066, .8665, 14), ...six(.0117, 6, .52).map(([x, y, a]) => BX(.0042, .0028, .33, x, y + .066, .52, 0, a + Math.PI / 2))]), GM.hole);
    add('hand', J([EX([[-.0165, .0185], [.0165, .0185], [.0225, .0265], [.0225, .056], [.0165, .064], [-.0165, .064], [-.0225, .056], [-.0225, .0265]], .315, .182), RB(.035, .037, .2, .006, 0, .036, .085), PR([[.055, .03], [.148, .03], [.146, -.004], [.057, -.004]], .034, .004), RB(.033, .036, .075, .007, 0, .052, -.062),
      PR([[-.07, .076], [-.300, .083], [-.302, -.046], [-.268, -.048], [-.205, .001], [-.112, .026], [-.07, .032]], .029, .0055, [[-.155, .054], [-.266, .058], [-.268, -.014], [-.216, .022]])]), GM.olive);
    add('grip', J([PR([[.02, .024], [-.02, .024], [-.029, .004], [-.044, -.086], [-.041, -.096], [-.008, -.096], [-.003, -.088], [.006, -.034], [.01, -.012]], .031, .0095), ...Array.from({ length: 6 }, (_, i) => BX(.0318, .0022, .024, 0, -.028 - i * .0105, -.0125 - i * .0022, .2))]), GM.black);
    add('pad', J([RB(.032, .138, .022, .009, 0, .019, -.315), ...Array.from({ length: 5 }, (_, i) => BX(.0325, .0025, .0225, 0, -.025 + i * .022, -.3155)), RB(.037, .023, .125, .0105, 0, .1005, -.185), ...[1, -1].map(s => RB(.004, .03, .1, .0018, s * .0165, .087, -.185))]), GM.rub);
    add('pins', J([...[-.15, -.22].map(z => VC(.0055, .038, 0, .068, z, 14, Math.PI / 2)), ...[.03, .075, .135].map(z => VC(.0032, .0362, 0, .04, z, 10, Math.PI / 2))]), GM.bolt);
    add('barrel', J([LT([[.0158, .198], [.0158, .235], [.0132, .29], [.0112, .45], [.0104, .7], [.0104, .8]], 26).translate(0, .066, 0), LT([[.0104, .797], [.0142, .799], [.0148, .802], [.0148, .862], [.0138, .866], [.0044, .8662]], 24).translate(0, .066, 0)]), GM.gunm);
    add('mag', J([PR([[.066, .012], [.139, .012], [.137, -.055], [.064, -.05]], .0235, .003), ...[0, 1, 2].map(i => BX(.0245, .0025, .06, 0, -.012 - i * .012, .101)), RB(.027, .008, .08, .003, 0, -.056, .1005, .06)]), GM.black);
    add('slide', J([CY(.0124, .1, 0, .0695, .052, 20), CY(.0158, .042, 0, .066, -.078, 24), CY(.0118, .018, 0, .066, -.107, 20, .0085), new T.CylinderGeometry(.0044, .0056, .046, 12).rotateZ(-1.015).translate(-.033, .0485, -.045), SP(.0098, 16, 12).scale(1.15, 1, 1).translate(-.0555, .0345, -.045)]), GM.bolt); p.slideAx = 'z'; p.slideD = -.07; p.slide0 = 0;
    // dürbün: 30 mm boru, geniş ön mercek, üç ayar kulesi
    const Y = .134, kn = (r, h, n, x, y, z, ax) => six(r, n).map(([a, b]) => ax === 'y' ? BX(.0016, h, .0016, x + a, y, z + b) : BX(h, .0016, .0016, x, y + a, z + b));
    add('sight', J([LT([[.0185, -.1135], [.0207, -.1128], [.0215, -.111], [.0215, -.072], [.0208, -.0705], [.0198, -.046], [.0192, -.0445], [.0153, -.03], [.0151, -.028], [.0151, .088], [.0156, .092], [.0268, .148], [.0278, .152], [.0282, .156], [.0282, .214], [.0276, .2162], [.0258, .2165], [.0252, .2155], [.0252, .206]], 34).translate(0, Y, 0),
      RB(.033, .033, .036, .009, 0, Y, .033), VC(.0118, .012, 0, Y + .0215, .033, 24), VC(.0128, .013, 0, Y + .0335, .033, 24), VC(.0118, .012, -.0215, Y, .033, 24, Math.PI / 2), VC(.0128, .011, -.032, Y, .033, 24, Math.PI / 2), VC(.0132, .013, .0225, Y, .033, 24, Math.PI / 2), ...(low ? [] : [...kn(.0128, .011, 22, 0, Y + .0335, .033, 'y'), ...kn(.0128, .009, 22, -.032, Y, .033, 'x'), ...six(.0203, 26).map(([a, b]) => BX(.0018, .0018, .014, a, Y + b, -.0575))]),
      ...[-.012, .078].flatMap(z => [CY(.0186, .017, 0, Y, z, 26), RB(.029, .012, .017, .003, 0, .1115, z), RB(.026, .014, .02, .003, 0, .1, z)])]), GM.black);
    add('rings', J([CY(.0219, .009, 0, Y, -.104, 28), CY(.0286, .0025, 0, Y, .16, 30), CY(.0286, .0025, 0, Y, .209, 30)]), GM.rub);
    add('lens', J([new T.CircleGeometry(.0254, 26).translate(0, Y, .2085), new T.CircleGeometry(.0187, 26).rotateY(Math.PI).translate(0, Y, -.112)]), GM.coat);
    add('bipod', J([RB(.03, .012, .034, .003, 0, .0135, .474), ...[1, -1].flatMap(s => [CY(.0056, .1, s * .0165, .0115, .535, 12), CY(.0042, .07, s * .0165, .0115, .61, 10), CY(.0078, .02, s * .0165, .0115, .65, 12)])]), GM.black);
    if (!low) add('light', J([RB(.012, .02, .036, .003, -.0275, .043, .405), CY(.0125, .05, -.039, .043, .4, 20), CY(.0155, .022, -.039, .043, .434, 20)]), GM.black);
    p.muzzle = new V3(0, .066, .88); p.eject = new V3(-.02, .07, .05); p.sight = new V3(0, .134, -.09); p.lh = new V3(.004, .0165, .235); p.trg = new V3(0, .0, .041);
  } else if (kind === 'keles') {
    // KELEŞ: uzun şarjörü kıvrık, ahşap kundaklı piyade silahı (kendi çizimimiz)
    const kv = (a, b, w, R = .30, z0 = .104, y0 = .030, n = 9) => { const o = [], i = []; for (let k = 0; k <= n; k++) { const t = a + (b - a) * k / n, c = Math.cos(t), s = Math.sin(t); o.push([z0 + R * (1 - c) + c * w, y0 - R * s + s * w]); i.push([z0 + R * (1 - c) - c * w, y0 - R * s - s * w]); } return [...o, ...i.reverse()]; };
    const kub = (w, h, y, l, z) => EX([[-w, 0], [w, 0], [w, h * .45], [w * .82, h * .78], [w * .45, h], [-w * .45, h], [-w * .82, h * .78], [-w, h * .45]], l, z).translate(0, y, 0);
    add('body', J([RB(.034, .044, .252, .003, 0, .052, .046), kub(.0146, .0225, .073, .178, -.074), ...[0, 1, 2, 3].map(i => kub(.0151, .0232, .073, .003, -.044 + i * .036)), RB(.036, .030, .046, .004, 0, .066, .166), RB(.032, .036, .040, .005, 0, .054, .180), RB(.006, .034, .005, .001, 0, .012, .062), RB(.006, .004, .060, .001, 0, -.004, .034), RB(.006, .020, .005, .001, 0, .008, .004), RB(.030, .024, .024, .004, 0, .078, .404), RB(.017, .030, .020, .003, 0, .080, .556)]), GM.mavi);
    add('grip', J([PR([[.016, .032], [-.020, .032], [-.026, .010], [-.046, -.078], [-.043, -.088], [-.013, -.090], [-.008, -.082], [.003, -.030], [.007, -.006]], .029, .009), ...Array.from({ length: 6 }, (_, i) => BX(.0298, .002, .022, 0, -.026 - i * .0098, -.0135 - i * .0024, .22))]), GM.black);
    add('hand', J([PR([[.190, .070], [.348, .068], [.350, .042], [.335, .032], [.215, .028], [.190, .034]], .043, .009), ...[1, -1].map(s => RB(.004, .006, .10, .0018, s * .0212, .050, .270))]), GM.wood);
    add('hand2', EX([[-.0150, .0745], [.0150, .0745], [.0165, .084], [.0120, .0945], [-.0120, .0945], [-.0165, .084]], .150, .194), GM.wood);
    add('stock', PR([[-.080, .071], [-.120, .066], [-.292, .052], [-.292, -.068], [-.272, -.068], [-.150, .008], [-.108, .024], [-.080, .030]], .033, .0085), GM.wood);
    add('pad', J([RB(.0325, .124, .007, .002, 0, -.008, -.2985), RB(.030, .045, .010, .002, 0, .0505, -.078)]), GM.gunm);
    add('barrel', J([CY(.0082, .43, 0, .066, .400, 18), CY(.0094, .19, 0, .084, .300, 16), CY(.0104, .020, 0, .066, .404, 18), LT([[.0044, .600], [.0112, .600], [.0112, .634], [.0096, .640], [.0050, .6402]], 20).translate(0, .066, 0), CY(.0022, .30, 0, .0485, .470, 8), RB(.013, .016, .012, .002, 0, .053, .404)]), GM.steel);
    add('mag', J([PR(kv(.05, .74, .0295), .0225, .003), ...[-.0175, -.0055, .0065, .0175].map(q => PR(kv(.13, .66, .0024, .30 - q, .104 + q), .0246, .0012)), PR(kv(.71, .755, .0325), .0262, .002)]), GM.mavi);
    add('slide', J([RB(.006, .015, .092, .002, -.0148, .0745, .058), CY(.0040, .022, 0, 0, 0, 12).rotateY(HP).translate(-.0265, .0745, .096), SP(.0055, 12, 8).translate(-.0375, .0745, .096)]), GM.bolt); p.slideAx = 'z'; p.slideD = -.062; p.slide0 = 0;
    add('sight', J([RB(.024, .015, .050, .003, 0, .0945, .158), RB(.013, .006, .066, .0015, 0, .108, .146, -.07), ...[1, -1].map(s => RB(.0052, .0095, .0045, .001, s * .0052, .1168, .117)), RB(.0155, .004, .0045, .001, 0, .1115, .117), RB(.0105, .020, .013, .002, 0, .099, .556), CY(.0014, .016, 0, 0, 0, 8).rotateX(HP).translate(0, .1135, .556), ...[1, -1].flatMap(s => [RB(.0028, .020, .011, .0012, s * .0098, .1165, .556, 0, 0, -s * .20), RB(.0028, .010, .011, .0012, s * .0085, .1290, .556, 0, 0, s * .55)])]), GM.mavi);
    const kd = add('dot', new T.SphereGeometry(.0017, 8, 6), GM.red); kd.position.set(0, .1212, .554);
    add('trig', TG(.040), GM.bolt);
    add('dark', J([BX(.002, .0165, .070, -.0166, .0705, .046), CY(.0056, .002, 0, .066, .6405, 14), ...[0, 1].map(i => BX(.0236, .004, .012, 0, .066, .612 + i * .015)), ...[0, 1, 2].map(i => BX(.034, .0032, .010, 0, .084, .232 + i * .030)), BX(.0345, .0016, .176, 0, .0735, .014)]), GM.hole);
    add('pins', J([...[[-.030, .046], [.020, .043], [.056, .043]].map(([z, y]) => VC(.0030, .0352, 0, y, z, 14, HP)), RB(.0028, .010, .088, .0012, -.0184, .0555, .012, .10), VC(.0055, .0385, 0, .058, -.028, 14, HP), VC(.0032, .037, 0, .044, .176, 10, HP), VC(.0028, .0352, 0, -.040, -.285, 8, HP)]), GM.bolt);
    add('trim', J([RB(.0445, .044, .012, .004, 0, .055, .352), RB(.036, .024, .010, .003, 0, .083, .349), RB(.006, .012, .020, .002, 0, .018, .068, .3), RB(.004, .020, .012, .001, .0185, .030, -.224)]), GM.black);
    if (!low) add('light', J([RB(.012, .020, .036, .003, -.028, .056, .372), CY(.0125, .050, -.039, .056, .372, 20), CY(.0152, .020, -.039, .056, .405, 20)]), GM.black);
    p.muzzle = new V3(0, .066, .645); p.eject = new V3(-.02, .074, .05); p.sight = new V3(0, .1212, .117); p.lh = new V3(.004, .024, .262); p.trg = new V3(0, -.002, .044);
  } else if (kind === 'piyade') {
    // PİYADE: uzun namlulu, iri mermili, tek tek atan tüfek; üstünde az büyüten açık dürbün (kendi çizimimiz)
    add('body', J([PR([[-.088, .040], [.176, .040], [.170, .014], [.072, .014], [.060, .020], [.018, .020], [-.030, .024], [-.088, .036]], .034, .004), RB(.004, .024, .005, .001, 0, .004, .064), RB(.006, .005, .058, .0015, 0, -.010, .038), RB(.030, .012, .238, .002, 0, .1005, .034), ...Array.from({ length: 11 }, (_, i) => BX(.0215, .0052, .0085, 0, .108, -.070 + i * .0205))]), GM.black);
    add('upper', EX([[-.0185, .040], [.0185, .040], [.0195, .054], [.0195, .080], [.0145, .0955], [-.0145, .0955], [-.0195, .080], [-.0195, .054]], .264, -.088), GM.gunm);
    add('grip', J([PR([[.018, .024], [-.022, .026], [-.031, .004], [-.047, -.084], [-.044, -.094], [-.011, -.096], [-.005, -.088], [.004, -.034], [.009, -.010]], .031, .0095), ...Array.from({ length: 6 }, (_, i) => BX(.0318, .0022, .024, 0, -.028 - i * .0105, -.0140 - i * .0023, .22))]), GM.black);
    add('hand', J([EX([[-.0135, .028], [.0135, .028], [.0215, .040], [.0215, .074], [.0145, .0915], [-.0145, .0915], [-.0215, .074], [-.0215, .040]], .262, .176), RB(.034, .052, .030, .006, 0, .058, .170), ...Array.from({ length: 8 }, (_, i) => RB(.0300, .005, .016, .0015, 0, .0275, .204 + i * .0305)), RB(.018, .008, .250, .002, 0, .0945, .302)]), GM.olive);
    add('stock', PR([[-.086, .083], [-.150, .086], [-.300, .084], [-.300, -.052], [-.276, -.054], [-.205, .002], [-.130, .024], [-.086, .034]], .034, .0085, [[-.170, .058], [-.268, .058], [-.270, -.012], [-.222, .020]]), GM.olive);
    add('pad', J([RB(.0345, .142, .018, .007, 0, .016, -.311), ...Array.from({ length: 5 }, (_, i) => BX(.035, .0025, .0185, 0, -.030 + i * .022, -.3115)), RB(.026, .010, .110, .004, 0, .0895, -.205)]), GM.rub);
    add('barrel', J([LT([[.0118, .430], [.0118, .470], [.0090, .485], [.0090, .600]], 22).translate(0, .066, 0), CY(.0132, .016, 0, .066, .590, 22), LT([[.0090, .598], [.0116, .601], [.0116, .660], [.0104, .664], [.0050, .6642]], 22).translate(0, .066, 0), RB(.022, .034, .020, .003, 0, .072, .500)]), GM.gunm);
    add('mag', J([PR([[.080, .020], [.152, .020], [.156, -.106], [.084, -.110]], .0255, .003), ...[0, 1, 2].map(i => BX(.0268, .070, .0045, 0, -.052, .100 + i * .018, -.03)), RB(.0290, .010, .082, .003, 0, -.1105, .121, .055)]), GM.black);
    add('slide', J([RB(.004, .020, .062, .001, -.0186, .067, .052), RB(.016, .010, .016, .003, .0245, .083, .128), RB(.008, .012, .030, .002, .0315, .083, .124, 0, -.12)]), GM.bolt); p.slideAx = 'z'; p.slideD = -.066; p.slide0 = 0;
    // dürbün: geniş camlı kutu, yanlarda koruma, üstte ayar düğmesi
    const Y = .152; add('sight', J([RB(.040, .014, .082, .003, 0, .117, .006), ...[1, -1].map(s => RB(.0045, .046, .052, .0018, s * .0262, .1475, -.004)), RB(.057, .0045, .052, .002, 0, .1735, -.004), RB(.052, .008, .052, .002, 0, .1265, -.004), RB(.020, .010, .034, .003, 0, .125, .040), VC(.0075, .010, -.0315, .134, .004, 20, HP), VC(.0050, .008, 0, .1785, .004, 18), RB(.010, .020, .008, .002, 0, .106, .418), ...[1, -1].map(s => RB(.0028, .018, .010, .001, s * .0085, .110, .418))]), GM.black);
    const g3 = add('glass', new T.PlaneGeometry(.048, .043), GM.glass); g3.position.set(0, .1505, -.006); const d3 = add('dot', J([new T.CircleGeometry(.00042, 10), new T.RingGeometry(.0030, .00335, 40), ...[[0, -1], [1, 0], [-1, 0]].map(([x, y]) => new T.PlaneGeometry(x ? .0016 : .00032, y ? .0040 : .00032).translate(x * .0042, y * .0052, 0))]), GM.red); d3.position.set(0, Y, -.0065); d3.rotation.y = Math.PI;
    add('trig', TG(.042), GM.bolt);
    add('dark', J([BX(.002, .018, .068, -.0196, .067, .052), ...[0, 1, 2, 3, 4].flatMap(i => [RB(.0472, .0095, .030, .003, 0, .058, .206 + i * .048)]), ...[0, 1, 2].map(i => BX(.0242, .0045, .012, 0, .066, .616 + i * .016)), CY(.0054, .002, 0, .066, .6645, 14)]), GM.hole);
    add('pins', J([...[[-.066, .044], [.000, .034], [.158, .030]].map(([z, y]) => VC(.0034, .0360, 0, y, z, 14, HP)), VC(.0060, .040, 0, .038, -.022, 16, HP), RB(.004, .006, .024, .0015, .0200, .040, -.012, .35), RB(.004, .010, .016, .002, -.0190, .024, .070), ...[.19, .425].flatMap(z => [1, -1].map(s => VC(.0026, .004, s * .0215, .050, z, 8, HP)))]), GM.bolt);
    if (!low) add('light', J([RB(.012, .020, .036, .003, -.028, .056, .418), CY(.0125, .050, -.039, .056, .420, 20), CY(.0152, .020, -.039, .056, .452, 20)]), GM.black);
    p.muzzle = new V3(0, .066, .668); p.eject = new V3(-.021, .068, .055); p.sight = new V3(0, .152, -.006); p.lh = new V3(.004, .020, .270); p.trg = new V3(0, -.002, .046);
  } else if (kind === 'knife') {
    // PENÇE: işaret parmağının geçtiği halkanın çevresinde dönen kısa bıçak (özgün tasarım)
    GM.blade ??= gearMat(0x9ba1a6, .24, .95); const s = p.spin = new T.Group(), y0 = .045, put = (n, geo, m) => { const o = new T.Mesh(geo.translate(0, -y0, 0), m); o.name = n; s.add(o); return p[n] = o; }; s.position.y = y0; g.add(s);
    const sh = new T.Shape(); sh.moveTo(-.013, .058); sh.lineTo(.015, .058); sh.quadraticCurveTo(.027, .125, .010, .208); sh.lineTo(-.006, .176); sh.quadraticCurveTo(-.014, .12, -.013, .058); const bl = new T.ExtrudeGeometry(sh, { depth: .0026, bevelEnabled: true, bevelThickness: .0011, bevelSize: .0016, bevelSegments: 1, curveSegments: 10 }); bl.translate(0, 0, -.0013).rotateY(-Math.PI / 2);
    put('blade', J([bl, RB(.0072, .012, .034, .002, 0, .06, .001)]), GM.blade); put('ring', new T.TorusGeometry(.0165, .0046, 8, 22).rotateY(Math.PI / 2).translate(0, .042, .004), GM.steel);
    put('grip', J([RB(.017, .102, .026, .007, 0, -.026, -.006, .12), ...Array.from({ length: 5 }, (_, i) => RB(.0178, .004, .0266, .0015, 0, .012 - i * .017, -.002 - i * .002, .12))]), GM.fde); put('pin', J([-.05, -.005].map(y => new T.CylinderGeometry(.0032, .0032, .0205, 8).rotateZ(Math.PI / 2).translate(0, y, -.005))), GM.steel);
    p.muzzle = new V3(0, .06, .05); p.eject = new V3(); p.sight = new V3(); p.lh = new V3(0, 0, .05);
  } else {
    // BORA-12: kısa pompalı (özgün tasarım)
    add('body', J([RB(.036, .06, .2, .008, 0, .055, .05), RB(.006, .03, .006, .001, 0, -.0, .078), RB(.006, .005, .06, .001, 0, -.018, .05)]), GM.steel);
    add('grip', J([RB(.03, .11, .044, .012, 0, -.045, -.014, .28), RB(.03, .05, .2, .01, 0, .036, -.14, .1), RB(.034, .125, .03, .01, 0, .012, -.246)]), GM.poly);
    add('barrel', J([CY(.0118, .37, 0, .076, .325, 16), CY(.0125, .3, 0, .043, .29, 16), RB(.02, .05, .014, .003, 0, .058, .43), RB(.004, .012, .006, .001, 0, .092, .5)]), GM.steel);
    add('hand', J([RB(.046, .044, .145, .013, 0, .043, .29), ...Array.from({ length: 7 }, (_, i) => RB(.0485, .046, .007, .005, 0, .043, .235 + i * .018))]), GM.fde);
    add('slide', RB(.004, .022, .06, .001, -.0175, .066, .06), GM.steel); p.slideAx = 'z'; p.slideD = -.055; p.slide0 = 0;
    add('sight', J([RB(.026, .008, .014, .002, 0, .09, .0), RB(.007, .012, .012, .001, .0095, .097, 0), RB(.007, .012, .012, .001, -.0095, .097, 0)]), GM.poly); const bd = add('dot', new T.SphereGeometry(.0024, 8, 6), GM.red); bd.position.set(0, .0995, .5);
    add('shells', J(Array.from({ length: 4 }, (_, i) => { const c = new T.CylinderGeometry(.0098, .0098, .058, 10); c.translate(.026, .055, .005 + i * .024); return c; })), gearMat(0x5a0f0c, .5, 0));
    if (!low) add('light', J([CY(.0135, .07, -.03, .062, .4), RB(.012, .02, .03, .003, -.018, .06, .4)]), GM.poly);
    add('trig', TG(.044), GM.bolt);
    add('dark', J([BX(.002, .024, .072, -.0176, .066, .06), BX(.02, .002, .075, 0, .0245, .062), ...[0, 1, 2, 3, 4, 5].map(i => BX(.0308, .0022, .027, 0, -.026 - i * .0105, -.0165 - i * .003, .28)), CY(.0092, .002, 0, .076, .5095, 18), ...[0, 1, 2, 3, 4].map(i => BX(.005, .0035, .009, 0, .0895, .23 + i * .045))]), GM.hole);
    add('trim', J([RB(.0064, .005, .375, .0015, 0, .0905, .315), ...Array.from({ length: 9 }, (_, i) => BX(.0045, .006, .004, 0, .0865, .15 + i * .0415)), CY(.0152, .014, 0, .043, .437, 24), CY(.0135, .012, 0, .076, .498, 24), RB(.02, .007, .13, .002, 0, .0865, .06), ...Array.from({ length: 10 }, (_, i) => BX(.0205, .003, .0062, 0, .0905, .004 + i * .0122)), RB(.004, .028, .1, .001, .0195, .055, .04), RB(.016, .014, .018, .004, 0, .062, -.055), VC(.0045, .043, 0, .02, -.2, 12, HP)]), GM.black);
    add('pins', J([...[[.012, .034], [.09, .034]].map(([z, y]) => VC(.0033, .0374, 0, y, z, 14, HP)), VC(.0045, .03, 0, .0, .064, 12, HP), CY(.0052, .008, 0, .043, .448, 14), ...[0, 1, 2, 3].map(i => CY(.0102, .009, .026, .0, 0, 14).rotateX(HP).translate(0, .034, .005 + i * .024))]), GM.brass);
    add('pad', J([RB(.0355, .13, .014, .006, 0, .012, -.266), ...[0, 1, 2, 3, 4].map(i => BX(.036, .0025, .0142, 0, -.03 + i * .021, -.2662)), RB(.0315, .012, .11, .005, 0, .064, -.165)]), GM.rub);
    p.muzzle = new V3(0, .076, .52); p.trg = new V3(0, -.002, .048); p.eject = new V3(-.02, .068, .06); p.sight = new V3(0, .0995, 0); p.lh = new V3(.004, .02, .29);
  }
  if (raw) { tg(GM.poly, 0x2f3133, 4); tg(GM.brass, 0x8a6a2c, 7); tg(GM.steel, 0x54565a, 7); tg(GM.fde, 0x35352f, 4); if (GM.blade) tg(GM.blade, 0x9ba1a6, 7); if (GM.black) { tg(GM.black, 0x26282b, 4); tg(GM.gunm, 0x4a4e53, 7); tg(GM.olive, 0x3c3d34, 4); tg(GM.bolt, 0x90959a, 7); tg(GM.hole, 0x070809, 4); tg(GM.coat, 0x24406e, 7); tg(GM.rub, 0x212325, 4); tg(GM.wood, 0x351405, 4); tg(GM.mavi, 0x2b2e33, 7); } if (p.shells) tg(p.shells.material, 0x5a0f0c, 4); }
  g.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = low; } }); return raw ? g : Dur.giydir(g, kind, du);

}

// ---- insan
let H, CLIPS = {}, RESTGEO = {};
const zoneOf = n => /head|neck/.test(n) ? 0 : /hand|f_|thumb/.test(n) ? 2 : /foot|toe/.test(n) ? 4 : /shin|thigh|hips/.test(n) ? 3 : 1;
export async function loadPeople() {
  const [h, p] = await Promise.all([model('human'), model('pistol')]); pistolSrc = p.scene;
  pistolSrc.traverse(o => { if (o.isMesh) { const m = o.material; if (!m.userData.p) { m.userData.p = 1; m.envMapIntensity = .7; probeLit(m); } } });
  H = h.scene; H.updateMatrixWorld(true); const inflate = [.004, .014, .0035, .017, .011];
  H.traverse(o => { if (!o.isSkinnedMesh) return; const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, n = P.count, zone = new Float32Array(n), avg = {};
    for (let i = 0; i < n; i++) { let b = 0, w = -1; for (let k = 0; k < 4; k++) { const v = SW.getComponent(i, k); if (v > w) { w = v; b = SI.getComponent(i, k); } } zone[i] = zoneOf(o.skeleton.bones[b].name); const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 2e3)).join(); (avg[k] ??= new V3()).add(new V3().fromBufferAttribute(N, i)); }
    // aynı noktadaki köşeleri birleştir -> komşuluk -> yumuşat -> şişir -> normal hesapla
    const id = new Int32Array(n), key = {}, W = []; for (let i = 0; i < n; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 2e3)).join(); let j = key[k]; if (j === undefined) { j = key[k] = W.length; W.push({ p: new V3().fromBufferAttribute(P, i), r: new V3().fromBufferAttribute(P, i), z: zone[i], nb: new Set(), f: 0, n: new V3() }); } id[i] = j; }
    const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) for (let k = 0; k < 3; k++) { const A = id[ix[i + k]], B = id[ix[i + (k + 1) % 3]]; if (A !== B) { W[A].nb.add(B); W[B].nb.add(A); } }
    { const E = new Map(); for (let i = 0; i < ix.length; i += 3) for (let k = 0; k < 3; k++) { const A = id[ix[i + k]], B = id[ix[i + (k + 1) % 3]], q = A < B ? A * 1e5 + B : B * 1e5 + A; E.set(q, (E.get(q) || 0) + 1); } for (const [q, c] of E) if (c === 1) { W[q / 1e5 | 0].pin = W[q % 1e5].pin = 1; } for (const w of W) if (!w.pin) for (const q of w.nb) if (W[q].pin === 1) w.pin = 2; }
    for (let it = 0; it < 10; it++) { const k = it % 2 ? -.34 : .55, d = W.map(w => { const s = new V3(); if (w.nb.size) { for (const q of w.nb) s.add(W[q].p); s.divideScalar(w.nb.size).sub(w.p); } return s; }); W.forEach((w, i) => { if (w.z !== 0 && w.pin !== 1) w.p.addScaledVector(d[i], k * (w.pin ? .35 : 1) * (w.z === 2 ? .8 : 1)); }); }
    for (const w of W) { const y = w.r.y; let f = inflate[w.z]; if (w.z === 3) f = y < .16 ? .012 : y < .3 ? .021 : y < .5 ? .016 : .013; if (w.z === 1 && y < 1.12) f += .01; w.f = f; }
    for (let it = 0; it < 4; it++) { const f = W.map(w => { let s = w.f, c = 1; for (const q of w.nb) { s += W[q].f; c++; } return s / c; }); W.forEach((w, i) => { if (w.z !== 0) w.f = f[i]; }); }
    const nrm = () => { for (const w of W) w.n.set(0, 0, 0); const e1 = new V3(), e2 = new V3(); for (let i = 0; i < ix.length; i += 3) { const A = W[id[ix[i]]], B = W[id[ix[i + 1]]], C = W[id[ix[i + 2]]]; e1.subVectors(B.p, A.p); e2.subVectors(C.p, A.p); e1.cross(e2); A.n.add(e1); B.n.add(e1); C.n.add(e1); } for (const w of W) w.n.normalize(); }; nrm();
    for (const w of W) { const p = w.r, v = w.z === 1 || w.z === 3 ? .75 + .5 * (Math.sin(p.x * 41 + p.y * 63) * Math.sin(p.y * 47 + p.z * 51) * .5 + .5) : 1; w.p.addScaledVector(w.n, w.f * v); } nrm();
    const r = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const w = W[id[i]]; r.set([w.r.x, w.r.y, w.r.z], i * 3); P.setXYZ(i, w.p.x, w.p.y, w.p.z); if (w.z !== 0) N.setXYZ(i, w.n.x, w.n.y, w.n.z); }
    g.setAttribute('zone', new T.BufferAttribute(zone, 1)); g.setAttribute('rest', new T.BufferAttribute(r, 3)); o.frustumCulled = false; RESTGEO[o.name] = g; });
  { const S = []; H.traverse(o => { if (o.isSkinnedMesh) S.push(o); }); const keep = ['position', 'normal', 'skinIndex', 'skinWeight', 'zone', 'rest']; for (const s of S) for (const k in s.geometry.attributes) if (!keep.includes(k)) s.geometry.deleteAttribute(k); const same = S.every(s => s.skeleton.bones.length === S[0].skeleton.bones.length && s.skeleton.bones.every((b, i) => b === S[0].skeleton.bones[i])), g = same && S.length > 1 && mergeGeometries(S.map(s => s.geometry)); if (g) { S[0].geometry = g; for (const s of S.slice(1)) s.parent.remove(s); } }
  for (const c of h.animations)
 { CLIPS[c.name] = c; }
  const up = /spine|shoulder|arm|hand|f_|thumb|neck|head/; const split = (c, f, n) => new T.AnimationClip(n, c.duration, c.tracks.filter(t => up.test(t.name) === f));
  for (const n of Object.keys(CLIPS)) { const c = CLIPS[n]; c.tracks = c.tracks.filter(t => !(/^root\./.test(t.name) && !/_RM/.test(n)) && !/\.scale$/.test(t.name)); CLIPS[n + '_U'] = split(c, true, n + '_U'); CLIPS[n + '_L'] = split(c, false, n + '_L'); }
  { let c; H.traverse(o => { if (o.isSkinnedMesh) c ??= o; }); GOV.g = c.geometry; GOV.k = c; const G = GOV.L = Gv.govdeler(c.geometry, c.skeleton, n => bone(H, n), g => glove(H, c, g, 8), (g, k) => uzakAg(g, k)); G[1].userData.tam = G[2].userData.tam = G[0]; H._bn = undefined; }
  preKit(); return CLIPS;
}
export { CLIPS };
// kemik adıyla arama bütün iskeleti dolaşır: kişi başına bir kez bulunur, saklanır
export const bone = (o, n) => { const c = o._bn ??= {}; return n in c ? c[n] : (c[n] = o.getObjectByName('DEF-' + n)); };

const LOOKS = [
  { jacket: 0x2e3238, pants: 0x5e5342, mask: 0x222325, vest: 0x41443b, head: 'beanie', pads: 1 },
  { jacket: 0x6d5a40, pants: 0x2f343c, mask: 0x332e27, vest: 0, head: 'hood', pack: 1 },
  { jacket: 0x823529, pants: 0x34383e, mask: 0x222325, vest: 0x494b41, plaid: 1, head: 'cap' },
  { jacket: 0x505a34, pants: 0x4a4a33, mask: 0x31332e, vest: 0x504e40, camo: 1, head: 'helmet', pads: 1, gog: 1 },
  { jacket: 0x2f4766, pants: 0x3d372f, mask: 0x1f2022, vest: 0, head: 'none', scarf: 0x6d6350 },
  { jacket: 0x2b303a, pants: 0x2d323b, mask: 0x1b1d20, vest: 0x24282d, head: 'helmet', hc: 0x25292e, pads: 1, police: 1, ear: 1, glove: 0x242628, boot: 0x232221 }, // ekip
  { jacket: 0x8d959b, pants: 0x4a4238, mask: 0x8f6a56, vest: 0, head: 'hair', bare: 1, glove: 0x8f6a56, boot: 0x2c231c }]; // rehine
// 7 ve sonrası: online ekipler
const EKLER = LOOKS.length; for (const e of EKIP) LOOKS.push({ ...e, ek: 1, jacket: e.j, pants: e.p, camo: e.d, mask: 0x1c1d1f, vest: 1, glove: 0x26272a, boot: e.bas === 2 || e.h > 0x707070 ? 0x5a4a34 : 0x25221f, pads: 1 });
export const ekipLook = t => EKLER + ekipNo(t) - 1;
// ilk şahıs kolları ve bacakları ekibin kumaşını giyer; ekip yoksa kendi kıyafeti
export const giydir = (o, t) => { const m = o?.userData.giysi; if (!m) return; const u = m.userData.u, v = clothU(t ? { ...LOOKS[ekipLook(t)], vest: 0 } : KOL); for (const k in u) u[k].value = v[k].value; };
const GOV = {}; /* gövdenin üç sıklıktaki ağı; hepsi ortak */
const matC = [], kitC = []; let polM;
const polTex = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 80; const x = c.getContext('2d'); x.fillStyle = '#15181c'; x.fillRect(0, 0, 256, 80); x.fillStyle = '#cfd2cf'; x.font = '700 66px "Barlow Condensed",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLİS', 128, 44); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const attach = (o, bn, mesh) => { mesh.castShadow = false; mesh.frustumCulled = false; const b = bone(o, bn); o.updateMatrixWorld(true); o.add(mesh); mesh.updateMatrixWorld(true); b.attach(mesh); return mesh; };
const SP = (r, a, b, ...q) => new T.SphereGeometry(r, a, b, ...q);
function kitParts(L, o) {
  const K = [], add = (b, c, t, ...g) => { for (const x of g) K.push([b, x, c, t]); }, ny = 0x33322d, po = 0x2b2c2e; if (L.ek) return ekipKit(L, o, K, add, ny, po);
  if (L.vest) {
    const pl = new T.CylinderGeometry(.186, .178, .33, 28, 6, true); pl.scale(1, 1, .84); pl.translate(0, 1.255, .012); add('spine003', L.vest, 1, pl, RB(.262, .285, .032, .014, 0, 1.268, .166), RB(.272, .31, .032, .014, 0, 1.27, -.147)); add('spine003', L.vest, 0, RB(.05, .16, .035, .012, .105, 1.44, .03, 0, 0, .1), RB(.05, .16, .035, .012, -.105, 1.44, .03, 0, 0, -.1));
    // şarjör cepleri: kapak, tutma şeridi, içinden görünen şarjör
    for (const x of [-.084, 0, .084]) { add('spine003', L.vest, 0, RB(.072, .115, .034, .009, x, 1.172, .196), RB(.014, .135, .004, .001, x, 1.18, .2145)); add('spine003', po, 4, RB(.056, .04, .022, .004, x, 1.243, .194)); }
    add('spine003', L.vest, 0, RB(.105, .062, .022, .008, .055, 1.342, .188), RB(.07, .1, .05, .012, .190, 1.17, .04, 0, 1.3), RB(.07, .12, .055, .014, -.190, 1.18, .03, 0, -1.3)); add('spine003', po, 4, RB(.036, .085, .028, .006, -.108, 1.372, .188), CY(.0035, .13, 0, 0, 0, 6).rotateX(Math.PI / 2).translate(-.119, 1.475, .186)); add('spine003', 0x24221e, 0, new T.TorusGeometry(.055, .0035, 5, 16, 2.6).rotateZ(.3).translate(-.075, 1.395, .19));
  }
  const belt = new T.CylinderGeometry(.166, .17, .05, 28, 1, true); belt.scale(1.02, 1, .82).translate(0, 1.0, .004); belt.computeVertexNormals(); add('hips', ny, 0, belt, RB(.05, .1, .075, .012, .172, .965, .02), RB(.075, .085, .045, .012, .1, .975, -.13), RB(.075, .085, .045, .012, -.09, .975, -.13), RB(.04, .15, .07, .012, -.185, .93, .02, .06)); add('hips', po, 4, RB(.05, .036, .014, .004, 0, 1.0, .146), RB(.024, .09, .05, .008, -.2, .955, .02, .06));
  if (L.pads) for (const S of ['L', 'R']) { const w = bone(o, 'shin' + S).getWorldPosition(new V3()), k = SP(.066, 16, 10, 0, Math.PI, .5, 2.1); k.scale(1, 1.25, .8); add('shin' + S, po, 4, k.translate(w.x, w.y - .012, w.z + .028)); add('shin' + S, ny, 0, RB(.125, .016, .012, .004, w.x, w.y + .035, w.z - .05), RB(.125, .016, .012, .004, w.x, w.y - .055, w.z - .055)); }
  if (L.pack) { add('spine003', 0x4a463b, 0, RB(.27, .38, .13, .045, 0, 1.24, -.2), RB(.2, .17, .06, .025, 0, 1.16, -.28), RB(.24, .1, .1, .03, 0, 1.41, -.2)); add('spine003', ny, 0, RB(.035, .3, .02, .008, .1, 1.33, .135, -.12), RB(.035, .3, .02, .008, -.1, 1.33, .135, -.12), RB(.17, .02, .012, .004, 0, 1.33, .15), RB(.02, .36, .008, .002, .07, 1.24, -.268), RB(.02, .36, .008, .002, -.07, 1.24, -.268)); }
  if (L.scarf) add('neck', L.scarf, 5, new T.TorusGeometry(.082, .030, 10, 26).rotateX(Math.PI / 2 - .12).scale(1, .95, 1.08).translate(0, 1.512, .0), new T.TorusGeometry(.090, .026, 10, 26).rotateX(Math.PI / 2 + .1).scale(1, .9, 1.08).translate(0, 1.478, .004));
  const hd = 'head';
  if (L.head === 'beanie') add(hd, 0x2f3134, 2, SP(.122, 28, 14, 0, 6.3, 0, 1.42).scale(.86, 1.05, 1.04).translate(0, 1.722, .018), new T.TorusGeometry(.107, .013, 8, 32).rotateX(Math.PI / 2 + .08).scale(.93, 1.5, 1.12).translate(0, 1.742, .02));
  if (L.head === 'hair') add(hd, 0x1c1511, 6, SP(.1215, 30, 16, 0, 6.3, 0, 1.42).scale(.83, 1.0, 1.02).rotateX(-.30).translate(0, 1.730, .010));
  if (L.head === 'helmet') {
    const c = L.hc ?? 0x4d4e42; add(hd, c, 3, SP(.137, 30, 16, 0, 6.3, 0, 1.62).scale(.92, .98, 1.08).translate(0, 1.725, .012), new T.TorusGeometry(.136, .0042, 6, 40).rotateX(Math.PI / 2).scale(.92, 1, 1.08).translate(0, 1.7185, .012)); add(hd, po, 4, RB(.04, .034, .02, .005, 0, 1.79, .142, -.35), RB(.02, .03, .11, .005, .128, 1.725, .01), RB(.02, .03, .11, .005, -.128, 1.725, .01)); add(hd, ny, 0, RB(.007, .105, .016, .003, .094, 1.652, .030, .30, 0, -.16), RB(.007, .105, .016, .003, -.094, 1.652, .030, .30, 0, .16), RB(.007, .10, .014, .003, .094, 1.655, -.030, -.36, 0, -.16), RB(.007, .10, .014, .003, -.094, 1.655, -.030, -.36, 0, .16));
    if (L.ear) for (const s of [1, -1]) add(hd, po, 4, CY(.034, .034, 0, 0, 0, 16).rotateY(Math.PI / 2).scale(1, 1.2, .95).translate(s * .100, 1.672, .008)), add(hd, po, 4, CY(.004, .075, s * .098, 1.645, .06, 6));
    if (L.gog) { add(hd, ny, 0, new T.TorusGeometry(.139, .009, 6, 34).rotateX(Math.PI / 2 - .16).scale(.93, 1.3, 1.09).translate(0, 1.762, .012)); add(hd, po, 4, RB(.135, .055, .03, .012, 0, 1.782, .142, -.32)); add(hd, 0x101418, 4, RB(.118, .038, .012, .006, 0, 1.785, .156, -.32)); }
  }
  if (L.head === 'cap') add(hd, 0x35373a, 5, SP(.118, 26, 12, 0, 6.3, 0, 1.5).scale(.87, .95, 1.04).translate(0, 1.728, .016), new T.CylinderGeometry(.085, .085, .006, 24, 1, false, -1.4, 2.8).scale(1, 1, 1.15).rotateX(.16).translate(0, 1.742, .1), SP(.007, 8, 6).translate(0, 1.841, .016));
  if (L.head === 'hood') { add(hd, L.jacket, 5, SP(.134, 34, 20, Math.PI / 2 + .60, Math.PI * 2 - 1.20, 0, 2.35).scale(.90, 1.10, 1.12).translate(0, 1.692, .004)); add('neck', L.jacket, 5, new T.TorusGeometry(.105, .04, 10, 26).rotateX(Math.PI / 2 - .3).scale(1.05, .8, .95).translate(0, 1.5, -.012)); }
  return K;
}
// online ekiplerin teçhizatı: plaka taşıyıcı yelek, telsiz, küçük sırt çantası, dizlik, dirseklik ve dört başlıktan biri. Renkler ağda değil malzemededir, yirmi ekip dört ağı paylaşır
function ekipKit(L, o, K, add, ny, po) {
  const V = 8, S3 = 'spine003', pl = new T.CylinderGeometry(.186, .178, .33, 28, 6, true).scale(1, 1, .84).translate(0, 1.255, .012);
  add(S3, 0, V + 1, pl, RB(.262, .285, .034, .014, 0, 1.268, .167), RB(.272, .31, .034, .014, 0, 1.27, -.148)); add(S3, 0, V, RB(.054, .17, .036, .012, .105, 1.44, .03, 0, 0, .1), RB(.054, .17, .036, .012, -.105, 1.44, .03, 0, 0, -.1), RB(.06, .02, .11, .008, .112, 1.505, .0), RB(.06, .02, .11, .008, -.112, 1.505, .0));
  for (const x of [-.084, 0, .084]) { add(S3, 0, V, RB(.072, .115, .036, .009, x, 1.172, .197), RB(.03, .05, .006, .002, x, 1.216, .2165)); add(S3, po, 4, RB(.056, .046, .022, .004, x, 1.246, .195)); add(S3, 0x15161a, 4, RB(.05, .008, .026, .002, x, 1.27, .195)); }
  add(S3, 0, V, RB(.115, .062, .024, .008, .055, 1.345, .189), RB(.07, .1, .05, .012, .190, 1.17, .04, 0, 1.3), RB(.07, .12, .055, .014, -.190, 1.18, .03, 0, -1.3), RB(.06, .07, .05, .012, .182, 1.27, -.06, 0, 1.9));
  add(S3, po, 4, RB(.038, .1, .032, .006, -.108, 1.375, .189), CY(.0032, .2, 0, 0, 0, 6).rotateX(Math.PI / 2).translate(-.12, 1.51, .185), RB(.02, .05, .02, .005, .112, 1.40, .183), CY(.009, .03, 0, 0, 0, 8).rotateX(Math.PI / 2).translate(-.098, 1.435, .189)); add(S3, 0x24221e, 0, new T.TorusGeometry(.055, .0035, 5, 16, 2.6).rotateZ(.3).translate(-.075, 1.395, .192));
  add(S3, 0x8a1510, 0, RB(.018, .07, .016, .004, .142, 1.33, .165, 0, .5)); // turnike
  // sırt çantası ve bandaj renginde sırt şeridi: arkadan bakan da ekibi tanır
  add(S3, 0, V, RB(.23, .27, .085, .03, 0, 1.215, -.2), RB(.17, .13, .045, .02, 0, 1.145, -.255), RB(.012, .28, .09, .003, .078, 1.215, -.203), RB(.012, .28, .09, .003, -.078, 1.215, -.203)); add(S3, 0, 24, RB(.235, .066, .012, .004, 0, 1.392, -.171));
  const belt = new T.CylinderGeometry(.168, .172, .055, 28, 1, true).scale(1.02, 1, .82).translate(0, 1.0, .004); belt.computeVertexNormals(); add('hips', 0, V, belt, RB(.05, .11, .075, .012, .174, .965, .02), RB(.08, .09, .05, .014, .1, .975, -.135), RB(.08, .09, .05, .014, -.09, .975, -.135), RB(.05, .08, .06, .012, .135, .97, .11, 0, .8)); add('hips', po, 4, RB(.05, .036, .014, .004, 0, 1.0, .148)); add('thighR', 0, V, RB(.045, .15, .08, .014, -.187, .87, .015, .06), RB(.012, .03, .15, .004, -.176, .9, .01), RB(.012, .03, .15, .004, -.176, .83, .01));
  for (const s of ['L', 'R']) { const w = bone(o, 'shin' + s).getWorldPosition(new V3()), k = SP(.066, 16, 10, 0, Math.PI, .5, 2.1).scale(1, 1.25, .8); add('shin' + s, po, 4, k.translate(w.x, w.y - .012, w.z + .028)); add('shin' + s, ny, 0, RB(.125, .016, .012, .004, w.x, w.y + .035, w.z - .05), RB(.125, .016, .012, .004, w.x, w.y - .055, w.z - .055)); }
  // başlıklar
  const hd = 'head', H1 = 16, tl = (r, w, y, z = .012, rx = 0) => new T.TorusGeometry(r, w, 6, 38).rotateX(Math.PI / 2 + rx).scale(.92, 1, 1.08).translate(0, y, z), kay = () => add(hd, ny, 0, ...[1, -1].flatMap(s => [RB(.007, .105, .016, .003, s * .094, 1.652, .030, .30, 0, s * -.16), RB(.007, .10, .014, .003, s * .094, 1.655, -.030, -.36, 0, s * -.16)]), RB(.05, .014, .02, .005, 0, 1.592, .066)), kulak = () => { for (const s of [1, -1]) add(hd, po, 4, new T.CylinderGeometry(.036, .032, .036, 16).rotateZ(-s * Math.PI / 2).scale(1, 1.2, .95).translate(s * .103, 1.672, .008)); add(hd, 0x15161a, 4, CY(.0036, .075, .096, 1.640, .07, 6), RB(.014, .012, .018, .004, .062, 1.625, .112, 0, -.6)); };
  // rüzgâr gözlüğü: gözün önünde koyu, kavisli cam
  const cam = () => { const g = new T.CylinderGeometry(.099, .096, .037, 20, 1, true, -.86, 1.72).scale(.93, 1, 1.16).translate(0, 1.692, .006), k = new T.TorusGeometry(.099, .0035, 5, 22, 1.72).rotateZ(Math.PI / 2 - .86).rotateX(Math.PI / 2).scale(.93, 1, 1.16).translate(0, 1.711, .006); add(hd, 0x0b0e12, 7, g); add(hd, 0x17181a, 4, k); };
  if (L.bas === 0) { add(hd, 0, H1 + 3, SP(.137, 30, 14, 0, 6.3, 0, 1.36).scale(.93, .99, 1.09).translate(0, 1.728, .010), SP(.1372, 20, 8, Math.PI + .5, Math.PI - 1, 1.2, .56).scale(.93, .99, 1.09).translate(0, 1.728, .010)); add(hd, 0x1c1d1f, 4, tl(.1335, .0036, 1.7575), RB(.044, .05, .02, .006, 0, 1.812, .128, -.62), RB(.03, .02, .03, .006, 0, 1.835, .135, -.5), RB(.014, .024, .13, .005, .1285, 1.742, .008), RB(.014, .024, .13, .005, -.1285, 1.742, .008), RB(.07, .05, .024, .008, 0, 1.765, -.138, .25)); add(hd, 0, 24, tl(.1335, .0075, 1.774, .010)); kulak(); kay(); cam(); }
  else if (L.bas === 1) { add(hd, 0, H1 + 5, SP(.1385, 30, 16, 0, 6.3, 0, 1.62).scale(.93, .99, 1.09).translate(0, 1.725, .012)); add(hd, 0, H1 + 3, tl(.1375, .0045, 1.7185)); add(hd, 0, 24, tl(.1420, .0085, 1.742, .012)); add(hd, po, 4, RB(.135, .055, .03, .012, 0, 1.795, .135, -.42), RB(.022, .022, .02, .004, 0, 1.832, .118, -.6)); add(hd, 0x0f1418, 7, RB(.118, .038, .012, .006, 0, 1.798, .149, -.42)); kay(); }
  else if (L.bas === 2) { add(hd, 0, H1 + 5, SP(.121, 26, 12, 0, 6.3, 0, 1.5).scale(.88, .86, 1.04).translate(0, 1.742, .014)); const br = new T.CylinderGeometry(.112, .176, .022, 34, 2, true); { const p = br.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), r = Math.hypot(p.getX(i), p.getZ(i)); if (r > .13) p.setY(i, p.getY(i) + Math.sin(a * 2 + 1.6) * .010); } } br.scale(.92, 1, 1.05).computeVertexNormals(); add(hd, 0, H1 + 5, br.translate(0, 1.742, .016), br.clone().translate(0, .004, 0)); add(hd, 0, 24, tl(.119, .009, 1.764, .014)); add(hd, ny, 0, RB(.006, .12, .008, .002, .088, 1.655, .03, .26, 0, -.18), RB(.006, .12, .008, .002, -.088, 1.655, .03, .26, 0, .18)); cam(); }
  else { const b = SP(.128, 30, 14, 0, 6.3, 0, 1.72), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.max(0, y) / .128; p.setXYZ(i, x * .90 - .034 * k * (x < 0 ? 1.25 : .5), y * (x < 0 ? .52 : .72), z * 1.05); } b.computeVertexNormals(); add(hd, 0, H1, b.translate(0, 1.752, .010)); add(hd, 0x18191b, 5, tl(.1145, .0095, 1.7465, .014, .06)); add(hd, 0, 24, RB(.05, .02, .008, .003, .042, 1.772, .134, -.2, .3)); kulak(); cam(); }
  // dirseklik
  for (const s of ['L', 'R']) { const e = bone(o, 'forearm' + s).getWorldPosition(new V3()); add('forearm' + s, po, 4, SP(.05, 12, 8, 0, 6.3, 0, 1.3).scale(1.15, .75, .85).rotateX(-Math.PI / 2 - .2).translate(e.x + (e.x > 0 ? .012 : -.012), e.y, e.z - .018)); }
  return K;
}
// gaz maskesi: kafa kemiğine takılır, herkes görür
let mskG; function maskeGeo(o) {
  if (mskG) return mskG; const K = [], add = (c, t, ...g) => { for (const x of g) K.push(['', x, c, t]); }, L2 = s => new V3(s * .037, 1.6935, .1215);
  add(0x1b1d1c, 4, SP(.108, 26, 20, .1, Math.PI - .2, .72, 1.75).scale(.90, 1.10, 1.17).translate(0, 1.675, .012), SP(.05, 16, 12, 0, Math.PI, .4, 2.3).scale(.86, .95, 1.0).translate(0, 1.628, .098));
  for (const s of [1, -1]) { const e = L2(s), ry = s * .30; add(0x34383a, 7, new T.TorusGeometry(.0285, .0052, 8, 24).rotateY(ry).translate(e.x, e.y, e.z)); add(0x0d1316, 7, SP(.031, 16, 8, 0, 6.3, 0, 1.1).scale(1, .5, 1).rotateX(Math.PI / 2).rotateY(ry).translate(e.x, e.y, e.z - .008)); }
  // süzgeç kutusu ve soluk supabı
  const q = new V3(.92, -.42, 1).normalize(), kut = (r, l, d, c, t) => { const g = new T.CylinderGeometry(r, r, l, 22); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), q)); add(c, t, g.translate(.044 + q.x * d, 1.622 + q.y * d, .112 + q.z * d)); }; kut(.021, .03, .0, 0x232523, 4); kut(.040, .044, .032, 0x4a5138, 4); kut(.0415, .006, .018, 0x3a4030, 4); kut(.0415, .006, .046, 0x3a4030, 4); kut(.030, .004, .0555, 0x15171a, 4);
  add(0x2a2d2b, 4, CY(.021, .02, 0, 1.618, .150, 18), CY(.015, .012, 0, 1.618, .163, 14)); add(0x2a2b28, 0, RB(.006, .014, .15, .003, .099, 1.712, .0, -.05), RB(.006, .014, .15, .003, -.099, 1.712, .0, -.05), RB(.006, .014, .14, .003, .095, 1.655, .005, .1), RB(.006, .014, .14, .003, -.095, 1.655, .005, .1), RB(.2, .04, .006, .003, 0, 1.70, -.088));
  o.updateMatrixWorld(true); return mskG = kitGeo(K).applyMatrix4(bone(o, 'head').matrixWorld.clone().invert());
}
export const maskeTak = (o, v) => { const D = o.userData; if (!D.msk) { if (!v || !mskG) return; const m = D.msk = new T.Mesh(mskG, kitShared()); m.frustumCulled = false; m.castShadow = true; bone(o, 'head').add(m); } D.msk.visible = !!v; };
// tek kişilik gövde/teçhizat ağları ve malzemeleri: yükleme sırasında hepsi kurulur, dalga gelince beklenmez
const kitOf = (i, o, B) => kitC[LOOKS[i].ek ? EKLER + LOOKS[i].bas : i] ??= (() => { const g = birlestir(techizat(LOOKS[i], n => bone(o, n).getWorldPosition(new V3())), n => B.skeleton.bones.indexOf(bone(o, n))); return [g, uzakAg(g, .0175), (() => { const u = uzakAg(Object.assign(g.clone(), { userData: {} }), .040); u.userData.tam = g; return u; })()]; })(); let polG;
function preKit() { const o = SK.clone(H); let B; o.updateMatrixWorld(true); o.traverse(c => { if (c.isSkinnedMesh) B ??= c; }); maskeGeo(o); for (let i = 0; i < LOOKS.length; i++) { kitOf(i, o, B); if (i < EKLER) matC[i] ??= clothMat(LOOKS[i]); } for (const k of ['smg', 'shotgun', 'pistol', 'sniper', 'keles', 'piyade', 'knife']) lowGun(k); }
export function makePerson(look) {
  const i = look % LOOKS.length, L = LOOKS[i], o = SK.clone(H), D = o.userData; D.L = L; o.updateMatrixWorld(true); o.traverse(c => { if (c.isSkinnedMesh) D.body ??= c; }); const B = D.body; B.material = matC[i] ??= clothMat(L); B.castShadow = true; B.receiveShadow = false; B.frustumCulled = false;
  const kg = kitOf(i, o, B), k = D.kit = new T.SkinnedMesh(kg[0], kitMal(i)); k.castShadow = true; k.frustumCulled = false; k.name = 'kit'; B.parent.add(k); k.updateMatrixWorld(true); k.bind(B.skeleton, B.bindMatrix); katman(B, GOV.L, [YAK, UZ]); katman(k, kg, [YAK, UZ]);
  if (L.police) { polM ??= probeLit(new T.MeshStandardMaterial({ map: polTex(), roughness: .8 })); polG ??= [new T.PlaneGeometry(.21, .066).rotateY(Math.PI).translate(0, 1.37, -.1815), new T.PlaneGeometry(.088, .034).translate(.018, 1.316, .1855)]; attach(o, 'spine003', new T.Mesh(polG[0], polM)); attach(o, 'spine003', new T.Mesh(polG[1], polM)); }
  return o;
}
// yaralı malzemeleri havuzda durur: ilk vuruşta gölgelendirici hazırlanmaz, ölenlerinki sonrakine geçer
const WPL = [], mkWs = () => { const mk = () => Array.from({ length: 5 }, () => new T.Vector4(0, 0, 0, 0)), W = mk(), K = mk(), g3 = () => mk().slice(0, 3), Gr = g3(), Gk = g3(), Gd = Array.from({ length: 3 }, () => new T.Vector3()); return { W, K, Gr, Gk, Gd, c: clothMat(LOOKS[0], W, Gr, Gd), k: kitMat(K, Gk) }; }, takeW = L => { const w = WPL.pop() || mkWs(), u = w.c.userData.u, v = clothU(L); for (const k in u) u[k].value = v[k].value; { const u = w.k.userData.u, v = kitU(L); for (const k in u) u[k].value = v[k].value; } return w; };
// kişi sahneden kalkınca: iskelet dokusu silinir, yara malzemesi havuza döner; ortak ağ ve malzemelere dokunulmaz
export function personFree(o) { const D = o.userData; if (!D.body) return; D.body.skeleton.dispose(); if (D.wm) { const w = D.wm; D.wm = D.W = D.K = null; D.body.material = matC[LOOKS.indexOf(D.L)]; D.kit.material = kitMal(LOOKS.indexOf(D.L)); for (const v of [...w.W, ...w.K, ...w.Gr, ...w.Gk]) v.set(0, 0, 0, 0); D.gi = 0; WPL.push(w); } }
// duran beden: kemik matrisleri ve iskelet dokusu artık her karede hesaplanmaz
const nop = () => { };
export function personFreeze(o) { const s = o.userData.body.skeleton; o.updateMatrixWorld(true); s.update(); s.update = nop; o.updateMatrixWorld = nop; }
// yer altında bir kare çizilecek örnekler: her kıyafet, her silah, yedek yara malzemeleri
export function warmPeople(n = 10) {
  const a = [], ws = [], sk = (o, g, m) => { const D = o.userData, k = new T.SkinnedMesh(g, m); k.castShadow = true; k.frustumCulled = false; D.body.parent.add(k); k.bind(D.body.skeleton, D.body.bindMatrix); }; for (let i = 0; i < EKLER + 2; i++) { const o = makePerson(i); o.position.y = -60; if (!i) maskeTak(o, 1); a.push(o); }
  for (const k of ['smg', 'shotgun', 'pistol', 'sniper', 'keles', 'piyade', 'knife']) { const g = lowGun(k); g.position.y = -60; g.traverse(q => q.frustumCulled = false); a.push(g); } while (WPL.length < n) WPL.push(mkWs()); for (const w of WPL) { sk(a[0], a[0].userData.body.geometry, w.c); sk(a[0], a[0].userData.kit.geometry, w.k); }
  a.done = () => { for (const o of a) if (o.userData.body) personFree(o); }; return a;
}
// yara: dünyadaki noktayı bedenin durağan hâline çevirip kan izini oraya koyar; kemiği ve yerini geri verir
const WB = { bas: ['head'], govde: ['spine001', 'spine002', 'spine003', 'hips'], bacak: ['thighL', 'thighR', 'shinL', 'shinR'], kol: ['upper_armL', 'upper_armR', 'forearmL', 'forearmR'] };
// noktayı ağın gerçek yüzeyine oturtur: delik kumaşın, derinin ya da başlığın tam üstünde görünsün
const onSkin = (g, r, out, rest) => { g = tamAg(g); const P = g.attributes.position.array, N = g.attributes.normal.array; let b = -1, bd = .0144; for (let i = 0; i < P.length; i += 3) { const x = P[i] - r.x, y = P[i + 1] - r.y, q = P[i + 2] - r.z, d = x * x + y * y + q * q; if (d < bd) { bd = d; b = i; } } out.copy(r); if (b < 0) return; const n = (P[b] - r.x) * N[b] + (P[b + 1] - r.y) * N[b + 1] + (P[b + 2] - r.z) * N[b + 2]; out.set(r.x + N[b] * n, r.y + N[b + 1] * n, r.z + N[b + 2] * n); if (rest) { out.x += rest[b] - P[b]; out.y += rest[b + 1] - P[b + 1]; out.z += rest[b + 2] - P[b + 2]; } }, oS = new V3();
export function wound(o, p, z, size) {
  const D = o.userData, sk = D.body; if (!D.W) { const w = D.wm = takeW(D.L); D.W = w.W; D.K = w.K; D.Wt = [0, 0, 0, 0, 0]; D.wi = 0; sk.material = w.c; D.kit.material = w.k; }
  let b = null, bd = 1e9; const m = new V3(); for (const n of WB[z] || WB.govde) { const x = bone(o, n); if (!x) continue; x.getWorldPosition(m); const ch = x.children.find(c => c.isBone); if (ch) m.lerp(ch.getWorldPosition(new V3()), .5); const d = m.distanceTo(p); if (d < bd) { bd = d; b = x; } }
  const i = sk.skeleton.bones.indexOf(b); if (i < 0) return null; const l = b.worldToLocal(p.clone()), r = l.clone().applyMatrix4(sk.skeleton.boneInverses[i].clone().invert()).applyMatrix4(sk.bindMatrix.clone().invert()); const k = D.wi++ % 5; const s0 = Math.max(.024, size * .5); onSkin(sk.geometry, r, oS, sk.geometry.attributes.rest.array); D.W[k].set(oS.x, oS.y, oS.z, s0); onSkin(D.kit.geometry, r, oS); D.K[k].set(oS.x, oS.y, oS.z, s0); D.Wt[k] = size; return { b, l };
}
// parçalanma: R büyüklük, dep derinlik. Kafada kopan yer merminin girdiği yanın üstüdür; kalanı kemiğe bağlı kalır
const grQ = new T.Quaternion(), grM = new T.Matrix4(), grN = new V3();
export function gore(o, p, dir, z, R, dep) {
  const D = o.userData, sk = D.body, w = D.wm; if (!w) return; let b = null, bd = 1e9; const m = new V3(); for (const n of WB[z] || WB.govde) { const x = bone(o, n); if (!x) continue; x.getWorldPosition(m); const ch = x.children.find(c => c.isBone); if (ch) m.lerp(ch.getWorldPosition(grN), .5); const d = m.distanceTo(p); if (d < bd) { bd = d; b = x; } }
  const i = sk.skeleton.bones.indexOf(b); if (i < 0) return; grM.copy(sk.bindMatrix).invert().multiply(grI.copy(sk.skeleton.boneInverses[i]).invert()); const r = b.worldToLocal(p.clone()).applyMatrix4(grM), q = dir.clone().applyQuaternion(b.getWorldQuaternion(grQ).invert()).transformDirection(grM).normalize();
  if (z === 'bas') { const c = m.set(0, 1.712, .006), s = Math.random() < .5 ? -1 : 1; grN.copy(r).sub(c).normalize().multiplyScalar(.62); grN.y = Math.max(grN.y, 0) + .50; grN.x += s * (.35 + Math.random() * .35); grN.normalize(); r.copy(c).addScaledVector(grN, .112); q.multiplyScalar(.25).addScaledVector(grN, -1).normalize(); }
  const k = (D.gi || 0) % 3; D.gi = k + 1; onSkin(sk.geometry, r, oS, sk.geometry.attributes.rest.array); w.Gr[k].set(oS.x, oS.y, oS.z, R); w.Gd[k].copy(q).multiplyScalar(dep); onSkin(D.kit.geometry, r, oS); w.Gk[k].set(oS.x, oS.y, oS.z, R * (z === 'bas' ? 1.12 : .95));
}
const grI = new T.Matrix4();
export function woundGrow(o, dt) { const D = o.userData; if (D.W) for (let i = 0; i < 5; i++) if (D.Wt[i]) D.K[i].w = D.W[i].w += (D.Wt[i] - D.W[i].w) * (1 - Math.exp(-dt * .55)); }
// ilk şahıs eldiveni: modelin boğumlu parmakları yerine kemik boyunca akan düzgün parmaklar ve eklem korumaları
function glove(o, c, g, RD = 14) {
  const S = c.skeleton, id = n => S.bones.indexOf(bone(o, n)), bi = c.bindMatrix.clone().invert(), at = i => new V3().setFromMatrixPosition(S.boneInverses[i].clone().invert()).applyMatrix4(bi), SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, dom = v => { let b = 0, w = -1; for (let k = 0; k < 4; k++) if (SW.getComponent(v, k) > w) { w = SW.getComponent(v, k); b = SI.getComponent(v, k); } return b; };
  const F = [], del = new Set(); // boğum yerleri kapalı: parmak bükülünce içi görünmez
  for (const s of ['L', 'R']) for (const [n, r, a] of [['f_index', 1, 1], ['f_middle', 1.03, 1], ['f_ring', .98, 1], ['f_pinky', .86, 1], ['thumb', 1.2, 2]]) { const b = [1, 2, 3].map(i => id(`${n}0${i}${s}`)); if (b.some(i => i < 0)) continue; F.push({ b, r, a }); for (let i = a - 1; i < 3; i++) del.add(b[i]); }
  const ix = [], src = g.index.array; for (let i = 0; i < src.length; i += 3) { let q = 0; for (let k = 0; k < 3; k++) if (del.has(dom(src[i + k]))) q++; if (q < 2) ix.push(src[i], src[i + 1], src[i + 2]); }
  const P = [...g.attributes.position.array], N = [...g.attributes.normal.array], Z = [...g.attributes.zone.array], RS2 = [...g.attributes.rest.array], I = [], Wg = []; const n0 = P.length / 3; for (let v = 0; v < n0; v++) for (let k = 0; k < 4; k++) { I.push(SI.getComponent(v, k)); Wg.push(SW.getComponent(v, k)); }
  const Y = new V3(0, 1, 0), KH = RD < 14 ? 4 : 8, add = (pos, idx, w) => { const base = P.length / 3, G2 = new T.BufferGeometry(); G2.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G2.setIndex(idx); G2.computeVertexNormals(); P.push(...pos); RS2.push(...pos); N.push(...G2.attributes.normal.array); for (const q of w) { Z.push(2); I.push(q[0], q[1], 0, 0); Wg.push(1 - q[2], q[2], 0, 0); } for (const i of idx) ix.push(i + base); };
  for (const { b, r, a } of F) {
    const J3 = b.map(at), e = J3[2].clone().sub(J3[1]); J3.push(J3[2].clone().addScaledVector(e.clone().normalize(), Math.min(.026, e.length() * 1.02))); const L = [0, 1, 2].map(i => J3[i].distanceTo(J3[i + 1])), R = [.0112, .0103, .0094, .0084].map(x => x * r), rings = [];
    // halkalar: [merkez, yarıçap, kemik, sonraki kemik, ağırlık]
    for (let q = a - 1; q < 3; q++) for (let k = q === a - 1 ? -2 : 0; k < KH; k++) { const t = k / KH, p = J3[q].clone().lerp(J3[q + 1], t), w = t < .22 && q ? .5 - t / .44 : t > .78 && q < 2 ? (t - .78) / .44 : 0, nb = t < .22 && q ? b[q - 1] : b[Math.min(2, q + 1)], jt = Math.exp(-Math.pow((t - (t > .5 ? 1 : 0)) / .13, 2)) * .035 - Math.sin(Math.max(0, t) * Math.PI) * .03; rings.push([p, (R[q] + (R[q + 1] - R[q]) * Math.max(0, t)) * (1 + (q < 2 || t < .5 ? jt : 0)), b[q], nb, w, J3[q + 1].clone().sub(J3[q]).normalize()]); }
    { const f = rings[0], d = f[5]; for (const [s, k] of [[.45, .8], [.85, .4], [.95, .001]]) rings.unshift([f[0].clone().addScaledVector(d, -f[1] * s), f[1] * k, f[2], f[3], f[4], d]); }
    const td = J3[3].clone().sub(J3[2]).normalize(), rt = R[3], KU = RD < 14 ? 3 : 5; for (let k = 0; k <= KU; k++) { const h = k / KU * Math.PI / 2; rings.push([J3[3].clone().addScaledVector(td, Math.sin(h) * rt * .95), Math.max(.0002, Math.cos(h) * rt), b[2], b[2], 0, td]); }
    const pos = [], w = [], idx = [], sd = new V3(), up = new V3(); rings.forEach((q, i) => { const tg = q[5].clone(); if (rings[i - 1]) tg.add(rings[i - 1][5]); if (rings[i + 1]) tg.add(rings[i + 1][5]); tg.normalize(); sd.crossVectors(tg, Y).normalize(); up.crossVectors(sd, tg); for (let k = 0; k < RD; k++) { const h = k / RD * Math.PI * 2, c1 = Math.cos(h), s1 = Math.sin(h), x = q[0].clone().addScaledVector(sd, c1 * q[1]).addScaledVector(up, s1 * q[1] * (s1 < 0 ? .94 : .9)); pos.push(x.x, x.y, x.z); w.push([q[2], q[3], q[4]]); } if (i) for (let k = 0; k < RD; k++) { const A = (i - 1) * RD + k, B = (i - 1) * RD + (k + 1) % RD, C = i * RD + k, D = i * RD + (k + 1) % RD; idx.push(A, C, B, B, C, D); } });
    // yön: yüzler dışarı baksın
    { const v = i => new V3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), A = v(idx[0]), n = v(idx[1]).sub(A).cross(v(idx[2]).sub(A)); if (n.dot(A.clone().sub(rings[0][0])) < 0) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; } add(pos, idx, w);
    // eklem korumaları: ince, yuvarlak kabuklar
    for (const [q, t, l, h] of a === 1 ? [[0, .5, .62, .0026], [1, .5, .5, .0018]] : []) { const di = J3[q + 1].clone().sub(J3[q]).normalize(), s2 = new V3().crossVectors(di, Y).normalize(), u2 = new V3().crossVectors(s2, di), ce = J3[q].clone().lerp(J3[q + 1], t).addScaledVector(u2, R[q] * .80), bg = RB(R[q] * 1.35, .0044 + h, L[q] * l, .0024), gm = bg.index ? bg : mergeVertices(bg), pa = gm.attributes.position, ps = []; for (let i = 0; i < pa.count; i++) { const x = ce.clone().addScaledVector(s2, pa.getX(i)).addScaledVector(u2, pa.getY(i) - Math.abs(pa.getX(i)) ** 2 * 45).addScaledVector(di, pa.getZ(i)); ps.push(x.x, x.y, x.z); } const id2 = gm.index ? [...gm.index.array] : Array.from({ length: pa.count }, (_, i) => i); add(ps, id2, Array.from({ length: pa.count }, () => [b[q], b[q], 0])); }
  }
  const G3 = new T.BufferGeometry(); G3.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G3.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G3.setAttribute('zone', new T.Float32BufferAttribute(Z, 1)); G3.setAttribute('rest', new T.Float32BufferAttribute(RS2, 3)); G3.setAttribute('skinIndex', new T.Uint16BufferAttribute(I, 4)); G3.setAttribute('skinWeight', new T.Float32BufferAttribute(Wg, 4)); G3.setIndex(ix); return G3;
}
// ilk şahıs: yalnız kollar ya da yalnız bacaklar
const KOL = { jacket: 0x3a4049, pants: 0x3a414d, glove: 0x292a2c, boot: 0x2c2b2a };
export function makePart(part) {
  const o = SK.clone(H), m = o.userData.giysi = clothMat(KOL);
  o.traverse(c => { if (!c.isSkinnedMesh) return; const b = n => bone(o, n); o.updateMatrixWorld(true); c.geometry = part === 'arms' ? Gv.kollar(c.geometry, c.skeleton, b, g => glove(o, c, g)) : Gv.bacaklar(c.geometry, c.skeleton, b); c.material = m; c.frustumCulled = false; c.castShadow = false; });
  if (part === 'arms') { const w = new T.Group(); const mt = gearMat(0x101113, .5, .1), gm = new T.MeshBasicMaterial({ color: new T.Color(.05, .35, .4) }); const f = bone(o, 'forearmL'); o.updateMatrixWorld(true); const h = bone(o, 'handL').getWorldPosition(new V3()), e = f.getWorldPosition(new V3()); const d = h.clone().sub(e).normalize(); w.position.copy(h).addScaledVector(d, -.045); w.quaternion.setFromUnitVectors(new V3(1, 0, 0), d); const band = new T.Mesh(new T.CylinderGeometry(.041, .041, .024, 22, 1, true).rotateZ(Math.PI / 2), mt); band.material.side = 2; const cs = new T.Mesh(RB(.04, .014, .036, .005, 0, .043, 0), mt), fc = new T.Mesh(new T.PlaneGeometry(.03, .026).rotateX(-Math.PI / 2).translate(0, .0505, 0), gm); w.add(band, cs, fc); o.add(w); w.updateMatrixWorld(true); f.attach(w); o.userData.sh = ['L', 'R'].map(s => { const u = bone(o, 'upper_arm' + s); return [u, u.position.clone()]; }); }
  return o;
}
// ilk şahısta yaralının kolları: aynı kumaş, iki el ve bilek kanlı
export const kanliKol = o => kumas(o.userData.giysi.userData.u, [[.80, 1.437, -.055, .105], [.715, 1.43, -.06, .060], [.88, 1.437, -.05, .055], [-.80, 1.434, -.055, .070], [-.87, 1.436, -.045, .050]].map(a => new T.Vector4(...a)), G0, GD0);
// ---- iki kemikli kol çözümü
const a = new V3(), b = new V3(), c = new V3(), d1 = new V3(), d2 = new V3(), q1 = new Q(), q2 = new Q(), pq = new Q(), kT = new V3(), kP = new V3(), kE = new V3(), kQ = new Q();
// alt kemiklerin dünya matrisleri burada güncellenmez: getWorld…/localToWorld gerektiğinde üst zinciri kendisi hesaplar, çizimden önce sahne hepsini günceller
export const turn = (bn, from, to, k = 1) => { q1.setFromUnitVectors(from, to); if (k < 1) q1.slerp(q2.identity(), 1 - k); bn.parent.getWorldQuaternion(pq); q2.copy(pq).invert().multiply(q1).multiply(pq); bn.quaternion.premultiply(q2); };
export function armIK(o, side, target, pole, w = 1, handQ = null) {
  const l = side === 'L', U = bone(o, l ? 'upper_armL' : 'upper_armR'), F = bone(o, l ? 'forearmL' : 'forearmR'), Hd = bone(o, l ? 'handL' : 'handR'); limb(U, F, Hd, target, pole, w, handQ);
}
// iki kemikli uzuv: kol da bacak da
export function limb(U, F, Hd, target, pole, w = 1, handQ = null) {
  U.getWorldPosition(a); F.getWorldPosition(b); Hd.getWorldPosition(c); const la = a.distanceTo(b), lb = b.distanceTo(c), t = kT.copy(c).lerp(target, w).sub(a), L = Math.min(t.length(), (la + lb) * .998); t.normalize();
  const cosA = (la * la + L * L - lb * lb) / (2 * la * L), pl = kP.copy(pole).sub(a); pl.addScaledVector(t, -pl.dot(t)).normalize(); const el = kE.copy(a).addScaledVector(t, la * cosA).addScaledVector(pl, la * Math.sqrt(Math.max(0, 1 - cosA * cosA)));
  const hq = handQ ? null : Hd.getWorldQuaternion(kQ);
  turn(U, d1.copy(b).sub(a).normalize(), d2.copy(el).sub(a).normalize()); F.getWorldPosition(b); Hd.getWorldPosition(c); turn(F, d1.copy(c).sub(b).normalize(), d2.copy(a).addScaledVector(t, L).sub(b).normalize());
  F.getWorldQuaternion(pq); if (handQ) { q2.copy(pq).invert().multiply(handQ); Hd.quaternion.slerp(q2, w); } else Hd.quaternion.copy(pq.invert().multiply(hq));
}
// prosedürel kemik düzeltmeleri birikmesin: değiştirmeden önce sakla, sonraki karede geri yükle
const FX_B = ['hips', 'spine001', 'spine003', 'neck', 'head', 'upper_armL', 'forearmL', 'handL', 'upper_armR', 'forearmR', 'handR', ...['L', 'R'].flatMap(S => ['thumb01', 'thumb02', 'thumb03', ...['index', 'middle', 'ring', 'pinky'].flatMap(f => [1, 2, 3].map(i => `f_${f}0${i}`))].map(n => n + S))];
export function poseSave(o) { const s = o.userData.ps ??= FX_B.map(n => [bone(o, n), new Q()]).filter(x => x[0]); for (const x of s) x[1].copy(x[0].quaternion); o.userData.psOk = true; }
export function poseRestore(o, keep) { if (o.userData.psOk) { for (const x of o.userData.ps) x[0].quaternion.copy(x[1]); o.userData.psOk = !!keep; } }
// sol el uzun silahın el kundağını alttan kavrar
const mB = new T.Matrix4();
// ara değerler yeniden kullanılır; dönen p ve q her çağrıda yenidir (çağıranlar değiştirebilir)
const gQ = new Q(), gG = new Q(), gU = new V3(), gL = new V3(), gF = new V3(), gX = new V3(), gY = new V3(), gZ = new V3(), gP = new V3(), gH = new Q(), YU = new V3(0, 1, 0), TF = new V3(-.12, .1, 1).normalize();
export function gripTarget(gun, lh, dz = 0) { const q = gun.getWorldQuaternion(gQ), u = gU.set(0, 1, 0).applyQuaternion(q), l = gL.set(1, 0, 0).applyQuaternion(q), f = gF.set(0, 0, 1).applyQuaternion(q); const F = gY.copy(f).multiplyScalar(.62).addScaledVector(l, -.72).addScaledVector(u, .18).normalize(), X = gX.copy(u).addScaledVector(l, -.25); X.addScaledVector(F, -X.dot(F)).normalize(); const Z = gZ.copy(X).cross(F); const hq = new Q().setFromRotationMatrix(mB.makeBasis(X, F, Z)); const p = gun.localToWorld(lh.clone()).addScaledVector(f, dz).addScaledVector(F, -.085).addScaledVector(X, -.024); return { p, hq }; }
export function thumbL(o, gun) { const b = bone(o, 'thumb01L'), q = b.getWorldQuaternion(gQ), g = gun.getWorldQuaternion(gH); turn(b, gU.copy(YU).applyQuaternion(q), gL.copy(TF).applyQuaternion(g)); }
const eX = new V3(1, 0, 0), cq = [.62, .85, .5].map(a => new Q().setFromAxisAngle(eX, a)), ci = new Q();
export function curlL(o, k) { const c = o._cl ??= ['index', 'middle', 'ring', 'pinky'].flatMap(f => [1, 2, 3].map(i => [bone(o, `f_${f}0${i}L`), i - 1])).filter(x => x[0]); for (const x of c) x[0].quaternion.multiply(ci.identity().slerp(cq[x[1]], k)); }
// ---- tutuş: silah gövdeye göre durur, eller silaha yapışır
const FING = [...['index', 'middle', 'ring', 'pinky'].flatMap(f => [1, 2, 3].map(i => `f_${f}0${i}`)), 'thumb01', 'thumb02', 'thumb03'];
// tutuş yalnız silah türüne bağlıdır (iskelet herkeste aynı): bir kez hesaplanır
const HC = {};
export function setupHold(o, gun, kind) { const h = HC[kind === 'pistol' || kind === 'knife' ? 'p' : 'u'] ??= calcHold(o, kind); return gun.userData.hold = { R: h.R, L: h.L, c0: h.c0, f: h.f, o: null, fb: null, ix: null }; }
function calcHold(o, kind) {
  const m = new T.AnimationMixer(o), act = m.clipAction(CLIPS.Pistol_Aim_Neutral); act.play(); m.setTime(.05); const sp = o.position.clone(), sr = o.quaternion.clone(), par = o.parent; par?.remove(o); o.position.set(0, 0, 0); o.quaternion.identity(); o.updateMatrixWorld(true);
  const off = kind === 'pistol' || kind === 'knife' ? new V3(-.158, 1.438, .452) : new V3(-.154, 1.428, .479), gi = new T.Matrix4().makeTranslation(off.x, off.y, off.z).invert(), rel = S => { const r = { p: new V3(), q: new Q() }; gi.clone().multiply(bone(o, 'hand' + S).matrixWorld).decompose(r.p, r.q, new V3()); return r; };
  const h = { R: rel('R'), L: rel('L'), c0: bone(o, 'spine003').getWorldPosition(new V3()), f: [] }; for (const S of ['L', 'R']) for (const n of FING) { const b = bone(o, n + S); if (b) h.f.push([n + S, b.quaternion.clone()]); }
  act.stop(); m.uncacheRoot(o); o.position.copy(sp); o.quaternion.copy(sr); par?.add(o); return h;
}
const qi = new Q(), qj = new Q(), TRG = [.34, .5, .3];
export function hands(o, gun, poleR, poleL, L, trig = 0) {
  const h = gun.userData.hold; if (h.o !== o) { h.o = o; h.fb = h.f.map(x => bone(o, x[0])); h.ix = [1, 2, 3].map(i => bone(o, `f_index0${i}R`)); } reach(o, 1, gun.localToWorld(h.rO ? gP.copy(h.R.p).add(h.rO) : gP.copy(h.R.p))); armIK(o, 'R', gP, poleR, 1, gG.copy(gun.getWorldQuaternion(gQ)).multiply(h.R.q));
  for (let i = 0; i < h.fb.length; i++) h.fb[i].quaternion.copy(h.f[i][1]); // parmaklar kabzayı kavrar; tetik parmağı ateşte kapanır
  for (let i = 0; i < 3; i++) h.ix[i]?.quaternion.multiply(qi.setFromAxisAngle(eX, (trig - .55) * TRG[i]));
  const ft = o.userData.sh && gun.userData.fit; if (ft) { for (const x of ft.R) x[0].quaternion.copy(x[1]); const k = gun.userData.trK || 0; if (ft.T && k > .01) ft.T.forEach((x, i) => x[0].quaternion.slerp(qj.copy(x[1]).multiply(qi.setFromAxisAngle(eX, trig * .1 * (i + .5))), k)); }
  if (!L) return; reach(o, 0, L.p); armIK(o, 'L', L.p, poleL, 1, L.q); if (L.curl) { curlL(o, L.curl); if (L.thumb) thumbL(o, gun); } if (ft && L.fit > 0) for (const x of ft.L) x[0].quaternion.slerp(x[1], L.fit);
}
// ilk şahısta el silaha tam otursun: kol kısa kalırsa omuz (ekranda görünmez) o yöne kayar
const rA = new V3(), rB = new V3(), rC = new V3(); export function reach(o, i, t) { const s = o.userData.sh?.[i]; if (!s) return; const [U, p0] = s, S = i ? 'R' : 'L'; U.position.copy(p0); U.getWorldPosition(rA); const F = bone(o, 'forearm' + S).getWorldPosition(rB), l = rA.distanceTo(F) + F.distanceTo(bone(o, 'hand' + S).getWorldPosition(rC)); const d = rB.copy(t).sub(rA), n = Math.min(.2, d.length() - l * .95); if (n <= 0) return; rA.addScaledVector(d.normalize(), n); U.position.copy(U.parent.worldToLocal(rA)); U.updateWorldMatrix(false, true); }
export const pistolGrip = gun => { const h = gun.userData.hold; return { p: gun.localToWorld(h.L.p.clone()), q: gun.getWorldQuaternion(new Q()).multiply(h.L.q), curl: 0, fit: 1 }; };
export const longGrip = (gun, dz = 0) => { const g = gripTarget(gun, gun.userData.lh, dz); return { p: g.p, q: g.hq, curl: 1, thumb: true, fit: 1 }; };
// şarjörü soldan, avuç içiyle kavra
export function magGrip(gun, pt) { const q = gun.getWorldQuaternion(gQ), u = gU.set(0, 1, 0).applyQuaternion(q), l = gL.set(1, 0, 0).applyQuaternion(q), f = gF.set(0, 0, 1).applyQuaternion(q), F = gY.copy(f).multiplyScalar(.62).addScaledVector(u, .7).addScaledVector(l, -.12).normalize(), X = gX.copy(l).negate(); X.addScaledVector(F, -X.dot(F)).normalize(); const Z = gZ.copy(X).cross(F); return { p: gun.localToWorld(pt.clone()).addScaledVector(F, -.085).addScaledVector(X, -.03), q: new Q().setFromRotationMatrix(mB.makeBasis(X, F, Z)), curl: .9 }; }
export const rotW = (b, axis, ang) => { b.parent.getWorldQuaternion(pq); q2.copy(pq).invert().multiply(q1.setFromAxisAngle(axis, ang)).multiply(pq); b.quaternion.premultiply(q2); };