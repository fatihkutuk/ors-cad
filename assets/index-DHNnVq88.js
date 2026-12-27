const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./SVGLoader-C9TzxKXM.js","./three.core-B4UySgjY.js","./__vite-browser-external-P5HMpSKU.js","./rolldown-runtime-BLXQ4ufn.js"])))=>i.map(i=>d[i]);
import{n as e,r as ie}from"./rolldown-runtime-BLXQ4ufn.js";import{$ as fe,$t as ve,A as i,An as a,B as o,Bn as s,C as c,Cn as l,E as u,En as d,F as f,Fn as p,G as m,Gn as h,H as g,Hn as _,I as v,In as y,J as b,Jn as x,K as S,Kn as C,L as w,Ln as T,Mn as E,N as D,Nn as O,O as ee,On as k,P as te,Pn as A,Q as j,Qt as M,Rn as N,S as P,Sn as ne,T as re,U as F,Un as I,V as t,Vn as L,W as ae,Wn as oe,X as se,Xn as ce,Yn as le,Z as ue,Zt as de,_ as n,_n as pe,a as me,an as he,at as ge,b as _e,bn as r,bt as ye,ct as be,d as R,dn as xe,dt as Se,en as Ce,et as we,f as Te,fn as Ee,ft as et,g as tt,gt as nt,h as rt,i as it,in as at,it as ot,j as st,jn as ct,k as lt,kn as ut,lt as dt,m as ft,mt as pt,n as mt,nt as ht,o as gt,ot as z,p as _t,pn as vt,pt as yt,q as B,qn as bt,rn as xt,rt as St,s as Ct,st as wt,tn as Tt,tt as Et,u as en,un as tn,v as nn,vn as rn,w as an,wn as on,x as sn,xn as cn,xt as ln,y as un,yn as dn,z as fn,zn as pn}from"./three.core-B4UySgjY.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var mn=`modulepreload`,hn={},gn={},_n=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},vn=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e,t){return new URL(e,t).href}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return _n(hn,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?gn[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:mn,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete gn[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(gn[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},yn=new URL(`manifold-BjgfFrW-.wasm`,import.meta.url).href,bn={sin:e=>Math.sin(e*Math.PI/180),cos:e=>Math.cos(e*Math.PI/180),tan:e=>Math.tan(e*Math.PI/180),sqrt:Math.sqrt,abs:Math.abs,round:Math.round,floor:Math.floor,ceil:Math.ceil,min:Math.min,max:Math.max};function xn(e,t={}){if(typeof e==`number`)return e;let n=``,r=[],i=String(e).trim();for(let e=0;e<i.length;e++){let t=i[e];if(t===`(`){let t=i.slice(0,e).match(/([\p{L}_][\p{L}\p{N}_]*)\s*$/u)?.[1];r.push(t?t===`min`||t===`max`:r.at(-1))}else t===`)`&&r.pop();n+=t===`,`&&!r.at(-1)&&/\d/.test(i[e-1]??``)&&/\d/.test(i[e+1]??``)?`.`:t}if(!n)throw Error(`Boş ifade`);let a=n.match(/\d*\.?\d+(?:e[+-]?\d+)?|[\p{L}_][\p{L}\p{N}_]*|[-+*/^%(),]|\S/giu)||[],o=0,s=()=>a[o],c=()=>a[o++];function l(){let e=u();for(;s()===`+`||s()===`-`;)e=c()===`+`?e+u():e-u();return e}function u(){let e=d();for(;[`*`,`/`,`%`].includes(s());){let t=c(),n=d();if(t!==`*`&&n===0)throw Error(`Sıfıra bölme`);e=t===`*`?e*n:t===`/`?e/n:e%n}return e}function d(){return s()===`-`?(c(),-d()):s()===`+`?(c(),d()):function(){let e=function(){let e=c();if(e===void 0)throw Error(`İfade yarım kaldı`);if(e===`(`){let e=l();if(c()!==`)`)throw Error(`Parantez kapanmadı`);return e}if(/^[\d.]/.test(e))return parseFloat(e);if(Object.hasOwn(bn,e)&&s()===`(`){c();let t=[l()];for(;s()===`,`;)c(),t.push(l());if(c()!==`)`)throw Error(`Parantez kapanmadı`);if(t.length>1&&e!==`min`&&e!==`max`)throw Error(`${e} tek değer alır`);return bn[e](...t)}if(e===`pi`)return Math.PI;if(Object.hasOwn(t,e))return t[e];throw Error(`Bilinmeyen: ${e}`)}();return s()===`^`?(c(),e**d()):e}()}let f=l();if(o<a.length)throw Error(`Beklenmeyen: ${a[o]}`);if(!Number.isFinite(f))throw Error(`Sonuç sayı değil`);return f}function Sn(e){let t={},n=[...e],r;for(;n.length;){let e=n.length;if((n=n.filter(e=>{try{return t[e.ad]=xn(e.ifade,t),!1}catch(t){return r=`${e.ad}: ${t.message}`,!0}})).length===e)throw Error(r)}return t}var Cn=Math.PI*2,wn=e=>Math.max(16,Math.min(128,Math.ceil(Cn*Math.abs(e)/.7/4)*4)),V=(e,t)=>{if(!(e>0))throw Error(`${t} sıfırdan büyük olmalı`);return e},H=(e,t,n={})=>({e,v:t,...n});function Tn(e,t,n,r){if((r=Math.max(0,Math.min(r,t/2-.01,n/2-.01)))<.01)return e.cop(e.C.square([t,n],!0));let i=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,a])=>e.cop(e.cop(e.C.circle(r,wn(r))).translate([i*(t/2-r),a*(n/2-r)])));return e.cop(e.C.hull(i))}var En=(e,t,n,r=t)=>e.cop(e.M.cylinder(n,t,r,wn(Math.max(t,r)))),er=(e,t,n,r,i)=>e.cop(t.translate([n,r,i])),tr=(e,t,n)=>e.cop(t.subtract(n)),nr=(e,t)=>e.cop(e.M.union(t)),rr=(e,t)=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([n,r])=>[n*e,r*t]),ir={3:[.5,5.5,2.4,2],4:[.7,7,3.2,2.8],5:[.8,8,4.7,3.5],6:[1,10,5.2,4],8:[1.25,13,6.8,5.3],10:[1.5,16,8.4,6.4],12:[1.75,18,10.8,7.5],16:[2,24,14.8,10]};function ar(e){let t=ir[e];if(!t)throw Error(`M${e} listede yok (${Object.keys(ir).map(e=>`M`+e).join(`, `)})`);return{adim:t[0],sw:t[1],somun:t[2],bas:t[3]}}function or(e,t,n,r,i=0){let a=t/2+i,o=.6134*n,s=[];for(let e=0;e<48;e++){let t=e/48,n=t<.5?t*2:2-t*2,r=a-o*(1-Math.min(1,Math.max(0,(n-.0625)/.8125)));s.push([r*Math.cos(t*Cn),r*Math.sin(t*Cn)])}let c=Math.max(2,Math.ceil(r/n*14));return e.cop(e.M.extrude([s],r,c,360*r/n))}var sr=(e,t,n)=>e.cop(e.M.cylinder(n,t/Math.sqrt(3),t/Math.sqrt(3),6));function cr(e,t,n=20,r=0,i=1,a=1.25){let o=e*t/2,s=o*Math.cos(n*Math.PI/180),c=o+i*e,l=Math.max(o-a*e,.2),u=e=>Math.tan(e)-e,d=e=>e<=s?0:Math.acos(s/e),f=Math.PI/(2*t)-r/(2*o)+u(n*Math.PI/180),p=[],m=Math.max(s,l);for(let e=0;e<t;e++){let n=e/t*Cn,r=[];for(let e=0;e<=10;e++){let t=m+(c-m)*e/10;r.push([t,Math.max(5e-4,f-u(d(t)))])}let i=Math.min(r[0][1],Math.PI/t*.96);p.push([l,n-i]);for(let[e,t]of r)p.push([e,n-t]);for(let[e,t]of r.reverse())p.push([e,n+t]);p.push([l,n+i])}return p.map(([e,t])=>[e*Math.cos(t),e*Math.sin(t)])}var lr={608:[8,22,7],623:[3,10,4],625:[5,16,5],626:[6,19,6],688:[8,16,5],6e3:[10,26,8],6001:[12,28,8],6002:[15,32,9],6200:[10,30,9],6201:[12,32,10],6202:[15,35,11],6203:[17,40,12],6204:[20,47,14]},ur={kutu:{ad:`Kutu`,grup:`Temel`,boy:[`x`,`y`,`z`],alan:{x:H(`En`,40),y:H(`Boy`,30),z:H(`Yükseklik`,20),r:H(`Köşe yarıçapı`,2,{min:0}),tum:H(`Tüm kenarlar`,!1)},yap(e,t){if(V(t.x,`Genişlik`),V(t.y,`Derinlik`),V(t.z,`Yükseklik`),t.tum&&t.r>.05){let n=Math.min(t.r,t.x/2-.01,t.y/2-.01,t.z/2-.01),r=e.cop(e.M.sphere(n,wn(n)));return e.M.hull(rr(t.x/2-n,t.y/2-n).flatMap(([i,a])=>[er(e,r,i,a,n),er(e,r,i,a,t.z-n)]))}return e.M.extrude(Tn(e,t.x,t.y,t.r),t.z)}},silindir:{ad:`Silindir`,grup:`Temel`,boy:[`d`,`d`,`z`],alan:{d:H(`Çap`,24),z:H(`Yükseklik`,20),pah:H(`Pah`,0,{min:0})},yap(e,t){let n=V(t.d,`Çap`)/2,r=V(t.z,`Yükseklik`),i=Math.min(t.pah,n-.01,r/2-.01);return i<.02?e.M.cylinder(r,n,n,wn(n)):e.M.revolve([[[0,0],[n-i,0],[n,i],[n,r-i],[n-i,r],[0,r]]],wn(n))}},koni:{ad:`Koni`,grup:`Temel`,boy:[`d1`,`d1`,`z`],alan:{d1:H(`Alt çap`,30),d2:H(`Üst çap`,10,{min:0}),z:H(`Yükseklik`,25)},yap:(e,t)=>e.M.cylinder(V(t.z,`Yükseklik`),V(t.d1,`Alt çap`)/2,Math.max(0,t.d2/2),wn(Math.max(t.d1,t.d2)/2))},kure:{ad:`Küre`,grup:`Temel`,boy:[`d`,`d`,`d`],alan:{d:H(`Çap`,24)},yap:(e,t)=>er(e,e.cop(e.M.sphere(V(t.d,`Çap`)/2,wn(t.d/2))),0,0,t.d/2)},boru:{ad:`Boru`,grup:`Temel`,boy:[`d`,`d`,`z`],alan:{d:H(`Dış çap`,30),et:H(`Et kalınlığı`,3),z:H(`Yükseklik`,25)},yap(e,t){if(t.et*2>=t.d)throw Error(`Et kalınlığı çapın yarısından küçük olmalı`);return e.M.extrude(e.cop(e.cop(e.C.circle(t.d/2,wn(t.d/2))).subtract(e.cop(e.C.circle(t.d/2-V(t.et,`Et`),wn(t.d/2))))),V(t.z,`Yükseklik`))}},simit:{ad:`Simit`,grup:`Temel`,boy:[`d`,`d`,`t`],alan:{d:H(`Çap`,40),t:H(`Kalınlık`,8)},yap(e,t){if(t.t*2>=t.d)throw Error(`Kalınlık çapa göre fazla`);let n=V(t.t,`Kalınlık`)/2;return er(e,e.cop(e.M.revolve(e.cop(e.cop(e.C.circle(n,wn(n))).translate([t.d/2-n,0])),wn(t.d/2))),0,0,n)}},prizma:{ad:`Çokgen`,grup:`Temel`,boy:[`sw`,`sw`,`z`],alan:{n:H(`Kenar sayısı`,6,{tam:!0}),sw:H(`Karşılıklı ölçü`,20),z:H(`Yükseklik`,10)},yap(e,t){let n=Math.round(t.n);if(n<3||n>60)throw Error(`Kenar sayısı 3 ile 60 arasında olmalı`);let r=V(t.sw,`Ölçü`)/2/Math.cos(Math.PI/n);return e.M.cylinder(V(t.z,`Yükseklik`),r,r,n)}},kama:{ad:`Kama`,grup:`Temel`,boy:[`x`,`y`,`z`],alan:{x:H(`Uzunluk`,30),y:H(`Genişlik`,20),z:H(`Yükseklik`,15)},yap(e,t){return V(t.x,`Uzunluk`),V(t.y,`Genişlik`),V(t.z,`Yükseklik`),e.cop(e.cop(e.M.extrude([[[-t.x/2,0],[t.x/2,0],[-t.x/2,t.z]]],t.y,0,0,1,!0)).rotate([90,0,0]))}},civata:{ad:`Cıvata`,grup:`Bağlantı`,boy:[0,0,`boy`],alan:{m:H(`Metrik (M)`,8,{sec:Object.keys(ir)}),boy:H(`Boy`,25),pay:H(`Baskı payı`,.15,{min:0})},yap(e,t){let n=ar(t.m),r=or(e,+t.m,n.adim,V(t.boy,`Boy`),-t.pay),i=En(e,t.m/2+t.boy,t.boy,t.m/2-n.adim*.7);return nr(e,[sr(e,n.sw,n.bas),er(e,e.cop(r.intersect(i)),0,0,n.bas-.001)])}},somun:{ad:`Somun`,grup:`Bağlantı`,alan:{m:H(`Metrik (M)`,8,{sec:Object.keys(ir)}),pay:H(`Baskı payı`,.2,{min:0})},yap(e,t){let n=ar(t.m),r=sr(e,n.sw,n.somun),i=or(e,+t.m,n.adim,n.somun+2*n.adim,t.pay),a=t.m/2+t.pay+.3;return tr(e,r,nr(e,[er(e,i,0,0,-n.adim),er(e,En(e,a,a,0),0,0,-.01),er(e,En(e,0,a,a),0,0,n.somun-a+.01)]))}},civatadelik:{ad:`Cıvata deliği`,grup:`Delikler`,boy:[0,0,`z`],delik:!0,alan:{m:H(`Metrik (M)`,4,{sec:Object.keys(ir)}),z:H(`Derinlik`,20),hd:H(`Baş yuvası`,4,{min:0}),pay:H(`Boşluk`,.4,{min:0})},yap(e,t){let n=ar(t.m),r=En(e,(+t.m+t.pay)/2,V(t.z,`Derinlik`));return t.hd>0?nr(e,[r,er(e,En(e,n.sw/Math.sqrt(3)+t.pay,t.hd),0,0,t.z-t.hd)]):r}},pul:{ad:`Pul`,grup:`Bağlantı`,boy:[`d`,`d`,`z`],alan:{d:H(`Dış çap`,16),i:H(`İç çap`,8.4),z:H(`Kalınlık`,1.6)},yap(e,t){if(t.i>=t.d)throw Error(`İç çap dış çaptan küçük olmalı`);return tr(e,En(e,t.d/2,V(t.z,`Kalınlık`)),er(e,En(e,V(t.i,`İç çap`)/2,t.z+2),0,0,-1))}},disli:{ad:`Düz dişli`,grup:`Mekanik`,boy:[0,0,`h`],alan:{mod:H(`Modül`,1.5),z:H(`Diş sayısı`,20,{tam:!0}),h:H(`Kalınlık`,8),mil:H(`Mil deliği`,5,{min:0}),helis:H(`Helis açısı`,0),bos:H(`Diş boşluğu`,.15,{min:0})},yap(e,t){let n=Math.round(t.z);if(n<8||n>200)throw Error(`Diş sayısı 8 ile 200 arasında olmalı`);V(t.mod,`Modül`),V(t.h,`Kalınlık`);let r=t.mod*n/2,i=t.h*Math.tan(t.helis*Math.PI/180)/r*180/Math.PI;if(t.mil/2>=r-1.25*t.mod-.8)throw Error(`Mil deliği dişliye göre büyük`);let a=e.cop(e.M.extrude(e.cop(new e.C([cr(t.mod,n,20,t.bos)])),t.h,Math.ceil(Math.abs(i)/3),i));return t.mil>0?tr(e,a,er(e,En(e,t.mil/2,t.h+2),0,0,-1)):a}},rulmanyuva:{ad:`Rulman yuvası`,grup:`Mekanik`,boy:[0,0,`taban`],alan:{tip:H(`Rulman`,`608`,{sec:Object.entries(lr).map(([e,t])=>[e,`${e} (${t.join(`×`)})`])}),et:H(`Et kalınlığı`,4),pay:H(`Boşluk`,.15,{min:0}),taban:H(`Taban`,3)},yap(e,t){let[n,r,i]=lr[t.tip]||lr[608],a=r/2+t.pay,o=V(t.taban,`Taban`)+i,s=(n+(r-n)*.43)/2;return tr(e,En(e,a+V(t.et,`Et`),o),nr(e,[er(e,En(e,a,i+1),0,0,t.taban),er(e,En(e,s,o+2),0,0,-1)]))}},tirtil:{ad:`Tırtıllı topuz`,grup:`Mekanik`,boy:[`d`,`d`,`z`],alan:{d:H(`Çap`,30),z:H(`Yükseklik`,14),n:H(`Tırtıl`,24,{tam:!0}),m:H(`Somun yuvası M`,5,{sec:Object.keys(ir)})},yap(e,t){let n=Math.round(t.n),r=V(t.d,`Çap`)/2,i=ar(t.m);if(n<6||n>90)throw Error(`Tırtıl 6 ile 90 arasında olmalı`);let a=En(e,r,V(t.z,`Yükseklik`)),o=Math.min(Cn*r/n*.32,r*.3),s=e.cop(e.M.cylinder(t.z+2,o,o,16));return tr(e,a,nr(e,[...Array.from({length:n},(t,i)=>er(e,s,(r+o*.35)*Math.cos(i/n*Cn),(r+o*.35)*Math.sin(i/n*Cn),-1)),er(e,sr(e,i.sw+.3,i.somun+.3),0,0,-.01),er(e,En(e,t.m/2+.2,t.z+2),0,0,-1)]))}},mentese:{ad:`Yerinde basılan menteşe`,grup:`Mekanik`,boy:[`l`,`w`,0],alan:{w:H(`Genişlik`,40),l:H(`Kanat boyu`,22),t:H(`Kalınlık`,4),pay:H(`Hareket boşluğu`,.4,{min:.2})},yap(e,t){let n=V(t.w,`Genişlik`),r=Math.max(3.2,V(t.t,`Kalınlık`)),i=n/5,a=t.pay;if(i<5)throw Error(`Genişlik en az 25 mm olmalı`);let o=(t,n)=>e.cop(e.cop(t.rotate([-90,0,0])).translate([0,n,r])),s=[[],[]],c=[[],[]],l=r*.52;for(let u=0;u<5;u++){let d=u%2,f=-n/2+u*i+(u?a/2:0),p=-n/2+(u+1)*i-(u<4?a/2:0),m=d?1:-1;s[d].push(o(En(e,r,p-f),f),e.cop(e.cop(e.M.cube([r+1.2,p-f,t.t])).translate([m>0?0:-r-1.2,f,0]))),u<4&&s[d].push(o(En(e,l,l,.3),p-.001)),u>0&&c[d].push(o(En(e,l+a*.75,l+a*.75,.1),f-.001-a*.25))}return nr(e,[0,1].map(i=>{let o=nr(e,[...s[i],(i=>e.cop(e.cop(e.M.cube([t.l-r-a,n,t.t])).translate([i>0?r+a:-t.l,-n/2,0])))(i?1:-1)]);return c[i].length?tr(e,o,nr(e,c[i])):o}))}},proje:{ad:`Elektronik kutusu`,grup:`Elektronik`,boy:[`x`,0,`z`],alan:{x:H(`İç X`,70),y:H(`İç Y`,45),z:H(`İç Z`,25),et:H(`Duvar`,2),r:H(`Köşe`,4,{min:0}),m:H(`Vida`,3,{sec:[`3`,`4`]}),hava:H(`Havalandırma`,!0)},yap(e,t){let{x:n,y:r,z:i,et:a}=t;[n,r,i,a].forEach(e=>V(e,`Ölçü`));let o=n+2*a,s=r+2*a,c=e.cop(e.M.extrude(Tn(e,o,s,t.r),i+a)),l=er(e,e.cop(e.M.extrude(Tn(e,n,r,t.r-a),i+5)),0,0,a),u=+t.m+1,d=n/2-u+.6,f=r/2-u+.6,p=nr(e,rr(d,f).map(([t,n])=>er(e,En(e,u,i),t,n,a-.01))),m=nr(e,rr(d,f).map(([n,r])=>er(e,En(e,t.m*.42,i),n,r,a+2))),h=tr(e,nr(e,[tr(e,c,l),e.cop(p.intersect(c))]),m);if(t.hava){let t=Math.floor((n-4*u)/5),r=Array.from({length:Math.max(0,t)},(n,r)=>er(e,e.cop(e.M.cube([2,s+4,i*.45],!0)),(r-(t-1)/2)*5,0,a+i*.55));r.length&&(h=tr(e,h,nr(e,r)))}let g=e.cop(e.M.extrude(Tn(e,o,s,t.r),a)),_=tr(e,e.cop(e.M.extrude(Tn(e,n-.4,r-.4,t.r-a),a+2)),e.cop(e.M.extrude(Tn(e,n-3.4,r-3.4,t.r-a),a+3))),v=nr(e,rr(d,f).flatMap(([n,r])=>[er(e,En(e,t.m/2+.2,20),n,r,-1),er(e,En(e,u+.3,20),n,r,a)]));return nr(e,[er(e,h,0,-s/2-4,0),er(e,tr(e,nr(e,[g,_]),v),0,s/2+4,0)])}},braket:{ad:`L braket`,grup:`Ev ve atölye`,boy:[`a`,`w`,`b`],alan:{a:H(`Taban boyu`,40),b:H(`Dik boy`,40),w:H(`Genişlik`,25),t:H(`Kalınlık`,4),m:H(`Vida`,5,{sec:Object.keys(ir)}),des:H(`Destek`,!0)},yap(e,t){let{a:n,b:r,w:i,t:a}=t;[n,r,i,a].forEach(e=>V(e,`Ölçü`));let o=(t,n,r,i,a,o)=>e.cop(e.cop(e.M.cube([i,a,o])).translate([t,n,r])),s=[o(0,-i/2,0,n,i,a),o(0,-i/2,0,a,i,r)];if(t.des){let t=Math.min(n,r)*.55,i=e.cop(e.cop(e.M.extrude([[[0,0],[t,0],[0,t]]],a,0,0,1,!0)).rotate([90,0,0]));s.push(er(e,i,a-.01,0,a-.01))}let c=t.m/2+.25,l=t.des?i/4+a/4:0;if(i/2-l-c<1.2||t.des&&l-c<a/2)throw Error(`Genişlik M${t.m} vida için dar`);if(n*.28<c+1.2||r*.28<c+1.2||n*.72-c<a||r*.72-c<a)throw Error(`Kollar M${t.m} vida için kısa`);let u=En(e,c,a+2),d=t.des?i/4+a/4:0,f=(t.des?[-d,d]:[0]).flatMap(t=>[er(e,u,n*.72,t,-1),e.cop(e.cop(u.rotate([0,90,0])).translate([-1,t,r*.72]))]);return er(e,tr(e,nr(e,s),nr(e,f)),-n/2,0,0)}},kelepce:{ad:`Boru kelepçesi`,grup:`Su ve boru`,boy:[0,`w`,0],alan:{d:H(`Boru çapı`,25),w:H(`Genişlik`,15),et:H(`Et`,4),m:H(`Vida`,4,{sec:Object.keys(ir)})},yap(e,t){let n=V(t.d,`Boru çapı`)/2+.2,r=n+V(t.et,`Et`),i=V(t.w,`Genişlik`),a=t.m*2+5,o=e.C,s=e.cop(o.union([e.cop(o.circle(r,wn(r))),e.cop(e.cop(o.square([2*(r+a),2*t.et],!0)))])),c=e.cop(e.cop(o.square([4*r+4*a,2*r])).translate([-2*r-2*a,0])),l=e.cop(e.cop(s.intersect(c)).subtract(e.cop(o.circle(n,wn(n)))));return tr(e,e.cop(e.cop(e.M.extrude(l,i,0,0,1,!0)).rotate([90,0,0])),nr(e,[-1,1].map(n=>er(e,En(e,t.m/2+.25,t.et+4),n*(r+a/2),0,-2))))}},kanca:{ad:`Duvar kancası`,grup:`Ev ve atölye`,boy:[0,0,`w`],alan:{d:H(`Kanca çapı`,30),t:H(`Kalınlık`,6),w:H(`Genişlik`,14),m:H(`Vida`,4,{sec:Object.keys(ir)})},yap(e,t){let n=V(t.d,`Çap`)/2,r=V(t.t,`Kalınlık`),i=V(t.w,`Genişlik`),a=e.C,o=t.d+34,s=e.cop(e.cop(e.cop(a.circle(n+r,wn(n+r))).subtract(e.cop(a.circle(n,wn(n))))).intersect(e.cop(e.cop(a.square([4*n+4*r,2*(n+r)])).translate([-2*n-2*r,-2*(n+r)])))),c=e.cop(e.cop(a.circle(r/2,24)).translate([n+r/2,0])),l=e.cop(e.cop(a.square([r,o])).translate([-n-r,-r])),u=e.cop(e.M.extrude(e.cop(a.union([s,c,l])),i)),d=e.cop(En(e,t.m/2+.25,r+4).rotate([0,90,0])),f=e.cop(En(e,t.m/2+.2,t.m*.55+.3,t.m+.5).rotate([0,90,0]));return tr(e,u,nr(e,[o-r-7,11].flatMap(a=>[e.cop(d.translate([-n-r-2,a,i/2])),e.cop(f.translate([-n-t.m*.55-.29,a,i/2]))])))}},telefon:{ad:`Telefon standı`,grup:`Ev ve atölye`,boy:[0,0,`w`],alan:{w:H(`Genişlik`,70),aci:H(`Açı`,65),boy:H(`Sırt boyu`,90),yuva:H(`Telefon kalınlığı`,12),t:H(`Kalınlık`,5)},yap(e,t){let{w:n,boy:r,yuva:i,t:a}=t;if([n,r,i,a].forEach(e=>V(e,`Ölçü`)),t.aci<40||t.aci>85)throw Error(`Açı 40 ile 85 arasında olmalı`);let o=t.aci*Math.PI/180,s=e.C,c=(t,n,r,i)=>e.cop(s.hull([[t,n],[r,i]].map(t=>e.cop(e.cop(s.circle(a/2,20)).translate(t))))),l=[0,a/2+10],u=[l[0]-Math.cos(o)*r,l[1]+Math.sin(o)*r],d=[Math.sin(o)*(i+a),Math.cos(o)*(i+a)],f=[l[0]+d[0],l[1]+d[1]],p=[f[0]-Math.cos(o)*14,f[1]+Math.sin(o)*14],m=-Math.cos(o)*r*.5-r*.42,h=e.cop(s.union([c(...l,...u),c(...l,...f),c(...f,...p),c(m,a/2,f[0],a/2),c(...l,l[0],a/2),c(...f,f[0],a/2),c(m,a/2,l[0]-Math.cos(o)*r*.62,l[1]+Math.sin(o)*r*.62)]));return tr(e,e.cop(e.M.extrude(h,n)),er(e,e.cop(e.M.cube([i+2*a,40,14],!0)),l[0]+d[0]/2+a*.2,l[1],n/2))}},petek:{ad:`Petek ızgara`,grup:`Ev ve atölye`,boy:[`x`,`y`,`z`],alan:{x:H(`X`,60),y:H(`Y`,40),z:H(`Kalınlık`,3),h:H(`Petek`,8),t:H(`Duvar`,1.6),c:H(`Çerçeve`,3)},yap(e,t){[t.x,t.y,t.z,t.h,t.t,t.c].forEach(e=>V(e,`Ölçü`));let n=e.C,r=t.h+t.t,i=t.h/Math.sqrt(3),a=r*Math.sqrt(3)/2,o=Math.ceil(t.x/r)+1,s=Math.ceil(t.y/a)+1;if(o*s>2500)throw Error(`Petek çok küçük, delik sayısı fazla`);let c=e.cop(e.cop(n.circle(i,6)).rotate(30)),l=[];for(let n=-s;n<=s;n++)for(let i=-o;i<=o;i++){let o=(i+(n&1)/2)*r,s=n*a;Math.abs(o)<t.x/2+r&&Math.abs(s)<t.y/2+r&&l.push(e.cop(c.translate([o,s])))}let u=e.cop(n.square([t.x,t.y],!0)),d=e.cop(n.square([t.x-2*t.c,t.y-2*t.c],!0));return e.M.extrude(e.cop(u.subtract(e.cop(e.cop(n.union(l)).intersect(d)))),t.z)}},vazo:{ad:`Burgulu vazo`,grup:`Ev ve atölye`,boy:[`d`,`d`,`z`],alan:{d:H(`Çap`,60),z:H(`Yükseklik`,90),n:H(`Dilim`,8,{tam:!0}),burgu:H(`Burgu`,90),et:H(`Et`,1.6)},yap(e,t){let n=Math.round(t.n),r=V(t.d,`Çap`)/2,i=V(t.z,`Yükseklik`);V(t.et,`Et`);let a=e=>Array.from({length:160},(t,i)=>{let a=i/160*Cn,o=(r-e)*(1+.07*Math.cos(n*a))/1.07;return[o*Math.cos(a),o*Math.sin(a)]}),o=t=>e.cop(t.warp(e=>{let t=.72+.28*Math.sin(e[2]/i*2.6+.35);e[0]*=t,e[1]*=t})),s=Math.ceil(i/1.2),c=o(e.cop(e.M.extrude([a(0)],i,s,t.burgu))),l=e.cop(e.M.extrude([a(t.et)],i,s,t.burgu));return tr(e,c,e.cop(o(e.cop(l.trimByPlane([0,0,1],t.et*1.5))).add(er(e,En(e,r*.8,.02),0,0,i*.5))))}}};function dr(){this.table=new Uint16Array(16),this.trans=new Uint16Array(288)}function fr(e,t){this.source=e,this.sourceIndex=0,this.tag=0,this.bitcount=0,this.dest=t,this.destLen=0,this.ltree=new dr,this.dtree=new dr}var pr=new dr,mr=new dr,hr=new Uint8Array(30),gr=new Uint16Array(30),_r=new Uint8Array(30),vr=new Uint16Array(30),yr=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),br=new dr,xr=new Uint8Array(320);function Sr(e,t,n,r){for(var i=0,a;i<n;++i)e[i]=0;for(i=0;i<30-n;++i)e[i+n]=i/n|0;for(a=r,i=0;i<30;++i)t[i]=a,a+=1<<e[i]}var Cr=new Uint16Array(16);function wr(e,t,n,r){for(var i=0,a;i<16;++i)e.table[i]=0;for(i=0;i<r;++i)e.table[t[n+i]]++;for(e.table[0]=0,i=a=0;i<16;++i)Cr[i]=a,a+=e.table[i];for(i=0;i<r;++i)t[n+i]&&(e.trans[Cr[t[n+i]]++]=i)}function Tr(e){e.bitcount--||(e.tag=e.source[e.sourceIndex++],e.bitcount=7);var t=e.tag&1;return e.tag>>>=1,t}function Er(e,t,n){if(!t)return n;for(;e.bitcount<24;)e.tag|=e.source[e.sourceIndex++]<<e.bitcount,e.bitcount+=8;var r=e.tag&65535>>>16-t;return e.tag>>>=t,e.bitcount-=t,r+n}function ei(e,t){for(;e.bitcount<24;)e.tag|=e.source[e.sourceIndex++]<<e.bitcount,e.bitcount+=8;var n=0,r=0,i=0,a=e.tag;do r=2*r+(a&1),a>>>=1,++i,n+=t.table[i],r-=t.table[i];while(r>=0);return e.tag=a,e.bitcount-=i,t.trans[n+r]}function ti(e,t,n){for(var r=Er(e,5,257),i=Er(e,5,1),a=Er(e,4,4),o=0,s,c;o<19;++o)xr[o]=0;for(o=0;o<a;++o){var l=Er(e,3,0);xr[yr[o]]=l}for(wr(br,xr,0,19),s=0;s<r+i;){var u=ei(e,br);switch(u){case 16:var d=xr[s-1];for(c=Er(e,2,3);c;--c)xr[s++]=d;break;case 17:for(c=Er(e,3,3);c;--c)xr[s++]=0;break;case 18:for(c=Er(e,7,11);c;--c)xr[s++]=0;break;default:xr[s++]=u}}wr(t,xr,0,r),wr(n,xr,r,i)}function ni(e,t,n){for(;;){var r=ei(e,t);if(r===256)return 0;if(r<256)e.dest[e.destLen++]=r;else{var i,a,o,s;for(r-=257,i=Er(e,hr[r],gr[r]),a=ei(e,n),s=o=e.destLen-Er(e,_r[a],vr[a]);s<o+i;++s)e.dest[e.destLen++]=e.dest[s]}}}function ri(e){for(var t,n,r;e.bitcount>8;)e.sourceIndex--,e.bitcount-=8;if(t=e.source[e.sourceIndex+1],t=256*t+e.source[e.sourceIndex],n=e.source[e.sourceIndex+3],n=256*n+e.source[e.sourceIndex+2],t!==(~n&65535))return-3;for(e.sourceIndex+=4,r=t;r;--r)e.dest[e.destLen++]=e.source[e.sourceIndex++];return e.bitcount=0,0}function ii(e,t){var n=new fr(e,t),r,i;do{switch(r=Tr(n),Er(n,2,0)){case 0:i=ri(n);break;case 1:i=ni(n,pr,mr);break;case 2:ti(n,n.ltree,n.dtree),i=ni(n,n.ltree,n.dtree);break;default:i=-3}if(i!==0)throw Error(`Data error`)}while(!r);return n.destLen<n.dest.length?typeof n.dest.slice==`function`?n.dest.slice(0,n.destLen):n.dest.subarray(0,n.destLen):n.dest}function ai(e,t,n,r,i){return(1-i)**3*e+3*(1-i)**2*i*t+3*(1-i)*i**2*n+i**3*r}function oi(){this.x1=NaN,this.y1=NaN,this.x2=NaN,this.y2=NaN}(function(e,t){for(var n=0;n<7;++n)e.table[n]=0;for(e.table[7]=24,e.table[8]=152,e.table[9]=112,n=0;n<24;++n)e.trans[n]=256+n;for(n=0;n<144;++n)e.trans[24+n]=n;for(n=0;n<8;++n)e.trans[168+n]=280+n;for(n=0;n<112;++n)e.trans[176+n]=144+n;for(n=0;n<5;++n)t.table[n]=0;for(t.table[5]=32,n=0;n<32;++n)t.trans[n]=n})(pr,mr),Sr(hr,gr,4,3),Sr(_r,vr,2,1),hr[28]=0,gr[28]=258,oi.prototype.isEmpty=function(){return isNaN(this.x1)||isNaN(this.y1)||isNaN(this.x2)||isNaN(this.y2)},oi.prototype.addPoint=function(e,t){typeof e==`number`&&((isNaN(this.x1)||isNaN(this.x2))&&(this.x1=e,this.x2=e),e<this.x1&&(this.x1=e),e>this.x2&&(this.x2=e)),typeof t==`number`&&((isNaN(this.y1)||isNaN(this.y2))&&(this.y1=t,this.y2=t),t<this.y1&&(this.y1=t),t>this.y2&&(this.y2=t))},oi.prototype.addX=function(e){this.addPoint(e,null)},oi.prototype.addY=function(e){this.addPoint(null,e)},oi.prototype.addBezier=function(e,t,n,r,i,a,o,s){let c=[e,t],l=[n,r],u=[i,a],d=[o,s];this.addPoint(e,t),this.addPoint(o,s);for(let e=0;e<=1;e++){let t=6*c[e]-12*l[e]+6*u[e],n=-3*c[e]+9*l[e]-9*u[e]+3*d[e],r=3*l[e]-3*c[e];if(n===0){if(t===0)continue;let n=-r/t;0<n&&n<1&&(e===0&&this.addX(ai(c[e],l[e],u[e],d[e],n)),e===1&&this.addY(ai(c[e],l[e],u[e],d[e],n)));continue}let i=t**2-4*r*n;if(i<0)continue;let a=(-t+Math.sqrt(i))/(2*n);0<a&&a<1&&(e===0&&this.addX(ai(c[e],l[e],u[e],d[e],a)),e===1&&this.addY(ai(c[e],l[e],u[e],d[e],a)));let o=(-t-Math.sqrt(i))/(2*n);0<o&&o<1&&(e===0&&this.addX(ai(c[e],l[e],u[e],d[e],o)),e===1&&this.addY(ai(c[e],l[e],u[e],d[e],o)))}},oi.prototype.addQuad=function(e,t,n,r,i,a){let o=e+2/3*(n-e),s=t+2/3*(r-t),c=o+1/3*(i-e),l=s+1/3*(a-t);this.addBezier(e,t,o,s,c,l,i,a)};var si=oi;function ci(){this.commands=[],this.fill=`black`,this.stroke=null,this.strokeWidth=1}var li={};function ui(e,t){let[n,r=0]=String(e).split(/e/i);return+(n+`e`+(+r+t))}function di(e,t){let n=Math.floor(e),r=e-n;if(li[t]||(li[t]={}),li[t][r]!==void 0)return n+li[t][r];let i=ui(Math.round(ui(r,t)),-t);return li[t][r]=i,n+i}function fi(e){let t=[[]],n=0,r=0;for(let i=0;i<e.length;i+=1){let a=t[t.length-1],o=e[i],s=a[0],c=a[1],l=a[a.length-1],u=e[i+1];a.push(o),o.type===`M`?(n=o.x,r=o.y):o.type===`L`&&(!u||u.type===`Z`)?Math.abs(o.x-n)>1||Math.abs(o.y-r)>1||a.pop():o.type===`L`&&l&&l.x===o.x&&l.y===o.y?a.pop():o.type===`Z`&&(s&&c&&l&&s.type===`M`&&c.type===`L`&&l.type===`L`&&l.x===s.x&&l.y===s.y&&(a.shift(),a[0].type=`M`),i+1<e.length&&t.push([]))}return e=[].concat.apply([],t)}ci.prototype.fromSVG=function(e,t={}){typeof SVGPathElement<`u`&&e instanceof SVGPathElement&&(e=e.getAttribute(`d`)),t=function(e){return Object.assign({},{decimalPlaces:2,optimize:!0,flipY:!0,flipYBase:void 0,scale:1,x:0,y:0},e)}(t),this.commands=[];let n=`MmLlQqCcZzHhVv`,r={},i=[``],a=!1;function o(e){if(!this.commands.length)return e;let t=this.commands[this.commands.length-1];for(let n=0;n<e.length;n++)e[n]+=t[n&1?`y`:`x`];return e}function s(){if(r.type===void 0)return;let e=r.type.toUpperCase(),n=e!==`Z`&&r.type.toUpperCase()!==r.type,a=i.filter(e=>e.length).map(e=>{let n=parseFloat(e);return(t.decimalPlaces||t.decimalPlaces===0)&&(n=di(n,t.decimalPlaces)),n});if(i=[``],!a.length&&e!==`Z`)return;n&&e!==`H`&&e!==`V`&&(a=o.apply(this,[a]));let s=this.commands.length&&this.commands[this.commands.length-1].x||0,c=this.commands.length&&this.commands[this.commands.length-1].y||0;switch(e){case`M`:this.moveTo(...a);break;case`L`:this.lineTo(...a);break;case`V`:for(let e=0;e<a.length;e++){let t=0;n&&(t=this.commands.length&&this.commands[this.commands.length-1].y||0),this.lineTo(s,a[e]+t)}break;case`H`:for(let e=0;e<a.length;e++){let t=0;n&&(t=this.commands.length&&this.commands[this.commands.length-1].x||0),this.lineTo(a[e]+t,c)}break;case`C`:this.bezierCurveTo(...a);break;case`Q`:this.quadraticCurveTo(...a);break;case`Z`:(this.commands.length<1||this.commands[this.commands.length-1].type!==`Z`)&&this.close()}if(this.commands.length)for(let e in this.commands[this.commands.length-1])this.commands[this.commands.length-1][e]===void 0&&(this.commands[this.commands.length-1][e]=0)}for(let t=0;t<e.length;t++){let o=e.charAt(t),c=i[i.length-1];if(`0123456789`.indexOf(o)>-1)i[i.length-1]+=o;else if(`-+`.indexOf(o)>-1){if(!r.type&&!this.commands.length&&(r.type=`L`),o===`-`)!r.type||c.indexOf(`-`)>0?a=!0:c.length?i.push(`-`):i[i.length-1]=o;else if(!r.type||c.length>0)a=!0;else continue}else if(n.indexOf(o)>-1)r.type?(s.apply(this),r={type:o}):r.type=o;else if(`SsTtAa`.indexOf(o)>-1)throw Error(`Unsupported path command: `+o+`. Currently supported commands are `+n.split(``).join(`, `)+`.`);else` ,	
\r\f\v`.indexOf(o)>-1?i.push(``):o===`.`?!r.type||c.indexOf(o)>-1?a=!0:i[i.length-1]+=o:a=!0;if(a)throw Error(`Unexpected character: `+o+` at offset `+t)}s.apply(this),t.optimize&&(this.commands=fi(this.commands));let c=t.flipY,l=t.flipYBase;if(c===!0&&t.flipYBase===void 0){let e=this.getBoundingBox();l=e.y1+e.y2}for(let e in this.commands){let n=this.commands[e];for(let r in n)[`x`,`x1`,`x2`].includes(r)?this.commands[e][r]=t.x+n[r]*t.scale:[`y`,`y1`,`y2`].includes(r)&&(this.commands[e][r]=t.y+(c?l-n[r]:n[r])*t.scale)}return this},ci.fromSVG=function(e,t){return new ci().fromSVG(e,t)},ci.prototype.moveTo=function(e,t){this.commands.push({type:`M`,x:e,y:t})},ci.prototype.lineTo=function(e,t){this.commands.push({type:`L`,x:e,y:t})},ci.prototype.curveTo=ci.prototype.bezierCurveTo=function(e,t,n,r,i,a){this.commands.push({type:`C`,x1:e,y1:t,x2:n,y2:r,x:i,y:a})},ci.prototype.quadTo=ci.prototype.quadraticCurveTo=function(e,t,n,r){this.commands.push({type:`Q`,x1:e,y1:t,x:n,y:r})},ci.prototype.close=ci.prototype.closePath=function(){this.commands.push({type:`Z`})},ci.prototype.extend=function(e){if(e.commands)e=e.commands;else if(e instanceof si){let t=e;this.moveTo(t.x1,t.y1),this.lineTo(t.x2,t.y1),this.lineTo(t.x2,t.y2),this.lineTo(t.x1,t.y2),this.close();return}Array.prototype.push.apply(this.commands,e)},ci.prototype.getBoundingBox=function(){let e=new si,t=0,n=0,r=0,i=0;for(let a=0;a<this.commands.length;a++){let o=this.commands[a];switch(o.type){case`M`:e.addPoint(o.x,o.y),t=r=o.x,n=i=o.y;break;case`L`:e.addPoint(o.x,o.y),r=o.x,i=o.y;break;case`Q`:e.addQuad(r,i,o.x1,o.y1,o.x,o.y),r=o.x,i=o.y;break;case`C`:e.addBezier(r,i,o.x1,o.y1,o.x2,o.y2,o.x,o.y),r=o.x,i=o.y;break;case`Z`:r=t,i=n;break;default:throw Error(`Unexpected path command `+o.type)}}return e.isEmpty()&&e.addPoint(0,0),e},ci.prototype.draw=function(e){let t=this._layers;if(t&&t.length){for(let n=0;n<t.length;n++)this.draw.call(t[n],e);return}let n=this._image;if(n)e.drawImage(n.image,n.x,n.y,n.width,n.height);else{e.beginPath();for(let t=0;t<this.commands.length;t+=1){let n=this.commands[t];n.type===`M`?e.moveTo(n.x,n.y):n.type===`L`?e.lineTo(n.x,n.y):n.type===`C`?e.bezierCurveTo(n.x1,n.y1,n.x2,n.y2,n.x,n.y):n.type===`Q`?e.quadraticCurveTo(n.x1,n.y1,n.x,n.y):n.type===`Z`&&this.stroke&&this.strokeWidth&&e.closePath()}this.fill&&(e.fillStyle=this.fill,e.fill()),this.stroke&&(e.strokeStyle=this.stroke,e.lineWidth=this.strokeWidth,e.stroke())}},ci.prototype.toPathData=function(e){e=function(e){return parseInt(e)===e&&(e={decimalPlaces:e,flipY:!1}),Object.assign({},{decimalPlaces:2,optimize:!0,flipY:!0,flipYBase:void 0},e)}(e);function t(t){let n=di(t,e.decimalPlaces);return Math.round(t)===n?``+n:n.toFixed(e.decimalPlaces)}function n(){let e=``;for(let n=0;n<arguments.length;n+=1){let r=t(arguments[n]);n>0&&!r.startsWith(`-`)&&(e+=` `),e+=r}return e}let r=this.commands;e.optimize&&(r=JSON.parse(JSON.stringify(this.commands)),r=fi(r));let i=e.flipY,a=e.flipYBase;if(i===!0&&a===void 0){let e=new ci;e.extend(r);let t=e.getBoundingBox();a=t.y1+t.y2}let o=``;for(let e=0;e<r.length;e+=1){let t=r[e];t.type===`M`?o+=`M`+n(t.x,i?a-t.y:t.y):t.type===`L`?o+=`L`+n(t.x,i?a-t.y:t.y):t.type===`C`?o+=`C`+n(t.x1,i?a-t.y1:t.y1,t.x2,i?a-t.y2:t.y2,t.x,i?a-t.y:t.y):t.type===`Q`?o+=`Q`+n(t.x1,i?a-t.y1:t.y1,t.x,i?a-t.y:t.y):t.type===`Z`&&(o+=`Z`)}return o},ci.prototype.toSVG=function(e,t){this._layers&&this._layers.length&&console.warn(`toSVG() does not support colr font layers yet`),this._image&&console.warn(`toSVG() does not support SVG glyphs yet`),t||=this.toPathData(e);let n=`<path d="`;return n+=t,n+=`"`,this.fill!==void 0&&this.fill!==`black`&&(this.fill===null?n+=` fill="none"`:n+=` fill="`+this.fill+`"`),this.stroke&&(n+=` stroke="`+this.stroke+`" stroke-width="`+this.strokeWidth+`"`),n+=`/>`},ci.prototype.toDOMElement=function(e,t){this._layers&&this._layers.length&&console.warn(`toDOMElement() does not support colr font layers yet`),t||=this.toPathData(e);let n=document.createElementNS(`http://www.w3.org/2000/svg`,`path`);return n.setAttribute(`d`,t),this.fill!==void 0&&this.fill!==`black`&&(this.fill===null?n.setAttribute(`fill`,`none`):n.setAttribute(`fill`,this.fill)),this.stroke&&(n.setAttribute(`stroke`,this.stroke),n.setAttribute(`stroke-width`,this.strokeWidth)),n};var pi=ci;function mi(e){throw Error(e)}function hi(e,t){e||mi(t)}var U={fail:mi,argument:hi,assert:hi},gi=32768,_i=0x80000000,vi=-32768,yi=32767+1/65536,bi={},W={},xi={};function Si(e){return function(){return e}}W.BYTE=function(e){return U.argument(e>=0&&e<=255,`Byte value should be between 0 and 255.`),[e]},xi.BYTE=Si(1),W.CHAR=function(e){return[e.charCodeAt(0)]},xi.CHAR=Si(1),W.CHARARRAY=function(e){e??(e=``,console.warn(`CHARARRAY with undefined or null value encountered and treated as an empty string. This is probably caused by a missing glyph name.`));let t=[];for(let n=0;n<e.length;n+=1)t[n]=e.charCodeAt(n);return t},xi.CHARARRAY=function(e){return e===void 0?0:e.length},W.USHORT=function(e){return[e>>8&255,e&255]},xi.USHORT=Si(2),W.SHORT=function(e){return e>=gi&&(e=-(2*gi-e)),[e>>8&255,e&255]},xi.SHORT=Si(2),W.UINT24=function(e){return[e>>16&255,e>>8&255,e&255]},xi.UINT24=Si(3),W.ULONG=function(e){return[e>>24&255,e>>16&255,e>>8&255,e&255]},xi.ULONG=Si(4),W.LONG=function(e){return e>=_i&&(e=-(2*_i-e)),[e>>24&255,e>>16&255,e>>8&255,e&255]},xi.LONG=Si(4),W.FLOAT=function(e){if(e>yi||e<vi)throw Error(`Value ${e} is outside the range of representable values in 16.16 format`);let t=Math.round(e*65536)|0;return W.ULONG(t)},xi.FLOAT=xi.ULONG,W.FIXED=W.ULONG,xi.FIXED=xi.ULONG,W.FWORD=W.SHORT,xi.FWORD=xi.SHORT,W.UFWORD=W.USHORT,xi.UFWORD=xi.USHORT,W.F2DOT14=function(e){return W.USHORT(e*16384)},xi.F2DOT14=xi.USHORT,W.LONGDATETIME=function(e){return[0,0,0,0,e>>24&255,e>>16&255,e>>8&255,e&255]},xi.LONGDATETIME=Si(8),W.TAG=function(e){return U.argument(e.length===4,`Tag should be exactly 4 ASCII characters.`),[e.charCodeAt(0),e.charCodeAt(1),e.charCodeAt(2),e.charCodeAt(3)]},xi.TAG=Si(4),W.Card8=W.BYTE,xi.Card8=xi.BYTE,W.Card16=W.USHORT,xi.Card16=xi.USHORT,W.OffSize=W.BYTE,xi.OffSize=xi.BYTE,W.SID=W.USHORT,xi.SID=xi.USHORT,W.NUMBER=function(e){return e>=-107&&e<=107?[e+139]:e>=108&&e<=1131?(e-=108,[(e>>8)+247,e&255]):e>=-1131&&e<=-108?(e=-e-108,[(e>>8)+251,e&255]):e>=-32768&&e<=32767?W.NUMBER16(e):W.NUMBER32(e)},xi.NUMBER=function(e){return W.NUMBER(e).length},W.NUMBER16=function(e){return[28,e>>8&255,e&255]},xi.NUMBER16=Si(3),W.NUMBER32=function(e){return[29,e>>24&255,e>>16&255,e>>8&255,e&255]},xi.NUMBER32=Si(5),W.REAL=function(e){let t=e.toString(),n=/\.(\d*?)(?:9{5,20}|0{5,20})\d{0,2}(?:e(.+)|$)/.exec(t);if(n){let r=parseFloat(`1e`+((n[2]?+n[2]:0)+n[1].length));t=(Math.round(e*r)/r).toString()}let r=``;for(let e=0,n=t.length;e<n;e+=1){let n=t[e];r+=n===`e`?t[++e]===`-`?`c`:`b`:n===`.`?`a`:n===`-`?`e`:n}r+=r.length&1?`f`:`ff`;let i=[30];for(let e=0,t=r.length;e<t;e+=2)i.push(parseInt(r.substr(e,2),16));return i},xi.REAL=function(e){return W.REAL(e).length},W.NAME=W.CHARARRAY,xi.NAME=xi.CHARARRAY,W.STRING=W.CHARARRAY,xi.STRING=xi.CHARARRAY,bi.UTF8=function(e,t,n){let r=[];for(let i=0;i<n;i++,t+=1)r[i]=e.getUint8(t);return String.fromCharCode.apply(null,r)},bi.UTF16=function(e,t,n){let r=[],i=n/2;for(let n=0;n<i;n++,t+=2)r[n]=e.getUint16(t);return String.fromCharCode.apply(null,r)},W.UTF16=function(e){let t=[];for(let n=0;n<e.length;n+=1){let r=e.charCodeAt(n);t[t.length]=r>>8&255,t[t.length]=r&255}return t},xi.UTF16=function(e){return e.length*2};var Ci={"x-mac-croatian":`ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®Š™´¨≠ŽØ∞±≤≥∆µ∂∑∏š∫ªºΩžø¿¡¬√ƒ≈Ć«Č…\xA0ÀÃÕŒœĐ—“”‘’÷◊©⁄€‹›Æ»–·‚„‰ÂćÁčÈÍÎÏÌÓÔđÒÚÛÙıˆ˜¯πË˚¸Êæˇ`,"x-mac-cyrillic":`АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ†°Ґ£§•¶І®©™Ђђ≠Ѓѓ∞±≤≥іµґЈЄєЇїЉљЊњјЅ¬√ƒ≈∆«»…\xA0ЋћЌќѕ–—“”‘’÷„ЎўЏџ№Ёёяабвгдежзийклмнопрстуфхцчшщъыьэю`,"x-mac-gaelic":`ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØḂ±≤≥ḃĊċḊḋḞḟĠġṀæøṁṖṗɼƒſṠ«»…\xA0ÀÃÕŒœ–—“”‘’ṡẛÿŸṪ€‹›Ŷŷṫ·Ỳỳ⁊ÂÊÁËÈÍÎÏÌÓÔ♣ÒÚÛÙıÝýŴŵẄẅẀẁẂẃ`,"x-mac-greek":`Ä¹²É³ÖÜ΅àâä΄¨çéèêë£™îï•½‰ôö¦€ùûü†ΓΔΘΛΞΠß®©ΣΪ§≠°·Α±≤≥¥ΒΕΖΗΙΚΜΦΫΨΩάΝ¬ΟΡ≈Τ«»…\xA0ΥΧΆΈœ–―“”‘’÷ΉΊΌΎέήίόΏύαβψδεφγηιξκλμνοπώρστθωςχυζϊϋΐΰ­`,"x-mac-icelandic":`ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûüÝ°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»…\xA0ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€ÐðÞþý·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ`,"x-mac-inuit":`ᐃᐄᐅᐆᐊᐋᐱᐲᐳᐴᐸᐹᑉᑎᑏᑐᑑᑕᑖᑦᑭᑮᑯᑰᑲᑳᒃᒋᒌᒍᒎᒐᒑ°ᒡᒥᒦ•¶ᒧ®©™ᒨᒪᒫᒻᓂᓃᓄᓅᓇᓈᓐᓯᓰᓱᓲᓴᓵᔅᓕᓖᓗᓘᓚᓛᓪᔨᔩᔪᔫᔭ…\xA0ᔮᔾᕕᕖᕗ–—“”‘’ᕘᕙᕚᕝᕆᕇᕈᕉᕋᕌᕐᕿᖀᖁᖂᖃᖄᖅᖏᖐᖑᖒᖓᖔᖕᙱᙲᙳᙴᙵᙶᖖᖠᖡᖢᖣᖤᖥᖦᕼŁł`,"x-mac-ce":`ÄĀāÉĄÖÜáąČäčĆćéŹźĎíďĒēĖóėôöõúĚěü†°Ę£§•¶ß®©™ę¨≠ģĮįĪ≤≥īĶ∂∑łĻļĽľĹĺŅņŃ¬√ńŇ∆«»…\xA0ňŐÕőŌ–—“”‘’÷◊ōŔŕŘ‹›řŖŗŠ‚„šŚśÁŤťÍŽžŪÓÔūŮÚůŰűŲųÝýķŻŁżĢˇ`,macintosh:`ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»…\xA0ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›ﬁﬂ‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ`,"x-mac-romanian":`ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ĂȘ∞±≤≥¥µ∂∑∏π∫ªºΩăș¿¡¬√ƒ≈∆«»…\xA0ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›Țț‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ`,"x-mac-turkish":`ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»…\xA0ÀÃÕŒœ–—“”‘’÷◊ÿŸĞğİıŞş‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙˆ˜¯˘˙˚¸˝˛ˇ`};bi.MACSTRING=function(e,t,n,r){let i=Ci[r];if(i===void 0)return;let a=``;for(let r=0;r<n;r++){let n=e.getUint8(t+r);a+=n<=127?String.fromCharCode(n):i[n&127]}return a};var wi=typeof WeakMap==`function`&&new WeakMap,Ti,Ei=function(e){if(!Ti){Ti={};for(let e in Ci)Ti[e]=new String(e)}let t=Ti[e];if(t===void 0)return;if(wi){let e=wi.get(t);if(e!==void 0)return e}let n=Ci[e];if(n===void 0)return;let r={};for(let e=0;e<n.length;e++)r[n.charCodeAt(e)]=e+128;return wi&&wi.set(t,r),r};function ea(e){return e>=-128&&e<=127}function ta(e,t,n){let r=0,i=e.length;for(;t<i&&r<64&&e[t]===0;)++t,++r;return n.push(128|r-1),t}function na(e,t,n){let r=0,i=e.length,a=t;for(;a<i&&r<64;){let t=e[a];if(!ea(t)||t===0&&a+1<i&&e[a+1]===0)break;++a,++r}n.push(r-1);for(let r=t;r<a;++r)n.push(e[r]+256&255);return a}function ra(e,t,n){let r=0,i=e.length,a=t;for(;a<i&&r<64;){let t=e[a];if(t===0||ea(t)&&a+1<i&&ea(e[a+1]))break;++a,++r}n.push(64|r-1);for(let r=t;r<a;++r){let t=e[r];n.push(t+65536>>8&255,t+256&255)}return a}W.MACSTRING=function(e,t){let n=Ei(t);if(n===void 0)return;let r=[];for(let t=0;t<e.length;t++){let i=e.charCodeAt(t);if(i>=128&&(i=n[i])===void 0)return;r[t]=i}return r},xi.MACSTRING=function(e,t){let n=W.MACSTRING(e,t);return n===void 0?0:n.length},W.VARDELTAS=function(e){let t=0,n=[];for(;t<e.length;){let r=e[t];t=r===0?ta(e,t,n):r>=-128&&r<=127?na(e,t,n):ra(e,t,n)}return n},W.INDEX=function(e){let t=1,n=[t],r=[];for(let i=0;i<e.length;i+=1){let a=W.OBJECT(e[i]);Array.prototype.push.apply(r,a),t+=a.length,n.push(t)}if(r.length===0)return[0,0];let i=[],a=1+Math.floor(Math.log(t)/Math.log(2))/8|0,o=[void 0,W.BYTE,W.USHORT,W.UINT24,W.ULONG][a];for(let e=0;e<n.length;e+=1){let t=o(n[e]);Array.prototype.push.apply(i,t)}return Array.prototype.concat(W.Card16(e.length),W.OffSize(a),i,r)},xi.INDEX=function(e){return W.INDEX(e).length},W.DICT=function(e){let t=[],n=Object.keys(e),r=n.length;for(let i=0;i<r;i+=1){let r=parseInt(n[i],0),a=e[r],o=W.OPERAND(a.value,a.type),s=W.OPERATOR(r);for(let e=0;e<o.length;e++)t.push(o[e]);for(let e=0;e<s.length;e++)t.push(s[e])}return t},xi.DICT=function(e){return W.DICT(e).length},W.OPERATOR=function(e){return e<1200?[e]:[12,e-1200]},W.OPERAND=function(e,t){let n=[];if(Array.isArray(t))for(let r=0;r<t.length;r+=1){U.argument(e.length===t.length,`Not enough arguments given for type`+t);let i=W.OPERAND(e[r],t[r]);for(let e=0;e<i.length;e++)n.push(i[e])}else if(t===`SID`){let t=W.NUMBER(e);for(let e=0;e<t.length;e++)n.push(t[e])}else if(t===`offset`){let t=W.NUMBER32(e);for(let e=0;e<t.length;e++)n.push(t[e])}else if(t===`number`){let t=W.NUMBER(e);for(let e=0;e<t.length;e++)n.push(t[e])}else if(t===`real`){let t=W.REAL(e);for(let e=0;e<t.length;e++)n.push(t[e])}else throw Error(`Unknown operand type `+t);return n},W.OP=W.BYTE,xi.OP=xi.BYTE;var ia=typeof WeakMap==`function`&&new WeakMap;function aa(e,t,n){if(t&&t.length)for(let e=0;e<t.length;e+=1){let n=t[e];this[n.name]=n.value}if(this.tableName=e,this.fields=t,n){let e=Object.keys(n);for(let t=0;t<e.length;t+=1){let r=e[t],i=n[r];this[r]!==void 0&&(this[r]=i)}}}function oa(e,t,n){n===void 0&&(n=t.length);let r=Array(t.length+1);r[0]={name:e+`Count`,type:`USHORT`,value:n};for(let n=0;n<t.length;n++)r[n+1]={name:e+n,type:`USHORT`,value:t[n]};return r}function sa(e,t,n){let r=t.length,i=Array(r+1);i[0]={name:e+`Count`,type:`USHORT`,value:r};for(let a=0;a<r;a++)i[a+1]={name:e+a,type:`TABLE`,value:n(t[a],a)};return i}function ca(e,t,n){let r=t.length,i=[];i[0]={name:e+`Count`,type:`USHORT`,value:r};for(let e=0;e<r;e++)i=i.concat(n(t[e],e));return i}function la(e){e.format===1?aa.call(this,`coverageTable`,[{name:`coverageFormat`,type:`USHORT`,value:1}].concat(oa(`glyph`,e.glyphs))):e.format===2?aa.call(this,`coverageTable`,[{name:`coverageFormat`,type:`USHORT`,value:2}].concat(ca(`rangeRecord`,e.ranges,function(e,t){return[{name:`startGlyphID`+t,type:`USHORT`,value:e.start},{name:`endGlyphID`+t,type:`USHORT`,value:e.end},{name:`startCoverageIndex`+t,type:`USHORT`,value:e.index}]}))):U.assert(!1,`Coverage format must be 1 or 2.`)}function ua(e){aa.call(this,`scriptListTable`,ca(`scriptRecord`,e,function(e,t){let n=e.script,r=n.defaultLangSys;return U.assert(!!r,`Unable to write GSUB: script `+e.tag+` has no default language system.`),[{name:`scriptTag`+t,type:`TAG`,value:e.tag},{name:`script`+t,type:`TABLE`,value:new aa(`scriptTable`,[{name:`defaultLangSys`,type:`TABLE`,value:new aa(`defaultLangSys`,[{name:`lookupOrder`,type:`USHORT`,value:0},{name:`reqFeatureIndex`,type:`USHORT`,value:r.reqFeatureIndex}].concat(oa(`featureIndex`,r.featureIndexes)))}].concat(ca(`langSys`,n.langSysRecords,function(e,t){let n=e.langSys;return[{name:`langSysTag`+t,type:`TAG`,value:e.tag},{name:`langSys`+t,type:`TABLE`,value:new aa(`langSys`,[{name:`lookupOrder`,type:`USHORT`,value:0},{name:`reqFeatureIndex`,type:`USHORT`,value:n.reqFeatureIndex}].concat(oa(`featureIndex`,n.featureIndexes)))}]})))}]}))}function da(e){aa.call(this,`featureListTable`,ca(`featureRecord`,e,function(e,t){let n=e.feature;return[{name:`featureTag`+t,type:`TAG`,value:e.tag},{name:`feature`+t,type:`TABLE`,value:new aa(`featureTable`,[{name:`featureParams`,type:`USHORT`,value:n.featureParams}].concat(oa(`lookupListIndex`,n.lookupListIndexes)))}]}))}function fa(e,t){aa.call(this,`lookupListTable`,sa(`lookup`,e,function(e){let n=t[e.lookupType];return U.assert(!!n,`Unable to write GSUB lookup type `+e.lookupType+` tables.`),new aa(`lookupTable`,[{name:`lookupType`,type:`USHORT`,value:e.lookupType},{name:`lookupFlag`,type:`USHORT`,value:e.lookupFlag}].concat(sa(`subtable`,e.subtables,n)))}))}function pa(e){e.format===1?aa.call(this,`classDefTable`,[{name:`classFormat`,type:`USHORT`,value:1},{name:`startGlyphID`,type:`USHORT`,value:e.startGlyph}].concat(oa(`glyph`,e.classes))):e.format===2?aa.call(this,`classDefTable`,[{name:`classFormat`,type:`USHORT`,value:2}].concat(ca(`rangeRecord`,e.ranges,function(e,t){return[{name:`startGlyphID`+t,type:`USHORT`,value:e.start},{name:`endGlyphID`+t,type:`USHORT`,value:e.end},{name:`class`+t,type:`USHORT`,value:e.classId}]}))):U.assert(!1,`Class format must be 1 or 2.`)}W.CHARSTRING=function(e){if(ia){let t=ia.get(e);if(t!==void 0)return t}let t=[],n=e.length;for(let r=0;r<n;r+=1){let n=e[r],i=W[n.type](n.value);for(let e=0;e<i.length;e++)t.push(i[e])}return ia&&ia.set(e,t),t},xi.CHARSTRING=function(e){return W.CHARSTRING(e).length},W.OBJECT=function(e){let t=W[e.type];return U.argument(t!==void 0,`No encoding function for type `+e.type),t(e.value)},xi.OBJECT=function(e){let t=xi[e.type];return U.argument(t!==void 0,`No sizeOf function for type `+e.type),t(e.value)},W.TABLE=function(e){let t=[],n=(e.fields||[]).length,r=[],i=[];for(let a=0;a<n;a+=1){let n=e.fields[a],o=W[n.type];U.argument(o!==void 0,`No encoding function for field type `+n.type+` (`+n.name+`)`);let s=e[n.name];s===void 0&&(s=n.value);let c=o(s);if(n.type===`TABLE`)s.fields!==null&&(i.push(t.length),r.push(c)),t.push(0,0);else for(let e=0;e<c.length;e++)t.push(c[e])}for(let n=0;n<r.length;n+=1){let a=i[n],o=t.length;U.argument(o<65536,`Table `+e.tableName+` too big.`),t[a]=o>>8,t[a+1]=o&255;for(let e=0;e<r[n].length;e++)t.push(r[n][e])}return t},xi.TABLE=function(e){let t=0,n=(e.fields||[]).length;for(let r=0;r<n;r+=1){let n=e.fields[r],i=xi[n.type];U.argument(i!==void 0,`No sizeOf function for field type `+n.type+` (`+n.name+`)`);let a=e[n.name];a===void 0&&(a=n.value),t+=i(a),n.type===`TABLE`&&(t+=2)}return t},W.RECORD=W.TABLE,xi.RECORD=xi.TABLE,W.LITERAL=function(e){return e},xi.LITERAL=function(e){return e.length},aa.prototype.encode=function(){return W.TABLE(this)},aa.prototype.sizeOf=function(){return xi.TABLE(this)},la.prototype=Object.create(aa.prototype),la.prototype.constructor=la,ua.prototype=Object.create(aa.prototype),ua.prototype.constructor=ua,da.prototype=Object.create(aa.prototype),da.prototype.constructor=da,fa.prototype=Object.create(aa.prototype),fa.prototype.constructor=fa,pa.prototype=Object.create(aa.prototype),pa.prototype.constructor=pa;var G={Table:aa,Record:aa,Coverage:la,ClassDef:pa,ScriptList:ua,FeatureList:da,LookupList:fa,ushortList:oa,tableList:sa,recordList:ca};function ma(e,t){return e.getUint8(t)}function ha(e,t){return e.getUint16(t,!1)}function ga(e,t){return(e.getUint16(t)<<8)+e.getUint8(t+2)}function _a(e,t){return e.getUint32(t,!1)}function va(e,t){return e.getInt16(t,!1)+e.getUint16(t+2,!1)/65535}var ya={byte:1,uShort:2,f2dot14:2,short:2,uInt24:3,uLong:4,fixed:4,longDateTime:8,tag:4},ba={LONG_WORDS:32768,WORD_DELTA_COUNT_MASK:32767,SHARED_POINT_NUMBERS:32768,COUNT_MASK:4095,EMBEDDED_PEAK_TUPLE:32768,INTERMEDIATE_REGION:16384,PRIVATE_POINT_NUMBERS:8192,TUPLE_INDEX_MASK:4095,POINTS_ARE_WORDS:128,POINT_RUN_COUNT_MASK:127,DELTAS_ARE_ZERO:128,DELTAS_ARE_WORDS:64,DELTA_RUN_COUNT_MASK:63,INNER_INDEX_BIT_COUNT_MASK:15,MAP_ENTRY_SIZE_MASK:48};function K(e,t){this.data=e,this.offset=t,this.relativeOffset=0}K.prototype.parseByte=function(){let e=this.data.getUint8(this.offset+this.relativeOffset);return this.relativeOffset+=1,e},K.prototype.parseChar=function(){let e=this.data.getInt8(this.offset+this.relativeOffset);return this.relativeOffset+=1,e},K.prototype.parseCard8=K.prototype.parseByte,K.prototype.parseUShort=function(){let e=this.data.getUint16(this.offset+this.relativeOffset);return this.relativeOffset+=2,e},K.prototype.parseCard16=K.prototype.parseUShort,K.prototype.parseSID=K.prototype.parseUShort,K.prototype.parseOffset16=K.prototype.parseUShort,K.prototype.parseShort=function(){let e=this.data.getInt16(this.offset+this.relativeOffset);return this.relativeOffset+=2,e},K.prototype.parseF2Dot14=function(){let e=this.data.getInt16(this.offset+this.relativeOffset)/16384;return this.relativeOffset+=2,e},K.prototype.parseUInt24=function(){let e=ga(this.data,this.offset+this.relativeOffset);return this.relativeOffset+=3,e},K.prototype.parseULong=function(){let e=_a(this.data,this.offset+this.relativeOffset);return this.relativeOffset+=4,e},K.prototype.parseLong=function(){let e=function(e,t){return e.getInt32(t,!1)}(this.data,this.offset+this.relativeOffset);return this.relativeOffset+=4,e},K.prototype.parseOffset32=K.prototype.parseULong,K.prototype.parseFixed=function(){let e=va(this.data,this.offset+this.relativeOffset);return this.relativeOffset+=4,e},K.prototype.parseString=function(e){let t=this.data,n=this.offset+this.relativeOffset,r=``;this.relativeOffset+=e;for(let i=0;i<e;i++)r+=String.fromCharCode(t.getUint8(n+i));return r},K.prototype.parseTag=function(){return this.parseString(4)},K.prototype.parseLongDateTime=function(){let e=_a(this.data,this.offset+this.relativeOffset+4);return e-=0x7c25b080,this.relativeOffset+=8,e},K.prototype.parseVersion=function(e){let t=ha(this.data,this.offset+this.relativeOffset),n=ha(this.data,this.offset+this.relativeOffset+2);return this.relativeOffset+=4,e===void 0&&(e=4096),t+n/e/10},K.prototype.skip=function(e,t){t===void 0&&(t=1),this.relativeOffset+=ya[e]*t},K.prototype.parseULongList=function(e){e===void 0&&(e=this.parseULong());let t=Array(e),n=this.data,r=this.offset+this.relativeOffset;for(let i=0;i<e;i++)t[i]=n.getUint32(r),r+=4;return this.relativeOffset+=e*4,t},K.prototype.parseOffset16List=K.prototype.parseUShortList=function(e){e===void 0&&(e=this.parseUShort());let t=Array(e),n=this.data,r=this.offset+this.relativeOffset;for(let i=0;i<e;i++)t[i]=n.getUint16(r),r+=2;return this.relativeOffset+=e*2,t},K.prototype.parseShortList=function(e){let t=Array(e),n=this.data,r=this.offset+this.relativeOffset;for(let i=0;i<e;i++)t[i]=n.getInt16(r),r+=2;return this.relativeOffset+=e*2,t},K.prototype.parseByteList=function(e){let t=Array(e),n=this.data,r=this.offset+this.relativeOffset;for(let i=0;i<e;i++)t[i]=n.getUint8(r++);return this.relativeOffset+=e,t},K.prototype.parseList=function(e,t){t||(t=e,e=this.parseUShort());let n=Array(e);for(let r=0;r<e;r++)n[r]=t.call(this);return n},K.prototype.parseList32=function(e,t){t||(t=e,e=this.parseULong());let n=Array(e);for(let r=0;r<e;r++)n[r]=t.call(this);return n},K.prototype.parseRecordList=function(e,t){t||(t=e,e=this.parseUShort());let n=Array(e),r=Object.keys(t);for(let i=0;i<e;i++){let e={};for(let n=0;n<r.length;n++){let i=r[n];e[i]=t[i].call(this)}n[i]=e}return n},K.prototype.parseRecordList32=function(e,t){t||(t=e,e=this.parseULong());let n=Array(e),r=Object.keys(t);for(let i=0;i<e;i++){let e={};for(let n=0;n<r.length;n++){let i=r[n];e[i]=t[i].call(this)}n[i]=e}return n},K.prototype.parseTupleRecords=function(e,t){let n=[];for(let r=0;r<e;r++){let e=[];for(let n=0;n<t;n++)e.push(this.parseF2Dot14());n.push(e)}return n},K.prototype.parseStruct=function(e){if(typeof e==`function`)return e.call(this);{let t=Object.keys(e),n={};for(let r=0;r<t.length;r++){let i=t[r];n[i]=e[i].call(this)}return n}},K.prototype.parseValueRecord=function(e){if(e===void 0&&(e=this.parseUShort()),e===0)return;let t={};return e&1&&(t.xPlacement=this.parseShort()),e&2&&(t.yPlacement=this.parseShort()),e&4&&(t.xAdvance=this.parseShort()),e&8&&(t.yAdvance=this.parseShort()),e&16&&(t.xPlaDevice=void 0,this.parseShort()),e&32&&(t.yPlaDevice=void 0,this.parseShort()),e&64&&(t.xAdvDevice=void 0,this.parseShort()),e&128&&(t.yAdvDevice=void 0,this.parseShort()),t},K.prototype.parseValueRecordList=function(){let e=this.parseUShort(),t=this.parseUShort(),n=Array(t);for(let r=0;r<t;r++)n[r]=this.parseValueRecord(e);return n},K.prototype.parsePointer=function(e){let t=this.parseOffset16();if(t>0)return new K(this.data,this.offset+t).parseStruct(e)},K.prototype.parsePointer32=function(e){let t=this.parseOffset32();if(t>0)return new K(this.data,this.offset+t).parseStruct(e)},K.prototype.parseListOfLists=function(e){let t=this.parseOffset16List(),n=t.length,r=this.relativeOffset,i=Array(n);for(let r=0;r<n;r++){let n=t[r];if(n===0)i[r]=void 0;else if(this.relativeOffset=n,e){let t=this.parseOffset16List(),a=Array(t.length);for(let r=0;r<t.length;r++)this.relativeOffset=n+t[r],a[r]=e.call(this);i[r]=a}else i[r]=this.parseUShortList()}return this.relativeOffset=r,i},K.prototype.parseCoverage=function(){let e=this.offset+this.relativeOffset,t=this.parseUShort(),n=this.parseUShort();if(t===1)return{format:1,glyphs:this.parseUShortList(n)};if(t===2){let e=Array(n);for(let t=0;t<n;t++)e[t]={start:this.parseUShort(),end:this.parseUShort(),index:this.parseUShort()};return{format:2,ranges:e}}throw Error(`0x`+e.toString(16)+`: Coverage format must be 1 or 2.`)},K.prototype.parseClassDef=function(){let e=this.offset+this.relativeOffset,t=this.parseUShort();return t===1?{format:1,startGlyph:this.parseUShort(),classes:this.parseUShortList()}:t===2?{format:2,ranges:this.parseRecordList({start:K.uShort,end:K.uShort,classId:K.uShort})}:(console.warn(`0x${e.toString(16)}: This font file uses an invalid ClassDef format of ${t}. It might be corrupted and should be reacquired if it doesn't display as intended.`),{format:t})},K.list=function(e,t){return function(){return this.parseList(e,t)}},K.list32=function(e,t){return function(){return this.parseList32(e,t)}},K.recordList=function(e,t){return function(){return this.parseRecordList(e,t)}},K.recordList32=function(e,t){return function(){return this.parseRecordList32(e,t)}},K.pointer=function(e){return function(){return this.parsePointer(e)}},K.pointer32=function(e){return function(){return this.parsePointer32(e)}},K.tag=K.prototype.parseTag,K.byte=K.prototype.parseByte,K.uShort=K.offset16=K.prototype.parseUShort,K.uShortList=K.prototype.parseUShortList,K.uInt24=K.prototype.parseUInt24,K.uLong=K.offset32=K.prototype.parseULong,K.uLongList=K.prototype.parseULongList,K.fixed=K.prototype.parseFixed,K.f2Dot14=K.prototype.parseF2Dot14,K.struct=K.prototype.parseStruct,K.coverage=K.prototype.parseCoverage,K.classDef=K.prototype.parseClassDef;var xa={reserved:K.uShort,reqFeatureIndex:K.uShort,featureIndexes:K.uShortList};K.prototype.parseScriptList=function(){return this.parsePointer(K.recordList({tag:K.tag,script:K.pointer({defaultLangSys:K.pointer(xa),langSysRecords:K.recordList({tag:K.tag,langSys:K.pointer(xa)})})}))||[]},K.prototype.parseFeatureList=function(){return this.parsePointer(K.recordList({tag:K.tag,feature:K.pointer({featureParams:K.offset16,lookupListIndexes:K.uShortList})}))||[]},K.prototype.parseLookupList=function(e){return this.parsePointer(K.list(K.pointer(function(){let t=this.parseUShort();U.argument(1<=t&&t<=9,`GPOS/GSUB lookup type `+t+` unknown.`);let n=this.parseUShort(),r=n&16;return{lookupType:t,lookupFlag:n,subtables:this.parseList(K.pointer(e[t])),markFilteringSet:r?this.parseUShort():void 0}})))||[]},K.prototype.parseFeatureVariationsList=function(){return this.parsePointer32(function(){let e=this.parseUShort(),t=this.parseUShort();return U.argument(e===1&&t<1,`GPOS/GSUB feature variations table unknown.`),this.parseRecordList32({conditionSetOffset:K.offset32,featureTableSubstitutionOffset:K.offset32})})||[]},K.prototype.parseVariationStore=function(){let e=this.relativeOffset,t=this.parseUShort(),n={itemVariationStore:this.parseItemVariationStore()};return this.relativeOffset=e+t+2,n},K.prototype.parseItemVariationStore=function(){let e=this.relativeOffset,t={format:this.parseUShort(),variationRegions:[],itemVariationSubtables:[]},n=this.parseOffset32(),r=this.parseUShort(),i=this.parseULongList(r);this.relativeOffset=e+n,t.variationRegions=this.parseVariationRegionList();for(let n=0;n<r;n++){let r=i[n];this.relativeOffset=e+r,t.itemVariationSubtables.push(this.parseItemVariationSubtable())}return t},K.prototype.parseVariationRegionList=function(){let e=this.parseUShort(),t=this.parseUShort();return this.parseRecordList(t,{regionAxes:K.recordList(e,{startCoord:K.f2Dot14,peakCoord:K.f2Dot14,endCoord:K.f2Dot14})})},K.prototype.parseItemVariationSubtable=function(){let e=this.parseUShort(),t=this.parseUShort(),n=this.parseUShortList(),r=n.length;return{regionIndexes:n,deltaSets:e&&r?this.parseDeltaSets(e,t,r):[]}},K.prototype.parseDeltaSetIndexMap=function(){let e=this.parseByte(),t=this.parseByte(),n=[],r=0;switch(e){case 0:r=this.parseUShort();break;case 1:r=this.parseULong();break;default:console.error(`unsupported DeltaSetIndexMap format ${e}`)}if(!r)return{format:e,entryFormat:t};let i=(t&ba.INNER_INDEX_BIT_COUNT_MASK)+1,a=((t&ba.MAP_ENTRY_SIZE_MASK)>>4)+1;for(let e=0;e<r;e++){let e;if(a===1)e=this.parseByte();else if(a===2)e=this.parseUShort();else if(a===3)e=this.parseUInt24();else if(a===4)e=this.parseULong();else throw Error(`Invalid entry size of ${a}`);let t=e>>i,r=e&(1<<i)-1;n.push({outerIndex:t,innerIndex:r})}return{format:e,entryFormat:t,map:n}},K.prototype.parseDeltaSets=function(e,t,n){let r=Array.from({length:e},()=>[]),i=t&ba.LONG_WORDS,a=t&ba.WORD_DELTA_COUNT_MASK;if(a>n)throw Error(`wordCount must be less than or equal to regionIndexCount`);let o=(i?this.parseLong:this.parseShort).bind(this),s=(i?this.parseShort:this.parseChar).bind(this);for(let t=0;t<e;t++)for(let e=0;e<n;e++)e<a?r[t].push(o()):r[t].push(s());return r},K.prototype.parseTupleVariationStoreList=function(e,t,n){let r=this.parseUShort(),i=this.parseUShort()&1,a=this.parseOffset32(),o=(i?this.parseULong:this.parseUShort).bind(this),s={},c=o(),l;i||(c*=2);for(let u=0;u<r;u++){l=o(),i||(l*=2);let r=l-c;s[u]=r?this.parseTupleVariationStore(a+c,e,t,n,u):void 0,c=l}return s},K.prototype.parseTupleVariationStore=function(e,t,n,r,i){let a=this.relativeOffset;this.relativeOffset=e,n===`cvar`&&(this.relativeOffset+=4);let o=this.parseUShort(),s=!!(o&ba.SHARED_POINT_NUMBERS),c=o&ba.COUNT_MASK,l=this.parseOffset16(),u=[],d=[];for(let e=0;e<c;e++){let e=this.parseTupleVariationHeader(t,n);u.push(e)}this.relativeOffset!==e+l&&(console.warn(`Unexpected offset after parsing tuple variation headers! Expected ${e+l}, actually ${this.relativeOffset}`),this.relativeOffset=e+l),s&&(d=this.parsePackedPointNumbers());let f=this.relativeOffset;for(let e=0;e<c;e++){let t=u[e];t.privatePoints=[],this.relativeOffset=f,n===`cvar`&&!t.peakTuple&&console.warn(`An embedded peak tuple is required in TupleVariationHeaders for the cvar table.`),t.flags.privatePointNumbers&&(t.privatePoints=this.parsePackedPointNumbers()),delete t.flags;let a=this.offset,o=this.relativeOffset,s=e=>{let s,c,l=()=>{let e=0;if(n===`gvar`){if(!(e=t.privatePoints.length||d.length)){let t=r.get(i);t.path,e=t.points.length,e+=4}}else n===`cvar`&&(e=r.length);this.offset=a,this.relativeOffset=o,s=this.parsePackedDeltas(e),n===`gvar`&&(c=this.parsePackedDeltas(e))};return{configurable:!0,get:function(){return s===void 0&&l(),e===`deltasY`?c:s},set:function(t){s===void 0&&l(),e===`deltasY`?c=t:s=t}}};Object.defineProperty(t,"deltas",s.call(this,`deltas`)),n===`gvar`&&Object.defineProperty(t,"deltasY",s.call(this,`deltasY`)),f+=t.variationDataSize,delete t.variationDataSize}this.relativeOffset=a;let p={headers:u};return p.sharedPoints=d,p},K.prototype.parseTupleVariationHeader=function(e,t){let n=this.parseUShort(),r=this.parseUShort(),i=!!(r&ba.EMBEDDED_PEAK_TUPLE),a=!!(r&ba.INTERMEDIATE_REGION),o=!!(r&ba.PRIVATE_POINT_NUMBERS),s=i?void 0:r&ba.TUPLE_INDEX_MASK,c={variationDataSize:n,peakTuple:i?this.parseTupleRecords(1,e)[0]:void 0,intermediateStartTuple:a?this.parseTupleRecords(1,e)[0]:void 0,intermediateEndTuple:a?this.parseTupleRecords(1,e)[0]:void 0,flags:{embeddedPeakTuple:i,intermediateRegion:a,privatePointNumbers:o}};return t===`gvar`&&(c.sharedTupleRecordsIndex=s),c},K.prototype.parsePackedPointNumbers=function(){let e=this.parseByte(),t=[],n=e;if(e>=128){let t=this.parseByte();n=(e&ba.POINT_RUN_COUNT_MASK)<<8|t}let r=0;for(;t.length<n;){let e=this.parseByte(),i=!!(e&ba.POINTS_ARE_WORDS),a=(e&ba.POINT_RUN_COUNT_MASK)+1;for(let e=0;e<a&&t.length<n;e++){let e;e=i?this.parseUShort():this.parseByte(),r+=e,t.push(r)}}return t},K.prototype.parsePackedDeltas=function(e){let t=[];for(;t.length<e;){let n=this.parseByte(),r=!!(n&ba.DELTAS_ARE_ZERO),i=!!(n&ba.DELTAS_ARE_WORDS),a=(n&ba.DELTA_RUN_COUNT_MASK)+1;for(let n=0;n<a&&t.length<e;n++)r?t.push(0):i?t.push(this.parseShort()):t.push(this.parseChar())}return t};var q={getByte:ma,getCard8:ma,getUShort:ha,getCard16:ha,getShort:function(e,t){return e.getInt16(t,!1)},getUInt24:ga,getULong:_a,getFixed:va,getTag:function(e,t){let n=``;for(let r=t;r<t+4;r+=1)n+=String.fromCharCode(e.getInt8(r));return n},getOffset:function(e,t,n){let r=0;for(let i=0;i<n;i+=1)r<<=8,r+=e.getUint8(t+i);return r},getBytes:function(e,t,n){let r=[];for(let i=t;i<n;i+=1)r.push(e.getUint8(i));return r},bytesToString:function(e){let t=``;for(let n=0;n<e.length;n+=1)t+=String.fromCharCode(e[n]);return t},Parser:K},Sa=[`copyright`,`fontFamily`,`fontSubfamily`,`uniqueID`,`fullName`,`version`,`postScriptName`,`trademark`,`manufacturer`,`designer`,`description`,`manufacturerURL`,`designerURL`,`license`,`licenseURL`,`reserved`,`preferredFamily`,`preferredSubfamily`,`compatibleFullName`,`sampleText`,`postScriptFindFontName`,`wwsFamily`,`wwsSubfamily`],Ca={0:`en`,1:`fr`,2:`de`,3:`it`,4:`nl`,5:`sv`,6:`es`,7:`da`,8:`pt`,9:`no`,10:`he`,11:`ja`,12:`ar`,13:`fi`,14:`el`,15:`is`,16:`mt`,17:`tr`,18:`hr`,19:`zh-Hant`,20:`ur`,21:`hi`,22:`th`,23:`ko`,24:`lt`,25:`pl`,26:`hu`,27:`es`,28:`lv`,29:`se`,30:`fo`,31:`fa`,32:`ru`,33:`zh`,34:`nl-BE`,35:`ga`,36:`sq`,37:`ro`,38:`cz`,39:`sk`,40:`si`,41:`yi`,42:`sr`,43:`mk`,44:`bg`,45:`uk`,46:`be`,47:`uz`,48:`kk`,49:`az-Cyrl`,50:`az-Arab`,51:`hy`,52:`ka`,53:`mo`,54:`ky`,55:`tg`,56:`tk`,57:`mn-CN`,58:`mn`,59:`ps`,60:`ks`,61:`ku`,62:`sd`,63:`bo`,64:`ne`,65:`sa`,66:`mr`,67:`bn`,68:`as`,69:`gu`,70:`pa`,71:`or`,72:`ml`,73:`kn`,74:`ta`,75:`te`,76:`si`,77:`my`,78:`km`,79:`lo`,80:`vi`,81:`id`,82:`tl`,83:`ms`,84:`ms-Arab`,85:`am`,86:`ti`,87:`om`,88:`so`,89:`sw`,90:`rw`,91:`rn`,92:`ny`,93:`mg`,94:`eo`,128:`cy`,129:`eu`,130:`ca`,131:`la`,132:`qu`,133:`gn`,134:`ay`,135:`tt`,136:`ug`,137:`dz`,138:`jv`,139:`su`,140:`gl`,141:`af`,142:`br`,143:`iu`,144:`gd`,145:`gv`,146:`ga`,147:`to`,148:`el-polyton`,149:`kl`,150:`az`,151:`nn`},wa={0:0,1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0,9:0,10:5,11:1,12:4,13:0,14:6,15:0,16:0,17:0,18:0,19:2,20:4,21:9,22:21,23:3,24:29,25:29,26:29,27:29,28:29,29:0,30:0,31:4,32:7,33:25,34:0,35:0,36:0,37:0,38:29,39:29,40:0,41:5,42:7,43:7,44:7,45:7,46:7,47:7,48:7,49:7,50:4,51:24,52:23,53:7,54:7,55:7,56:7,57:27,58:7,59:4,60:4,61:4,62:4,63:26,64:9,65:9,66:9,67:13,68:13,69:11,70:10,71:12,72:17,73:16,74:14,75:15,76:18,77:19,78:20,79:22,80:30,81:0,82:0,83:0,84:4,85:28,86:28,87:28,88:0,89:0,90:0,91:0,92:0,93:0,94:0,128:0,129:0,130:0,131:0,132:0,133:0,134:0,135:7,136:4,137:26,138:0,139:0,140:0,141:0,142:0,143:28,144:0,145:0,146:0,147:0,148:6,149:0,150:0,151:0},Ta={1078:`af`,1052:`sq`,1156:`gsw`,1118:`am`,5121:`ar-DZ`,15361:`ar-BH`,3073:`ar`,2049:`ar-IQ`,11265:`ar-JO`,13313:`ar-KW`,12289:`ar-LB`,4097:`ar-LY`,6145:`ary`,8193:`ar-OM`,16385:`ar-QA`,1025:`ar-SA`,10241:`ar-SY`,7169:`aeb`,14337:`ar-AE`,9217:`ar-YE`,1067:`hy`,1101:`as`,2092:`az-Cyrl`,1068:`az`,1133:`ba`,1069:`eu`,1059:`be`,2117:`bn`,1093:`bn-IN`,8218:`bs-Cyrl`,5146:`bs`,1150:`br`,1026:`bg`,1027:`ca`,3076:`zh-HK`,5124:`zh-MO`,2052:`zh`,4100:`zh-SG`,1028:`zh-TW`,1155:`co`,1050:`hr`,4122:`hr-BA`,1029:`cs`,1030:`da`,1164:`prs`,1125:`dv`,2067:`nl-BE`,1043:`nl`,3081:`en-AU`,10249:`en-BZ`,4105:`en-CA`,9225:`en-029`,16393:`en-IN`,6153:`en-IE`,8201:`en-JM`,17417:`en-MY`,5129:`en-NZ`,13321:`en-PH`,18441:`en-SG`,7177:`en-ZA`,11273:`en-TT`,2057:`en-GB`,1033:`en`,12297:`en-ZW`,1061:`et`,1080:`fo`,1124:`fil`,1035:`fi`,2060:`fr-BE`,3084:`fr-CA`,1036:`fr`,5132:`fr-LU`,6156:`fr-MC`,4108:`fr-CH`,1122:`fy`,1110:`gl`,1079:`ka`,3079:`de-AT`,1031:`de`,5127:`de-LI`,4103:`de-LU`,2055:`de-CH`,1032:`el`,1135:`kl`,1095:`gu`,1128:`ha`,1037:`he`,1081:`hi`,1038:`hu`,1039:`is`,1136:`ig`,1057:`id`,1117:`iu`,2141:`iu-Latn`,2108:`ga`,1076:`xh`,1077:`zu`,1040:`it`,2064:`it-CH`,1041:`ja`,1099:`kn`,1087:`kk`,1107:`km`,1158:`quc`,1159:`rw`,1089:`sw`,1111:`kok`,1042:`ko`,1088:`ky`,1108:`lo`,1062:`lv`,1063:`lt`,2094:`dsb`,1134:`lb`,1071:`mk`,2110:`ms-BN`,1086:`ms`,1100:`ml`,1082:`mt`,1153:`mi`,1146:`arn`,1102:`mr`,1148:`moh`,1104:`mn`,2128:`mn-CN`,1121:`ne`,1044:`nb`,2068:`nn`,1154:`oc`,1096:`or`,1123:`ps`,1045:`pl`,1046:`pt`,2070:`pt-PT`,1094:`pa`,1131:`qu-BO`,2155:`qu-EC`,3179:`qu`,1048:`ro`,1047:`rm`,1049:`ru`,9275:`smn`,4155:`smj-NO`,5179:`smj`,3131:`se-FI`,1083:`se`,2107:`se-SE`,8251:`sms`,6203:`sma-NO`,7227:`sms`,1103:`sa`,7194:`sr-Cyrl-BA`,3098:`sr`,6170:`sr-Latn-BA`,2074:`sr-Latn`,1132:`nso`,1074:`tn`,1115:`si`,1051:`sk`,1060:`sl`,11274:`es-AR`,16394:`es-BO`,13322:`es-CL`,9226:`es-CO`,5130:`es-CR`,7178:`es-DO`,12298:`es-EC`,17418:`es-SV`,4106:`es-GT`,18442:`es-HN`,2058:`es-MX`,19466:`es-NI`,6154:`es-PA`,15370:`es-PY`,10250:`es-PE`,20490:`es-PR`,3082:`es`,1034:`es`,21514:`es-US`,14346:`es-UY`,8202:`es-VE`,2077:`sv-FI`,1053:`sv`,1114:`syr`,1064:`tg`,2143:`tzm`,1097:`ta`,1092:`tt`,1098:`te`,1054:`th`,1105:`bo`,1055:`tr`,1090:`tk`,1152:`ug`,1058:`uk`,1070:`hsb`,1056:`ur`,2115:`uz-Cyrl`,1091:`uz`,1066:`vi`,1106:`cy`,1160:`wo`,1157:`sah`,1144:`ii`,1130:`yo`};function Ea(e,t,n){switch(e){case 0:if(t===65535)return`und`;if(n)return n[t];break;case 1:return Ca[t];case 3:return Ta[t]}}var eo=`utf-16`,to={0:`macintosh`,1:`x-mac-japanese`,2:`x-mac-chinesetrad`,3:`x-mac-korean`,6:`x-mac-greek`,7:`x-mac-cyrillic`,9:`x-mac-devanagai`,10:`x-mac-gurmukhi`,11:`x-mac-gujarati`,12:`x-mac-oriya`,13:`x-mac-bengali`,14:`x-mac-tamil`,15:`x-mac-telugu`,16:`x-mac-kannada`,17:`x-mac-malayalam`,18:`x-mac-sinhalese`,19:`x-mac-burmese`,20:`x-mac-khmer`,21:`x-mac-thai`,22:`x-mac-lao`,23:`x-mac-georgian`,24:`x-mac-armenian`,25:`x-mac-chinesesimp`,26:`x-mac-tibetan`,27:`x-mac-mongolian`,28:`x-mac-ethiopic`,29:`x-mac-ce`,30:`x-mac-vietnamese`,31:`x-mac-extarabic`},no={15:`x-mac-icelandic`,17:`x-mac-turkish`,18:`x-mac-croatian`,24:`x-mac-ce`,25:`x-mac-ce`,26:`x-mac-ce`,27:`x-mac-ce`,28:`x-mac-ce`,30:`x-mac-icelandic`,37:`x-mac-romanian`,38:`x-mac-ce`,39:`x-mac-ce`,40:`x-mac-ce`,143:`x-mac-inuit`,146:`x-mac-gaelic`};function ro(e,t,n){switch(e){case 0:return eo;case 1:return no[n]||to[t];case 3:if(t===1||t===10)return eo}}var io={0:`unicode`,1:`macintosh`,2:`reserved`,3:`windows`};function ao(e){return io[e]}function oo(e){let t={};for(let n in e)t[e[n]]=parseInt(n);return t}function so(e,t,n,r,i,a){return new G.Record(`NameRecord`,[{name:`platformID`,type:`USHORT`,value:e},{name:`encodingID`,type:`USHORT`,value:t},{name:`languageID`,type:`USHORT`,value:n},{name:`nameID`,type:`USHORT`,value:r},{name:`length`,type:`USHORT`,value:i},{name:`offset`,type:`USHORT`,value:a}])}function co(e,t){let n=function(e,t){let n=e.length,r=t.length-n+1;e:for(let i=0;i<r;i++)for(;i<r;i++){for(let r=0;r<n;r++)if(t[i+r]!==e[r])continue e;return i}return-1}(e,t);if(n<0){n=t.length;let r=0,i=e.length;for(;r<i;++r)t.push(e[r])}return n}function lo(e,t,n=[]){if(t<256&&t in Sa){if(n.length&&!n.includes(parseInt(t)))return;t=Sa[t]}for(let n in e)for(let r in e[n])if(r===t||parseInt(r)===t)return e[n][r]}var uo={parse:function(e,t,n){let r={},i=new q.Parser(e,t),a=i.parseUShort(),o=i.parseUShort(),s=i.offset+i.parseUShort();for(let t=0;t<o;t++){let t=i.parseUShort(),a=i.parseUShort(),o=i.parseUShort(),c=i.parseUShort(),l=Sa[c]||c,u=i.parseUShort(),d=i.parseUShort(),f=Ea(t,o,n),p=ro(t,a,o),m=ao(t);if(p!==void 0&&f!==void 0&&m!==void 0){let t;if(t=p===eo?bi.UTF16(e,s+d,u):bi.MACSTRING(e,s+d,u,p)){let e=r[m];e===void 0&&(e=r[m]={});let n=e[l];n===void 0&&(n=e[l]={}),n[f]=t}}}return a===1&&i.parseUShort(),r},make:function(e,t){let n=oo(io),r=oo(Ca),i=oo(Ta),a=[],o=[];for(let s in e){let c,l=[],u={},d=oo(Sa),f=n[s];for(let t in e[s]){let n=d[t];if(n===void 0&&(n=t),c=parseInt(n),isNaN(c))throw Error(`Name table entry "`+t+`" does not exist, see nameTableNames for complete list.`);u[c]=e[s][t],l.push(c)}for(let e=0;e<l.length;e++){c=l[e];let n=u[c];for(let e in n){let s=n[e];if(f===1||f===0){let n=r[e],i=wa[n],l=ro(f,i,n),u=W.MACSTRING(s,l);if(f===0&&((n=t.indexOf(e))<0&&(n=t.length,t.push(e)),i=4,u=W.UTF16(s)),u!==void 0){let e=co(u,o);a.push(so(f,i,n,c,u.length,e))}}if(f===3){let t=i[e];if(t!==void 0){let e=W.UTF16(s),n=co(e,o);a.push(so(3,1,t,c,e.length,n))}}}}}a.sort(function(e,t){return e.platformID-t.platformID||e.encodingID-t.encodingID||e.languageID-t.languageID||e.nameID-t.nameID});let s=new G.Table(`name`,[{name:`format`,type:`USHORT`,value:0},{name:`count`,type:`USHORT`,value:a.length},{name:`stringOffset`,type:`USHORT`,value:6+a.length*12}]);for(let e=0;e<a.length;e++)s.fields.push({name:`record_`+e,type:`RECORD`,value:a[e]});return s.fields.push({name:`strings`,type:`LITERAL`,value:o}),s},getNameByID:lo};function fo(e,t,n){e.push({end:t,start:t,delta:-(t-n),offset:0,glyphIndex:n})}var po={parse:function(e,t){let n={};n.version=q.getUShort(e,t),U.argument(n.version===0,`cmap table version should be 0.`),n.numTables=q.getUShort(e,t+2);let r=null,i=-1,a=-1,o=null,s=null,c=[0,1,2,3,4,6],l=[0,1,10];for(let u=n.numTables-1;u>=0;--u)if(o=q.getUShort(e,t+4+u*8),s=q.getUShort(e,t+4+u*8+2),o===3&&l.includes(s)||o===0&&c.includes(s)||o===1&&s===0){if(a>0)continue;if(a=q.getULong(e,t+4+u*8+4),r)break}else if(o===0&&s===5){if(i=q.getULong(e,t+4+u*8+4),(r=new q.Parser(e,t+i)).parseUShort()!==14)i=-1,r=null;else if(a>0)break}if(a===-1)throw Error(`No valid cmap sub-tables found.`);let u=new q.Parser(e,t+a);if(n.format=u.parseUShort(),n.format===0){let e=o,t=s;n.length=u.parseUShort(),n.language=u.parseUShort()-1;let r=u.parseByteList(n.length),i=Object.assign({},r),a=Ci[ro(e,t,n.language)];for(let e=0;e<a.length;e++)i[a.charCodeAt(e)]=r[128+e];n.glyphIndexMap=i}else if(n.format===12||n.format===13){let e=n,t=n.format,r;u.parseUShort(),e.length=u.parseULong(),e.language=u.parseULong(),e.groupCount=r=u.parseULong(),e.glyphIndexMap={};for(let n=0;n<r;n+=1){let n=u.parseULong(),r=u.parseULong(),i=u.parseULong();for(let a=n;a<=r;a+=1)e.glyphIndexMap[a]=i,t===12&&i++}}else if(n.format===4){let r=n,i=a,o;r.length=u.parseUShort(),r.language=u.parseUShort(),r.segCount=o=u.parseUShort()>>1,u.skip(`uShort`,3),r.glyphIndexMap={};let s=new q.Parser(e,t+i+14),c=new q.Parser(e,t+i+16+o*2),l=new q.Parser(e,t+i+16+o*4),d=new q.Parser(e,t+i+16+o*6),f=t+i+16+o*8,p=-1;for(let t=0;t<o-1;t+=1){let t,n=s.parseUShort(),i=c.parseUShort(),a=l.parseShort(),o=d.parseUShort();for(let s=Math.max(i,p+1);s<=n;s+=1)o===0?t=s+a&65535:(f=d.offset+d.relativeOffset-2,f+=o,f+=(s-i)*2,(t=q.getUShort(e,f))!==0&&(t=t+a&65535)),r.glyphIndexMap[s]=t;p=Math.max(p,n)}}else throw Error(`Only format 0 (platformId 1, encodingId 0), 4, 12 and 14 cmap tables are supported (found format `+n.format+`, platformId `+o+`, encodingId `+s+`).`);return r&&function(e,t){let n={};t.skip(`uLong`);let r=t.parseULong();for(let e=0;e<r;e+=1){let e=t.parseUInt24(),r={varSelector:e},i=t.parseOffset32(),a=t.parseOffset32(),o=t.relativeOffset;i&&(t.relativeOffset=i,r.defaultUVS=t.parseStruct({ranges:function(){return t.parseRecordList32({startUnicodeValue:t.parseUInt24,additionalCount:t.parseByte})}})),a&&(t.relativeOffset=a,r.nonDefaultUVS=t.parseStruct({uvsMappings:function(){let e={},n=t.parseRecordList32({unicodeValue:t.parseUInt24,glyphID:t.parseUShort});for(let t=0;t<n.length;t+=1)e[n[t].unicodeValue]=n[t];return e}})),n[e]=r,t.relativeOffset=o}e.varSelectorList=n}(n,r),n},make:function(e){let t=!0,n;for(n=e.length-1;n>0;--n)if(e.get(n).unicode>65535){t=!1;break}let r=[{name:`version`,type:`USHORT`,value:0},{name:`numTables`,type:`USHORT`,value:null},{name:`platformID`,type:`USHORT`,value:3},{name:`encodingID`,type:`USHORT`,value:1},{name:`offset`,type:`ULONG`,value:null}],i=[];for(n=0;n<e.length;n+=1){let t=e.get(n);for(let e=0;e<t.unicodes.length;e+=1)fo(i,t.unicodes[e],n)}i.sort(function(e,t){return e.start-t.start});let a=function(e){if(e.length===0)return e;let t=[e[0]];for(let n=1;n<e.length;n++){let r=t[t.length-1],i=e[n];r.end+1===i.start&&r.delta===i.delta&&i.end!==65535?r.end=i.end:t.push(i)}return t}(i),o=0;for(let e=0;e<a.length;e++)a[e].start<=65535&&o++;let s=o+1>8189;t&&=!s,r[1].value=t?1:2,r[4].value=t?12:20,t||r.push({name:`cmap12PlatformID`,type:`USHORT`,value:3},{name:`cmap12EncodingID`,type:`USHORT`,value:10},{name:`cmap12Offset`,type:`ULONG`,value:0}),r.push({name:`format`,type:`USHORT`,value:4},{name:`cmap4Length`,type:`USHORT`,value:0},{name:`language`,type:`USHORT`,value:0},{name:`segCountX2`,type:`USHORT`,value:0},{name:`searchRange`,type:`USHORT`,value:0},{name:`entrySelector`,type:`USHORT`,value:0},{name:`rangeShift`,type:`USHORT`,value:0});let c=new G.Table(`cmap`,r);c.segments=a,c.segments.push({end:65535,start:65535,delta:1,offset:0});let l=c.segments.length,u=0,d=[],f=[],p=[],m=[],h=[],g=[];for(n=0;n<l;n+=1){let e=c.segments[n];e.end<=65535&&e.start<=65535&&!s||s&&e.end===65535&&e.start===65535?(d.push({name:`end_`+n,type:`USHORT`,value:e.end}),f.push({name:`start_`+n,type:`USHORT`,value:e.start}),p.push({name:`idDelta_`+n,type:`SHORT`,value:e.delta}),m.push({name:`idRangeOffset_`+n,type:`USHORT`,value:e.offset}),e.glyphId!==void 0&&h.push({name:`glyph_`+n,type:`USHORT`,value:e.glyphId})):u+=1,!t&&e.glyphIndex!==void 0&&(g.push({name:`cmap12Start_`+n,type:`ULONG`,value:e.start}),g.push({name:`cmap12End_`+n,type:`ULONG`,value:e.end}),g.push({name:`cmap12Glyph_`+n,type:`ULONG`,value:e.glyphIndex}))}c.segCountX2=(l-u)*2,c.searchRange=2**Math.floor(Math.log(l-u)/Math.log(2))*2,c.entrySelector=Math.log(c.searchRange/2)/Math.log(2),c.rangeShift=c.segCountX2-c.searchRange;for(let e=0;e<d.length;e++)c.fields.push(d[e]);c.fields.push({name:`reservedPad`,type:`USHORT`,value:0});for(let e=0;e<f.length;e++)c.fields.push(f[e]);for(let e=0;e<p.length;e++)c.fields.push(p[e]);for(let e=0;e<m.length;e++)c.fields.push(m[e]);for(let e=0;e<h.length;e++)c.fields.push(h[e]);if(c.cmap4Length=14+d.length*2+2+f.length*2+p.length*2+m.length*2+h.length*2,!t){let e=16+g.length*4;c.cmap12Offset=20+c.cmap4Length,c.fields.push({name:`cmap12Format`,type:`USHORT`,value:12},{name:`cmap12Reserved`,type:`USHORT`,value:0},{name:`cmap12Length`,type:`ULONG`,value:e},{name:`cmap12Language`,type:`ULONG`,value:0},{name:`cmap12nGroups`,type:`ULONG`,value:g.length/3});for(let e=0;e<g.length;e++)c.fields.push(g[e])}return c}},mo=`.notdef,space,exclam,quotedbl,numbersign,dollar,percent,ampersand,quoteright,parenleft,parenright,asterisk,plus,comma,hyphen,period,slash,zero,one,two,three,four,five,six,seven,eight,nine,colon,semicolon,less,equal,greater,question,at,A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z,bracketleft,backslash,bracketright,asciicircum,underscore,quoteleft,a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,braceleft,bar,braceright,asciitilde,exclamdown,cent,sterling,fraction,yen,florin,section,currency,quotesingle,quotedblleft,guillemotleft,guilsinglleft,guilsinglright,fi,fl,endash,dagger,daggerdbl,periodcentered,paragraph,bullet,quotesinglbase,quotedblbase,quotedblright,guillemotright,ellipsis,perthousand,questiondown,grave,acute,circumflex,tilde,macron,breve,dotaccent,dieresis,ring,cedilla,hungarumlaut,ogonek,caron,emdash,AE,ordfeminine,Lslash,Oslash,OE,ordmasculine,ae,dotlessi,lslash,oslash,oe,germandbls,onesuperior,logicalnot,mu,trademark,Eth,onehalf,plusminus,Thorn,onequarter,divide,brokenbar,degree,thorn,threequarters,twosuperior,registered,minus,eth,multiply,threesuperior,copyright,Aacute,Acircumflex,Adieresis,Agrave,Aring,Atilde,Ccedilla,Eacute,Ecircumflex,Edieresis,Egrave,Iacute,Icircumflex,Idieresis,Igrave,Ntilde,Oacute,Ocircumflex,Odieresis,Ograve,Otilde,Scaron,Uacute,Ucircumflex,Udieresis,Ugrave,Yacute,Ydieresis,Zcaron,aacute,acircumflex,adieresis,agrave,aring,atilde,ccedilla,eacute,ecircumflex,edieresis,egrave,iacute,icircumflex,idieresis,igrave,ntilde,oacute,ocircumflex,odieresis,ograve,otilde,scaron,uacute,ucircumflex,udieresis,ugrave,yacute,ydieresis,zcaron,exclamsmall,Hungarumlautsmall,dollaroldstyle,dollarsuperior,ampersandsmall,Acutesmall,parenleftsuperior,parenrightsuperior,266 ff,onedotenleader,zerooldstyle,oneoldstyle,twooldstyle,threeoldstyle,fouroldstyle,fiveoldstyle,sixoldstyle,sevenoldstyle,eightoldstyle,nineoldstyle,commasuperior,threequartersemdash,periodsuperior,questionsmall,asuperior,bsuperior,centsuperior,dsuperior,esuperior,isuperior,lsuperior,msuperior,nsuperior,osuperior,rsuperior,ssuperior,tsuperior,ff,ffi,ffl,parenleftinferior,parenrightinferior,Circumflexsmall,hyphensuperior,Gravesmall,Asmall,Bsmall,Csmall,Dsmall,Esmall,Fsmall,Gsmall,Hsmall,Ismall,Jsmall,Ksmall,Lsmall,Msmall,Nsmall,Osmall,Psmall,Qsmall,Rsmall,Ssmall,Tsmall,Usmall,Vsmall,Wsmall,Xsmall,Ysmall,Zsmall,colonmonetary,onefitted,rupiah,Tildesmall,exclamdownsmall,centoldstyle,Lslashsmall,Scaronsmall,Zcaronsmall,Dieresissmall,Brevesmall,Caronsmall,Dotaccentsmall,Macronsmall,figuredash,hypheninferior,Ogoneksmall,Ringsmall,Cedillasmall,questiondownsmall,oneeighth,threeeighths,fiveeighths,seveneighths,onethird,twothirds,zerosuperior,foursuperior,fivesuperior,sixsuperior,sevensuperior,eightsuperior,ninesuperior,zeroinferior,oneinferior,twoinferior,threeinferior,fourinferior,fiveinferior,sixinferior,seveninferior,eightinferior,nineinferior,centinferior,dollarinferior,periodinferior,commainferior,Agravesmall,Aacutesmall,Acircumflexsmall,Atildesmall,Adieresissmall,Aringsmall,AEsmall,Ccedillasmall,Egravesmall,Eacutesmall,Ecircumflexsmall,Edieresissmall,Igravesmall,Iacutesmall,Icircumflexsmall,Idieresissmall,Ethsmall,Ntildesmall,Ogravesmall,Oacutesmall,Ocircumflexsmall,Otildesmall,Odieresissmall,OEsmall,Oslashsmall,Ugravesmall,Uacutesmall,Ucircumflexsmall,Udieresissmall,Yacutesmall,Thornsmall,Ydieresissmall,001.000,001.001,001.002,001.003,Black,Bold,Book,Light,Medium,Regular,Roman,Semibold`.split(`,`),ho=`.notdef,space,exclam,quotedbl,numbersign,dollar,percent,ampersand,quoteright,parenleft,parenright,asterisk,plus,comma,hyphen,period,slash,zero,one,two,three,four,five,six,seven,eight,nine,colon,semicolon,less,equal,greater,question,at,A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z,bracketleft,backslash,bracketright,asciicircum,underscore,quoteleft,a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,braceleft,bar,braceright,asciitilde,exclamdown,cent,sterling,fraction,yen,florin,section,currency,quotesingle,quotedblleft,guillemotleft,guilsinglleft,guilsinglright,fi,fl,endash,dagger,daggerdbl,periodcentered,paragraph,bullet,quotesinglbase,quotedblbase,quotedblright,guillemotright,ellipsis,perthousand,questiondown,grave,acute,circumflex,tilde,macron,breve,dotaccent,dieresis,ring,cedilla,hungarumlaut,ogonek,caron,emdash,AE,ordfeminine,Lslash,Oslash,OE,ordmasculine,ae,dotlessi,lslash,oslash,oe,germandbls,onesuperior,logicalnot,mu,trademark,Eth,onehalf,plusminus,Thorn,onequarter,divide,brokenbar,degree,thorn,threequarters,twosuperior,registered,minus,eth,multiply,threesuperior,copyright,Aacute,Acircumflex,Adieresis,Agrave,Aring,Atilde,Ccedilla,Eacute,Ecircumflex,Edieresis,Egrave,Iacute,Icircumflex,Idieresis,Igrave,Ntilde,Oacute,Ocircumflex,Odieresis,Ograve,Otilde,Scaron,Uacute,Ucircumflex,Udieresis,Ugrave,Yacute,Ydieresis,Zcaron,aacute,acircumflex,adieresis,agrave,aring,atilde,ccedilla,eacute,ecircumflex,edieresis,egrave,iacute,icircumflex,idieresis,igrave,ntilde,oacute,ocircumflex,odieresis,ograve,otilde,scaron,uacute,ucircumflex,udieresis,ugrave,yacute,ydieresis,zcaron`.split(`,`),go=`.notdef,space,exclamsmall,Hungarumlautsmall,dollaroldstyle,dollarsuperior,ampersandsmall,Acutesmall,parenleftsuperior,parenrightsuperior,twodotenleader,onedotenleader,comma,hyphen,period,fraction,zerooldstyle,oneoldstyle,twooldstyle,threeoldstyle,fouroldstyle,fiveoldstyle,sixoldstyle,sevenoldstyle,eightoldstyle,nineoldstyle,colon,semicolon,commasuperior,threequartersemdash,periodsuperior,questionsmall,asuperior,bsuperior,centsuperior,dsuperior,esuperior,isuperior,lsuperior,msuperior,nsuperior,osuperior,rsuperior,ssuperior,tsuperior,ff,fi,fl,ffi,ffl,parenleftinferior,parenrightinferior,Circumflexsmall,hyphensuperior,Gravesmall,Asmall,Bsmall,Csmall,Dsmall,Esmall,Fsmall,Gsmall,Hsmall,Ismall,Jsmall,Ksmall,Lsmall,Msmall,Nsmall,Osmall,Psmall,Qsmall,Rsmall,Ssmall,Tsmall,Usmall,Vsmall,Wsmall,Xsmall,Ysmall,Zsmall,colonmonetary,onefitted,rupiah,Tildesmall,exclamdownsmall,centoldstyle,Lslashsmall,Scaronsmall,Zcaronsmall,Dieresissmall,Brevesmall,Caronsmall,Dotaccentsmall,Macronsmall,figuredash,hypheninferior,Ogoneksmall,Ringsmall,Cedillasmall,onequarter,onehalf,threequarters,questiondownsmall,oneeighth,threeeighths,fiveeighths,seveneighths,onethird,twothirds,zerosuperior,onesuperior,twosuperior,threesuperior,foursuperior,fivesuperior,sixsuperior,sevensuperior,eightsuperior,ninesuperior,zeroinferior,oneinferior,twoinferior,threeinferior,fourinferior,fiveinferior,sixinferior,seveninferior,eightinferior,nineinferior,centinferior,dollarinferior,periodinferior,commainferior,Agravesmall,Aacutesmall,Acircumflexsmall,Atildesmall,Adieresissmall,Aringsmall,AEsmall,Ccedillasmall,Egravesmall,Eacutesmall,Ecircumflexsmall,Edieresissmall,Igravesmall,Iacutesmall,Icircumflexsmall,Idieresissmall,Ethsmall,Ntildesmall,Ogravesmall,Oacutesmall,Ocircumflexsmall,Otildesmall,Odieresissmall,OEsmall,Oslashsmall,Ugravesmall,Uacutesmall,Ucircumflexsmall,Udieresissmall,Yacutesmall,Thornsmall,Ydieresissmall`.split(`,`),_o=`.notdef,space,dollaroldstyle,dollarsuperior,parenleftsuperior,parenrightsuperior,twodotenleader,onedotenleader,comma,hyphen,period,fraction,zerooldstyle,oneoldstyle,twooldstyle,threeoldstyle,fouroldstyle,fiveoldstyle,sixoldstyle,sevenoldstyle,eightoldstyle,nineoldstyle,colon,semicolon,commasuperior,threequartersemdash,periodsuperior,asuperior,bsuperior,centsuperior,dsuperior,esuperior,isuperior,lsuperior,msuperior,nsuperior,osuperior,rsuperior,ssuperior,tsuperior,ff,fi,fl,ffi,ffl,parenleftinferior,parenrightinferior,hyphensuperior,colonmonetary,onefitted,rupiah,centoldstyle,figuredash,hypheninferior,onequarter,onehalf,threequarters,oneeighth,threeeighths,fiveeighths,seveneighths,onethird,twothirds,zerosuperior,onesuperior,twosuperior,threesuperior,foursuperior,fivesuperior,sixsuperior,sevensuperior,eightsuperior,ninesuperior,zeroinferior,oneinferior,twoinferior,threeinferior,fourinferior,fiveinferior,sixinferior,seveninferior,eightinferior,nineinferior,centinferior,dollarinferior,periodinferior,commainferior`.split(`,`),vo=`................................space.exclam.quotedbl.numbersign.dollar.percent.ampersand.quoteright.parenleft.parenright.asterisk.plus.comma.hyphen.period.slash.zero.one.two.three.four.five.six.seven.eight.nine.colon.semicolon.less.equal.greater.question.at.A.B.C.D.E.F.G.H.I.J.K.L.M.N.O.P.Q.R.S.T.U.V.W.X.Y.Z.bracketleft.backslash.bracketright.asciicircum.underscore.quoteleft.a.b.c.d.e.f.g.h.i.j.k.l.m.n.o.p.q.r.s.t.u.v.w.x.y.z.braceleft.bar.braceright.asciitilde...................................exclamdown.cent.sterling.fraction.yen.florin.section.currency.quotesingle.quotedblleft.guillemotleft.guilsinglleft.guilsinglright.fi.fl..endash.dagger.daggerdbl.periodcentered..paragraph.bullet.quotesinglbase.quotedblbase.quotedblright.guillemotright.ellipsis.perthousand..questiondown..grave.acute.circumflex.tilde.macron.breve.dotaccent.dieresis..ring.cedilla..hungarumlaut.ogonek.caron.emdash.................AE..ordfeminine.....Lslash.Oslash.OE.ordmasculine......ae....dotlessi...lslash.oslash.oe.germandbls`.split(`.`),yo=`................................space.exclamsmall.Hungarumlautsmall..dollaroldstyle.dollarsuperior.ampersandsmall.Acutesmall.parenleftsuperior.parenrightsuperior.twodotenleader.onedotenleader.comma.hyphen.period.fraction.zerooldstyle.oneoldstyle.twooldstyle.threeoldstyle.fouroldstyle.fiveoldstyle.sixoldstyle.sevenoldstyle.eightoldstyle.nineoldstyle.colon.semicolon.commasuperior.threequartersemdash.periodsuperior.questionsmall..asuperior.bsuperior.centsuperior.dsuperior.esuperior...isuperior...lsuperior.msuperior.nsuperior.osuperior...rsuperior.ssuperior.tsuperior..ff.fi.fl.ffi.ffl.parenleftinferior..parenrightinferior.Circumflexsmall.hyphensuperior.Gravesmall.Asmall.Bsmall.Csmall.Dsmall.Esmall.Fsmall.Gsmall.Hsmall.Ismall.Jsmall.Ksmall.Lsmall.Msmall.Nsmall.Osmall.Psmall.Qsmall.Rsmall.Ssmall.Tsmall.Usmall.Vsmall.Wsmall.Xsmall.Ysmall.Zsmall.colonmonetary.onefitted.rupiah.Tildesmall...................................exclamdownsmall.centoldstyle.Lslashsmall...Scaronsmall.Zcaronsmall.Dieresissmall.Brevesmall.Caronsmall..Dotaccentsmall...Macronsmall...figuredash.hypheninferior...Ogoneksmall.Ringsmall.Cedillasmall....onequarter.onehalf.threequarters.questiondownsmall.oneeighth.threeeighths.fiveeighths.seveneighths.onethird.twothirds...zerosuperior.onesuperior.twosuperior.threesuperior.foursuperior.fivesuperior.sixsuperior.sevensuperior.eightsuperior.ninesuperior.zeroinferior.oneinferior.twoinferior.threeinferior.fourinferior.fiveinferior.sixinferior.seveninferior.eightinferior.nineinferior.centinferior.dollarinferior.periodinferior.commainferior.Agravesmall.Aacutesmall.Acircumflexsmall.Atildesmall.Adieresissmall.Aringsmall.AEsmall.Ccedillasmall.Egravesmall.Eacutesmall.Ecircumflexsmall.Edieresissmall.Igravesmall.Iacutesmall.Icircumflexsmall.Idieresissmall.Ethsmall.Ntildesmall.Ogravesmall.Oacutesmall.Ocircumflexsmall.Otildesmall.Odieresissmall.OEsmall.Oslashsmall.Ugravesmall.Uacutesmall.Ucircumflexsmall.Udieresissmall.Yacutesmall.Thornsmall.Ydieresissmall`.split(`.`),bo=`.notdef,.null,nonmarkingreturn,space,exclam,quotedbl,numbersign,dollar,percent,ampersand,quotesingle,parenleft,parenright,asterisk,plus,comma,hyphen,period,slash,zero,one,two,three,four,five,six,seven,eight,nine,colon,semicolon,less,equal,greater,question,at,A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z,bracketleft,backslash,bracketright,asciicircum,underscore,grave,a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,braceleft,bar,braceright,asciitilde,Adieresis,Aring,Ccedilla,Eacute,Ntilde,Odieresis,Udieresis,aacute,agrave,acircumflex,adieresis,atilde,aring,ccedilla,eacute,egrave,ecircumflex,edieresis,iacute,igrave,icircumflex,idieresis,ntilde,oacute,ograve,ocircumflex,odieresis,otilde,uacute,ugrave,ucircumflex,udieresis,dagger,degree,cent,sterling,section,bullet,paragraph,germandbls,registered,copyright,trademark,acute,dieresis,notequal,AE,Oslash,infinity,plusminus,lessequal,greaterequal,yen,mu,partialdiff,summation,product,pi,integral,ordfeminine,ordmasculine,Omega,ae,oslash,questiondown,exclamdown,logicalnot,radical,florin,approxequal,Delta,guillemotleft,guillemotright,ellipsis,nonbreakingspace,Agrave,Atilde,Otilde,OE,oe,endash,emdash,quotedblleft,quotedblright,quoteleft,quoteright,divide,lozenge,ydieresis,Ydieresis,fraction,currency,guilsinglleft,guilsinglright,fi,fl,daggerdbl,periodcentered,quotesinglbase,quotedblbase,perthousand,Acircumflex,Ecircumflex,Aacute,Edieresis,Egrave,Iacute,Icircumflex,Idieresis,Igrave,Oacute,Ocircumflex,apple,Ograve,Uacute,Ucircumflex,Ugrave,dotlessi,circumflex,tilde,macron,breve,dotaccent,ring,cedilla,hungarumlaut,ogonek,caron,Lslash,lslash,Scaron,scaron,Zcaron,zcaron,brokenbar,Eth,eth,Yacute,yacute,Thorn,thorn,minus,multiply,onesuperior,twosuperior,threesuperior,onehalf,onequarter,threequarters,franc,Gbreve,gbreve,Idotaccent,Scedilla,scedilla,Cacute,cacute,Ccaron,ccaron,dcroat`.split(`,`);function xo(e){this.font=e}function So(e){this.cmap=e}function Co(e,t){this.encoding=e,this.charset=t}function wo(e){switch(e.version){case 1:this.names=bo.slice();break;case 2:this.names=Array(e.numberOfGlyphs);for(let t=0;t<e.numberOfGlyphs;t++)e.glyphNameIndex[t]<bo.length?this.names[t]=bo[e.glyphNameIndex[t]]:this.names[t]=e.names[e.glyphNameIndex[t]-bo.length];break;case 2.5:this.names=Array(e.numberOfGlyphs);for(let t=0;t<e.numberOfGlyphs;t++)this.names[t]=bo[t+e.glyphNameIndex[t]];break;default:this.names=[]}}xo.prototype.charToGlyphIndex=function(e){let t=e.codePointAt(0),n=this.font.glyphs;if(n)for(let e=0;e<n.length;e+=1){let r=n.get(e);for(let n=0;n<r.unicodes.length;n+=1)if(r.unicodes[n]===t)return e}return null},So.prototype.charToGlyphIndex=function(e){return this.cmap.glyphIndexMap[e.codePointAt(0)]||0},Co.prototype.charToGlyphIndex=function(e){let t=e.codePointAt(0),n=this.encoding[t];return this.charset.indexOf(n)},wo.prototype.nameToGlyphIndex=function(e){return this.names.indexOf(e)},wo.prototype.glyphIndexToName=function(e){return this.names[e]};var To={line:function(e,t,n,r,i){e.beginPath(),e.moveTo(t,n),e.lineTo(r,i),e.stroke()}};function Eo(e){var t=(e&0xff000000)>>24,n=(e&0xff0000)>>16,r=(e&65280)>>8,i=e&255;return t=t+256&255,n=n+256&255,r=r+256&255,i=(i+256&255)/255,{b:t,g:n,r,a:i}}function es(e,t,n=0,r=`hexa`){if(t==65535)return`currentColor`;let i=e&&e.tables&&e.tables.cpal;if(!i)return`currentColor`;if(n>i.colorRecordIndices.length-1)throw Error(`Palette index out of range (colorRecordIndices.length: ${i.colorRecordIndices.length}, index: ${t})`);if(t>i.numPaletteEntries)throw Error(`Color index out of range (numPaletteEntries: ${i.numPaletteEntries}, index: ${t})`);let a=i.colorRecordIndices[n]+t;if(a>i.colorRecords)throw Error(`Color index out of range (colorRecords.length: ${i.colorRecords.length}, lookupIndex: ${a})`);let o=Eo(i.colorRecords[a]);return r===`bgra`?o:is(o,r)}function ts(e){return(`0`+parseInt(e).toString(16)).slice(-2)}function ns(e){return parseInt(`0x${ts(e.b)}${ts(e.g)}${ts(e.r)}${ts(e.a*255)}`,16)}function rs(e,t=`hexa`){let n=t==`raw`||t==`cpal`,r=Number.isInteger(e),i=!0;if(r&&n||e===`currentColor`)return e;if(typeof e==`object`){if(t==`bgra`)return e;if(n)return ns(e)}else if(!r&&/^#([a-f0-9]{3}|[a-f0-9]{4}|[a-f0-9]{6}|[a-f0-9]{8})$/i.test(e.trim())){switch((e=e.trim().substring(1)).length){case 3:e={r:parseInt(e[0].repeat(2),16),g:parseInt(e[1].repeat(2),16),b:parseInt(e[2].repeat(2),16),a:1};break;case 4:e={r:parseInt(e[0].repeat(2),16),g:parseInt(e[1].repeat(2),16),b:parseInt(e[2].repeat(2),16),a:parseInt(e[3].repeat(2),16)/255};break;case 6:e={r:parseInt(e[0]+e[1],16),g:parseInt(e[2]+e[3],16),b:parseInt(e[4]+e[5],16),a:1};break;case 8:e={r:parseInt(e[0]+e[1],16),g:parseInt(e[2]+e[3],16),b:parseInt(e[4]+e[5],16),a:parseInt(e[6]+e[7],16)/255}}if(t==`bgra`)return e}else if(typeof document<`u`&&/^[a-z]+$/i.test(e)){let t=document.createElement(`canvas`).getContext(`2d`);t.fillStyle=e;let n=is(t.fillStyle,`hexa`);n===`#000000ff`&&e.toLowerCase()!==`black`?i=!1:e=n}else{e=e.trim();let t=/rgba?\(\s*(?:(\d*\.\d+)(%?)|(\d+)(%?))\s*(?:,|\s*)\s*(?:(\d*\.\d+)(%?)|(\d+)(%?))\s*(?:,|\s*)\s*(?:(\d*\.\d+)(%?)|(\d+)(%?))\s*(?:(?:,|\s|\/)\s*(?:(0*(?:\.\d+)?()|0*1(?:\.0+)?())|(?:\.\d+)|(\d+)(%)|(\d*\.\d+)(%)))?\s*\)/;if(t.test(e)){let n=e.match(t).filter(e=>e!==void 0);e={r:Math.round(parseFloat(n[1])/(n[2]?100/255:1)),g:Math.round(parseFloat(n[3])/(n[4]?100/255:1)),b:Math.round(parseFloat(n[5])/(n[6]?100/255:1)),a:n[7]?parseFloat(n[7])/(n[8]?100:1):1}}else{let t=/hsla?\(\s*(?:(\d*\.\d+|\d+)(deg|turn|))\s*(?:,|\s*)\s*(?:(\d*\.\d+)%?|(\d+)%?)\s*(?:,|\s*)\s*(?:(\d*\.\d+)%?|(\d+)%?)\s*(?:(?:,|\s|\/)\s*(?:(0*(?:\.\d+)?()|0*1(?:\.0+)?())|(?:\.\d+)|(\d+)(%)|(\d*\.\d+)(%)))?\s*\)/;if(t.test(e)){let n=e.match(t).filter(e=>e!==void 0);e=function(e){let{h:t,s:n,l:r,a:i}=e;t%=360,n/=100,r/=100;let a=(1-Math.abs(2*r-1))*n,o=a*(1-Math.abs(t/60%2-1)),s=r-a/2,c=0,l=0,u=0;return 0<=t&&t<60?(c=a,l=o,u=0):60<=t&&t<120?(c=o,l=a,u=0):120<=t&&t<180?(c=0,l=a,u=o):180<=t&&t<240?(c=0,l=o,u=a):240<=t&&t<300?(c=o,l=0,u=a):300<=t&&t<=360&&(c=a,l=0,u=o),{r:Math.round((c+s)*255),g:Math.round((l+s)*255),b:Math.round((u+s)*255),a:i}}({h:parseFloat(n[1])*(n[2]===`turn`?360:1),s:parseFloat(n[3]),l:parseFloat(n[4]),a:n[5]?parseFloat(n[5])/(n[6]?100:1):1})}else i=!1}}if(!i)throw Error(`Invalid color format: ${e}`);return is(e,t)}function is(e,t=`hexa`){if(e===`currentColor`)return e;if(Number.isInteger(e)){if(t==`raw`||t==`cpal`)return e;e=Eo(e)}else typeof e!=`object`&&(e=rs(e,`bgra`));let n=[`hsl`,`hsla`].includes(t)?function(e){let t=e.r/255,n=e.g/255,r=e.b/255,i=Math.max(t,n,r),a=Math.min(t,n,r),o,s,c=(i+a)/2;if(i===a)o=s=0;else{let e=i-a;switch(s=c>.5?e/(2-i-a):e/(i+a),i){case t:o=(n-r)/e+(n<r?6:0);break;case n:o=(r-t)/e+2;break;case r:o=(t-n)/e+4}o/=6}return{h:o*360,s:s*100,l:c*100}}(e):null;switch(t){case`rgba`:return`rgba(${e.r}, ${e.g}, ${e.b}, ${parseFloat(e.a.toFixed(3))})`;case`rgb`:return`rgb(${e.r}, ${e.g}, ${e.b})`;case`hex`:case`hex6`:case`hex-6`:return`#${ts(e.r)}${ts(e.g)}${ts(e.b)}`;case`hexa`:case`hex8`:case`hex-8`:return`#${ts(e.r)}${ts(e.g)}${ts(e.b)}${ts(e.a*255)}`;case`hsl`:return`hsl(${n.h.toFixed(2)}, ${n.s.toFixed(2)}%, ${n.l.toFixed(2)}%)`;case`hsla`:return`hsla(${n.h.toFixed(2)}, ${n.s.toFixed(2)}%, ${n.l.toFixed(2)}%, ${parseFloat(e.a.toFixed(3))})`;case`bgra`:return e;case`raw`:case`cpal`:return ns(e);default:throw Error(`Unknown color format: `+t)}}var as={parse:function(e,t){let n=new K(e,t),r=n.parseShort();r!==0&&console.warn(`Only CPALv0 is currently fully supported.`);let i=n.parseShort(),a=n.parseShort(),o=n.parseShort(),s=n.parseOffset32(),c=n.parseUShortList(a);n.relativeOffset=s;let l=n.parseULongList(o);return n.relativeOffset=s,{version:r,numPaletteEntries:i,colorRecords:l,colorRecordIndices:c}},make:function({version:e=0,numPaletteEntries:t=0,colorRecords:n=[],colorRecordIndices:r=[0]}){return U.argument(e===0,`Only CPALv0 are supported.`),U.argument(n.length,`No colorRecords given.`),U.argument(r.length,`No colorRecordIndices given.`),r.length>1&&U.argument(t,`Can't infer numPaletteEntries on multiple colorRecordIndices`),new G.Table(`CPAL`,[{name:`version`,type:`USHORT`,value:e},{name:`numPaletteEntries`,type:`USHORT`,value:t||n.length},{name:`numPalettes`,type:`USHORT`,value:r.length},{name:`numColorRecords`,type:`USHORT`,value:n.length},{name:`colorRecordsArrayOffset`,type:`ULONG`,value:12+2*r.length},...r.map((e,t)=>({name:`colorRecordIndices_`+t,type:`USHORT`,value:e})),...n.map((e,t)=>({name:`colorRecords_`+t,type:`ULONG`,value:e}))])},getPaletteColor:es,parseColor:rs,formatColor:is};function os(e){this.bindConstructorValues(e)}os.prototype.bindConstructorValues=function(e){if(this.index=e.index||0,e.name===`.notdef`?e.unicode=void 0:e.name===`.null`&&(e.unicode=0),e.unicode===0&&e.name!==`.null`)throw Error(`The unicode value "0" is reserved for the glyph name ".null" and cannot be used by any other glyph.`);this.name=e.name||null,this.unicode=e.unicode,this.unicodes=e.unicodes||(e.unicode===void 0?[]:[e.unicode]),`xMin`in e&&(this.xMin=e.xMin),`yMin`in e&&(this.yMin=e.yMin),`xMax`in e&&(this.xMax=e.xMax),`yMax`in e&&(this.yMax=e.yMax),`advanceWidth`in e&&(this.advanceWidth=e.advanceWidth),`leftSideBearing`in e&&(this.leftSideBearing=e.leftSideBearing),`points`in e&&(this.points=e.points),Object.defineProperty(this,"path",function(e,t){let n=t||new pi;return{configurable:!0,get:function(){return typeof n==`function`&&(n=n()),n},set:function(e){n=e}}}(this,e.path))},os.prototype.addUnicode=function(e){this.unicodes.length===0&&(this.unicode=e),this.unicodes.push(e)},os.prototype.getBoundingBox=function(){return this.path.getBoundingBox()},os.prototype.getPath=function(e,t,n,r,i){e=e===void 0?0:e,t=t===void 0?0:t,n=n===void 0?72:n,r=Object.assign({},i&&i.defaultRenderOptions,r);let a,o,s=r.xScale,c=r.yScale,l=1/(this.path.unitsPerEm||1e3)*n,u=this;i&&i.variation&&(u=i.variation.getTransform(this,r.variation),a=u.path.commands),r.hinting&&i&&i.hinting&&(o=u.path&&i.hinting.exec(u,n,r)),o?(a=i.hinting.getCommands(o),e=Math.round(e),t=Math.round(t),s=c=1):(a=u.path.commands,s===void 0&&(s=l),c===void 0&&(c=l));let d=new pi;if(r.drawSVG){let n=this.getSvgImage(i);if(n){let r=new pi;return r._image={image:n.image,x:e+n.leftSideBearing*l,y:t-n.baseline*l,width:n.image.width*l,height:n.image.height*l},d._layers=[r],d}}if(r.drawLayers){let a=this.getLayers(i);if(a&&a.length){d._layers=[];for(let o=0;o<a.length;o+=1){let s=a[o],c=es(i,s.paletteIndex,r.usePalette);c=c===`currentColor`?r.fill||`black`:is(c,r.colorFormat||`rgba`),r=Object.assign({},r,{fill:c}),d._layers.push(this.getPath.call(s.glyph,e,t,n,r,i))}return d}}d.fill=r.fill||this.path.fill,d.stroke=this.path.stroke,d.strokeWidth=this.path.strokeWidth*l;for(let n=0;n<a.length;n+=1){let r=a[n];r.type===`M`?d.moveTo(e+r.x*s,t+-r.y*c):r.type===`L`?d.lineTo(e+r.x*s,t+-r.y*c):r.type===`Q`?d.quadraticCurveTo(e+r.x1*s,t+-r.y1*c,e+r.x*s,t+-r.y*c):r.type===`C`?d.curveTo(e+r.x1*s,t+-r.y1*c,e+r.x2*s,t+-r.y2*c,e+r.x*s,t+-r.y*c):r.type===`Z`&&d.stroke&&d.strokeWidth&&d.closePath()}return d},os.prototype.getLayers=function(e){if(!e)throw Error(`The font object is required to read the colr/cpal tables in order to get the layers.`);return e.layers.get(this.index)},os.prototype.getSvgImage=function(e){if(!e)throw Error(`The font object is required to read the svg table in order to get the image.`);return e.svgImages.get(this.index)},os.prototype.getContours=function(e=null){if(this.points===void 0&&!e)return[];let t=[],n=[],r=e||this.points;for(let e=0;e<r.length;e+=1){let i=r[e];n.push(i),i.lastPointOfContour&&(t.push(n),n=[])}return U.argument(n.length===0,`There are still points left in the current contour.`),t},os.prototype.getMetrics=function(){let e=this.path.commands,t=[],n=[];for(let r=0;r<e.length;r+=1){let i=e[r];i.type!==`Z`&&(t.push(i.x),n.push(i.y)),(i.type===`Q`||i.type===`C`)&&(t.push(i.x1),n.push(i.y1)),i.type===`C`&&(t.push(i.x2),n.push(i.y2))}let r={xMin:Math.min.apply(null,t),yMin:Math.min.apply(null,n),xMax:Math.max.apply(null,t),yMax:Math.max.apply(null,n),leftSideBearing:this.leftSideBearing};return isFinite(r.xMin)||(r.xMin=0),isFinite(r.xMax)||(r.xMax=this.advanceWidth),isFinite(r.yMin)||(r.yMin=0),isFinite(r.yMax)||(r.yMax=0),r.rightSideBearing=this.advanceWidth-r.leftSideBearing-(r.xMax-r.xMin),r},os.prototype.draw=function(e,t,n,r,i,a){i=Object.assign({},a&&a.defaultRenderOptions,i),this.getPath(t,n,r,i,a).draw(e)},os.prototype.drawPoints=function(e,t,n,r,i,a){if((i=Object.assign({},a&&a.defaultRenderOptions,i)).drawLayers){let i=this.getLayers(a);if(i&&i.length){for(let a=0;a<i.length;a+=1)i[a].glyph.index!==this.index&&this.drawPoints.call(i[a].glyph,e,t,n,r);return}}function o(t,n,r,i){e.beginPath();for(let a=0;a<t.length;a+=1)e.moveTo(n+t[a].x*i,r+t[a].y*i),e.arc(n+t[a].x*i,r+t[a].y*i,2,0,Math.PI*2,!1);e.fill()}t=t===void 0?0:t,n=n===void 0?0:n,r=r===void 0?24:r;let s=1/this.path.unitsPerEm*r,c=[],l=[],u=this.path.commands;a&&a.variation&&(u=a.variation.getTransform(this,i.variation).path.commands);for(let e=0;e<u.length;e+=1){let t=u[e];t.x!==void 0&&c.push({x:t.x,y:-t.y}),t.x1!==void 0&&l.push({x:t.x1,y:-t.y1}),t.x2!==void 0&&l.push({x:t.x2,y:-t.y2})}e.fillStyle=`blue`,o(c,t,n,s),e.fillStyle=`red`,o(l,t,n,s)},os.prototype.drawMetrics=function(e,t,n,r){let i;t=t===void 0?0:t,n=n===void 0?0:n,r=r===void 0?24:r,i=1/this.path.unitsPerEm*r,e.lineWidth=1,e.strokeStyle=`black`,To.line(e,t,-1e4,t,1e4),To.line(e,-1e4,n,1e4,n);let a=this.xMin||0,o=this.yMin||0,s=this.xMax||0,c=this.yMax||0,l=this.advanceWidth||0;e.strokeStyle=`blue`,To.line(e,t+a*i,-1e4,t+a*i,1e4),To.line(e,t+s*i,-1e4,t+s*i,1e4),To.line(e,-1e4,n+-o*i,1e4,n+-o*i),To.line(e,-1e4,n+-c*i,1e4,n+-c*i),e.strokeStyle=`green`,To.line(e,t+l*i,-1e4,t+l*i,1e4)},os.prototype.toPathData=function(e,t){e=Object.assign({},{variation:t&&t.defaultRenderOptions.variation},e);let n=this;t&&t.variation&&(n=t.variation.getTransform(this,e.variation));let r=n.points&&e.pointsTransform?e.pointsTransform(n.points):n.path;return e.pathTransform&&(r=e.pathTransform(r)),r.toPathData(e)},os.prototype.fromSVG=function(e,t={}){return this.path.fromSVG(e,t)},os.prototype.toSVG=function(e,t){let n=this.toPathData.apply(this,[e,t]);return this.path.toSVG(e,n)},os.prototype.toDOMElement=function(e,t){e=Object.assign({},{variation:t&&t.defaultRenderOptions.variation},e);let n=this.path;return t&&t.variation&&(n=t.variation.getTransform(this,e.variation).path),n.toDOMElement(e)};var ss=os;function cs(e,t,n){Object.defineProperty(e,t,{get:function(){return e[n]===void 0&&e.path,e[n]},set:function(t){e[n]=t},enumerable:!0,configurable:!0})}function ls(e,t){if(this.font=e,this.glyphs={},Array.isArray(t))for(let n=0;n<t.length;n++){let r=t[n];r.path.unitsPerEm=e.unitsPerEm,this.glyphs[n]=r}this.length=t&&t.length||0}typeof Symbol<`u`&&Symbol.iterator&&(ls.prototype[Symbol.iterator]=function(){let e=-1;return{next:(function(){e++;let t=e>=this.length-1;return{value:this.get(e),done:t}}).bind(this)}}),ls.prototype.get=function(e){if(this.font._push&&this.glyphs[e]===void 0){this.font._push(e),typeof this.glyphs[e]==`function`&&(this.glyphs[e]=this.glyphs[e]());let t=this.glyphs[e],n=this.font._IndexToUnicodeMap[e];if(n)for(let e=0;e<n.unicodes.length;e++)t.addUnicode(n.unicodes[e]);this.font.cffEncoding?t.name=this.font.cffEncoding.charset[e]:this.font.glyphNames.names&&(t.name=this.font.glyphNames.glyphIndexToName(e)),this.glyphs[e].advanceWidth=this.font._hmtxTableData[e].advanceWidth,this.glyphs[e].leftSideBearing=this.font._hmtxTableData[e].leftSideBearing}else typeof this.glyphs[e]==`function`&&(this.glyphs[e]=this.glyphs[e]());return this.glyphs[e]},ls.prototype.push=function(e,t){this.glyphs[e]=t,this.length++};var us={GlyphSet:ls,glyphLoader:function(e,t){return new ss({index:t,font:e})},ttfGlyphLoader:function(e,t,n,r,i,a){return function(){let o=new ss({index:t,font:e});return o.path=function(){n(o,r,i);let t=a(e.glyphs,o);return t.unitsPerEm=e.unitsPerEm,t},cs(o,`numberOfContours`,`_numberOfContours`),cs(o,`xMin`,`_xMin`),cs(o,`xMax`,`_xMax`),cs(o,`yMin`,`_yMin`),cs(o,`yMax`,`_yMax`),cs(o,`points`,`_points`),o}},cffGlyphLoader:function(e,t,n,r,i){return function(){let a=new ss({index:t,font:e});return a.path=function(){let t=n(e,a,r,i);return t.unitsPerEm=e.unitsPerEm,t},a}}};function ds(e,t){if(e===t)return!0;if(Array.isArray(e)&&Array.isArray(t)){if(e.length!==t.length)return!1;for(let n=0;n<e.length;n+=1)if(!ds(e[n],t[n]))return!1;return!0}return!1}function fs(e){return e.length<1240?107:e.length<33900?1131:32768}function ps(e,t,n,r){let i=[],a=[],o=r>1?q.getULong(e,t):q.getCard16(e,t),s=r>1?4:2,c,l;if(o!==0){let n=q.getByte(e,t+s);if(n<1||n>4)throw Error(`CFF INDEX has an invalid offset size of `+n+`.`);c=t+(o+1)*n+s;let r=t+s+1;for(let t=0;t<o+1;t+=1)i.push(q.getOffset(e,r,n)),r+=n;l=c+i[o]}else l=t+s;for(let o=0;o<i.length-1;o+=1){let s=q.getBytes(e,c+i[o],c+i[o+1]);n&&(s=n(s,e,t,r)),a.push(s)}return{objects:a,startOffset:t,endOffset:l}}function ms(e,t){let n,r,i,a;if(t===28)return n=e.parseByte(),r=e.parseByte(),n<<8|r;if(t===29)return n=e.parseByte(),r=e.parseByte(),i=e.parseByte(),a=e.parseByte(),n<<24|r<<16|i<<8|a;if(t===30)return function(e){let t=``,n=[`0`,`1`,`2`,`3`,`4`,`5`,`6`,`7`,`8`,`9`,`.`,`E`,`E-`,null,`-`];for(;;){let r=e.parseByte(),i=r>>4,a=r&15;if(i===15||(t+=n[i],a===15))break;t+=n[a]}return parseFloat(t)}(e);if(t>=32&&t<=246)return t-139;if(t>=247&&t<=250)return n=e.parseByte(),(t-247)*256+n+108;if(t>=251&&t<=254)return n=e.parseByte(),-(t-251)*256-n-108;throw Error(`Invalid b0 `+t)}function hs(e,t,n,r){t=t===void 0?0:t;let i=new q.Parser(e,t),a=[],o=[];n=n===void 0?e.byteLength:n;let s=r<2?22:28;for(;i.relativeOffset<n;){let e=i.parseByte();if(e<s){if(e===12&&(e=1200+i.parseByte()),r>1&&e===23){ec(o);continue}a.push([e,o]),o=[]}else o.push(ms(i,e,r))}return function(e){let t={};for(let n=0;n<e.length;n+=1){let r=e[n][0],i=e[n][1],a;if(a=i.length===1?i[0]:i,Object.prototype.hasOwnProperty.call(t,r)&&!isNaN(t[r]))throw Error(`Object `+t+` already has key `+r);t[r]=a}return t}(a)}function gs(e,t){return t=t<=390?mo[t]:e?e[t-391]:void 0}function _s(e,t,n){let r={},i;for(let a=0;a<t.length;a+=1){let o=t[a];if(Array.isArray(o.type)){let t=[];t.length=o.type.length;for(let r=0;r<o.type.length;r++)(i=e[o.op]===void 0?void 0:e[o.op][r])===void 0&&(i=o.value!==void 0&&o.value[r]!==void 0?o.value[r]:null),o.type[r]===`SID`&&(i=gs(n,i)),t[r]=i;r[o.name]=t}else(i=e[o.op])===void 0&&(i=o.value===void 0?null:o.value),o.type===`SID`&&(i=gs(n,i)),r[o.name]=i}return r}var vs=[{name:`version`,op:0,type:`SID`},{name:`notice`,op:1,type:`SID`},{name:`copyright`,op:1200,type:`SID`},{name:`fullName`,op:2,type:`SID`},{name:`familyName`,op:3,type:`SID`},{name:`weight`,op:4,type:`SID`},{name:`isFixedPitch`,op:1201,type:`number`,value:0},{name:`italicAngle`,op:1202,type:`number`,value:0},{name:`underlinePosition`,op:1203,type:`number`,value:-100},{name:`underlineThickness`,op:1204,type:`number`,value:50},{name:`paintType`,op:1205,type:`number`,value:0},{name:`charstringType`,op:1206,type:`number`,value:2},{name:`fontMatrix`,op:1207,type:[`real`,`real`,`real`,`real`,`real`,`real`],value:[.001,0,0,.001,0,0]},{name:`uniqueId`,op:13,type:`number`},{name:`fontBBox`,op:5,type:[`number`,`number`,`number`,`number`],value:[0,0,0,0]},{name:`strokeWidth`,op:1208,type:`number`,value:0},{name:`xuid`,op:14,type:[],value:null},{name:`charset`,op:15,type:`offset`,value:0},{name:`encoding`,op:16,type:`offset`,value:0},{name:`charStrings`,op:17,type:`offset`,value:0},{name:`private`,op:18,type:[`number`,`offset`],value:[0,0]},{name:`ros`,op:1230,type:[`SID`,`SID`,`number`]},{name:`cidFontVersion`,op:1231,type:`number`,value:0},{name:`cidFontRevision`,op:1232,type:`number`,value:0},{name:`cidFontType`,op:1233,type:`number`,value:0},{name:`cidCount`,op:1234,type:`number`,value:8720},{name:`uidBase`,op:1235,type:`number`},{name:`fdArray`,op:1236,type:`offset`},{name:`fdSelect`,op:1237,type:`offset`},{name:`fontName`,op:1238,type:`SID`}],ys=[{name:`fontMatrix`,op:1207,type:[`real`,`real`,`real`,`real`,`real`,`real`],value:[.001,0,0,.001,0,0]},{name:`charStrings`,op:17,type:`offset`},{name:`fdArray`,op:1236,type:`offset`},{name:`fdSelect`,op:1237,type:`offset`},{name:`vstore`,op:24,type:`offset`}],bs=[{name:`subrs`,op:19,type:`offset`,value:0},{name:`defaultWidthX`,op:20,type:`number`,value:0},{name:`nominalWidthX`,op:21,type:`number`,value:0}],xs=[{name:`blueValues`,op:6,type:`delta`},{name:`otherBlues`,op:7,type:`delta`},{name:`familyBlues`,op:7,type:`delta`},{name:`familyBlues`,op:8,type:`delta`},{name:`familyOtherBlues`,op:9,type:`delta`},{name:`blueScale`,op:1209,type:`number`,value:.039625},{name:`blueShift`,op:1210,type:`number`,value:7},{name:`blueFuzz`,op:1211,type:`number`,value:1},{name:`stdHW`,op:10,type:`number`},{name:`stdVW`,op:11,type:`number`},{name:`stemSnapH`,op:1212,type:`number`},{name:`stemSnapV`,op:1213,type:`number`},{name:`languageGroup`,op:1217,type:`number`,value:0},{name:`expansionFactor`,op:1218,type:`number`,value:.06},{name:`vsindex`,op:22,type:`number`,value:0},{name:`subrs`,op:19,type:`offset`}],Ss=[{name:`private`,op:18,type:[`number`,`offset`],value:[0,0]}];function Cs(e,t,n,r){return _s(hs(e,t,e.byteLength,r),r>1?ys:vs,n)}function ws(e,t,n,r,i){return _s(hs(e,t,n,i),i>1?xs:bs,r)}function Ts(e,t,n){return _s(hs(e,t,void 0,n),Ss)}function Es(e,t,n,r,i){let a=[];for(let o=0;o<n.length;o+=1){let s=Cs(new DataView(new Uint8Array(n[o]).buffer),0,r,i);s._subrs=[],s._subrsBias=0,s._defaultWidthX=0,s._nominalWidthX=0;let c=i<2?s.private[0]:0,l=i<2?s.private[1]:0;if(c!==0&&l!==0){let n=ws(e,l+t,c,r,i);s._defaultWidthX=n.defaultWidthX,s._nominalWidthX=n.nominalWidthX,n.subrs!==0&&(s._subrs=ps(e,l+n.subrs+t,void 0,i).objects,s._subrsBias=fs(s._subrs)),s._privateDict=n}a.push(s)}return a}function ec(e){let t=e.pop();for(;e.length>t;)e.pop()}function tc(e,t){let n=e.tables.cff&&e.tables.cff.topDict&&e.tables.cff.topDict.paintType||0;return n===2&&(t.fill=null,t.stroke=`black`,t.strokeWidth=e.tables.cff.topDict.strokeWidth||0),n}function nc(e,t,n,r,i){let a,o,s,c,l=new pi,u=[],d=0,f=!1,p=!1,m=0,h=0,g,_,v,y,b=0,x=[],S,C=0,w=e.tables.cff2||e.tables.cff;if(v=w.topDict._defaultWidthX,y=w.topDict._nominalWidthX,i||=e.variation&&e.variation.get(),t.getBlendPath||=function(i){return nc(e,t,n,r,i)},e.isCIDFont||r>1){let e=w.topDict._fdSelect?w.topDict._fdSelect[t.index]:0,n=w.topDict._fdArray[e];g=n._subrs,_=n._subrsBias,r>1?(x=w.topDict._vstore.itemVariationStore,b=n._privateDict.vsindex):(v=n._defaultWidthX,y=n._nominalWidthX)}else g=w.topDict._subrs,_=w.topDict._subrsBias;let T=tc(e,l),E=v;function D(e,t){p&&T!==2&&l.closePath(),l.moveTo(e,t),p=!0}function O(){u.length&1&&!f&&(E=u.shift()+y),d+=u.length>>1,u.length=0,f=!0}function ee(n){let v,w,k,te,A,j,M,N,P,ne,re,F,I=0;for(;I<n.length;){let le=n[I];switch(I+=1,le){case 1:case 3:O();break;case 4:u.length>1&&!f&&(E=u.shift()+y,f=!0),h+=u.pop(),D(m,h);break;case 5:for(;u.length>0;)m+=u.shift(),h+=u.shift(),l.lineTo(m,h);break;case 6:for(;u.length>0&&(m+=u.shift(),l.lineTo(m,h),u.length!==0);)h+=u.shift(),l.lineTo(m,h);break;case 7:for(;u.length>0&&(h+=u.shift(),l.lineTo(m,h),u.length!==0);)m+=u.shift(),l.lineTo(m,h);break;case 8:for(;u.length>0;)a=m+u.shift(),o=h+u.shift(),s=a+u.shift(),c=o+u.shift(),m=s+u.shift(),h=c+u.shift(),l.curveTo(a,o,s,c,m,h);break;case 10:if(A=u.pop()+_,j=g[A]){if(C>=10){console.warn(`CFF charstring subroutine call depth exceeded, skipping callsubr`);break}C++,ee(j),C--}break;case 11:if(r>1){console.error(`CFF CharString operator return (11) is not supported in CFF2`);break}return;case 12:switch(le=n[I],I+=1,le){case 35:a=m+u.shift(),o=h+u.shift(),s=a+u.shift(),c=o+u.shift(),M=s+u.shift(),N=c+u.shift(),P=M+u.shift(),ne=N+u.shift(),re=P+u.shift(),F=ne+u.shift(),m=re+u.shift(),h=F+u.shift(),u.shift(),l.curveTo(a,o,s,c,M,N),l.curveTo(P,ne,re,F,m,h);break;case 34:a=m+u.shift(),o=h,s=a+u.shift(),c=o+u.shift(),M=s+u.shift(),N=c,P=M+u.shift(),ne=c,re=P+u.shift(),F=h,m=re+u.shift(),l.curveTo(a,o,s,c,M,N),l.curveTo(P,ne,re,F,m,h);break;case 36:a=m+u.shift(),o=h+u.shift(),s=a+u.shift(),c=o+u.shift(),M=s+u.shift(),N=c,P=M+u.shift(),ne=c,re=P+u.shift(),F=ne+u.shift(),m=re+u.shift(),l.curveTo(a,o,s,c,M,N),l.curveTo(P,ne,re,F,m,h);break;case 37:a=m+u.shift(),o=h+u.shift(),s=a+u.shift(),c=o+u.shift(),M=s+u.shift(),N=c+u.shift(),P=M+u.shift(),ne=N+u.shift(),re=P+u.shift(),F=ne+u.shift(),Math.abs(re-m)>Math.abs(F-h)?m=re+u.shift():h=F+u.shift(),l.curveTo(a,o,s,c,M,N),l.curveTo(P,ne,re,F,m,h);break;default:console.log(`Glyph `+t.index+`: unknown operator 1200`+le),u.length=0}break;case 14:if(r>1){console.error(`CFF CharString operator endchar (14) is not supported in CFF2`);break}if(u.length>=4){let n=vo[u.pop()],r=vo[u.pop()],i=u.pop(),a=u.pop();if(n&&r){t.isComposite=!0,t.components=[];let o=e.cffEncoding.charset.indexOf(n),s=e.cffEncoding.charset.indexOf(r);t.components.push({glyphIndex:s,dx:0,dy:0}),t.components.push({glyphIndex:o,dx:a,dy:i}),l.extend(e.glyphs.get(s).path);let c=e.glyphs.get(o),u=JSON.parse(JSON.stringify(c.path.commands));for(let e=0;e<u.length;e+=1){let t=u[e];t.type!==`Z`&&(t.x+=a,t.y+=i),(t.type===`Q`||t.type===`C`)&&(t.x1+=a,t.y1+=i),t.type===`C`&&(t.x2+=a,t.y2+=i)}l.extend(u)}}else u.length>0&&!f&&(E=u.shift()+y,f=!0);p&&T!==2&&(l.closePath(),p=!1);break;case 15:if(r<2){console.error(`CFF2 CharString operator vsindex (15) is not supported in CFF`);break}b=u.pop();break;case 16:if(r<2){console.error(`CFF2 CharString operator blend (16) is not supported in CFF`);break}S||=e.variation&&i&&e.variation.process.getBlendVector(x,b,i);var ie=u.pop(),L=S?S.length:x.itemVariationSubtables[b].regionIndexes.length,ae=ie*L,oe=u.length-ae,se=oe-ie;if(S)for(let e=0;e<ie;e++){var ce=u[se+e];for(let e=0;e<L;e++)ce+=S[e]*u[oe++];u[se+e]=ce}for(;ae--;)u.pop();break;case 18:O();break;case 19:case 20:O(),I+=d+7>>3;break;case 21:u.length>2&&!f&&(E=u.shift()+y,f=!0),h+=u.pop(),m+=u.pop(),D(m,h);break;case 22:u.length>1&&!f&&(E=u.shift()+y,f=!0),m+=u.pop(),D(m,h);break;case 23:O();break;case 24:for(;u.length>2;)a=m+u.shift(),o=h+u.shift(),s=a+u.shift(),c=o+u.shift(),m=s+u.shift(),h=c+u.shift(),l.curveTo(a,o,s,c,m,h);m+=u.shift(),h+=u.shift(),l.lineTo(m,h);break;case 25:for(;u.length>6;)m+=u.shift(),h+=u.shift(),l.lineTo(m,h);a=m+u.shift(),o=h+u.shift(),s=a+u.shift(),c=o+u.shift(),m=s+u.shift(),h=c+u.shift(),l.curveTo(a,o,s,c,m,h);break;case 26:for(u.length&1&&(m+=u.shift());u.length>0;)a=m,o=h+u.shift(),s=a+u.shift(),c=o+u.shift(),m=s,h=c+u.shift(),l.curveTo(a,o,s,c,m,h);break;case 27:for(u.length&1&&(h+=u.shift());u.length>0;)a=m+u.shift(),o=h,s=a+u.shift(),c=o+u.shift(),m=s+u.shift(),h=c,l.curveTo(a,o,s,c,m,h);break;case 28:v=n[I],w=n[I+1],u.push((v<<24|w<<16)>>16),I+=2;break;case 29:if(A=u.pop()+e.gsubrsBias,j=e.gsubrs[A]){if(C>=10){console.warn(`CFF charstring subroutine call depth exceeded, skipping callgsubr`);break}C++,ee(j),C--}break;case 30:for(;u.length>0&&(a=m,o=h+u.shift(),s=a+u.shift(),c=o+u.shift(),m=s+u.shift(),h=c+(u.length===1?u.shift():0),l.curveTo(a,o,s,c,m,h),u.length!==0);)a=m+u.shift(),o=h,s=a+u.shift(),c=o+u.shift(),h=c+u.shift(),m=s+(u.length===1?u.shift():0),l.curveTo(a,o,s,c,m,h);break;case 31:for(;u.length>0&&(a=m+u.shift(),o=h,s=a+u.shift(),c=o+u.shift(),h=c+u.shift(),m=s+(u.length===1?u.shift():0),l.curveTo(a,o,s,c,m,h),u.length!==0);)a=m,o=h+u.shift(),s=a+u.shift(),c=o+u.shift(),m=s+u.shift(),h=c+(u.length===1?u.shift():0),l.curveTo(a,o,s,c,m,h);break;default:le<32?console.log(`Glyph `+t.index+`: unknown operator `+le):le<247?u.push(le-139):le<251?(v=n[I],I+=1,u.push((le-247)*256+v+108)):le<255?(v=n[I],I+=1,u.push(-(le-251)*256-v-108)):(v=n[I],w=n[I+1],k=n[I+2],te=n[I+3],I+=4,u.push((v<<24|w<<16|k<<8|te)/65536))}}}return ee(n),e.variation&&i&&(l.commands=l.commands.map(e=>{let t=Object.keys(e);for(let n=0;n<t.length;n++){let r=t[n];r!==`type`&&(e[r]=Math.round(e[r]))}return e})),f&&(t.advanceWidth=E),l}function rc(e,t,n,r,i){let a=[],o,s=new q.Parser(e,t),c=s.parseCard8();if(c===0)for(let e=0;e<n;e++){if((o=s.parseCard8())>=r)throw Error(`CFF table CID Font FDSelect has bad FD index value `+o+` (FD count `+r+`)`);a.push(o)}else if(c===3||i>1&&c===4){let e=c===4?s.parseULong():s.parseCard16(),t=c===4?s.parseULong():s.parseCard16(),l;if(t!==0)throw Error(`CFF Table CID Font FDSelect format ${c} range has bad initial GID ${t}`);for(let u=0;u<e;u++){if(o=c===4?s.parseUShort():s.parseCard8(),l=c===4?s.parseULong():s.parseCard16(),o>=r)throw Error(`CFF table CID Font FDSelect has bad FD index value `+o+` (FD count `+r+`)`);if(l>n)throw Error(`CFF Table CID Font FDSelect format ${i} range has bad GID ${l}`);for(;t<l;t++)a.push(o);t=l}if(l!==n)throw Error(`CFF Table CID Font FDSelect format 3 range has bad final (Sentinal) GID `+l)}else throw Error(`CFF Table CID Font FDSelect table has unsupported format `+c);return a}function ic(e,t){let n,r=mo.indexOf(e);return r>=0&&(n=r),(r=t.indexOf(e))>=0?n=r+mo.length:(n=mo.length+t.length,t.push(e)),n}function ac(e,t,n){let r={};for(let i=0;i<e.length;i+=1){let a=e[i],o=t[a.name];o!==void 0&&!ds(o,a.value)&&(a.type===`SID`&&(o=ic(o,n)),r[a.op]={name:a.name,type:a.type,value:o})}return r}function oc(e,t,n){let r=new G.Record(`Top DICT`,[{name:`dict`,type:`DICT`,value:{}}]);return r.dict=ac(n>1?ys:vs,e,t),r}function sc(e){let t=new G.Record(`Top DICT INDEX`,[{name:`topDicts`,type:`INDEX`,value:[]}]);return t.topDicts=[{name:`topDict_0`,type:`TABLE`,value:e}],t}function cc(e,t){let n=[],r=e.path;t<2&&n.push({name:`width`,type:`NUMBER`,value:e.advanceWidth});let i=0,a=0;for(let e=0;e<r.commands.length;e+=1){let t,o,s=r.commands[e];if(s.type===`Q`){let e=1/3,t=2/3;s={type:`C`,x:s.x,y:s.y,x1:Math.round(e*i+t*s.x1),y1:Math.round(e*a+t*s.y1),x2:Math.round(e*s.x+t*s.x1),y2:Math.round(e*s.y+t*s.y1)}}if(s.type===`M`)t=Math.round(s.x-i),o=Math.round(s.y-a),n.push({name:`dx`,type:`NUMBER`,value:t}),n.push({name:`dy`,type:`NUMBER`,value:o}),n.push({name:`rmoveto`,type:`OP`,value:21}),i=Math.round(s.x),a=Math.round(s.y);else if(s.type===`L`)t=Math.round(s.x-i),o=Math.round(s.y-a),n.push({name:`dx`,type:`NUMBER`,value:t}),n.push({name:`dy`,type:`NUMBER`,value:o}),n.push({name:`rlineto`,type:`OP`,value:5}),i=Math.round(s.x),a=Math.round(s.y);else if(s.type===`C`){let e=Math.round(s.x1-i),r=Math.round(s.y1-a),c=Math.round(s.x2-s.x1),l=Math.round(s.y2-s.y1);t=Math.round(s.x-s.x2),o=Math.round(s.y-s.y2),n.push({name:`dx1`,type:`NUMBER`,value:e}),n.push({name:`dy1`,type:`NUMBER`,value:r}),n.push({name:`dx2`,type:`NUMBER`,value:c}),n.push({name:`dy2`,type:`NUMBER`,value:l}),n.push({name:`dx`,type:`NUMBER`,value:t}),n.push({name:`dy`,type:`NUMBER`,value:o}),n.push({name:`rrcurveto`,type:`OP`,value:8}),i=Math.round(s.x),a=Math.round(s.y)}}return t<2&&n.push({name:`endchar`,type:`OP`,value:14}),n}var lc={parse:function(e,t,n,r){let i,a=function(e,t){let n={};if(n.formatMajor=q.getCard8(e,t),n.formatMinor=q.getCard8(e,t+1),n.formatMajor>2)throw Error(`Unsupported CFF table version ${n.formatMajor}.${n.formatMinor}`);return n.size=q.getCard8(e,t+2),n.formatMajor<2?(n.offsetSize=q.getCard8(e,t+3),n.startOffset=t,n.endOffset=t+4):(n.topDictLength=q.getCard16(e,t+3),n.endOffset=t+8),n}(e,t);i=a.formatMajor===2?n.tables.cff2={}:n.tables.cff={};let o=a.formatMajor>1?null:ps(e,a.endOffset,q.bytesToString),s=a.formatMajor>1?null:ps(e,o.endOffset),c=a.formatMajor>1?null:ps(e,s.endOffset,q.bytesToString);n.gsubrs=ps(e,a.formatMajor>1?t+a.size+a.topDictLength:c.endOffset,void 0,a.formatMajor).objects,n.gsubrsBias=fs(n.gsubrs);let l;if(a.formatMajor>1){let n=t+a.size;l=Es(e,0,[q.getBytes(e,n,n+a.topDictLength)],void 0,a.formatMajor)[0]}else{let n=Es(e,t,s.objects,c.objects,a.formatMajor);if(n.length!==1)throw Error(`CFF table has too many fonts in 'FontSet' - count of fonts NameIndex.length = `+n.length);l=n[0]}if(i.topDict=l,l._privateDict&&(n.defaultWidthX=l._privateDict.defaultWidthX,n.nominalWidthX=l._privateDict.nominalWidthX),a.formatMajor<2&&l.ros[0]!==void 0&&l.ros[1]!==void 0&&(n.isCIDFont=!0),a.formatMajor>1){let r=l.fdArray,i=l.fdSelect;if(!r)throw Error(`This is a CFF2 font, but FDArray information is missing`);let o=function(e,t,n){let r=[];for(let i=0;i<n.length;i++){let a=Ts(new DataView(new Uint8Array(n[i]).buffer),0,2),o=a.private[0],s=a.private[1];if(o!==0&&s!==0){let n=ws(e,s+t,o,[],2);n.subrs&&(a._subrs=ps(e,s+n.subrs+t,void 0,2).objects,a._subrsBias=fs(a._subrs)),a._privateDict=n}r.push(a)}return r}(e,t,ps(e,t+r,null,a.formatMajor).objects);l._fdArray=o,i&&(l._fdSelect=rc(e,t+i,n.numGlyphs,o.length,a.formatMajor))}else if(n.isCIDFont){let r=l.fdArray,i=l.fdSelect;if(r===0||i===0)throw Error(`Font is marked as a CID font, but FDArray and/or FDSelect information is missing`);r+=t;let o=Es(e,t,ps(e,r).objects,c.objects,a.formatMajor);l._fdArray=o,i+=t,l._fdSelect=rc(e,i,n.numGlyphs,o.length,a.formatMajor)}if(a.formatMajor<2){let r=t+l.private[1],i=ws(e,r,l.private[0],c.objects,a.formatMajor);n.defaultWidthX=i.defaultWidthX,n.nominalWidthX=i.nominalWidthX,i.subrs===0?(n.subrs=[],n.subrsBias=0):(n.subrs=ps(e,r+i.subrs).objects,n.subrsBias=fs(n.subrs))}let u;if(r.lowMemory?(u=function(e,t,n){let r=[],i=n>1?q.getULong(e,t):q.getCard16(e,t),a=n>1?4:2,o,s;if(i!==0){let n=q.getByte(e,t+a);if(n<1||n>4)throw Error(`CFF INDEX has an invalid offset size of `+n+`.`);o=t+(i+1)*n+a;let c=t+a+1;for(let t=0;t<i+1;t+=1)r.push(q.getOffset(e,c,n)),c+=n;s=o+r[i]}else s=t+a;return{offsets:r,startOffset:t,endOffset:s}}(e,t+l.charStrings,a.formatMajor),n.nGlyphs=u.offsets.length-+(a.formatMajor>1)):(u=ps(e,t+l.charStrings,null,a.formatMajor),n.nGlyphs=u.objects.length),a.formatMajor>1&&n.tables.maxp&&n.nGlyphs!==n.tables.maxp.numGlyphs&&console.error(`Glyph count in the CFF2 table (${n.nGlyphs}) must correspond to the glyph count in the maxp table (${n.tables.maxp.numGlyphs})`),a.formatMajor<2){let r=[],i=[];r=l.charset===0?ho:l.charset===1?go:l.charset===2?_o:function(e,t,n,r,i){let a,o,s=new q.Parser(e,t);--n;let c=[`.notdef`],l=s.parseCard8();if(l===0)for(let e=0;e<n;e+=1)a=s.parseSID(),i?c.push(a):c.push(gs(r,a)||a);else if(l===1)for(;c.length<=n;){a=s.parseSID(),o=s.parseCard8();for(let e=0;e<=o;e+=1)i?c.push(`cid`+(`00000`+a).slice(-5)):c.push(gs(r,a)||a),a+=1}else if(l===2)for(;c.length<=n;){a=s.parseSID(),o=s.parseCard16();for(let e=0;e<=o;e+=1)i?c.push(`cid`+(`00000`+a).slice(-5)):c.push(gs(r,a)||a),a+=1}else throw Error(`Unknown charset format `+l);return c}(e,t+l.charset,n.nGlyphs,c.objects,n.isCIDFont),i=l.encoding===0?vo:l.encoding===1?yo:function(e,t){let n,r={},i=new q.Parser(e,t),a=i.parseCard8();if(a===0){let e=i.parseCard8();for(let t=0;t<e;t+=1)r[n=i.parseCard8()]=t}else if(a===1){let e=i.parseCard8();n=1;for(let t=0;t<e;t+=1){let e=i.parseCard8(),t=i.parseCard8();for(let i=e;i<=e+t;i+=1)r[i]=n,n+=1}}else throw Error(`Unknown encoding format `+a);return r}(e,t+l.encoding),n.cffEncoding=new Co(i,r),n.encoding=n.encoding||n.cffEncoding}if(n.glyphs=new us.GlyphSet(n),r.lowMemory)n._push=function(r){let i=function(e,t,n,r,i,a){let o=a>1?q.getULong(n,r):q.getCard16(n,r),s=a>1?4:2,c=0;if(o!==0){let e=q.getByte(n,r+s);c=r+(o+1)*e+s}return q.getBytes(n,c+t[e],c+t[e+1])}(r,u.offsets,e,t+l.charStrings,void 0,a.formatMajor);n.glyphs.push(r,us.cffGlyphLoader(n,r,nc,i,a.formatMajor))};else for(let e=0;e<n.nGlyphs;e+=1){let t=u.objects[e];n.glyphs.push(e,us.cffGlyphLoader(n,e,nc,t,a.formatMajor))}if(l.vstore){let n=new q.Parser(e,t+l.vstore);l._vstore=n.parseVariationStore()}},make:function(e,t){let n=new G.Table(`CFF `,[{name:`header`,type:`RECORD`},{name:`nameIndex`,type:`RECORD`},{name:`topDictIndex`,type:`RECORD`},{name:`stringIndex`,type:`RECORD`},{name:`globalSubrIndex`,type:`RECORD`},{name:`charsets`,type:`RECORD`},{name:`charStringsIndex`,type:`RECORD`},{name:`privateDict`,type:`RECORD`}]),r=1/t.unitsPerEm,i={version:t.version,fullName:t.fullName,familyName:t.familyName,weight:t.weightName,fontBBox:t.fontBBox||[0,0,0,0],fontMatrix:[r,0,0,r,0,0],charset:999,encoding:0,charStrings:999,private:[0,999]},a=t&&t.topDict||{};a.paintType&&(i.paintType=a.paintType,i.strokeWidth=a.strokeWidth||0);let o={},s=[],c;for(let t=1;t<e.length;t+=1)c=e.get(t),s.push(c.name);let l=[];n.header=new G.Record(`Header`,[{name:`major`,type:`Card8`,value:1},{name:`minor`,type:`Card8`,value:0},{name:`hdrSize`,type:`Card8`,value:4},{name:`major`,type:`Card8`,value:1}]),n.nameIndex=function(e){let t=new G.Record(`Name INDEX`,[{name:`names`,type:`INDEX`,value:[]}]);t.names=[];for(let n=0;n<e.length;n+=1)t.names.push({name:`name_`+n,type:`NAME`,value:e[n]});return t}([t.postScriptName]);let u=oc(i,l);return n.topDictIndex=sc(u),n.globalSubrIndex=new G.Record(`Global Subr INDEX`,[{name:`subrs`,type:`INDEX`,value:[]}]),n.charsets=function(e,t){let n=new G.Record(`Charsets`,[{name:`format`,type:`Card8`,value:0}]);for(let r=0;r<e.length;r+=1){let i=ic(e[r],t);n.fields.push({name:`glyph_`+r,type:`SID`,value:i})}return n}(s,l),n.charStringsIndex=function(e,t){let n=new G.Record(`CharStrings INDEX`,[{name:`charStrings`,type:`INDEX`,value:[]}]);for(let r=0;r<e.length;r+=1){let i=e.get(r),a=cc(i,t);n.charStrings.push({name:i.name,type:`CHARSTRING`,value:a})}return n}(e,1),n.privateDict=function(e,t,n){let r=new G.Record(`Private DICT`,[{name:`dict`,type:`DICT`,value:{}}]);return r.dict=ac(bs,e,t),r}(o,l),n.stringIndex=function(e){let t=new G.Record(`String INDEX`,[{name:`strings`,type:`INDEX`,value:[]}]);t.strings=[];for(let n=0;n<e.length;n+=1)t.strings.push({name:`string_`+n,type:`STRING`,value:e[n]});return t}(l),i.charset=n.header.sizeOf()+n.nameIndex.sizeOf()+n.topDictIndex.sizeOf()+n.stringIndex.sizeOf()+n.globalSubrIndex.sizeOf(),i.encoding=0,i.charStrings=i.charset+n.charsets.sizeOf(),i.private[1]=i.charStrings+n.charStringsIndex.sizeOf(),u=oc(i,l),n.topDictIndex=sc(u),n}},uc={parse:function(e,t){let n={},r=new q.Parser(e,t);return n.version=r.parseVersion(),n.fontRevision=Math.round(r.parseFixed()*1e3)/1e3,n.checkSumAdjustment=r.parseULong(),n.magicNumber=r.parseULong(),U.argument(n.magicNumber===0x5f0f3cf5,`Font header has wrong magic number.`),n.flags=r.parseUShort(),n.unitsPerEm=r.parseUShort(),n.created=r.parseLongDateTime(),n.modified=r.parseLongDateTime(),n.xMin=r.parseShort(),n.yMin=r.parseShort(),n.xMax=r.parseShort(),n.yMax=r.parseShort(),n.macStyle=r.parseUShort(),n.lowestRecPPEM=r.parseUShort(),n.fontDirectionHint=r.parseShort(),n.indexToLocFormat=r.parseShort(),n.glyphDataFormat=r.parseShort(),n},make:function(e){let t=Math.round(new Date().getTime()/1e3)+0x7c25b080,n=t,r=e.macStyle||0;return e.createdTimestamp&&(n=e.createdTimestamp+0x7c25b080),new G.Table(`head`,[{name:`version`,type:`FIXED`,value:65536},{name:`fontRevision`,type:`FIXED`,value:65536},{name:`checkSumAdjustment`,type:`ULONG`,value:0},{name:`magicNumber`,type:`ULONG`,value:0x5f0f3cf5},{name:`flags`,type:`USHORT`,value:0},{name:`unitsPerEm`,type:`USHORT`,value:1e3},{name:`created`,type:`LONGDATETIME`,value:n},{name:`modified`,type:`LONGDATETIME`,value:t},{name:`xMin`,type:`SHORT`,value:0},{name:`yMin`,type:`SHORT`,value:0},{name:`xMax`,type:`SHORT`,value:0},{name:`yMax`,type:`SHORT`,value:0},{name:`macStyle`,type:`USHORT`,value:r},{name:`lowestRecPPEM`,type:`USHORT`,value:0},{name:`fontDirectionHint`,type:`SHORT`,value:2},{name:`indexToLocFormat`,type:`SHORT`,value:0},{name:`glyphDataFormat`,type:`SHORT`,value:0}],e)}},dc={parse:function(e,t){let n={},r=new q.Parser(e,t);return n.version=r.parseVersion(),n.ascender=r.parseShort(),n.descender=r.parseShort(),n.lineGap=r.parseShort(),n.advanceWidthMax=r.parseUShort(),n.minLeftSideBearing=r.parseShort(),n.minRightSideBearing=r.parseShort(),n.xMaxExtent=r.parseShort(),n.caretSlopeRise=r.parseShort(),n.caretSlopeRun=r.parseShort(),n.caretOffset=r.parseShort(),r.relativeOffset+=8,n.metricDataFormat=r.parseShort(),n.numberOfHMetrics=r.parseUShort(),n},make:function(e){return new G.Table(`hhea`,[{name:`version`,type:`FIXED`,value:65536},{name:`ascender`,type:`FWORD`,value:0},{name:`descender`,type:`FWORD`,value:0},{name:`lineGap`,type:`FWORD`,value:0},{name:`advanceWidthMax`,type:`UFWORD`,value:0},{name:`minLeftSideBearing`,type:`FWORD`,value:0},{name:`minRightSideBearing`,type:`FWORD`,value:0},{name:`xMaxExtent`,type:`FWORD`,value:0},{name:`caretSlopeRise`,type:`SHORT`,value:1},{name:`caretSlopeRun`,type:`SHORT`,value:0},{name:`caretOffset`,type:`SHORT`,value:0},{name:`reserved1`,type:`SHORT`,value:0},{name:`reserved2`,type:`SHORT`,value:0},{name:`reserved3`,type:`SHORT`,value:0},{name:`reserved4`,type:`SHORT`,value:0},{name:`metricDataFormat`,type:`SHORT`,value:0},{name:`numberOfHMetrics`,type:`USHORT`,value:0}],e)}},fc={parse:function(e,t,n,r,i,a,o){o.lowMemory?function(e,t,n,r,i){e._hmtxTableData={};let a,o,s=new q.Parser(t,n);for(let t=0;t<i;t+=1)t<r&&(a=s.parseUShort(),o=s.parseShort()),e._hmtxTableData[t]={advanceWidth:a,leftSideBearing:o}}(e,t,n,r,i):function(e,t,n,r,i){let a,o,s=new q.Parser(e,t);for(let e=0;e<r;e+=1){e<n&&(a=s.parseUShort(),o=s.parseShort());let t=i.get(e);t.advanceWidth=a,t.leftSideBearing=o}}(t,n,r,i,a)},make:function(e){let t=new G.Table(`hmtx`,[]);for(let n=0;n<e.length;n+=1){let r=e.get(n),i=r.advanceWidth||0,a=r.leftSideBearing||0;t.fields.push({name:`advanceWidth_`+n,type:`USHORT`,value:i}),t.fields.push({name:`leftSideBearing_`+n,type:`SHORT`,value:a})}return t}},pc={make:function(e){let t=new G.Table(`ltag`,[{name:`version`,type:`ULONG`,value:1},{name:`flags`,type:`ULONG`,value:0},{name:`numTags`,type:`ULONG`,value:e.length}]),n=``,r=12+e.length*4;for(let i=0;i<e.length;++i){let a=n.indexOf(e[i]);a<0&&(a=n.length,n+=e[i]),t.fields.push({name:`offset `+i,type:`USHORT`,value:r+a}),t.fields.push({name:`length `+i,type:`USHORT`,value:e[i].length})}return t.fields.push({name:`stringPool`,type:`CHARARRAY`,value:n}),t},parse:function(e,t){let n=new q.Parser(e,t),r=n.parseULong();U.argument(r===1,`Unsupported ltag table version.`),n.skip(`uLong`,1);let i=n.parseULong(),a=[];for(let r=0;r<i;r++){let r=``,i=t+n.parseUShort(),o=n.parseUShort();for(let t=i;t<i+o;++t)r+=String.fromCharCode(e.getInt8(t));a.push(r)}return a}},mc={parse:function(e,t){let n={},r=new q.Parser(e,t);return n.version=r.parseVersion(),n.numGlyphs=r.parseUShort(),n.version===1&&(n.maxPoints=r.parseUShort(),n.maxContours=r.parseUShort(),n.maxCompositePoints=r.parseUShort(),n.maxCompositeContours=r.parseUShort(),n.maxZones=r.parseUShort(),n.maxTwilightPoints=r.parseUShort(),n.maxStorage=r.parseUShort(),n.maxFunctionDefs=r.parseUShort(),n.maxInstructionDefs=r.parseUShort(),n.maxStackElements=r.parseUShort(),n.maxSizeOfInstructions=r.parseUShort(),n.maxComponentElements=r.parseUShort(),n.maxComponentDepth=r.parseUShort()),n},make:function(e){return new G.Table(`maxp`,[{name:`version`,type:`FIXED`,value:20480},{name:`numGlyphs`,type:`USHORT`,value:e}])}},hc=[{begin:0,end:127},{begin:128,end:255},{begin:256,end:383},{begin:384,end:591},{begin:592,end:687},{begin:688,end:767},{begin:768,end:879},{begin:880,end:1023},{begin:11392,end:11519},{begin:1024,end:1279},{begin:1328,end:1423},{begin:1424,end:1535},{begin:42240,end:42559},{begin:1536,end:1791},{begin:1984,end:2047},{begin:2304,end:2431},{begin:2432,end:2559},{begin:2560,end:2687},{begin:2688,end:2815},{begin:2816,end:2943},{begin:2944,end:3071},{begin:3072,end:3199},{begin:3200,end:3327},{begin:3328,end:3455},{begin:3584,end:3711},{begin:3712,end:3839},{begin:4256,end:4351},{begin:6912,end:7039},{begin:4352,end:4607},{begin:7680,end:7935},{begin:7936,end:8191},{begin:8192,end:8303},{begin:8304,end:8351},{begin:8352,end:8399},{begin:8400,end:8447},{begin:8448,end:8527},{begin:8528,end:8591},{begin:8592,end:8703},{begin:8704,end:8959},{begin:8960,end:9215},{begin:9216,end:9279},{begin:9280,end:9311},{begin:9312,end:9471},{begin:9472,end:9599},{begin:9600,end:9631},{begin:9632,end:9727},{begin:9728,end:9983},{begin:9984,end:10175},{begin:12288,end:12351},{begin:12352,end:12447},{begin:12448,end:12543},{begin:12544,end:12591},{begin:12592,end:12687},{begin:43072,end:43135},{begin:12800,end:13055},{begin:13056,end:13311},{begin:44032,end:55215},{begin:55296,end:57343},{begin:67840,end:67871},{begin:19968,end:40959},{begin:57344,end:63743},{begin:12736,end:12783},{begin:64256,end:64335},{begin:64336,end:65023},{begin:65056,end:65071},{begin:65040,end:65055},{begin:65104,end:65135},{begin:65136,end:65279},{begin:65280,end:65519},{begin:65520,end:65535},{begin:3840,end:4095},{begin:1792,end:1871},{begin:1920,end:1983},{begin:3456,end:3583},{begin:4096,end:4255},{begin:4608,end:4991},{begin:5024,end:5119},{begin:5120,end:5759},{begin:5760,end:5791},{begin:5792,end:5887},{begin:6016,end:6143},{begin:6144,end:6319},{begin:10240,end:10495},{begin:40960,end:42127},{begin:5888,end:5919},{begin:66304,end:66351},{begin:66352,end:66383},{begin:66560,end:66639},{begin:118784,end:119039},{begin:119808,end:120831},{begin:0xff000,end:0xffffd},{begin:65024,end:65039},{begin:917504,end:917631},{begin:6400,end:6479},{begin:6480,end:6527},{begin:6528,end:6623},{begin:6656,end:6687},{begin:11264,end:11359},{begin:11568,end:11647},{begin:19904,end:19967},{begin:43008,end:43055},{begin:65536,end:65663},{begin:65856,end:65935},{begin:66432,end:66463},{begin:66464,end:66527},{begin:66640,end:66687},{begin:66688,end:66735},{begin:67584,end:67647},{begin:68096,end:68191},{begin:119552,end:119647},{begin:73728,end:74751},{begin:119648,end:119679},{begin:7040,end:7103},{begin:7168,end:7247},{begin:7248,end:7295},{begin:43136,end:43231},{begin:43264,end:43311},{begin:43312,end:43359},{begin:43520,end:43615},{begin:65936,end:65999},{begin:66e3,end:66047},{begin:66208,end:66271},{begin:127024,end:127135}],gc={parse:function(e,t){let n={},r=new q.Parser(e,t);n.version=r.parseUShort(),n.xAvgCharWidth=r.parseShort(),n.usWeightClass=r.parseUShort(),n.usWidthClass=r.parseUShort(),n.fsType=r.parseUShort(),n.ySubscriptXSize=r.parseShort(),n.ySubscriptYSize=r.parseShort(),n.ySubscriptXOffset=r.parseShort(),n.ySubscriptYOffset=r.parseShort(),n.ySuperscriptXSize=r.parseShort(),n.ySuperscriptYSize=r.parseShort(),n.ySuperscriptXOffset=r.parseShort(),n.ySuperscriptYOffset=r.parseShort(),n.yStrikeoutSize=r.parseShort(),n.yStrikeoutPosition=r.parseShort(),n.sFamilyClass=r.parseShort(),n.panose=[];for(let e=0;e<10;e++)n.panose[e]=r.parseByte();return n.ulUnicodeRange1=r.parseULong(),n.ulUnicodeRange2=r.parseULong(),n.ulUnicodeRange3=r.parseULong(),n.ulUnicodeRange4=r.parseULong(),n.achVendID=String.fromCharCode(r.parseByte(),r.parseByte(),r.parseByte(),r.parseByte()),n.fsSelection=r.parseUShort(),n.usFirstCharIndex=r.parseUShort(),n.usLastCharIndex=r.parseUShort(),n.sTypoAscender=r.parseShort(),n.sTypoDescender=r.parseShort(),n.sTypoLineGap=r.parseShort(),n.usWinAscent=r.parseUShort(),n.usWinDescent=r.parseUShort(),n.version>=1&&(n.ulCodePageRange1=r.parseULong(),n.ulCodePageRange2=r.parseULong()),n.version>=2&&(n.sxHeight=r.parseShort(),n.sCapHeight=r.parseShort(),n.usDefaultChar=r.parseUShort(),n.usBreakChar=r.parseUShort(),n.usMaxContent=r.parseUShort()),n},make:function(e){return new G.Table(`OS/2`,[{name:`version`,type:`USHORT`,value:3},{name:`xAvgCharWidth`,type:`SHORT`,value:0},{name:`usWeightClass`,type:`USHORT`,value:0},{name:`usWidthClass`,type:`USHORT`,value:0},{name:`fsType`,type:`USHORT`,value:0},{name:`ySubscriptXSize`,type:`SHORT`,value:650},{name:`ySubscriptYSize`,type:`SHORT`,value:699},{name:`ySubscriptXOffset`,type:`SHORT`,value:0},{name:`ySubscriptYOffset`,type:`SHORT`,value:140},{name:`ySuperscriptXSize`,type:`SHORT`,value:650},{name:`ySuperscriptYSize`,type:`SHORT`,value:699},{name:`ySuperscriptXOffset`,type:`SHORT`,value:0},{name:`ySuperscriptYOffset`,type:`SHORT`,value:479},{name:`yStrikeoutSize`,type:`SHORT`,value:49},{name:`yStrikeoutPosition`,type:`SHORT`,value:258},{name:`sFamilyClass`,type:`SHORT`,value:0},{name:`bFamilyType`,type:`BYTE`,value:0},{name:`bSerifStyle`,type:`BYTE`,value:0},{name:`bWeight`,type:`BYTE`,value:0},{name:`bProportion`,type:`BYTE`,value:0},{name:`bContrast`,type:`BYTE`,value:0},{name:`bStrokeVariation`,type:`BYTE`,value:0},{name:`bArmStyle`,type:`BYTE`,value:0},{name:`bLetterform`,type:`BYTE`,value:0},{name:`bMidline`,type:`BYTE`,value:0},{name:`bXHeight`,type:`BYTE`,value:0},{name:`ulUnicodeRange1`,type:`ULONG`,value:0},{name:`ulUnicodeRange2`,type:`ULONG`,value:0},{name:`ulUnicodeRange3`,type:`ULONG`,value:0},{name:`ulUnicodeRange4`,type:`ULONG`,value:0},{name:`achVendID`,type:`CHARARRAY`,value:`XXXX`},{name:`fsSelection`,type:`USHORT`,value:0},{name:`usFirstCharIndex`,type:`USHORT`,value:0},{name:`usLastCharIndex`,type:`USHORT`,value:0},{name:`sTypoAscender`,type:`SHORT`,value:0},{name:`sTypoDescender`,type:`SHORT`,value:0},{name:`sTypoLineGap`,type:`SHORT`,value:0},{name:`usWinAscent`,type:`USHORT`,value:0},{name:`usWinDescent`,type:`USHORT`,value:0},{name:`ulCodePageRange1`,type:`ULONG`,value:0},{name:`ulCodePageRange2`,type:`ULONG`,value:0},{name:`sxHeight`,type:`SHORT`,value:0},{name:`sCapHeight`,type:`SHORT`,value:0},{name:`usDefaultChar`,type:`USHORT`,value:0},{name:`usBreakChar`,type:`USHORT`,value:0},{name:`usMaxContext`,type:`USHORT`,value:0}],e)},unicodeRanges:hc,getUnicodeRange:function(e){for(let t=0;t<hc.length;t+=1){let n=hc[t];if(e>=n.begin&&e<n.end)return t}return-1}},_c={parse:function(e,t){let n={},r=new q.Parser(e,t);switch(n.version=r.parseVersion(),n.italicAngle=r.parseFixed(),n.underlinePosition=r.parseShort(),n.underlineThickness=r.parseShort(),n.isFixedPitch=r.parseULong(),n.minMemType42=r.parseULong(),n.maxMemType42=r.parseULong(),n.minMemType1=r.parseULong(),n.maxMemType1=r.parseULong(),n.version){case 1:n.names=bo.slice();break;case 2:n.numberOfGlyphs=r.parseUShort(),n.glyphNameIndex=Array(n.numberOfGlyphs);for(let e=0;e<n.numberOfGlyphs;e++)n.glyphNameIndex[e]=r.parseUShort();n.names=[];for(let e=0;e<n.numberOfGlyphs;e++)if(n.glyphNameIndex[e]>=bo.length){let e=r.parseChar();n.names.push(r.parseString(e))}break;case 2.5:n.numberOfGlyphs=r.parseUShort(),n.offset=Array(n.numberOfGlyphs);for(let e=0;e<n.numberOfGlyphs;e++)n.offset[e]=r.parseChar()}return n},make:function(e){let{italicAngle:t=Math.round((e.italicAngle||0)*65536),underlinePosition:n=0,underlineThickness:r=0,isFixedPitch:i=0,minMemType42:a=0,maxMemType42:o=0,minMemType1:s=0,maxMemType1:c=0}=e.tables.post||{};return new G.Table(`post`,[{name:`version`,type:`FIXED`,value:196608},{name:`italicAngle`,type:`FIXED`,value:t},{name:`underlinePosition`,type:`FWORD`,value:n},{name:`underlineThickness`,type:`FWORD`,value:r},{name:`isFixedPitch`,type:`ULONG`,value:i},{name:`minMemType42`,type:`ULONG`,value:a},{name:`maxMemType42`,type:`ULONG`,value:o},{name:`minMemType1`,type:`ULONG`,value:s},{name:`maxMemType1`,type:`ULONG`,value:c}])}},vc=Array(9);vc[1]=function(){let e=this.offset+this.relativeOffset,t=this.parseUShort();if(t===1)return{substFormat:1,coverage:this.parsePointer(K.coverage),deltaGlyphId:this.parseShort()};if(t===2)return{substFormat:2,coverage:this.parsePointer(K.coverage),substitute:this.parseOffset16List()};U.assert(!1,`0x`+e.toString(16)+`: lookup type 1 format must be 1 or 2.`)},vc[2]=function(){let e=this.parseUShort();return U.argument(e===1,`GSUB Multiple Substitution Subtable identifier-format must be 1`),{substFormat:e,coverage:this.parsePointer(K.coverage),sequences:this.parseListOfLists()}},vc[3]=function(){let e=this.parseUShort();return U.argument(e===1,`GSUB Alternate Substitution Subtable identifier-format must be 1`),{substFormat:e,coverage:this.parsePointer(K.coverage),alternateSets:this.parseListOfLists()}},vc[4]=function(){let e=this.parseUShort();return U.argument(e===1,`GSUB ligature table identifier-format must be 1`),{substFormat:e,coverage:this.parsePointer(K.coverage),ligatureSets:this.parseListOfLists(function(){return{ligGlyph:this.parseUShort(),components:this.parseUShortList(this.parseUShort()-1)}})}};var yc={sequenceIndex:K.uShort,lookupListIndex:K.uShort};vc[5]=function(){let e=this.offset+this.relativeOffset,t=this.parseUShort();if(t===1)return{substFormat:t,coverage:this.parsePointer(K.coverage),ruleSets:this.parseListOfLists(function(){let e=this.parseUShort(),t=this.parseUShort();return{input:this.parseUShortList(e-1),lookupRecords:this.parseRecordList(t,yc)}})};if(t===2)return{substFormat:t,coverage:this.parsePointer(K.coverage),classDef:this.parsePointer(K.classDef),classSets:this.parseListOfLists(function(){let e=this.parseUShort(),t=this.parseUShort();return{classes:this.parseUShortList(e-1),lookupRecords:this.parseRecordList(t,yc)}})};if(t===3){let e=this.parseUShort(),n=this.parseUShort();return{substFormat:t,coverages:this.parseList(e,K.pointer(K.coverage)),lookupRecords:this.parseRecordList(n,yc)}}U.assert(!1,`0x`+e.toString(16)+`: lookup type 5 format must be 1, 2 or 3.`)},vc[6]=function(){let e=this.offset+this.relativeOffset,t=this.parseUShort();if(t===1)return{substFormat:1,coverage:this.parsePointer(K.coverage),chainRuleSets:this.parseListOfLists(function(){return{backtrack:this.parseUShortList(),input:this.parseUShortList(this.parseShort()-1),lookahead:this.parseUShortList(),lookupRecords:this.parseRecordList(yc)}})};if(t===2)return{substFormat:2,coverage:this.parsePointer(K.coverage),backtrackClassDef:this.parsePointer(K.classDef),inputClassDef:this.parsePointer(K.classDef),lookaheadClassDef:this.parsePointer(K.classDef),chainClassSet:this.parseListOfLists(function(){return{backtrack:this.parseUShortList(),input:this.parseUShortList(this.parseShort()-1),lookahead:this.parseUShortList(),lookupRecords:this.parseRecordList(yc)}})};if(t===3)return{substFormat:3,backtrackCoverage:this.parseList(K.pointer(K.coverage)),inputCoverage:this.parseList(K.pointer(K.coverage)),lookaheadCoverage:this.parseList(K.pointer(K.coverage)),lookupRecords:this.parseRecordList(yc)};U.assert(!1,`0x`+e.toString(16)+`: lookup type 6 format must be 1, 2 or 3.`)},vc[7]=function(){let e=this.parseUShort();U.argument(e===1,`GSUB Extension Substitution subtable identifier-format must be 1`);let t=this.parseUShort();U.argument(t>=1&&t<=8&&t!==7,`GSUB Extension Substitution subtable extension lookup type `+t+` is not allowed`);let n=new K(this.data,this.offset+this.parseULong());return{substFormat:1,lookupType:t,extension:vc[t].call(n)}},vc[8]=function(){let e=this.parseUShort();return U.argument(e===1,`GSUB Reverse Chaining Contextual Single Substitution Subtable identifier-format must be 1`),{substFormat:e,coverage:this.parsePointer(K.coverage),backtrackCoverage:this.parseList(K.pointer(K.coverage)),lookaheadCoverage:this.parseList(K.pointer(K.coverage)),substitutes:this.parseUShortList()}};var bc=Array(9);bc[1]=function(e){if(e.substFormat===1)return new G.Table(`substitutionTable`,[{name:`substFormat`,type:`USHORT`,value:1},{name:`coverage`,type:`TABLE`,value:new G.Coverage(e.coverage)},{name:`deltaGlyphID`,type:`SHORT`,value:e.deltaGlyphId}]);if(e.substFormat===2)return new G.Table(`substitutionTable`,[{name:`substFormat`,type:`USHORT`,value:2},{name:`coverage`,type:`TABLE`,value:new G.Coverage(e.coverage)}].concat(G.ushortList(`substitute`,e.substitute)));U.fail(`Lookup type 1 substFormat must be 1 or 2.`)},bc[2]=function(e){return U.assert(e.substFormat===1,`Lookup type 2 substFormat must be 1.`),new G.Table(`substitutionTable`,[{name:`substFormat`,type:`USHORT`,value:1},{name:`coverage`,type:`TABLE`,value:new G.Coverage(e.coverage)}].concat(G.tableList(`seqSet`,e.sequences,function(e){return new G.Table(`sequenceSetTable`,G.ushortList(`sequence`,e))})))},bc[3]=function(e){return U.assert(e.substFormat===1,`Lookup type 3 substFormat must be 1.`),new G.Table(`substitutionTable`,[{name:`substFormat`,type:`USHORT`,value:1},{name:`coverage`,type:`TABLE`,value:new G.Coverage(e.coverage)}].concat(G.tableList(`altSet`,e.alternateSets,function(e){return new G.Table(`alternateSetTable`,G.ushortList(`alternate`,e))})))},bc[4]=function(e){return U.assert(e.substFormat===1,`Lookup type 4 substFormat must be 1.`),new G.Table(`substitutionTable`,[{name:`substFormat`,type:`USHORT`,value:1},{name:`coverage`,type:`TABLE`,value:new G.Coverage(e.coverage)}].concat(G.tableList(`ligSet`,e.ligatureSets,function(e){return new G.Table(`ligatureSetTable`,G.tableList(`ligature`,e,function(e){return new G.Table(`ligatureTable`,[{name:`ligGlyph`,type:`USHORT`,value:e.ligGlyph}].concat(G.ushortList(`component`,e.components,e.components.length+1)))}))})))},bc[5]=function(e){if(e.substFormat===1)return new G.Table(`contextualSubstitutionTable`,[{name:`substFormat`,type:`USHORT`,value:e.substFormat},{name:`coverage`,type:`TABLE`,value:new G.Coverage(e.coverage)}].concat(G.tableList(`sequenceRuleSet`,e.ruleSets,function(e){return e?new G.Table(`sequenceRuleSetTable`,G.tableList(`sequenceRule`,e,function(e){let t=G.ushortList(`seqLookup`,[],e.lookupRecords.length).concat(G.ushortList(`inputSequence`,e.input,e.input.length+1));[t[0],t[1]]=[t[1],t[0]];for(let n=0;n<e.lookupRecords.length;n++){let r=e.lookupRecords[n];t=t.concat({name:`sequenceIndex`+n,type:`USHORT`,value:r.sequenceIndex}).concat({name:`lookupListIndex`+n,type:`USHORT`,value:r.lookupListIndex})}return new G.Table(`sequenceRuleTable`,t)})):new G.Table(`NULL`,null)})));if(e.substFormat===2)return new G.Table(`contextualSubstitutionTable`,[{name:`substFormat`,type:`USHORT`,value:e.substFormat},{name:`coverage`,type:`TABLE`,value:new G.Coverage(e.coverage)},{name:`classDef`,type:`TABLE`,value:new G.ClassDef(e.classDef)}].concat(G.tableList(`classSeqRuleSet`,e.classSets,function(e){return e?new G.Table(`classSeqRuleSetTable`,G.tableList(`classSeqRule`,e,function(e){let t=G.ushortList(`classes`,e.classes,e.classes.length+1).concat(G.ushortList(`seqLookupCount`,[],e.lookupRecords.length));for(let n=0;n<e.lookupRecords.length;n++){let r=e.lookupRecords[n];t=t.concat({name:`sequenceIndex`+n,type:`USHORT`,value:r.sequenceIndex}).concat({name:`lookupListIndex`+n,type:`USHORT`,value:r.lookupListIndex})}return new G.Table(`classSeqRuleTable`,t)})):new G.Table(`NULL`,null)})));if(e.substFormat===3){let t=[{name:`substFormat`,type:`USHORT`,value:e.substFormat}];t.push({name:`inputGlyphCount`,type:`USHORT`,value:e.coverages.length}),t.push({name:`substitutionCount`,type:`USHORT`,value:e.lookupRecords.length});for(let n=0;n<e.coverages.length;n++){let r=e.coverages[n];t.push({name:`inputCoverage`+n,type:`TABLE`,value:new G.Coverage(r)})}for(let n=0;n<e.lookupRecords.length;n++){let r=e.lookupRecords[n];t=t.concat({name:`sequenceIndex`+n,type:`USHORT`,value:r.sequenceIndex}).concat({name:`lookupListIndex`+n,type:`USHORT`,value:r.lookupListIndex})}return new G.Table(`contextualSubstitutionTable`,t)}U.assert(!1,`lookup type 5 format must be 1, 2 or 3.`)},bc[6]=function(e){if(e.substFormat===1)return new G.Table(`chainContextTable`,[{name:`substFormat`,type:`USHORT`,value:e.substFormat},{name:`coverage`,type:`TABLE`,value:new G.Coverage(e.coverage)}].concat(G.tableList(`chainRuleSet`,e.chainRuleSets,function(e){return new G.Table(`chainRuleSetTable`,G.tableList(`chainRule`,e,function(e){let t=G.ushortList(`backtrackGlyph`,e.backtrack,e.backtrack.length).concat(G.ushortList(`inputGlyph`,e.input,e.input.length+1)).concat(G.ushortList(`lookaheadGlyph`,e.lookahead,e.lookahead.length)).concat(G.ushortList(`substitution`,[],e.lookupRecords.length));for(let n=0;n<e.lookupRecords.length;n++){let r=e.lookupRecords[n];t=t.concat({name:`sequenceIndex`+n,type:`USHORT`,value:r.sequenceIndex}).concat({name:`lookupListIndex`+n,type:`USHORT`,value:r.lookupListIndex})}return new G.Table(`chainRuleTable`,t)}))})));if(e.substFormat===2)U.assert(!1,`lookup type 6 format 2 is not yet supported.`);else if(e.substFormat===3){let t=[{name:`substFormat`,type:`USHORT`,value:e.substFormat}];t.push({name:`backtrackGlyphCount`,type:`USHORT`,value:e.backtrackCoverage.length});for(let n=0;n<e.backtrackCoverage.length;n++){let r=e.backtrackCoverage[n];t.push({name:`backtrackCoverage`+n,type:`TABLE`,value:new G.Coverage(r)})}t.push({name:`inputGlyphCount`,type:`USHORT`,value:e.inputCoverage.length});for(let n=0;n<e.inputCoverage.length;n++){let r=e.inputCoverage[n];t.push({name:`inputCoverage`+n,type:`TABLE`,value:new G.Coverage(r)})}t.push({name:`lookaheadGlyphCount`,type:`USHORT`,value:e.lookaheadCoverage.length});for(let n=0;n<e.lookaheadCoverage.length;n++){let r=e.lookaheadCoverage[n];t.push({name:`lookaheadCoverage`+n,type:`TABLE`,value:new G.Coverage(r)})}t.push({name:`substitutionCount`,type:`USHORT`,value:e.lookupRecords.length});for(let n=0;n<e.lookupRecords.length;n++){let r=e.lookupRecords[n];t=t.concat({name:`sequenceIndex`+n,type:`USHORT`,value:r.sequenceIndex}).concat({name:`lookupListIndex`+n,type:`USHORT`,value:r.lookupListIndex})}return new G.Table(`chainContextTable`,t)}U.assert(!1,`lookup type 6 format must be 1, 2 or 3.`)};var xc={parse:function(e,t){t||=0;let n=new K(e,t),r=n.parseVersion(1);return U.argument(r===1||r===1.1,`Unsupported GSUB table version.`),r===1?{version:r,scripts:n.parseScriptList(),features:n.parseFeatureList(),lookups:n.parseLookupList(vc)}:{version:r,scripts:n.parseScriptList(),features:n.parseFeatureList(),lookups:n.parseLookupList(vc),variations:n.parseFeatureVariationsList()}},make:function(e){return new G.Table(`GSUB`,[{name:`version`,type:`ULONG`,value:65536},{name:`scripts`,type:`TABLE`,value:new G.ScriptList(e.scripts)},{name:`features`,type:`TABLE`,value:new G.FeatureList(e.features)},{name:`lookups`,type:`TABLE`,value:new G.LookupList(e.lookups,bc)}])}},Sc={parse:function(e,t){let n=new q.Parser(e,t),r=n.parseULong();U.argument(r===1,`Unsupported META table version.`),n.parseULong(),n.parseULong();let i=n.parseULong(),a={};for(let r=0;r<i;r++){let r=n.parseTag(),i=n.parseULong(),o=n.parseULong();r!==`appl`&&r!==`bild`&&(a[r]=bi.UTF8(e,t+i,o))}return a},make:function(e){let t=Object.keys(e).length,n=``,r=16+t*12,i=new G.Table(`meta`,[{name:`version`,type:`ULONG`,value:1},{name:`flags`,type:`ULONG`,value:0},{name:`offset`,type:`ULONG`,value:r},{name:`numTags`,type:`ULONG`,value:t}]);for(let t in e){let a=n.length;n+=e[t],i.fields.push({name:`tag `+t,type:`TAG`,value:t}),i.fields.push({name:`offset `+t,type:`ULONG`,value:r+a}),i.fields.push({name:`length `+t,type:`ULONG`,value:e[t].length})}return i.fields.push({name:`stringPool`,type:`CHARARRAY`,value:n}),i}},Cc={parse:function(e,t){let n=new K(e,t),r=n.parseUShort();r!==0&&console.warn(`Only COLRv0 is currently fully supported. A subset of color glyphs might be available in this font if provided in the v0 format.`);let i=n.parseUShort(),a=n.parseOffset32(),o=n.parseOffset32(),s=n.parseUShort();n.relativeOffset=a;let c=n.parseRecordList(i,{glyphID:K.uShort,firstLayerIndex:K.uShort,numLayers:K.uShort});return n.relativeOffset=o,{version:r,baseGlyphRecords:c,layerRecords:n.parseRecordList(s,{glyphID:K.uShort,paletteIndex:K.uShort})}},make:function({version:e=0,baseGlyphRecords:t=[],layerRecords:n=[]}){U.argument(e===0,`Only COLRv0 supported.`);let r=14+t.length*6;return new G.Table(`COLR`,[{name:`version`,type:`USHORT`,value:e},{name:`numBaseGlyphRecords`,type:`USHORT`,value:t.length},{name:`baseGlyphRecordsOffset`,type:`ULONG`,value:14},{name:`layerRecordsOffset`,type:`ULONG`,value:r},{name:`numLayerRecords`,type:`USHORT`,value:n.length},...t.map((e,t)=>[{name:`glyphID_`+t,type:`USHORT`,value:e.glyphID},{name:`firstLayerIndex_`+t,type:`USHORT`,value:e.firstLayerIndex},{name:`numLayers_`+t,type:`USHORT`,value:e.numLayers}]).flat(),...n.map((e,t)=>[{name:`LayerGlyphID_`+t,type:`USHORT`,value:e.glyphID},{name:`paletteIndex_`+t,type:`USHORT`,value:e.paletteIndex}]).flat()])}};function wc(e,t){return[{name:`tag_`+e,type:`TAG`,value:t.tag},{name:`minValue_`+e,type:`FIXED`,value:t.minValue<<16},{name:`defaultValue_`+e,type:`FIXED`,value:t.defaultValue<<16},{name:`maxValue_`+e,type:`FIXED`,value:t.maxValue<<16},{name:`flags_`+e,type:`USHORT`,value:0},{name:`nameID_`+e,type:`USHORT`,value:t.axisNameID}]}function Tc(e,t,n){let r={},i=new q.Parser(e,t);r.tag=i.parseTag(),r.minValue=i.parseFixed(),r.defaultValue=i.parseFixed(),r.maxValue=i.parseFixed(),i.skip(`uShort`,1);let a=i.parseUShort();return r.axisNameID=a,r.name=lo(n,a),r}function Ec(e,t,n,r={}){let i=[{name:`nameID_`+e,type:`USHORT`,value:t.subfamilyNameID},{name:`flags_`+e,type:`USHORT`,value:0}];for(let r=0;r<n.length;++r){let a=n[r].tag;i.push({name:`axis_`+e+` `+a,type:`FIXED`,value:t.coordinates[a]<<16})}return r&&r.postScriptNameID&&i.push({name:`postScriptNameID_`,type:`USHORT`,value:t.postScriptNameID===void 0?65535:t.postScriptNameID}),i}function el(e,t,n,r,i){let a={},o=new q.Parser(e,t),s=o.parseUShort();a.subfamilyNameID=s,a.name=lo(r,s,[2,17]),o.skip(`uShort`,1),a.coordinates={};for(let e=0;e<n.length;++e)a.coordinates[n[e].tag]=o.parseFixed();if(o.relativeOffset===i)return a.postScriptNameID=void 0,a.postScriptName=void 0,a;let c=o.parseUShort();return a.postScriptNameID=c==65535?void 0:c,a.postScriptName=a.postScriptNameID===void 0?``:lo(r,c,[6]),a}var tl={make:function(e,t){let n=new G.Table(`fvar`,[{name:`version`,type:`ULONG`,value:65536},{name:`offsetToData`,type:`USHORT`,value:0},{name:`countSizePairs`,type:`USHORT`,value:2},{name:`axisCount`,type:`USHORT`,value:e.axes.length},{name:`axisSize`,type:`USHORT`,value:20},{name:`instanceCount`,type:`USHORT`,value:e.instances.length},{name:`instanceSize`,type:`USHORT`,value:4+e.axes.length*4}]);n.offsetToData=n.sizeOf();for(let r=0;r<e.axes.length;r++)n.fields=n.fields.concat(wc(r,e.axes[r],t));let r={};for(let t=0;t<e.instances.length;t++)if(e.instances[t].postScriptNameID!==void 0){n.instanceSize+=2,r.postScriptNameID=!0;break}for(let t=0;t<e.instances.length;t++)n.fields=n.fields.concat(Ec(t,e.instances[t],e.axes,r));return n},parse:function(e,t,n){let r=new q.Parser(e,t),i=r.parseULong();U.argument(i===65536,`Unsupported fvar table version.`);let a=r.parseOffset16();r.skip(`uShort`,1);let o=r.parseUShort(),s=r.parseUShort(),c=r.parseUShort(),l=r.parseUShort(),u=[];for(let r=0;r<o;r++)u.push(Tc(e,t+a+r*s,n));let d=[],f=t+a+o*s;for(let t=0;t<c;t++)d.push(el(e,f+t*l,u,n,l));return{axes:u,instances:d}}},nl={tag:K.tag,nameID:K.uShort,ordering:K.uShort},rl=[,,,,,];rl[1]=function(){return{axisIndex:this.parseUShort(),flags:this.parseUShort(),valueNameID:this.parseUShort(),value:this.parseFixed()}},rl[2]=function(){return{axisIndex:this.parseUShort(),flags:this.parseUShort(),valueNameID:this.parseUShort(),nominalValue:this.parseFixed(),rangeMinValue:this.parseFixed(),rangeMaxValue:this.parseFixed()}},rl[3]=function(){return{axisIndex:this.parseUShort(),flags:this.parseUShort(),valueNameID:this.parseUShort(),value:this.parseFixed(),linkedValue:this.parseFixed()}},rl[4]=function(){let e=this.parseUShort();return{flags:this.parseUShort(),valueNameID:this.parseUShort(),axisValues:this.parseList(e,function(){return{axisIndex:this.parseUShort(),value:this.parseFixed()}})}};function il(){let e=this.parseUShort(),t=rl[e],n={format:e};return t===void 0?(console.warn(`Unknown axis value table format ${e}`),n):Object.assign(n,this.parseStruct(t.bind(this)))}var al=[,,,,,];al[1]=function(e,t){return[{name:`format${e}`,type:`USHORT`,value:1},{name:`axisIndex${e}`,type:`USHORT`,value:t.axisIndex},{name:`flags${e}`,type:`USHORT`,value:t.flags},{name:`valueNameID${e}`,type:`USHORT`,value:t.valueNameID},{name:`value${e}`,type:`FLOAT`,value:t.value}]},al[2]=function(e,t){return[{name:`format${e}`,type:`USHORT`,value:2},{name:`axisIndex${e}`,type:`USHORT`,value:t.axisIndex},{name:`flags${e}`,type:`USHORT`,value:t.flags},{name:`valueNameID${e}`,type:`USHORT`,value:t.valueNameID},{name:`nominalValue${e}`,type:`FLOAT`,value:t.nominalValue},{name:`rangeMinValue${e}`,type:`FLOAT`,value:t.rangeMinValue},{name:`rangeMaxValue${e}`,type:`FLOAT`,value:t.rangeMaxValue}]},al[3]=function(e,t){return[{name:`format${e}`,type:`USHORT`,value:3},{name:`axisIndex${e}`,type:`USHORT`,value:t.axisIndex},{name:`flags${e}`,type:`USHORT`,value:t.flags},{name:`valueNameID${e}`,type:`USHORT`,value:t.valueNameID},{name:`value${e}`,type:`FLOAT`,value:t.value},{name:`linkedValue${e}`,type:`FLOAT`,value:t.linkedValue}]},al[4]=function(e,t){let n=[{name:`format${e}`,type:`USHORT`,value:4},{name:`axisCount${e}`,type:`USHORT`,value:t.axisValues.length},{name:`flags${e}`,type:`USHORT`,value:t.flags},{name:`valueNameID${e}`,type:`USHORT`,value:t.valueNameID}];for(let r=0;r<t.axisValues.length;r++)n=n.concat([{name:`format${e}axisIndex${r}`,type:`USHORT`,value:t.axisValues[r].axisIndex},{name:`format${e}value${r}`,type:`FLOAT`,value:t.axisValues[r].value}]);return n};function ol(e,t){return new G.Record(`axisRecord_`+e,[{name:`axisTag_`+e,type:`TAG`,value:t.tag},{name:`axisNameID_`+e,type:`USHORT`,value:t.nameID},{name:`axisOrdering_`+e,type:`USHORT`,value:t.ordering}])}function sl(e,t){let n=t.format,r=al[n];U.argument(r!==void 0,`Unknown axis value table format ${n}`);let i=r(e,t);return new G.Table(`axisValueTable_`+e,i)}var cl={make:function(e){let t=new G.Table(`STAT`,[{name:`majorVersion`,type:`USHORT`,value:1},{name:`minorVersion`,type:`USHORT`,value:2},{name:`designAxisSize`,type:`USHORT`,value:8},{name:`designAxisCount`,type:`USHORT`,value:e.axes.length},{name:`designAxesOffset`,type:`ULONG`,value:0},{name:`axisValueCount`,type:`USHORT`,value:e.values.length},{name:`offsetToAxisValueOffsets`,type:`ULONG`,value:0},{name:`elidedFallbackNameID`,type:`USHORT`,value:e.elidedFallbackNameID}]);t.designAxesOffset=t.offsetToAxisValueOffsets=t.sizeOf();for(let n=0;n<e.axes.length;n++){let r=ol(n,e.axes[n]);t.offsetToAxisValueOffsets+=r.sizeOf(),t.fields=t.fields.concat(r.fields)}let n=[],r=[],i=e.values.length*2;for(let t=0;t<e.values.length;t++){let a=sl(t,e.values[t]);n.push({name:`offset_`+t,type:`USHORT`,value:i}),i+=a.sizeOf(),r=r.concat(a.fields)}return t.fields=t.fields.concat(n),t.fields=t.fields.concat(r),t},parse:function(e,t,n){t||=0;let r=new q.Parser(e,t),i=r.parseUShort(),a=r.parseUShort();i!==1&&console.warn(`Unsupported STAT table version ${i}.${a}`);let o=[i,a],s=r.parseUShort(),c=r.parseUShort(),l=r.parseOffset32(),u=r.parseUShort(),d=r.parseOffset32(),f=i>1||a>0?r.parseUShort():void 0;n!==void 0&&U.argument(c>=n.axes.length,`STAT axis count must be greater than or equal to fvar axis count`),u>0&&U.argument(c>=0,`STAT axis count must be greater than 0 if STAT axis value count is greater than 0`);let p=[];for(let e=0;e<c;e++)r.offset=t+l,r.relativeOffset=e*s,p.push(r.parseStruct(nl));r.offset=t,r.relativeOffset=d;let m=r.parseUShortList(u),h=[];for(let e=0;e<u;e++)r.offset=t+d,r.relativeOffset=m[e],h.push(il.apply(r));return{version:o,axes:p,values:h,elidedFallbackNameID:f}}};function ll(e,t){return new G.Record(`axisValueMap_`+e,[{name:`fromCoordinate_`+e,type:`F2DOT14`,value:t.fromCoordinate},{name:`toCoordinate_`+e,type:`F2DOT14`,value:t.toCoordinate}])}function ul(e,t){let n=new G.Record(`segmentMap_`+e,[{name:`positionMapCount_`+e,type:`USHORT`,value:t.axisValueMaps.length}]),r=[];for(let n=0;n<t.axisValueMaps.length;n++){let i=ll(`${e}_${n}`,t.axisValueMaps[n]);r=r.concat(i.fields)}return n.fields=n.fields.concat(r),n}var dl={make:function(e,t){U.argument(e.axisSegmentMaps.length===t.axes.length,`avar axis count must correspond to fvar axis count`);let n=new G.Table(`avar`,[{name:`majorVersion`,type:`USHORT`,value:1},{name:`minorVersion`,type:`USHORT`,value:0},{name:`reserved`,type:`USHORT`,value:0},{name:`axisCount`,type:`USHORT`,value:e.axisSegmentMaps.length}]);for(let t=0;t<e.axisSegmentMaps.length;t++){let r=ul(t,e.axisSegmentMaps[t]);n.fields=n.fields.concat(r.fields)}return n},parse:function(e,t,n){t||=0;let r=new K(e,t),i=r.parseUShort(),a=r.parseUShort();i!==1&&console.warn(`Unsupported avar table version ${i}.${a}`),r.skip(`uShort`,1);let o=r.parseUShort();U.argument(o===n.axes.length,`avar axis count must correspond to fvar axis count`);let s=[];for(let e=0;e<o;e++){let e=[],t=r.parseUShort();for(let n=0;n<t;n++){let t=r.parseF2Dot14(),n=r.parseF2Dot14();e.push({fromCoordinate:t,toCoordinate:n})}s.push({axisValueMaps:e})}return{version:[i,a],axisSegmentMaps:s}}},fl={make:function(){console.warn(`Writing of cvar tables is not yet supported.`)},parse:function(e,t,n,r){let i=new q.Parser(e,t),a=i.parseTupleVariationStore(i.relativeOffset,n.axes.length,`cvar`,r),o=i.parseUShort(),s=i.parseUShort();return o!==1&&console.warn(`Unsupported cvar table version ${o}.${s}`),{version:[o,s],...a}}},pl={make:function(){console.warn(`Writing of gvar tables is not yet supported.`)},parse:function(e,t,n,r){let i=new q.Parser(e,t),a=i.parseUShort(),o=i.parseUShort();a!==1&&console.warn(`Unsupported gvar table version ${a}.${o}`);let s=i.parseUShort();s!==n.axes.length&&console.warn(`axisCount ${s} in gvar table does not match the number of axes ${n.axes.length} in the fvar table!`);let c=i.parseUShort(),l=i.parsePointer32(function(){return this.parseTupleRecords(c,s)}),u=i.parseTupleVariationStoreList(s,`gvar`,r);return{version:[a,o],sharedTuples:l,glyphVariations:u}}},ml={parse:function(e,t){let n={},r=new q.Parser(e,t);n.version=r.parseUShort(),U.argument(n.version<=1,`Unsupported gasp table version.`),n.numRanges=r.parseUShort(),n.gaspRanges=[];for(let e=0;e<n.numRanges;e++)n.gaspRanges[e]={rangeMaxPPEM:r.parseUShort(),rangeGaspBehavior:r.parseUShort()};return n},make:function(e){let t=new G.Table(`gasp`,[{name:`version`,type:`USHORT`,value:1},{name:`numRanges`,type:`USHORT`,value:e.numRanges}]);for(let n in e.gaspRanges)t.fields.push({name:`rangeMaxPPEM`,type:`USHORT`,value:e.gaspRanges[n].rangeMaxPPEM}),t.fields.push({name:`rangeGaspBehavior`,type:`USHORT`,value:e.gaspRanges[n].rangeGaspBehavior});return t}},hl={make:function(e){let t=Array.from(e.keys()).sort(),n=[],r=[],i=new Map,a=0,o={endGlyphID:null};for(let s=0,c=t.length;s<c;s++){let c=t[s],l=e.get(c),u=i.get(l);u===void 0&&(u=a,r.push(l),i.set(l,u),a+=l.byteLength),c-1===o.endGlyphID&&u===o.svgDocOffset?o.endGlyphID=c:(o={startGlyphID:c,endGlyphID:c,svgDocOffset:u,svgDocLength:l.byteLength},n.push(o))}let s=n.length,c=r.length,l=2+s*12,u=Array(4+s*4+c),d=0;u[d++]={name:`version`,type:`USHORT`,value:0},u[d++]={name:`svgDocumentListOffset`,type:`ULONG`,value:10},u[d++]={name:`reserved`,type:`ULONG`,value:0},u[d++]={name:`numEntries`,type:`USHORT`,value:s};for(let e=0;e<s;e++){let t=`documentRecord_`+e,{startGlyphID:r,endGlyphID:i,svgDocOffset:a,svgDocLength:o}=n[e];u[d++]={name:t+`_startGlyphID`,type:`USHORT`,value:r},u[d++]={name:t+`_endGlyphID`,type:`USHORT`,value:i},u[d++]={name:t+`_svgDocOffset`,type:`ULONG`,value:l+a},u[d++]={name:t+`_svgDocLength`,type:`ULONG`,value:o}}for(let e=0;e<c;e++)u[d++]={name:`svgDoc_`+e,type:`LITERAL`,value:r[e]};return new G.Table(`SVG `,u)},parse:function(e,t){let n=new Map,r=e.buffer,i=new K(e,t);if(i.parseUShort()!==0)return n;i.relativeOffset=i.parseOffset32();let a=e.byteOffset+t+i.relativeOffset,o=i.parseUShort(),s=new Map;for(let e=0;e<o;e++){let e=i.parseUShort(),t=i.parseUShort(),o=a+i.parseOffset32(),c=i.parseULong(),l=s.get(o);l===void 0&&(l=new Uint8Array(r,o,c),s.set(o,l));for(let r=e;r<=t;r++)n.set(r,l)}return n}};function gl(e){return Math.log(e)/Math.log(2)|0}function _l(e){let t=0,n=e.length+3&-4;for(let r=0;r<n;r+=4)t+=(((e[r]||0)&255)<<24|((e[r+1]||0)&255)<<16|((e[r+2]||0)&255)<<8|(e[r+3]||0)&255)>>>0;return t>>>0}function vl(e,t,n,r){return new G.Record(`Table Record`,[{name:`tag`,type:`TAG`,value:e===void 0?``:e},{name:`checkSum`,type:`ULONG`,value:t===void 0?0:t},{name:`offset`,type:`ULONG`,value:n===void 0?0:n},{name:`length`,type:`ULONG`,value:r===void 0?0:r}])}function yl(e){let t=new G.Table(`sfnt`,[{name:`version`,type:`TAG`,value:`OTTO`},{name:`numTables`,type:`USHORT`,value:0},{name:`searchRange`,type:`USHORT`,value:0},{name:`entrySelector`,type:`USHORT`,value:0},{name:`rangeShift`,type:`USHORT`,value:0}]);t.tables=e,t.numTables=e.length;let n=2**gl(t.numTables);t.searchRange=16*n,t.entrySelector=gl(n),t.rangeShift=t.numTables*16-t.searchRange;let r=[],i=[],a=t.sizeOf()+vl().sizeOf()*t.numTables;for(;a%4!=0;)a+=1,i.push({name:`padding`,type:`BYTE`,value:0});for(let t=0;t<e.length;t+=1){let n=e[t];U.argument(n.tableName.length===4,`Table name`+n.tableName+` is invalid.`);let o=n.sizeOf(),s=vl(n.tableName,_l(n.encode()),a,o);for(r.push({name:s.tag+` Table Record`,type:`RECORD`,value:s}),i.push({name:n.tableName+` table`,type:`RECORD`,value:n}),a+=o,U.argument(!isNaN(a),`Something went wrong calculating the offset.`);a%4!=0;)a+=1,i.push({name:`padding`,type:`BYTE`,value:0})}return r.sort(function(e,t){return e.value.tag>t.value.tag?1:-1}),t.fields=t.fields.concat(r),t.fields=t.fields.concat(i),t}function bl(e,t,n){for(let n=0;n<t.length;n+=1){let r=e.charToGlyphIndex(t[n]);if(r>0)return e.glyphs.get(r).getMetrics()}return n}var xl={make:yl,fontToTable:function(e){let t=[],n=[],r=[],i=[],a=[],o=[],s=[],c,l=0,u=0,d=0,f=0,p=0;for(let m=0;m<e.glyphs.length;m+=1){let h=e.glyphs.get(m),g=h.unicode|0;if(isNaN(h.advanceWidth))throw Error(`Glyph `+h.name+` (`+m+`): advanceWidth is not a number.`);(c>g||c===void 0)&&g>0&&(c=g),l<g&&(l=g);let _=gc.getUnicodeRange(g);if(_<32)u|=1<<_;else if(_<64)d|=1<<_-32;else if(_<96)f|=1<<_-64;else if(_<123)p|=1<<_-96;else throw Error(`Unicode ranges bits > 123 are reserved for internal usage`);if(h.name===`.notdef`)continue;let v=h.getMetrics();t.push(v.xMin),n.push(v.yMin),r.push(v.xMax),i.push(v.yMax),o.push(v.leftSideBearing),s.push(v.rightSideBearing),a.push(h.advanceWidth)}let m={xMin:Math.min.apply(null,t),yMin:Math.min.apply(null,n),xMax:Math.max.apply(null,r),yMax:Math.max.apply(null,i),advanceWidthMax:Math.max.apply(null,a),advanceWidthAvg:function(e){let t=0;for(let n=0;n<e.length;n+=1)t+=e[n];return t/e.length}(a),minLeftSideBearing:Math.min.apply(null,o),maxLeftSideBearing:Math.max.apply(null,o),minRightSideBearing:Math.min.apply(null,s)};m.ascender=e.ascender,m.descender=e.descender;let h=0;e.weightClass>=600&&(h|=e.macStyleValues.BOLD),e.italicAngle<0&&(h|=e.macStyleValues.ITALIC);let g=uc.make({flags:3,unitsPerEm:e.unitsPerEm,xMin:m.xMin,yMin:m.yMin,xMax:m.xMax,yMax:m.yMax,lowestRecPPEM:3,macStyle:h,createdTimestamp:e.createdTimestamp}),_=dc.make({ascender:m.ascender,descender:m.descender,advanceWidthMax:m.advanceWidthMax,minLeftSideBearing:m.minLeftSideBearing,minRightSideBearing:m.minRightSideBearing,xMaxExtent:m.maxLeftSideBearing+(m.xMax-m.xMin),numberOfHMetrics:e.glyphs.length}),v=mc.make(e.glyphs.length),y=gc.make(Object.assign({xAvgCharWidth:Math.round(m.advanceWidthAvg),usFirstCharIndex:c,usLastCharIndex:l,ulUnicodeRange1:u,ulUnicodeRange2:d,ulUnicodeRange3:f,ulUnicodeRange4:p,sTypoAscender:m.ascender,sTypoDescender:m.descender,sTypoLineGap:0,usWinAscent:m.yMax,usWinDescent:Math.abs(m.yMin),ulCodePageRange1:1,sxHeight:bl(e,`xyvw`,{yMax:Math.round(m.ascender/2)}).yMax,sCapHeight:bl(e,`HIKLEFJMNTZBDPRAGOQSUVWXY`,m).yMax,usDefaultChar:e.hasChar(` `)?32:0,usBreakChar:e.hasChar(` `)?32:0},e.tables.os2)),b=fc.make(e.glyphs),x=po.make(e.glyphs),S=e.getEnglishName(`fontFamily`),C=e.getEnglishName(`fontSubfamily`),w=S+` `+C,T=e.getEnglishName(`postScriptName`);T||=S.replace(/\s/g,``)+`-`+C;let E={};for(let t in e.names)E[t]=e.names[t];E.unicode=E.unicode||{},E.macintosh=E.macintosh||{},E.windows=E.windows||{};let D=e.names.unicode||{},O=e.names.macintosh||{},ee=e.names.windows||{};for(let t in E){if(E[t]=E[t]||{},!E[t].uniqueID){let n=e.getEnglishName(`manufacturer`)||``;E[t].uniqueID={en:`${n}: ${w}`}}E[t].postScriptName||(E[t].postScriptName={en:T})}E.unicode.preferredFamily||(E.unicode.preferredFamily=D.fontFamily||O.fontFamily||ee.fontFamily),E.macintosh.preferredFamily||(E.macintosh.preferredFamily=O.fontFamily||D.fontFamily||ee.fontFamily),E.windows.preferredFamily||(E.windows.preferredFamily=ee.fontFamily||D.fontFamily||O.fontFamily),E.unicode.preferredSubfamily||(E.unicode.preferredSubfamily=D.fontSubfamily||O.fontSubfamily||ee.fontSubfamily),E.macintosh.preferredSubfamily||(E.macintosh.preferredSubfamily=O.fontSubfamily||D.fontSubfamily||ee.fontSubfamily),E.windows.preferredSubfamily||(E.windows.preferredSubfamily=ee.fontSubfamily||D.fontSubfamily||O.fontSubfamily);let k=[],te=uo.make(E,k),A=k.length>0?pc.make(k):void 0,j=_c.make(e),M=lc.make(e.glyphs,{version:e.getEnglishName(`version`),fullName:w,familyName:S,weightName:C,postScriptName:T,unitsPerEm:e.unitsPerEm,fontBBox:[0,m.yMin,m.ascender,m.advanceWidthMax],topDict:e.tables.cff&&e.tables.cff.topDict||{}}),N=e.metas&&Object.keys(e.metas).length>0?Sc.make(e.metas):void 0,P=[g,_,v,y,te,x,j,M,b];A&&P.push(A);let ne={gsub:xc,cpal:as,colr:Cc,stat:cl,avar:dl,cvar:fl,fvar:tl,gvar:pl,gasp:ml,svg:hl},re={avar:[e.tables.fvar],fvar:[e.names]};for(let t in ne){let n=e.tables[t];if(n){let r=ne[t].make.call(e,n,...re[t]||[]);r&&P.push(r)}}N&&P.push(N);let F=yl(P),I=_l(F.encode()),ie=F.fields,L=!1;for(let e=0;e<ie.length;e+=1)if(ie[e].name===`head table`){ie[e].value.checkSumAdjustment=0xb1b0afba-I>>>0,L=!0;break}if(!L)throw Error(`Could not find head table with checkSum to adjust.`);return F},computeCheckSum:_l};function Sl(e,t){let n=0,r=e.length-1;for(;n<=r;){let i=n+r>>>1,a=e[i].tag;if(a===t)return i;a<t?n=i+1:r=i-1}return-n-1}function Cl(e,t){let n=0,r=e.length-1;for(;n<=r;){let i=n+r>>>1,a=e[i];if(a===t)return i;a<t?n=i+1:r=i-1}return-n-1}function wl(e,t){let n,r=0,i=e.length-1;for(;r<=i;){let a=r+i>>>1;n=e[a];let o=n.start;if(o===t)return n;o<t?r=a+1:i=a-1}if(r>0)return n=e[r-1],t>n.end?0:n}function Tl(e,t){this.font=e,this.tableName=t}Tl.prototype={searchTag:Sl,binSearch:Cl,getTable:function(e){let t=this.font.tables[this.tableName];return!t&&e&&(t=this.font.tables[this.tableName]=this.createDefaultTable()),t},getScriptNames:function(){let e=this.getTable();return e?e.scripts.map(function(e){return e.tag}):[]},getDefaultScriptName:function(){let e=this.getTable();if(!e)return;let t=!1;for(let n=0;n<e.scripts.length;n++){let r=e.scripts[n].tag;if(r===`DFLT`)return r;r===`latn`&&(t=!0)}if(t)return`latn`},getScriptTable:function(e,t){let n=this.getTable(t);if(n){e||=`DFLT`;let r=n.scripts,i=Sl(n.scripts,e);if(i>=0)return r[i].script;if(t){let t={tag:e,script:{defaultLangSys:{reserved:0,reqFeatureIndex:65535,featureIndexes:[]},langSysRecords:[]}};return r.splice(-1-i,0,t),t.script}}},getLangSysTable:function(e,t,n){let r=this.getScriptTable(e,n);if(r){if(!t||t===`dflt`||t===`DFLT`)return r.defaultLangSys;let e=Sl(r.langSysRecords,t);if(e>=0)return r.langSysRecords[e].langSys;if(n){let n={tag:t,langSys:{reserved:0,reqFeatureIndex:65535,featureIndexes:[]}};return r.langSysRecords.splice(-1-e,0,n),n.langSys}}},getFeatureTable:function(e,t,n,r){let i=this.getLangSysTable(e,t,r);if(i){let e,t=i.featureIndexes,a=this.font.tables[this.tableName].features;for(let r=0;r<t.length;r++)if(e=a[t[r]],e.tag===n)return e.feature;if(r){let r=a.length;return U.assert(r===0||n>=a[r-1].tag,`Features must be added in alphabetical order.`),e={tag:n,feature:{params:0,lookupListIndexes:[]}},a.push(e),t.push(r),e.feature}}},getLookupTables:function(e,t,n,r,i){let a=this.getFeatureTable(e,t,n,i),o=[];if(a){let e,t=a.lookupListIndexes,n=this.font.tables[this.tableName].lookups;for(let i=0;i<t.length;i++)e=n[t[i]],e.lookupType===r&&o.push(e);if(o.length===0&&i){e={lookupType:r,lookupFlag:0,subtables:[],markFilteringSet:void 0};let i=n.length;return n.push(e),t.push(i),[e]}}return o},getGlyphClass:function(e,t){switch(e.format){case 1:return e.startGlyph<=t&&t<e.startGlyph+e.classes.length?e.classes[t-e.startGlyph]:0;case 2:{let n=wl(e.ranges,t);return n?n.classId:0}}},getCoverageIndex:function(e,t){switch(e.format){case 1:{let n=Cl(e.glyphs,t);return n>=0?n:-1}case 2:{let n=wl(e.ranges,t);return n?n.index+t-n.start:-1}}},expandCoverage:function(e){if(e.format===1)return e.glyphs;{let t=[],n=e.ranges;for(let e=0;e<n.length;e++){let r=n[e],i=r.start,a=r.end;for(let e=i;e<=a;e++)t.push(e)}return t}}};var El=Tl;function eu(e){El.call(this,e,`gpos`)}eu.prototype=El.prototype,eu.prototype.init=function(){let e=this.getDefaultScriptName();this.defaultKerningTables=this.getKerningTables(e)},eu.prototype.getKerningValue=function(e,t,n){for(let r=0;r<e.length;r++){let i=e[r].subtables;for(let e=0;e<i.length;e++){let r=i[e],a=this.getCoverageIndex(r.coverage,t);if(!(a<0))switch(r.posFormat){case 1:{let e=r.pairSets[a];for(let t=0;t<e.length;t++){let r=e[t];if(r.secondGlyph===n)return r.value1&&r.value1.xAdvance||0}break}case 2:{let e=this.getGlyphClass(r.classDef1,t),i=this.getGlyphClass(r.classDef2,n),a=r.classRecords[e][i];return a.value1&&a.value1.xAdvance||0}}}}return 0},eu.prototype.getKerningTables=function(e,t){if(this.font.tables.gpos)return this.getLookupTables(e,t,`kern`,2)};var tu=eu;function nu(e,t){let n=e.length;if(n!==t.length)return!1;for(let r=0;r<n;r++)if(e[r]!==t[r])return!1;return!0}function ru(e){return e[0]===31&&e[1]===139&&e[2]===8}function iu(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=10,r=e.byteLength-8,i=t.getInt8(3);if(i&4&&(n+=2+t.getUint16(n,!0)),i&8)for(;n<r&&e[n++]!==0;);if(i&16)for(;n<r&&e[n++]!==0;);if(i&2&&(n+=2),n>=r)throw Error(`Can't find compressed blocks`);let a=t.getUint32(t.byteLength-4,!0);return ii(e.subarray(n,r),new Uint8Array(a))}function au(e){return{x:e.x,y:e.y,onCurve:e.onCurve,lastPointOfContour:e.lastPointOfContour}}function ou(e){return{glyphIndex:e.glyphIndex,xScale:e.xScale,scale01:e.scale01,scale10:e.scale10,yScale:e.yScale,dx:e.dx,dy:e.dy}}function su(e){El.call(this,e,`gsub`)}function cu(e,t,n){let r=e.subtables;for(let e=0;e<r.length;e++){let n=r[e];if(n.substFormat===t)return n}if(n)return r.push(n),n}su.prototype=El.prototype,su.prototype.createDefaultTable=function(){return{version:1,scripts:[{tag:`DFLT`,script:{defaultLangSys:{reserved:0,reqFeatureIndex:65535,featureIndexes:[]},langSysRecords:[]}}],features:[],lookups:[]}},su.prototype.getSingle=function(e,t,n){let r=[],i=this.getLookupTables(t,n,e,1);for(let e=0;e<i.length;e++){let t=i[e].subtables;for(let e=0;e<t.length;e++){let n=t[e],i=this.expandCoverage(n.coverage),a;if(n.substFormat===1){let e=n.deltaGlyphId;for(a=0;a<i.length;a++){let t=i[a];r.push({sub:t,by:t+e})}}else{let e=n.substitute;for(a=0;a<i.length;a++)r.push({sub:i[a],by:e[a]})}}}return r},su.prototype.getMultiple=function(e,t,n){let r=[],i=this.getLookupTables(t,n,e,2);for(let e=0;e<i.length;e++){let t=i[e].subtables;for(let e=0;e<t.length;e++){let n=t[e],i=this.expandCoverage(n.coverage),a=0;for(;a<i.length;a++){let e=i[a],t=n.sequences[a];r.push({sub:e,by:t})}}}return r},su.prototype.getAlternates=function(e,t,n){let r=[],i=this.getLookupTables(t,n,e,3);for(let e=0;e<i.length;e++){let t=i[e].subtables;for(let e=0;e<t.length;e++){let n=t[e],i=this.expandCoverage(n.coverage),a=n.alternateSets;for(let e=0;e<i.length;e++)r.push({sub:i[e],by:a[e]})}}return r},su.prototype.getLigatures=function(e,t,n){let r=[],i=this.getLookupTables(t,n,e,4);for(let e=0;e<i.length;e++){let t=i[e].subtables;for(let e=0;e<t.length;e++){let n=t[e],i=this.expandCoverage(n.coverage),a=n.ligatureSets;for(let e=0;e<i.length;e++){let t=i[e],n=a[e];for(let e=0;e<n.length;e++){let i=n[e];r.push({sub:[t].concat(i.components),by:i.ligGlyph})}}}}return r},su.prototype.addSingle=function(e,t,n,r){let i=cu(this.getLookupTables(n,r,e,1,!0)[0],2,{substFormat:2,coverage:{format:1,glyphs:[]},substitute:[]});U.assert(i.coverage.format===1,`Single: unable to modify coverage table format `+i.coverage.format);let a=t.sub,o=this.binSearch(i.coverage.glyphs,a);o<0&&(o=-1-o,i.coverage.glyphs.splice(o,0,a),i.substitute.splice(o,0,0)),i.substitute[o]=t.by},su.prototype.addMultiple=function(e,t,n,r){U.assert(t.by instanceof Array&&t.by.length>1,`Multiple: "by" must be an array of two or more ids`);let i=cu(this.getLookupTables(n,r,e,2,!0)[0],1,{substFormat:1,coverage:{format:1,glyphs:[]},sequences:[]});U.assert(i.coverage.format===1,`Multiple: unable to modify coverage table format `+i.coverage.format);let a=t.sub,o=this.binSearch(i.coverage.glyphs,a);o<0&&(o=-1-o,i.coverage.glyphs.splice(o,0,a),i.sequences.splice(o,0,0)),i.sequences[o]=t.by},su.prototype.addAlternate=function(e,t,n,r){let i=cu(this.getLookupTables(n,r,e,3,!0)[0],1,{substFormat:1,coverage:{format:1,glyphs:[]},alternateSets:[]});U.assert(i.coverage.format===1,`Alternate: unable to modify coverage table format `+i.coverage.format);let a=t.sub,o=this.binSearch(i.coverage.glyphs,a);o<0&&(o=-1-o,i.coverage.glyphs.splice(o,0,a),i.alternateSets.splice(o,0,0)),i.alternateSets[o]=t.by},su.prototype.addLigature=function(e,t,n,r){let i=this.getLookupTables(n,r,e,4,!0)[0],a=i.subtables[0];a||(a={substFormat:1,coverage:{format:1,glyphs:[]},ligatureSets:[]},i.subtables[0]=a),U.assert(a.coverage.format===1,`Ligature: unable to modify coverage table format `+a.coverage.format);let o=t.sub[0],s=t.sub.slice(1),c={ligGlyph:t.by,components:s},l=this.binSearch(a.coverage.glyphs,o);if(l>=0){let e=a.ligatureSets[l];for(let t=0;t<e.length;t++)if(nu(e[t].components,s))return;e.push(c)}else l=-1-l,a.coverage.glyphs.splice(l,0,o),a.ligatureSets.splice(l,0,[c])},su.prototype.getFeature=function(e,t,n){if(/ss\d\d/.test(e))return this.getSingle(e,t,n);switch(e){case`aalt`:case`salt`:return this.getSingle(e,t,n).concat(this.getAlternates(e,t,n));case`dlig`:case`liga`:case`rlig`:return this.getLigatures(e,t,n);case`ccmp`:return this.getMultiple(e,t,n).concat(this.getLigatures(e,t,n));case`stch`:return this.getMultiple(e,t,n)}},su.prototype.add=function(e,t,n,r){if(/ss\d\d/.test(e))return this.addSingle(e,t,n,r);switch(e){case`aalt`:case`salt`:return typeof t.by==`number`?this.addSingle(e,t,n,r):this.addAlternate(e,t,n,r);case`dlig`:case`liga`:case`rlig`:return this.addLigature(e,t,n,r);case`ccmp`:return t.by instanceof Array?this.addMultiple(e,t,n,r):this.addLigature(e,t,n,r)}};var lu=su,uu=class{constructor(e){this.defaultValue=255,this.font=e}cpal(){return this.font.tables&&this.font.tables.cpal?this.font.tables.cpal:!1}getAll(e){let t=[],n=this.cpal();if(!n)return t;for(let r=0;r<n.colorRecordIndices.length;r++){let i=n.colorRecordIndices[r],a=[];for(let t=i;t<i+n.numPaletteEntries;t++)a.push(is(n.colorRecords[t],e||`hexa`));t.push(a)}return t}toCPALcolor(e){return Array.isArray(e)?e.map(e=>rs(e,`raw`)):rs(e,`raw`)}fillPalette(e,t=[],n=this.cpal().numPaletteEntries){return e=Number.isInteger(e)?this.get(e,`raw`):e,Object.assign(Array(n).fill(this.defaultValue),this.toCPALcolor(e).concat(this.toCPALcolor(t)))}extend(e){if(this.ensureCPAL(Array(e).fill(this.defaultValue)))return;let t=this.cpal(),n=t.numPaletteEntries+e,r=this.getAll().map(e=>this.fillPalette(e,[],n));t.numPaletteEntries=n,t.colorRecords=this.toCPALcolor(r.flat()),this.updateIndices()}get(e,t=`hexa`){return this.getAll(t)[e]||null}getColor(e,t=0,n=`hexa`){return es(this.font,e,t,n)}setColor(e,t,n=0){e=parseInt(e),n=parseInt(n);let r=this.getAll(`raw`),i=r[n];if(!i)throw Error(`paletteIndex ${n} out of range`);let a=this.cpal(),o=a.numPaletteEntries;Array.isArray(t)||(t=[t]),t.length+e>o&&(this.extend(t.length+e-o),r=this.getAll(`raw`),i=r[n]);for(let n=0;n<t.length;n++)i[n+e]=this.toCPALcolor(t[n]);a.colorRecords=r.flat(),this.updateIndices()}add(e){if(this.ensureCPAL(e))return;let t=this.cpal(),n=t.numPaletteEntries;e&&e.length?((e=this.toCPALcolor(e)).length>n?this.extend(e.length-n):e.length<n&&(e=this.fillPalette(e)),t.colorRecordIndices.push(t.colorRecords.length),t.colorRecords.push(...e)):(t.colorRecordIndices.push(t.colorRecords.length),t.colorRecords.push(...Array(n).fill(this.defaultValue)))}delete(e){let t=this.getAll(`raw`);delete t[e];let n=this.cpal();n.colorRecordIndices.pop(),n.colorRecords=t.flat()}deleteColor(e,t){if(e===t)throw Error(`replacementIndex cannot be the same as colorIndex`);let n=this.cpal(),r=this.getAll(`raw`),i=[];if(t>n.numPaletteEntries-1)throw Error(`Replacement index out of range: numPaletteEntries after deletion: ${n.numPaletteEntries-1}, replacementIndex: ${t})`);for(let t=0;t<r.length;t++){let n=r[t].filter((t,n)=>n!==e);i.push(n)}let a=this.font.tables.colr;if(a){let n=a.layerRecords;for(let i=0;i<n.length;i++){let a=n[i].paletteIndex;if(a>e)--n[i].paletteIndex;else if(a===e){let a=0;for(let n=0;n<r.length;n++)if(t>e&&t<=e+r[n].length){a++;break}n[i].paletteIndex=t-a}}this.font.tables.colr={...a,layerRecords:n}}let o=i.flat();for(let e=0;e<r.length;e++)n.colorRecordIndices[e]-=e;n.numPaletteEntries=Math.max(0,n.numPaletteEntries-1),n.colorRecords=this.toCPALcolor(o)}ensureCPAL(e){return!this.cpal()&&(e=!e||!e.length?[this.defaultValue]:this.toCPALcolor(e),this.font.tables.cpal={version:0,numPaletteEntries:e.length,colorRecords:e,colorRecordIndices:[0]},!0)}updateIndices(){let e=this.cpal(),t=Math.ceil(e.colorRecords.length/e.numPaletteEntries);e.colorRecordIndices=[];for(let n=0;n<t;n++)e.colorRecordIndices.push(n*e.numPaletteEntries)}},du=class{constructor(e){this.font=e}ensureCOLR(){return this.font.tables.colr||(this.font.tables.colr={version:0,baseGlyphRecords:[],layerRecords:[]}),this.font}get(e){let t=this.font,n=[],r=t.tables.colr,i=t.tables.cpal;if(!r||!i)return n;let a=function(e,t,n){let r=0,i=e.length-1,a=null;for(;r<=i;){let o=Math.floor((r+i)/2),s=e[o],c=s[t];if(c<n)r=o+1;else if(c>n)i=o-1;else{a=s;break}}return a}(r.baseGlyphRecords,`glyphID`,e);if(!a)return n;let o=a.firstLayerIndex,s=a.numLayers;for(let e=0;e<s;e++){let i=r.layerRecords[o+e];n.push({glyph:t.glyphs.get(i.glyphID),paletteIndex:i.paletteIndex})}return n}add(e,t,n){let r=this.get(e);t=Array.isArray(t)?t:[t],n===void 0||n===1/0||n>r.length?n=r.length:n<0&&(n=r.length+1+n%(r.length+1))>=r.length+1&&(n-=r.length+1);let i=[];for(let e=0;e<n;e++){let t=Number.isInteger(r[e].glyph)?r[e].glyph:r[e].glyph.index;i.push({glyphID:t,paletteIndex:r[e].paletteIndex})}for(let e of t){let t=Number.isInteger(e.glyph)?e.glyph:e.glyph.index;i.push({glyphID:t,paletteIndex:e.paletteIndex})}for(let e=n;e<r.length;e++){let t=Number.isInteger(r[e].glyph)?r[e].glyph:r[e].glyph.index;i.push({glyphID:t,paletteIndex:r[e].paletteIndex})}this.updateColrTable(e,i)}setPaletteIndex(e,t,n){let r=this.get(e);r[t]?(r=r.map((e,r)=>({glyphID:e.glyph.index,paletteIndex:r===t?n:e.paletteIndex})),this.updateColrTable(e,r)):console.error(`Invalid layer index`)}remove(e,t,n=t){let r=this.get(e);(r=r.map(e=>({glyphID:e.glyph.index,paletteIndex:e.paletteIndex}))).splice(t,n-t+1),this.updateColrTable(e,r)}updateColrTable(e,t){this.ensureCOLR();let n=this.font.tables.colr,r=function(e,t,n){let r=0,i=e.length-1;for(;r<=i;){let a=Math.floor((r+i)/2),o=e[a];if(o[t]<n)r=a+1;else if(o[t]>n)i=a-1;else return a}return-1}(n.baseGlyphRecords,`glyphID`,e);if(r===-1){let t={glyphID:e,firstLayerIndex:n.layerRecords.length,numLayers:0};r=function(e,t,n){let r=0,i=e.length,a=(e,n)=>e[t]-n[t];for(;r<i;){let t=r+i>>>1;a(e[t],n)<0?r=t+1:i=t}return e.splice(r,0,n),r}(n.baseGlyphRecords,`glyphID`,t)}let i=n.baseGlyphRecords[r],a=i.numLayers,o=t.length,s=o-a;if(s>0){let e=t.slice(a).map(e=>({glyphID:e.glyphID,paletteIndex:e.paletteIndex}));n.layerRecords.splice(i.firstLayerIndex+a,0,...e)}else s<0&&n.layerRecords.splice(i.firstLayerIndex+o,-s);for(let e=0;e<Math.min(a,o);e++)n.layerRecords[i.firstLayerIndex+e]={glyphID:t[e].glyphID,paletteIndex:t[e].paletteIndex};if(i.numLayers=o,s!==0)for(let e=0;e<n.baseGlyphRecords.length;e++){let t=n.baseGlyphRecords[e];e===r||t.firstLayerIndex<i.firstLayerIndex||(n.baseGlyphRecords[e].firstLayerIndex+=s)}}},fu=class{constructor(e){this.font=e,this.cache=new WeakMap}get(e){let t=this.getOrCreateSvgImageCacheEntry(e);return t&&t.image}getAsync(e){let t=this.getOrCreateSvgImageCacheEntry(e);return t&&t.promise}getOrCreateSvgImageCacheEntry(e){let t=this.font.tables.svg;if(t===void 0)return;let n=t.get(e);if(n===void 0)return;let r=this.cache.get(n);r===void 0&&(r=function(e){return{template:pu(e).then(mu),images:new Map}}(n),this.cache.set(n,r));let i=r.images.get(e);return i===void 0&&((i=function(e,t,n){return{promise:t.then(t=>{let r;typeof t==`string`?r=t:(t[4]=n,r=t.join(``));let i=function(e,t){let n=new DOMParser().parseFromString(e,`image/svg+xml`).documentElement,r=n.viewBox.baseVal,i=n.width.baseVal,a=n.height.baseVal,o=1,s=1;r.width>0&&r.height>0&&(i.unitType===1?(o=i.valueInSpecifiedUnits/r.width,s=a.unitType===1?a.valueInSpecifiedUnits/r.height:o):a.unitType===1?o=s=a.valueInSpecifiedUnits/r.height:t&&(o=t/r.width,s=t/r.height));let c=document.createElement(`div`);c.style.position=`fixed`,c.style.visibility=`hidden`,c.appendChild(n),document.body.appendChild(c);let l=n.getBBox();document.body.removeChild(c);let u=(l.x-r.x)*o,d=(r.y-l.y)*s,f=l.width*o,p=l.height*s;n.setAttribute(`viewBox`,[l.x,l.y,l.width,l.height].join(` `)),o!==1&&n.setAttribute(`width`,f),s!==1&&n.setAttribute(`height`,p);let m=new Image(f,p);return m.src=`data:image/svg+xml;charset=utf-8,`+encodeURIComponent(n.outerHTML),{leftSideBearing:u,baseline:d,image:m}}(r,e.unitsPerEm);return i.image.decode().then(()=>i)}),image:void 0}}(this.font,r.template,e)).promise.then(t=>{if(i.image=t,typeof this.font.onGlyphUpdated==`function`)try{this.font.onGlyphUpdated(e)}catch(t){console.error(`font.onGlyphUpdated`,e,t)}}),r.images.set(e,i)),i}},pu=typeof DecompressionStream==`function`?function(e){if(ru(e))return new Response(new Response(e).body.pipeThrough(new DecompressionStream(`gzip`))).text();try{return Promise.resolve(new TextDecoder().decode(e))}catch(e){return Promise.reject(e)}}:function(e){try{return Promise.resolve(new TextDecoder().decode(ru(e)?iu(e):e))}catch(e){return Promise.reject(e)}};function mu(e){let t=e.indexOf(`<svg`),n=e.indexOf(`>`,t+4)+1;if(/ id=['"]glyph\d+['"]/.test(e.substring(t,n)))return e;let r=e.lastIndexOf(`</svg>`);return[e.substring(0,n),`<defs>`,e.substring(n,r),`</defs><use href="#glyph`,``,`"/>`,e.substring(r)]}var hu=new WeakMap;function gu(e,t,n,r,i){let a;return(t&r)>0?(a=e.parseByte(),(t&i)===0&&(a=-a),a=n+a):a=(t&i)>0?n:n+e.parseShort(),a}function _u(e,t,n){let r=new q.Parser(t,n),i,a;if(e._numberOfContours=r.parseShort(),e._xMin=r.parseShort(),e._yMin=r.parseShort(),e._xMax=r.parseShort(),e._yMax=r.parseShort(),e._numberOfContours>0){let t=e.endPointIndices=[];for(let n=0;n<e._numberOfContours;n+=1)t.push(r.parseUShort());e.instructionLength=r.parseUShort(),e.instructions=[];for(let t=0;t<e.instructionLength;t+=1)e.instructions.push(r.parseByte());let n=t[t.length-1]+1;i=[];for(let e=0;e<n;e+=1)if(a=r.parseByte(),i.push(a),(a&8)>0){let t=r.parseByte();for(let n=0;n<t;n+=1)i.push(a),e+=1}if(U.argument(i.length===n,`Bad flags.`),t.length>0){let o=[],s;if(n>0){for(let e=0;e<n;e+=1)a=i[e],s={},s.onCurve=!!(a&1),s.lastPointOfContour=t.indexOf(e)>=0,o.push(s);let e=0;for(let t=0;t<n;t+=1)a=i[t],s=o[t],s.x=gu(r,a,e,2,16),e=s.x;let c=0;for(let e=0;e<n;e+=1)a=i[e],s=o[e],s.y=gu(r,a,c,4,32),c=s.y}e.points=o}else e.points=[]}else if(e._numberOfContours===0)e.points=[];else{e.isComposite=!0,e.points=[],e.components=[];let t=!0;for(;t;){i=r.parseUShort();let n={glyphIndex:r.parseUShort(),xScale:1,scale01:0,scale10:0,yScale:1,dx:0,dy:0};(i&1)>0?(i&2)>0?(n.dx=r.parseShort(),n.dy=r.parseShort()):n.matchedPoints=[r.parseUShort(),r.parseUShort()]:(i&2)>0?(n.dx=r.parseChar(),n.dy=r.parseChar()):n.matchedPoints=[r.parseByte(),r.parseByte()],(i&8)>0?n.xScale=n.yScale=r.parseF2Dot14():(i&64)>0?(n.xScale=r.parseF2Dot14(),n.yScale=r.parseF2Dot14()):(i&128)>0&&(n.xScale=r.parseF2Dot14(),n.scale01=r.parseF2Dot14(),n.scale10=r.parseF2Dot14(),n.yScale=r.parseF2Dot14()),e.components.push(n),t=!!(i&32)}if(i&256){e.instructionLength=r.parseUShort(),e.instructions=[];for(let t=0;t<e.instructionLength;t+=1)e.instructions.push(r.parseByte())}}}function vu(e,t){let n=[];for(let r=0;r<e.length;r+=1){let i=e[r],a={x:t.xScale*i.x+t.scale10*i.y+t.dx,y:t.scale01*i.x+t.yScale*i.y+t.dy,onCurve:i.onCurve,lastPointOfContour:i.lastPointOfContour};n.push(a)}return n}function yu(e){let t=new pi;if(!e)return t;let n=function(e){let t=[],n=[];for(let r=0;r<e.length;r+=1){let i=e[r];n.push(i),i.lastPointOfContour&&(t.push(n),n=[])}return U.argument(n.length===0,`There are still points left in the current contour.`),t}(e);for(let e=0;e<n.length;++e){let r=n[e],i=r[r.length-1],a=r[0];if(i.onCurve)t.moveTo(i.x,i.y);else if(a.onCurve)t.moveTo(a.x,a.y);else{let e={x:(i.x+a.x)*.5,y:(i.y+a.y)*.5};t.moveTo(e.x,e.y)}for(let e=0;e<r.length;++e)if(i=a,a=r[(e+1)%r.length],i.onCurve)t.lineTo(i.x,i.y);else{let e=a;a.onCurve||(e={x:(i.x+a.x)*.5,y:(i.y+a.y)*.5}),t.quadraticCurveTo(i.x,i.y,e.x,e.y)}t.closePath()}return t}function bu(e,t){if(t.isComposite){hu.has(e)||hu.set(e,new Set);let n=hu.get(e);n.add(t.index);try{if(n.size>100)throw Error(`Composite glyph `+t.index+` is nested more than 100 levels deep`);for(let r=0;r<t.components.length;r+=1){let i=t.components[r];if(n.has(i.glyphIndex))continue;let a=e.get(i.glyphIndex);if(a.getPath(),a.points){if(t.points.length+a.points.length>65535)throw Error(`Too many points in composite glyph `+t.index);let e;if(i.matchedPoints===void 0)e=vu(a.points,i);else{if(i.matchedPoints[0]>t.points.length-1||i.matchedPoints[1]>a.points.length-1)throw Error(`Matched points out of range in `+t.name);let n=t.points[i.matchedPoints[0]],r=a.points[i.matchedPoints[1]],o={xScale:i.xScale,scale01:i.scale01,scale10:i.scale10,yScale:i.yScale,dx:0,dy:0};r=vu([r],o)[0],o.dx=n.x-r.x,o.dy=n.y-r.y,e=vu(a.points,o)}for(let n=0;n<e.length;n+=1)t.points.push(e[n])}}}finally{n.delete(t.index)}}return yu(t.points)}var xu={getPath:yu,parse:function(e,t,n,r,i){return i.lowMemory?function(e,t,n,r){let i=new us.GlyphSet(r);return r._push=function(a){let o=n[a];o===n[a+1]?i.push(a,us.glyphLoader(r,a)):i.push(a,us.ttfGlyphLoader(r,a,_u,e,t+o,bu))},i}(e,t,n,r):function(e,t,n,r){let i=new us.GlyphSet(r);for(let a=0;a<n.length-1;a+=1){let o=n[a];o===n[a+1]?i.push(a,us.glyphLoader(r,a)):i.push(a,us.ttfGlyphLoader(r,a,_u,e,t+o,bu))}return i}(e,t,n,r)}},Su=class{constructor(e){this.font=e}normalizeCoordTags(e){for(let t in e)if(t.length<4){let n=t.padEnd(4,` `);e[n]===void 0&&(e[n]=e[t]),delete e[t]}}getNormalizedCoords(e){e||=this.font.variation.get();let t=[];this.normalizeCoordTags(e);for(let n=0;n<this.fvar().axes.length;n++){let r=this.fvar().axes[n],i=e[r.tag];i===void 0&&(i=r.defaultValue),i<r.defaultValue?t.push((i-r.defaultValue+2**-52)/(r.defaultValue-r.minValue+2**-52)):t.push((i-r.defaultValue+2**-52)/(r.maxValue-r.defaultValue+2**-52))}if(this.avar())for(let e=0;e<this.avar().axisSegmentMaps.length;e++){let n=this.avar().axisSegmentMaps[e];for(let r=0;r<n.axisValueMaps.length;r++){let i=n.axisValueMaps[r];if(r>=1&&t[e]<i.fromCoordinate){let a=n.axisValueMaps[r-1];t[e]=((t[e]-a.fromCoordinate)*(i.toCoordinate-a.toCoordinate)+2**-52)/(i.fromCoordinate-a.fromCoordinate+2**-52)+a.toCoordinate;break}}}return t}interpolatePoints(e,t,n){if(e.length===0)return;let r=0;for(;r<e.length;){let i=r,a=r,o=e[a];for(;!o.lastPointOfContour;)o=e[++a];for(;r<=a&&!n[r];)r++;if(r>a)continue;let s=r,c=r;for(r++;r<=a;)n[r]&&(this.deltaInterpolate(c+1,r-1,c,r,t,e),c=r),r++;c===s?this.deltaShift(i,a,c,t,e):(this.deltaInterpolate(c+1,a,c,s,t,e),s>0&&this.deltaInterpolate(i,s-1,c,s,t,e)),r=a+1}}deltaInterpolate(e,t,n,r,i,a){if(e>t)return;let o=[`x`,`y`];for(let c=0;c<o.length;c++){let l=o[c];if(i[n][l]>i[r][l]){var s=n;n=r,r=s}let u=i[n][l],d=i[r][l],f=a[n][l],p=a[r][l];if(u!==d||f===p){let n=u===d?0:(p-f)/(d-u);for(let r=e;r<=t;r++){let e=i[r][l];e<=u?e+=f-u:e>=d?e+=p-d:e=f+(e-u)*n,a[r][l]=e}}}}deltaShift(e,t,n,r,i){let a=i[n].x-r[n].x,o=i[n].y-r[n].y;if(a!==0||o!==0)for(let r=e;r<=t;r++)r!==n&&(i[r].x+=a,i[r].y+=o)}transformComponents(e,t,n,r,i,a){let o=0;for(let s=0;s<e.components.length;s++){let c=e.components[s],l=this.font.glyphs.get(c.glyphIndex),u=ou(c),d=r.indexOf(s);d>-1&&(u.dx+=Math.round(i.deltas[d]*a),u.dy+=Math.round(i.deltasY[d]*a));let f=vu(this.getTransform(l,n).points,u);t.splice(o,f.length,...f),o+=l.points.length}}applyTupleVariationStore(e,t,n,r=`gvar`,i={}){n||=this.font.variation.get();let a=this.getNormalizedCoords(n),{headers:o,sharedPoints:s}=e,c=this.fvar().axes.length,l;r===`gvar`?l=t.map(au):r===`cvar`&&(l=[...t]);for(let e=0;e<o.length;e++){let u=o[e],d=1;for(let e=0;e<c;e++){let t=[0];switch(r){case`gvar`:t=u.peakTuple?u.peakTuple:this.gvar().sharedTuples[u.sharedTupleRecordsIndex];break;case`cvar`:t=u.peakTuple}if(t[e]!==0){if(a[e]===0){d=0;break}if(!u.intermediateStartTuple){if(a[e]<Math.min(0,t[e])||a[e]>Math.max(0,t[e])){d=0;break}d=(d*a[e]+2**-52)/(t[e]+2**-52)}else if(a[e]<u.intermediateStartTuple[e]||a[e]>u.intermediateEndTuple[e]){d=0;break}else d=a[e]<t[e]?d*(a[e]-u.intermediateStartTuple[e]+2**-52)/(t[e]-u.intermediateStartTuple[e]+2**-52):d*(u.intermediateEndTuple[e]-a[e]+2**-52)/(u.intermediateEndTuple[e]-t[e]+2**-52)}}if(d===0)continue;let f=u.privatePoints.length?u.privatePoints:s;if(r===`gvar`&&i.glyph&&i.glyph.isComposite)this.transformComponents(i.glyph,l,n,f,u,d);else if(f.length===0)for(let e=0;e<l.length;e++){let t=l[e];r===`gvar`?l[e]={x:Math.round(t.x+u.deltas[e]*d),y:Math.round(t.y+u.deltasY[e]*d),onCurve:t.onCurve,lastPointOfContour:t.lastPointOfContour}:r===`cvar`&&(l[e]=Math.round(t+u.deltas[e]*d))}else{let e;r===`gvar`?e=l.map(au):r===`cvar`&&(e=l);let n=Array(t.length).fill(!1);for(let i=0;i<f.length;i++){let a=f[i];if(a<t.length){let t=e[a];r===`gvar`?(n[a]=!0,t.x+=u.deltas[i]*d,t.y+=u.deltasY[i]*d):r===`cvar`&&(l[a]=Math.round(t+u.deltas[i]*d))}}if(r===`gvar`){this.interpolatePoints(e,l,n);for(let n=0;n<t.length;n++){let t=e[n].x-l[n].x,r=e[n].y-l[n].y;l[n].x=Math.round(l[n].x+t),l[n].y=Math.round(l[n].y+r)}}}}return l}getTransform(e,t){Number.isInteger(e)&&(e=this.font.glyphs.get(e));let n=e.getBlendPath,r=!!(e.points&&e.points.length),i=e;if(n||r){if(t||=this.font.variation.get(),r){let n=this.gvar()&&this.gvar().glyphVariations[e.index];if(n){let r=e.points,a=this.applyTupleVariationStore(n,r,t,`gvar`,{glyph:e});i=new ss(Object.assign({},e,{points:a,path:yu(a)}))}}else if(n){let n=e.getBlendPath(t);i=new ss(Object.assign({},e,{path:n}))}}return this.font.tables.hvar&&(e._advanceWidth=e._advanceWidth===void 0?e.advanceWidth:e._advanceWidth,e.advanceWidth=i.advanceWidth=Math.round(e._advanceWidth+this.getVariableAdjustment(i.index,`hvar`,`advanceWidth`,t)),e._leftSideBearing=e._leftSideBearing===void 0?e.leftSideBearing:e._leftSideBearing,e.leftSideBearing=i.leftSideBearing=Math.round(e._leftSideBearing+this.getVariableAdjustment(i.index,`hvar`,`lsb`,t))),i}getCvarTransform(e){let t=this.font.tables.cvt,n=this.cvar();return!t||!t.length||!n||!n.headers.length?t:this.applyTupleVariationStore(n,t,e,`cvar`)}getVariableAdjustment(e,t,n,r){r||=this.font.variation.get();let i,a,o=this.font.tables[t];if(!o)throw Error(`trying to get variation adjustment from non-existent table "${o}"`);if(!o.itemVariationStore)throw Error(`trying to get variation adjustment from table "${o}" which does not have an itemVariationStore`);let s=o[n]&&o[n].map.length;if(s){let t=e;t>=s&&(t=s-1),{outerIndex:i,innerIndex:a}=o[n].map[t]}else i=0,a=e;return this.getDelta(o.itemVariationStore,i,a,r)}getDelta(e,t,n,r){if(t>=e.itemVariationSubtables.length)return 0;let i=e.itemVariationSubtables[t];if(n>=i.deltaSets.length)return 0;let a=i.deltaSets[n],o=this.getBlendVector(e,t,r),s=0;for(let e=0;e<i.regionIndexes.length;e++)s+=a[e]*o[e];return s}getBlendVector(e,t,n){n||=this.font.variation.get();let r=e.itemVariationSubtables[t],i=this.getNormalizedCoords(n),a=[];for(let t=0;t<r.regionIndexes.length;t++){let n=1,o=r.regionIndexes[t],s=e.variationRegions[o].regionAxes;for(let e=0;e<s.length;e++){let t=s[e],r;r=t.startCoord>t.peakCoord||t.peakCoord>t.endCoord||t.startCoord<0&&t.endCoord>0&&t.peakCoord!==0||t.peakCoord===0?1:i[e]<t.startCoord||i[e]>t.endCoord?0:i[e]===t.peakCoord?1:i[e]<t.peakCoord?(i[e]-t.startCoord+2**-52)/(t.peakCoord-t.startCoord+2**-52):(t.endCoord-i[e]+2**-52)/(t.endCoord-t.peakCoord+2**-52),n*=r}a[t]=n}return a}avar(){return this.font.tables.avar}cvar(){return this.font.tables.cvar}fvar(){return this.font.tables.fvar}gvar(){return this.font.tables.gvar}hvar(){return this.font.tables.hvar}},Cu=class{constructor(e){this.font=e,this.process=new Su(this.font),this.activateDefaultVariation(),this.getTransform=this.process.getTransform.bind(this.process)}activateDefaultVariation(){let e=this.getDefaultInstanceIndex();e>-1?this.set(e):this.set(this.getDefaultCoordinates())}getDefaultCoordinates(){return this.fvar().axes.reduce((e,t)=>(e[t.tag]=t.defaultValue,e),{})}getDefaultInstanceIndex(){let e=this.getDefaultCoordinates(),t=this.getInstanceIndex(e);return t<0&&(t=this.fvar().instances.findIndex(e=>e.name&&e.name.en===`Regular`)),t}getInstanceIndex(e){return this.fvar().instances.findIndex(t=>Object.keys(e).every(n=>t.coordinates[n]===e[n]))}getInstance(e){return this.fvar().instances&&this.fvar().instances[e]}set(e){let t;if(Number.isInteger(e)){let n=this.getInstance(e);if(!n)throw Error(`Invalid instance index ${e}`);t={...n.coordinates}}else t=e,this.process.normalizeCoordTags(t);t=Object.assign({},this.font.defaultRenderOptions.variation,t),this.font.defaultRenderOptions=Object.assign({},this.font.defaultRenderOptions,{variation:t})}get(){return Object.assign({},this.font.defaultRenderOptions.variation)}avar(){return this.font.tables.avar}cvar(){return this.font.tables.cvar}fvar(){return this.font.tables.fvar}gvar(){return this.font.tables.gvar}hvar(){return this.font.tables.hvar}},wu=1e6,Tu,Eu,ed,td;function nd(e){this.font=e,this.getCommands=function(e){return xu.getPath(e).commands},this._fpgmState=this._prepState=void 0,this._errorState=0}function rd(e){return e}function id(e){return Math.sign(e)*Math.round(Math.abs(e))}function ad(e){return Math.sign(e)*Math.round(Math.abs(e*2))/2}function od(e){return Math.sign(e)*(Math.round(Math.abs(e)+.5)-.5)}function sd(e){return Math.sign(e)*Math.ceil(Math.abs(e))}function cd(e){return Math.sign(e)*Math.floor(Math.abs(e))}var ld=function(e){let t=this.srPeriod,n=this.srPhase,r=this.srThreshold,i=1;return e<0&&(e=-e,i=-1),e+=r-n,e=Math.trunc(e/t)*t,(e+=n)<0?n*i:e*i},ud={x:1,y:0,axis:`x`,distance:function(e,t,n,r){return(n?e.xo:e.x)-(r?t.xo:t.x)},interpolate:function(e,t,n,r){let i,a,o,s,c,l,u;if(!r||r===this){if(i=e.xo-t.xo,a=e.xo-n.xo,c=t.x-t.xo,l=n.x-n.xo,o=Math.abs(i),s=Math.abs(a),(u=o+s)===0){e.x=e.xo+(c+l)/2;return}e.x=e.xo+(c*s+l*o)/u}else i=r.distance(e,t,!0,!0),a=r.distance(e,n,!0,!0),c=r.distance(t,t,!1,!0),l=r.distance(n,n,!1,!0),o=Math.abs(i),s=Math.abs(a),(u=o+s)===0?ud.setRelative(e,e,(c+l)/2,r,!0):ud.setRelative(e,e,(c*s+l*o)/u,r,!0)},normalSlope:-1/0,setRelative:function(e,t,n,r,i){if(!r||r===this){e.x=(i?t.xo:t.x)+n;return}let a=i?t.xo:t.x,o=i?t.yo:t.y,s=a+n*r.x,c=o+n*r.y;e.x=s+(e.y-c)/r.normalSlope},slope:0,touch:function(e){e.xTouched=!0},touched:function(e){return e.xTouched},untouch:function(e){e.xTouched=!1}},dd={x:0,y:1,axis:`y`,distance:function(e,t,n,r){return(n?e.yo:e.y)-(r?t.yo:t.y)},interpolate:function(e,t,n,r){let i,a,o,s,c,l,u;if(!r||r===this){if(i=e.yo-t.yo,a=e.yo-n.yo,c=t.y-t.yo,l=n.y-n.yo,o=Math.abs(i),s=Math.abs(a),(u=o+s)===0){e.y=e.yo+(c+l)/2;return}e.y=e.yo+(c*s+l*o)/u}else i=r.distance(e,t,!0,!0),a=r.distance(e,n,!0,!0),c=r.distance(t,t,!1,!0),l=r.distance(n,n,!1,!0),o=Math.abs(i),s=Math.abs(a),(u=o+s)===0?dd.setRelative(e,e,(c+l)/2,r,!0):dd.setRelative(e,e,(c*s+l*o)/u,r,!0)},normalSlope:0,setRelative:function(e,t,n,r,i){if(!r||r===this){e.y=(i?t.yo:t.y)+n;return}let a=i?t.xo:t.x,o=i?t.yo:t.y,s=a+n*r.x;e.y=o+n*r.y+r.normalSlope*(e.x-s)},slope:1/0,touch:function(e){e.yTouched=!0},touched:function(e){return e.yTouched},untouch:function(e){e.yTouched=!1}};function fd(e,t){this.x=e,this.y=t,this.axis=void 0,this.slope=t/e,this.normalSlope=-e/t,Object.freeze(this)}function pd(e,t){let n=Math.sqrt(e*e+t*t);return e/=n,t/=n,e===1&&t===0?ud:e===0&&t===1?dd:new fd(e,t)}function md(e,t,n,r){this.x=this.xo=Math.round(e*64)/64,this.y=this.yo=Math.round(t*64)/64,this.lastPointOfContour=n,this.onCurve=r,this.prevPointOnContour=void 0,this.nextPointOnContour=void 0,this.xTouched=!1,this.yTouched=!1,Object.preventExtensions(this)}Object.freeze(ud),Object.freeze(dd),fd.prototype.distance=function(e,t,n,r){return this.x*ud.distance(e,t,n,r)+this.y*dd.distance(e,t,n,r)},fd.prototype.interpolate=function(e,t,n,r){let i,a,o,s,c,l,u;o=r.distance(e,t,!0,!0),s=r.distance(e,n,!0,!0),i=r.distance(t,t,!1,!0),a=r.distance(n,n,!1,!0),c=Math.abs(o),l=Math.abs(s),(u=c+l)===0?this.setRelative(e,e,(i+a)/2,r,!0):this.setRelative(e,e,(i*l+a*c)/u,r,!0)},fd.prototype.setRelative=function(e,t,n,r,i){r||=this;let a=i?t.xo:t.x,o=i?t.yo:t.y,s=a+n*r.x,c=o+n*r.y,l=r.normalSlope,u=this.slope,d=e.x,f=e.y;e.x=(u*d-l*s+c-f)/(u-l),e.y=u*(e.x-d)+f},fd.prototype.touch=function(e){e.xTouched=!0,e.yTouched=!0},md.prototype.nextTouched=function(e){let t=this.nextPointOnContour;for(;!e.touched(t)&&t!==this;)t=t.nextPointOnContour;return t},md.prototype.prevTouched=function(e){let t=this.prevPointOnContour;for(;!e.touched(t)&&t!==this;)t=t.prevPointOnContour;return t};var hd=Object.freeze(new md(0,0)),gd={cvCutIn:17/16,deltaBase:9,deltaShift:.125,loop:1,minDis:1,autoFlip:!0};function _d(e,t){switch(this.env=e,this.stack=[],this.prog=t,e){case`glyf`:this.zp0=this.zp1=this.zp2=1,this.rp0=this.rp1=this.rp2=0;case`prep`:this.fv=this.pv=this.dpv=ud,this.round=id}}function vd(e){let t=e.tZone=Array(e.gZone.length);for(let e=0;e<t.length;e++)t[e]=new md(0,0)}function yd(e,t){let n=e.prog,r=e.ip,i=1,a;do if((a=n[++r])===88)i++;else if(a===89)i--;else if(a===64)r+=n[r+1]+1;else if(a===65)r+=2*n[r+1]+1;else if(a>=176&&a<=183)r+=a-176+1;else if(a>=184&&a<=191)r+=(a-184+1)*2;else if(t&&i===1&&a===27)break;while(i>0);e.ip=r}function bd(e,t){t.fv=t.pv=t.dpv=e}function xd(e,t){t.pv=t.dpv=e}function Sd(e,t){t.fv=e}function Cd(e,t){let n=t.stack,r=n.pop(),i=n.pop(),a=t.z2[r],o=t.z1[i],s,c;e?(s=a.y-o.y,c=o.x-a.x):(s=o.x-a.x,c=o.y-a.y),t.pv=t.dpv=pd(s,c)}function wd(e,t){let n=t.stack,r=n.pop(),i=n.pop(),a=t.z2[r],o=t.z1[i],s,c;e?(s=a.y-o.y,c=o.x-a.x):(s=o.x-a.x,c=o.y-a.y),t.fv=pd(s,c)}function Td(e){e.stack.pop()}function Ed(e,t){let n=t.stack.pop(),r=t.z0[n],i=t.fv,a=t.pv,o=a.distance(r,hd);e&&(o=t.round(o)),i.setRelative(r,hd,o,a),i.touch(r),t.rp0=t.rp1=n}function ef(e,t){let n=t.z2,r=n.length-2,i,a,o;for(let t=0;t<r;t++)i=n[t],e.touched(i)||(a=i.prevTouched(e))!==i&&(o=i.nextTouched(e),a===o&&e.setRelative(i,i,e.distance(a,a,!1,!0),e,!0),e.interpolate(i,a,o,e))}function tf(e,t){let n=t.stack,r=e?t.rp1:t.rp2,i=(e?t.z0:t.z1)[r],a=t.fv,o=t.pv,s=t.loop,c=t.z2;for(;s--;){let e=c[n.pop()],t=o.distance(i,i,!1,!0);a.setRelative(e,e,t,o),a.touch(e)}t.loop=1}function nf(e,t){let n=t.stack,r=e?t.rp1:t.rp2,i=(e?t.z0:t.z1)[r],a=t.fv,o=t.pv,s=n.pop(),c=t.z2[t.contours[s]],l=c,u=o.distance(i,i,!1,!0);do l!==i&&a.setRelative(l,l,u,o),l=l.nextPointOnContour;while(l!==c)}function rf(e,t){let n=t.stack,r=e?t.rp1:t.rp2,i=(e?t.z0:t.z1)[r],a=t.fv,o=t.pv,s=n.pop(),c;switch(s){case 0:c=t.tZone;break;case 1:c=t.gZone;break;default:throw Error(`Invalid zone`)}let l,u=o.distance(i,i,!1,!0),d=c.length-2;for(let e=0;e<d;e++)l=c[e],a.setRelative(l,l,u,o)}function af(e,t){let n=t.stack,r=n.pop()/64,i=n.pop(),a=t.z1[i],o=t.z0[t.rp0],s=t.fv,c=t.pv;s.setRelative(a,o,r,c),s.touch(a),t.rp1=t.rp0,t.rp2=i,e&&(t.rp0=i)}function of(e,t){let n=t.stack,r=n.pop(),i=n.pop(),a=t.z0[i],o=t.fv,s=t.pv,c=t.cvt[r],l=s.distance(a,hd);e&&(Math.abs(l-c)<t.cvCutIn&&(l=c),l=t.round(l)),o.setRelative(a,hd,l,s),t.zp0===0&&(a.xo=a.x,a.yo=a.y),o.touch(a),t.rp0=t.rp1=i}function sf(e,t){let n=t.stack,r=n.pop(),i=t.z2[r];n.push(t.dpv.distance(i,hd,e,!1)*64)}function cf(e,t){let n=t.stack,r=n.pop(),i=n.pop(),a=t.z1[r],o=t.z0[i],s=t.dpv.distance(o,a,e,e);t.stack.push(Math.round(s*64))}function lf(e,t){let n=t.stack,r=n.pop(),i=t.fv,a=t.pv,o=t.ppem,s=t.deltaBase+(e-1)*16,c=t.deltaShift,l=t.z0;for(let e=0;e<r;e++){let e=n.pop(),t=n.pop();if(s+((t&240)>>4)!==o)continue;let r=(t&15)-8;r>=0&&r++;let u=l[e];i.setRelative(u,u,r*c,a)}}function uf(e,t){let n=t.stack,r=n.pop();n.push(t.round(r/64)*64)}function df(e,t){let n=t.stack,r=n.pop(),i=t.ppem,a=t.deltaBase+(e-1)*16,o=t.deltaShift;for(let e=0;e<r;e++){let e=n.pop(),r=n.pop();if(a+((r&240)>>4)!==i)continue;let s=(r&15)-8;s>=0&&s++;let c=s*o;t.cvt[e]+=c}}function ff(e,t){let n=t.stack,r=n.pop(),i=n.pop(),a=t.z2[r],o=t.z1[i],s,c;e?(s=a.y-o.y,c=o.x-a.x):(s=o.x-a.x,c=o.y-a.y),t.dpv=pd(s,c)}function pf(e,t){let n=t.stack,r=t.prog,i=t.ip;for(let t=0;t<e;t++)n.push(r[++i]);t.ip=i}function mf(e,t){let n=t.ip,r=t.prog,i=t.stack;for(let t=0;t<e;t++){let e=r[++n]<<8|r[++n];e&32768&&(e=-((e^65535)+1)),i.push(e)}t.ip=n}function J(e,t,n,r,i,a){let o=a.stack,s=e&&o.pop(),c=o.pop(),l=a.rp0,u=a.z0[l],d=a.z1[c],f=a.minDis,p=a.fv,m=a.dpv,h,g,_;h=m.distance(d,u,!0,!0),g=h>=0?1:-1,h=Math.abs(h),e&&(_=a.cvt[s],r&&Math.abs(h-_)<a.cvCutIn&&(h=_)),n&&h<f&&(h=f),r&&(h=a.round(h)),p.setRelative(d,u,g*h,m),p.touch(d),a.rp1=a.rp0,a.rp2=c,t&&(a.rp0=c)}nd.prototype.exec=function(e,t){if(typeof t!=`number`)throw Error(`Point size is not a number!`);if(this._errorState>2)return;let n=this.font,r=this._prepState;if(!r||r.ppem!==t){let e=this._fpgmState;if(!e){_d.prototype=gd,e=this._fpgmState=new _d(`fpgm`,n.tables.fpgm),e.funcs=[],e.font=n,e.instructionCount=0,e.callDepth=0;try{Eu(e)}catch(e){console.log(`Hinting error in FPGM:`+e),this._errorState=3;return}}_d.prototype=e,r=this._prepState=new _d(`prep`,n.tables.prep),r.ppem=t,r.instructionCount=0,r.callDepth=0;let i=n.variation&&n.variation.process.getCvarTransform()||n.tables.cvt;if(i){let e=r.cvt=Array(i.length),a=t/n.unitsPerEm;for(let t=0;t<i.length;t++)e[t]=i[t]*a}else r.cvt=[];try{Eu(r)}catch(e){this._errorState<2&&console.log(`Hinting error in PREP:`+e),this._errorState=2}}if(!(this._errorState>1))try{return ed(e,r)}catch(e){this._errorState<1&&(console.log(`Hinting error:`+e),console.log(`Note: further hinting errors are silenced`)),this._errorState=1}},ed=function(e,t){let n=t.ppem/t.font.unitsPerEm,r=e.components,i,a,o;if(_d.prototype=t,!r)o=new _d(`glyf`,e.instructions),o.instructionCount=0,o.callDepth=0,td(e,o,n,n),a=o.gZone;else{let s=t.font;a=[],i=[];for(let e=0;e<r.length;e++){let t=r[e],c=s.glyphs.get(t.glyphIndex);o=new _d(`glyf`,c.instructions),o.instructionCount=0,o.callDepth=0,td(c,o,n,n);let l=Math.round(t.dx*n),u=Math.round(t.dy*n),d=o.gZone,f=o.contours;for(let e=0;e<d.length;e++){let t=d[e];t.xTouched=t.yTouched=!1,t.xo=t.x+=l,t.yo=t.y+=u}let p=a.length;a.push.apply(a,d);for(let e=0;e<f.length;e++)i.push(f[e]+p)}e.instructions&&!o.inhibitGridFit&&(o=new _d(`glyf`,e.instructions),o.gZone=o.z0=o.z1=o.z2=a,o.contours=i,a.push(new md(0,0),new md(Math.round(e.advanceWidth*n),0)),Eu(o),a.length-=2)}return a},td=function(e,t,n,r){let i=e.points||[],a=i.length,o=t.gZone=t.z0=t.z1=t.z2=[],s=t.contours=[],c,l,u;for(let e=0;e<a;e++)c=i[e],o[e]=new md(c.x*n,c.y*r,c.lastPointOfContour,c.onCurve);for(let e=0;e<a;e++)c=o[e],l||(l=c,s.push(e)),c.lastPointOfContour?(c.nextPointOnContour=l,l.prevPointOnContour=c,l=void 0):(u=o[e+1],c.nextPointOnContour=u,u.prevPointOnContour=c);t.inhibitGridFit||(o.push(new md(0,0),new md(Math.round(e.advanceWidth*n),0)),Eu(t),o.length-=2)},Eu=function(e){let t=e.prog;if(!t)return;let n=t.length,r;for(e.ip=0;e.ip<n;e.ip++){if(++e.instructionCount>wu)throw Error(`Hinting instructions exceeded maximum of `+wu);if(!(r=Tu[t[e.ip]]))throw Error(`unknown instruction: 0x`+Number(t[e.ip]).toString(16));r(e)}},Tu=[bd.bind(void 0,dd),bd.bind(void 0,ud),xd.bind(void 0,dd),xd.bind(void 0,ud),Sd.bind(void 0,dd),Sd.bind(void 0,ud),Cd.bind(void 0,0),Cd.bind(void 0,1),wd.bind(void 0,0),wd.bind(void 0,1),function(e){let t=e.stack,n=t.pop();e.pv=e.dpv=pd(t.pop(),n)},function(e){let t=e.stack,n=t.pop();e.fv=pd(t.pop(),n)},function(e){let t=e.stack,n=e.pv;t.push(n.x*16384),t.push(n.y*16384)},function(e){let t=e.stack,n=e.fv;t.push(n.x*16384),t.push(n.y*16384)},function(e){e.fv=e.pv},function(e){let t=e.stack,n=t.pop(),r=t.pop(),i=t.pop(),a=t.pop(),o=t.pop(),s=e.z0,c=e.z1,l=s[n],u=s[r],d=c[i],f=c[a],p=e.z2[o],m=l.x,h=l.y,g=u.x,_=u.y,v=d.x,y=d.y,b=f.x,x=f.y,S=(m-g)*(y-x)-(h-_)*(v-b),C=m*_-h*g,w=v*x-y*b;p.x=(C*(v-b)-w*(m-g))/S,p.y=(C*(y-x)-w*(h-_))/S},function(e){e.rp0=e.stack.pop()},function(e){e.rp1=e.stack.pop()},function(e){e.rp2=e.stack.pop()},function(e){let t=e.stack.pop();switch(e.zp0=t,t){case 0:e.tZone||vd(e),e.z0=e.tZone;break;case 1:e.z0=e.gZone;break;default:throw Error(`Invalid zone pointer`)}},function(e){let t=e.stack.pop();switch(e.zp1=t,t){case 0:e.tZone||vd(e),e.z1=e.tZone;break;case 1:e.z1=e.gZone;break;default:throw Error(`Invalid zone pointer`)}},function(e){let t=e.stack.pop();switch(e.zp2=t,t){case 0:e.tZone||vd(e),e.z2=e.tZone;break;case 1:e.z2=e.gZone;break;default:throw Error(`Invalid zone pointer`)}},function(e){let t=e.stack.pop();switch(e.zp0=e.zp1=e.zp2=t,t){case 0:e.tZone||vd(e),e.z0=e.z1=e.z2=e.tZone;break;case 1:e.z0=e.z1=e.z2=e.gZone;break;default:throw Error(`Invalid zone pointer`)}},function(e){e.loop=e.stack.pop(),e.loop>1e4&&(e.loop=1e4)},function(e){e.round=id},function(e){e.round=od},function(e){e.minDis=e.stack.pop()/64},function(e){yd(e,!1)},function(e){let t=e.stack.pop();e.ip+=t-1},function(e){e.cvCutIn=e.stack.pop()/64},void 0,void 0,function(e){let t=e.stack;t.push(t[t.length-1])},Td,function(e){e.stack.length=0},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(n),t.push(r)},function(e){let t=e.stack;t.push(t.length)},function(e){let t=e.stack,n=t.pop();t.push(t[t.length-n])},function(e){let t=e.stack,n=t.pop();t.push(t.splice(t.length-n,1)[0])},void 0,void 0,void 0,function(e){let t=e.stack,n=t.pop(),r=t.pop();if(r>1e4&&(r=1e4),++e.callDepth>64)throw Error(`Hinting call depth exceeded maximum of 64`);let i=e.ip,a=e.prog;e.prog=e.funcs[n];for(let t=0;t<r;t++)Eu(e);e.ip=i,e.prog=a,e.callDepth--},function(e){let t=e.stack.pop();if(++e.callDepth>64)throw Error(`Hinting call depth exceeded maximum of 64`);let n=e.ip,r=e.prog;e.prog=e.funcs[t],Eu(e),e.ip=n,e.prog=r,e.callDepth--},function(e){if(e.env!==`fpgm`)throw Error(`FDEF not allowed here`);let t=e.stack,n=e.prog,r=e.ip,i=t.pop(),a=r;for(;n[++r]!==45;);e.ip=r,e.funcs[i]=n.slice(a+1,r)},void 0,Ed.bind(void 0,0),Ed.bind(void 0,1),ef.bind(void 0,dd),ef.bind(void 0,ud),tf.bind(void 0,0),tf.bind(void 0,1),nf.bind(void 0,0),nf.bind(void 0,1),rf.bind(void 0,0),rf.bind(void 0,1),function(e){let t=e.stack,n=e.loop,r=e.fv,i=t.pop()/64,a=e.z2;for(;n--;){let e=a[t.pop()];r.setRelative(e,e,i),r.touch(e)}e.loop=1},function(e){let t=e.stack,n=e.rp1,r=e.rp2,i=e.loop,a=e.z0[n],o=e.z1[r],s=e.fv,c=e.dpv,l=e.z2;for(;i--;){let e=l[t.pop()];s.interpolate(e,a,o,c),s.touch(e)}e.loop=1},af.bind(void 0,0),af.bind(void 0,1),function(e){let t=e.stack,n=e.rp0,r=e.z0[n],i=e.loop,a=e.fv,o=e.pv,s=e.z1;for(;i--;){let e=s[t.pop()];a.setRelative(e,r,0,o),a.touch(e)}e.loop=1},function(e){e.round=ad},of.bind(void 0,0),of.bind(void 0,1),function(e){let t=e.prog,n=e.ip,r=e.stack,i=t[++n];for(let e=0;e<i;e++)r.push(t[++n]);e.ip=n},function(e){let t=e.ip,n=e.prog,r=e.stack,i=n[++t];for(let e=0;e<i;e++){let e=n[++t]<<8|n[++t];e&32768&&(e=-((e^65535)+1)),r.push(e)}e.ip=t},function(e){let t=e.stack,n=e.store;n||=e.store=[];let r=t.pop(),i=t.pop();n[i]=r},function(e){let t=e.stack,n=e.store,r=t.pop(),i=n&&n[r]||0;t.push(i)},function(e){let t=e.stack,n=t.pop(),r=t.pop();e.cvt[r]=n/64},function(e){let t=e.stack,n=t.pop();t.push(e.cvt[n]*64)},sf.bind(void 0,0),sf.bind(void 0,1),void 0,cf.bind(void 0,0),cf.bind(void 0,1),function(e){e.stack.push(e.ppem)},void 0,function(e){e.autoFlip=!0},void 0,void 0,function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(+(r<n))},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(+(r<=n))},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(+(r>n))},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(+(r>=n))},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(+(n===r))},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(n===r?0:1)},function(e){let t=e.stack,n=t.pop();t.push(Math.trunc(n)&1?1:0)},function(e){let t=e.stack,n=t.pop();t.push(Math.trunc(n)&1?0:1)},function(e){e.stack.pop()||yd(e,!0)},function(e){},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(n&&r?1:0)},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(n||r?1:0)},function(e){let t=e.stack,n=t.pop();t.push(+!n)},lf.bind(void 0,1),function(e){e.deltaBase=e.stack.pop()},function(e){e.deltaShift=.5**e.stack.pop()},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(r+n)},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(r-n)},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(r*64/n)},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(r*n/64)},function(e){let t=e.stack,n=t.pop();t.push(Math.abs(n))},function(e){let t=e.stack,n=t.pop();t.push(-n)},function(e){let t=e.stack,n=t.pop();t.push(Math.floor(n/64)*64)},function(e){let t=e.stack,n=t.pop();t.push(Math.ceil(n/64)*64)},uf.bind(void 0,0),uf.bind(void 0,1),uf.bind(void 0,2),uf.bind(void 0,3),void 0,void 0,void 0,void 0,function(e){let t=e.stack,n=t.pop(),r=t.pop();e.cvt[r]=n*e.ppem/e.font.unitsPerEm},lf.bind(void 0,2),lf.bind(void 0,3),df.bind(void 0,1),df.bind(void 0,2),df.bind(void 0,3),function(e){let t=e.stack.pop(),n;switch(e.round=ld,t&192){case 0:n=.5;break;case 64:n=1;break;case 128:n=2;break;default:throw Error(`invalid SROUND value`)}switch(e.srPeriod=n,t&48){case 0:e.srPhase=0;break;case 16:e.srPhase=.25*n;break;case 32:e.srPhase=.5*n;break;case 48:e.srPhase=.75*n;break;default:throw Error(`invalid SROUND value`)}t&=15,e.srThreshold=t===0?0:(t/8-.5)*n},function(e){let t=e.stack.pop(),n;switch(e.round=ld,t&192){case 0:n=Math.sqrt(2)/2;break;case 64:n=Math.sqrt(2);break;case 128:n=2*Math.sqrt(2);break;default:throw Error(`invalid S45ROUND value`)}switch(e.srPeriod=n,t&48){case 0:e.srPhase=0;break;case 16:e.srPhase=.25*n;break;case 32:e.srPhase=.5*n;break;case 48:e.srPhase=.75*n;break;default:throw Error(`invalid S45ROUND value`)}t&=15,e.srThreshold=t===0?0:(t/8-.5)*n},void 0,void 0,function(e){e.round=rd},void 0,function(e){e.round=sd},function(e){e.round=cd},Td,Td,void 0,void 0,void 0,void 0,void 0,function(e){e.stack.pop()},ff.bind(void 0,0),ff.bind(void 0,1),function(e){let t=e.stack,n=t.pop(),r=0;n&1&&(r=35),n&32&&(r|=4096),t.push(r)},void 0,function(e){let t=e.stack,n=t.pop(),r=t.pop(),i=t.pop();t.push(r),t.push(n),t.push(i)},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(Math.max(r,n))},function(e){let t=e.stack,n=t.pop(),r=t.pop();t.push(Math.min(r,n))},function(e){e.stack.pop()},function(e){let t=e.stack.pop(),n=e.stack.pop();switch(t){case 1:e.inhibitGridFit=!!n;return;case 2:e.ignoreCvt=!!n;return;default:throw Error(`invalid INSTCTRL[] selector`)}},void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,void 0,pf.bind(void 0,1),pf.bind(void 0,2),pf.bind(void 0,3),pf.bind(void 0,4),pf.bind(void 0,5),pf.bind(void 0,6),pf.bind(void 0,7),pf.bind(void 0,8),mf.bind(void 0,1),mf.bind(void 0,2),mf.bind(void 0,3),mf.bind(void 0,4),mf.bind(void 0,5),mf.bind(void 0,6),mf.bind(void 0,7),mf.bind(void 0,8),J.bind(void 0,0,0,0,0,0),J.bind(void 0,0,0,0,0,1),J.bind(void 0,0,0,0,0,2),J.bind(void 0,0,0,0,0,3),J.bind(void 0,0,0,0,1,0),J.bind(void 0,0,0,0,1,1),J.bind(void 0,0,0,0,1,2),J.bind(void 0,0,0,0,1,3),J.bind(void 0,0,0,1,0,0),J.bind(void 0,0,0,1,0,1),J.bind(void 0,0,0,1,0,2),J.bind(void 0,0,0,1,0,3),J.bind(void 0,0,0,1,1,0),J.bind(void 0,0,0,1,1,1),J.bind(void 0,0,0,1,1,2),J.bind(void 0,0,0,1,1,3),J.bind(void 0,0,1,0,0,0),J.bind(void 0,0,1,0,0,1),J.bind(void 0,0,1,0,0,2),J.bind(void 0,0,1,0,0,3),J.bind(void 0,0,1,0,1,0),J.bind(void 0,0,1,0,1,1),J.bind(void 0,0,1,0,1,2),J.bind(void 0,0,1,0,1,3),J.bind(void 0,0,1,1,0,0),J.bind(void 0,0,1,1,0,1),J.bind(void 0,0,1,1,0,2),J.bind(void 0,0,1,1,0,3),J.bind(void 0,0,1,1,1,0),J.bind(void 0,0,1,1,1,1),J.bind(void 0,0,1,1,1,2),J.bind(void 0,0,1,1,1,3),J.bind(void 0,1,0,0,0,0),J.bind(void 0,1,0,0,0,1),J.bind(void 0,1,0,0,0,2),J.bind(void 0,1,0,0,0,3),J.bind(void 0,1,0,0,1,0),J.bind(void 0,1,0,0,1,1),J.bind(void 0,1,0,0,1,2),J.bind(void 0,1,0,0,1,3),J.bind(void 0,1,0,1,0,0),J.bind(void 0,1,0,1,0,1),J.bind(void 0,1,0,1,0,2),J.bind(void 0,1,0,1,0,3),J.bind(void 0,1,0,1,1,0),J.bind(void 0,1,0,1,1,1),J.bind(void 0,1,0,1,1,2),J.bind(void 0,1,0,1,1,3),J.bind(void 0,1,1,0,0,0),J.bind(void 0,1,1,0,0,1),J.bind(void 0,1,1,0,0,2),J.bind(void 0,1,1,0,0,3),J.bind(void 0,1,1,0,1,0),J.bind(void 0,1,1,0,1,1),J.bind(void 0,1,1,0,1,2),J.bind(void 0,1,1,0,1,3),J.bind(void 0,1,1,1,0,0),J.bind(void 0,1,1,1,0,1),J.bind(void 0,1,1,1,0,2),J.bind(void 0,1,1,1,0,3),J.bind(void 0,1,1,1,1,0),J.bind(void 0,1,1,1,1,1),J.bind(void 0,1,1,1,1,2),J.bind(void 0,1,1,1,1,3)];var hf=nd;function gf(e){this.char=e,this.state={},this.activeState=null}function _f(e,t,n){this.contextName=n,this.startIndex=e,this.endOffset=t}function vf(e,t,n){this.contextName=e,this.openRange=null,this.ranges=[],this.checkStart=t,this.checkEnd=n}function yf(e,t){this.context=e,this.index=t,this.length=e.length,this.current=e[t],this.backtrack=e.slice(0,t),this.lookahead=e.slice(t+1)}function bf(e){this.eventId=e,this.subscribers=[]}function xf(e){let t=[`start`,`end`,`next`,`newToken`,`contextStart`,`contextEnd`,`insertToken`,`removeToken`,`removeRange`,`replaceToken`,`replaceRange`,`composeRUD`,`updateContextsRanges`];for(let e=0;e<t.length;e++){let n=t[e];Object.defineProperty(this.events,n,{value:new bf(n)})}if(e)for(let n=0;n<t.length;n++){let r=t[n],i=e[r];typeof i==`function`&&this.events[r].subscribe(i)}let n=[`insertToken`,`removeToken`,`removeRange`,`replaceToken`,`replaceRange`,`composeRUD`];for(let e=0;e<n.length;e++){let t=n[e];this.events[t].subscribe(this.updateContextsRanges)}}function Sf(e){this.tokens=[],this.registeredContexts={},this.contextCheckers=[],this.events={},this.registeredModifiers=[],xf.call(this,e)}gf.prototype.setState=function(e,t){return this.state[e]=t,this.activeState={key:e,value:this.state[e]},this.activeState},gf.prototype.getState=function(e){return this.state[e]||null},Sf.prototype.inboundIndex=function(e){return e>=0&&e<this.tokens.length},Sf.prototype.composeRUD=function(e){let t=e.map(e=>this[e[0]].apply(this,e.slice(1).concat(!0))),n=e=>typeof e==`object`&&Object.prototype.hasOwnProperty.call(e,`FAIL`);if(t.every(n))return{FAIL:`composeRUD: one or more operations hasn't completed successfully`,report:t.filter(n)};this.dispatch(`composeRUD`,[t.filter(e=>!n(e))])},Sf.prototype.replaceRange=function(e,t,n,r){t=t===null?this.tokens.length:t;let i=n.every(e=>e instanceof gf);if(!isNaN(e)&&this.inboundIndex(e)&&i){let i=this.tokens.splice.apply(this.tokens,[e,t].concat(n));return r||this.dispatch(`replaceToken`,[e,t,n]),[i,n]}return{FAIL:`replaceRange: invalid tokens or startIndex.`}},Sf.prototype.replaceToken=function(e,t,n){if(!isNaN(e)&&this.inboundIndex(e)&&t instanceof gf){let r=this.tokens.splice(e,1,t);return n||this.dispatch(`replaceToken`,[e,t]),[r[0],t]}return{FAIL:`replaceToken: invalid token or index.`}},Sf.prototype.removeRange=function(e,t,n){t=isNaN(t)?this.tokens.length:t;let r=this.tokens.splice(e,t);return n||this.dispatch(`removeRange`,[r,e,t]),r},Sf.prototype.removeToken=function(e,t){if(!isNaN(e)&&this.inboundIndex(e)){let n=this.tokens.splice(e,1);return t||this.dispatch(`removeToken`,[n,e]),n}return{FAIL:`removeToken: invalid token index.`}},Sf.prototype.insertToken=function(e,t,n){return e.every(e=>e instanceof gf)?(this.tokens.splice.apply(this.tokens,[t,0].concat(e)),n||this.dispatch(`insertToken`,[e,t]),e):{FAIL:`insertToken: invalid token(s).`}},Sf.prototype.registerModifier=function(e,t,n){this.events.newToken.subscribe(function(r,i){let a=[r,i],o=t===null||t.apply(this,a)===!0,s=[r,i];if(o){let t=n.apply(this,s);r.setState(e,t)}}),this.registeredModifiers.push(e)},bf.prototype.subscribe=function(e){return typeof e==`function`?this.subscribers.push(e)-1:{FAIL:`invalid '${this.eventId}' event handler`}},bf.prototype.unsubscribe=function(e){this.subscribers.splice(e,1)},yf.prototype.setCurrentIndex=function(e){this.index=e,this.current=this.context[e],this.backtrack=this.context.slice(0,e),this.lookahead=this.context.slice(e+1)},yf.prototype.get=function(e){switch(!0){case e===0:return this.current;case e<0&&Math.abs(e)<=this.backtrack.length:return this.backtrack.slice(e)[0];case e>0&&e<=this.lookahead.length:return this.lookahead[e-1];default:return null}},Sf.prototype.rangeToText=function(e){if(e instanceof _f)return this.getRangeTokens(e).map(e=>e.char).join(``)},Sf.prototype.getText=function(){return this.tokens.map(e=>e.char).join(``)},Sf.prototype.getContext=function(e){return this.registeredContexts[e]||null},Sf.prototype.on=function(e,t){let n=this.events[e];return n?n.subscribe(t):null},Sf.prototype.dispatch=function(e,t){let n=this.events[e];if(n instanceof bf)for(let e=0;e<n.subscribers.length;e++)n.subscribers[e].apply(this,t||[])},Sf.prototype.registerContextChecker=function(e,t,n){if(this.getContext(e))return{FAIL:`context name '${e}' is already registered.`};if(typeof t!=`function`)return{FAIL:`missing context start check.`};if(typeof n!=`function`)return{FAIL:`missing context end check.`};let r=new vf(e,t,n);return this.registeredContexts[e]=r,this.contextCheckers.push(r),r},Sf.prototype.getRangeTokens=function(e){let t=e.startIndex+e.endOffset;return[].concat(this.tokens.slice(e.startIndex,t))},Sf.prototype.getContextRanges=function(e){let t=this.getContext(e);return t?t.ranges:{FAIL:`context checker '${e}' is not registered.`}},Sf.prototype.resetContextsRanges=function(){let e=this.registeredContexts;for(let t in e)if(Object.prototype.hasOwnProperty.call(e,t)){let n=e[t];n.ranges=[]}},Sf.prototype.updateContextsRanges=function(){this.resetContextsRanges();let e=this.tokens.map(e=>e.char);for(let t=0;t<e.length;t++){let n=new yf(e,t);this.runContextCheck(n)}this.dispatch(`updateContextsRanges`,[this.registeredContexts])},Sf.prototype.setEndOffset=function(e,t){let n=new _f(this.getContext(t).openRange.startIndex,e,t),r=this.getContext(t).ranges;return n.rangeId=`${t}.${r.length}`,r.push(n),this.getContext(t).openRange=null,n},Sf.prototype.runContextCheck=function(e){let t=e.index;for(let n=0;n<this.contextCheckers.length;n++){let r=this.contextCheckers[n],i=r.contextName,a=this.getContext(i).openRange;if(!a&&r.checkStart(e)&&(a=new _f(t,null,i),this.getContext(i).openRange=a,this.dispatch(`contextStart`,[i,t])),a&&r.checkEnd(e)){let e=t-a.startIndex+1,n=this.setEndOffset(e,i);this.dispatch(`contextEnd`,[i,n])}}},Sf.prototype.tokenize=function(e){this.tokens=[],this.resetContextsRanges();let t=Array.from(e);this.dispatch(`start`);for(let e=0;e<t.length;e++){let n=t[e],r=new yf(t,e);this.dispatch(`next`,[r]),this.runContextCheck(r);let i=new gf(n);this.tokens.push(i),this.dispatch(`newToken`,[i,r])}return this.dispatch(`end`,[this.tokens]),this.tokens};var Cf=Sf;function wf(e){return/[\u0600-\u065F\u066A-\u06D2\u06FA-\u06FF]/.test(e)}function Tf(e){return/[\u0630\u0690\u0621\u0631\u0661\u0671\u0622\u0632\u0672\u0692\u06C2\u0623\u0673\u0693\u06C3\u0624\u0694\u06C4\u0625\u0675\u0695\u06C5\u06E5\u0676\u0696\u06C6\u0627\u0677\u0697\u06C7\u0648\u0688\u0698\u06C8\u0689\u0699\u06C9\u068A\u06CA\u066B\u068B\u06CB\u068C\u068D\u06CD\u06FD\u068E\u06EE\u06FE\u062F\u068F\u06CF\u06EF]/.test(e)}function Ef(e){return/[\u0600-\u0605\u060C-\u060E\u0610-\u061B\u061E\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/.test(e)}function ep(e){return/[\u0E00-\u0E7F]/.test(e)}function tp(e){return/[A-z]/.test(e)}function np(e){return/\s/.test(e)}function rp(e){this.font=e,this.features={}}function ip(e){this.id=e.id,this.tag=e.tag,this.substitution=e.substitution}function ap(e,t){if(!e)return-1;switch(t.format){case 1:return t.glyphs.indexOf(e);case 2:{let n=t.ranges;for(let t=0;t<n.length;t++){let r=n[t];if(e>=r.start&&e<=r.end){let t=e-r.start;return r.index+t}}}}return-1}function op(e,t){return ap(e,t.coverage)===-1?null:e+t.deltaGlyphId}function sp(e,t){let n=ap(e,t.coverage);return n===-1?null:t.substitute[n]}function cp(e,t){let n=[];for(let r=0;r<e.length;r++){let i=e[r],a=t.current;a=Array.isArray(a)?a[0]:a;let o=ap(a,i);o!==-1&&n.push(o)}return n.length===e.length?n:-1}function lp(e,t){let n=t.inputCoverage.length+t.lookaheadCoverage.length+t.backtrackCoverage.length;if(e.context.length<n)return[];let r=cp(t.inputCoverage,e);if(r===-1)return[];let i=t.inputCoverage.length-1;if(e.lookahead.length<t.lookaheadCoverage.length)return[];let a=e.lookahead.slice(i);for(;a.length&&Ef(a[0].char);)a.shift();let o=new yf(a,0),s=cp(t.lookaheadCoverage,o),c=[].concat(e.backtrack);for(c.reverse();c.length&&Ef(c[0].char);)c.shift();if(c.length<t.backtrackCoverage.length)return[];let l=new yf(c,0),u=cp(t.backtrackCoverage,l),d=r.length===t.inputCoverage.length&&s.length===t.lookaheadCoverage.length&&u.length===t.backtrackCoverage.length,f=[];if(d)for(let n=0;n<t.lookupRecords.length;n++){let r=t.lookupRecords[n],i=r.lookupListIndex,a=this.getLookupByIndex(i);for(let t=0;t<a.subtables.length;t++){let n=a.subtables[t],i,o=this.getSubstitutionType(a,n);if(o===`71`?(o=this.getSubstitutionType(n,n.extension),i=this.getLookupMethod(n,n.extension),n=n.extension):i=this.getLookupMethod(a,n),o===`12`){let t=e.get(r.sequenceIndex),n=i(t);n&&f.push(n)}else if(o===`21`){let t=e.get(r.sequenceIndex),n=i(t);n&&f.push(n)}else throw Error(`Substitution type ${o} is not supported in chaining substitution`)}}return f}function up(e,t,n){return t?e.font.substitution.getGlyphClass(t,n):0}function dp(e,t,n){if(e.length<t.length)return!1;for(let r=0;r<t.length;r++)if(n(e[r])!==t[r])return!1;return!0}function fp(e,t,n){return!(!dp(e.lookahead,t.input,n.input)||t.backtrack&&t.backtrack.length&&!dp([].concat(e.backtrack).reverse(),t.backtrack,n.backtrack)||t.lookahead&&t.lookahead.length&&!dp(e.lookahead.slice(t.input.length),t.lookahead,n.lookahead))}function pp(e,t){let n=[].concat(e);for(let e=0;e<t.length;e++){let{sequenceIndex:r,lookupListIndex:i}=t[e],a=this.getLookupByIndex(i);for(let e=0;e<a.subtables.length;e++){let t=a.subtables[e],i=this.getSubstitutionType(a,t),o;if(i===`71`?(i=this.getSubstitutionType(t,t.extension),o=this.getLookupMethod(t,t.extension),t=t.extension):o=this.getLookupMethod(a,t),i!==`11`&&i!==`12`&&i!==`21`)throw Error(`Substitution type ${i} is not supported in context substitution`);let s=n[r];if(typeof s!=`number`)break;let c=o(s);if(c!=null){n[r]=c;break}}}return n}function mp(e,t){let n=e.current,r=ap(n,t.coverage);if(r===-1)return[];let i=t.chainRuleSets[r];if(!i)return[];let a=e=>e,o={input:a,backtrack:a,lookahead:a};for(let t=0;t<i.length;t++){let r=i[t];if(!fp(e,r,o))continue;let a=[n].concat(r.input);return pp.call(this,a,r.lookupRecords)}return[]}function hp(e,t){let n=e.current;if(ap(n,t.coverage)===-1)return[];let r=t.chainClassSet[up(this,t.inputClassDef,n)];if(!r)return[];let i={input:e=>up(this,t.inputClassDef,e),backtrack:e=>up(this,t.backtrackClassDef,e),lookahead:e=>up(this,t.lookaheadClassDef,e)};for(let t=0;t<r.length;t++){let a=r[t];if(!fp(e,a,i))continue;let o=[n].concat(e.lookahead.slice(0,a.input.length));return pp.call(this,o,a.lookupRecords)}return[]}function gp(e,t){let n=ap(e.current,t.coverage);if(n===-1)return null;let r,i=t.ligatureSets[n];for(let t=0;t<i.length;t++){r=i[t];for(let t=0;t<r.components.length&&e.lookahead[t]===r.components[t];t++)if(t===r.components.length-1)return r}return null}function _p(e,t){let n=e.current;if(ap(n,t.coverage)===-1)return null;for(let r of t.ruleSets)for(let t of r){let r=!0;for(let n=0;n<t.input.length;n++)if(e.lookahead[n]!==t.input[n]){r=!1;break}if(r){let e=[];e.push(n);for(let n=0;n<t.input.length;n++)e.push(t.input[n]);let r=(e,t)=>{let{lookupListIndex:n,sequenceIndex:r}=t,{subtables:i}=this.getLookupByIndex(n);for(let t of i)ap(e[r],t.coverage)!==-1&&(e[r]=t.deltaGlyphId)};for(let n=0;n<t.lookupRecords.length;n++)r(e,t.lookupRecords[n]);return e}}return null}function vp(e,t){let n=e.current;if(ap(n,t.coverage)===-1)return[];let r=t.classSets[up(this,t.classDef,n)];if(!r)return[];let i={input:e=>up(this,t.classDef,e)};for(let t=0;t<r.length;t++){let a=r[t];if(!fp(e,{input:a.classes},i))continue;let o=[n].concat(e.lookahead.slice(0,a.classes.length));return pp.call(this,o,a.lookupRecords)}return[]}function yp(e,t){if(e.context.length<t.coverages.length)return[];for(let n=0;n<t.coverages.length;n++){let r=e.get(n);if(r=Array.isArray(r)?r[0]:r,ap(r,t.coverages[n])===-1)return[]}let n=[];for(let r=0;r<t.lookupRecords.length;r++){let i=t.lookupRecords[r],a=i.lookupListIndex,o=this.getLookupByIndex(a);for(let t=0;t<o.subtables.length;t++){let r=o.subtables[t],a,s=this.getSubstitutionType(o,r);if(s===`71`?(s=this.getSubstitutionType(r,r.extension),a=this.getLookupMethod(r,r.extension),r=r.extension):a=this.getLookupMethod(o,r),s===`12`){let t=e.get(i.sequenceIndex),r=a(t);r&&n.push(r)}else if(s===`21`){let t=e.get(i.sequenceIndex),r=a(t);r&&n.push(r)}}}return n}function bp(e,t){let n=ap(e,t.coverage);return n===-1?null:t.sequences[n]}rp.prototype.getDefaultScriptFeaturesIndexes=function(){let e=this.font.tables.gsub.scripts;for(let t=0;t<e.length;t++){let n=e[t];if(n.tag===`DFLT`)return n.script.defaultLangSys.featureIndexes}return[]},rp.prototype.getScriptFeaturesIndexes=function(e){if(!this.font.tables.gsub)return[];if(!e)return this.getDefaultScriptFeaturesIndexes();let t=this.font.tables.gsub.scripts;for(let n=0;n<t.length;n++){let r=t[n];if(r.tag===e&&r.script.defaultLangSys)return r.script.defaultLangSys.featureIndexes;{let t=r.langSysRecords;if(t)for(let n=0;n<t.length;n++){let r=t[n];if(r.tag===e)return r.langSys.featureIndexes}}}return this.getDefaultScriptFeaturesIndexes()},rp.prototype.mapTagsToFeatures=function(e,t){let n={};for(let t=0;t<e.length;t++){let r=e[t].tag;n[r]=e[t].feature}this.features[t].tags=n},rp.prototype.getScriptFeatures=function(e){let t=this.features[e];if(Object.prototype.hasOwnProperty.call(this.features,e))return t;let n=this.getScriptFeaturesIndexes(e);if(!n)return null;let r=this.font.tables.gsub;return t=n.map(e=>r.features[e]),this.features[e]=t,this.mapTagsToFeatures(t,e),t},rp.prototype.getSubstitutionType=function(e,t){return e.lookupType.toString()+t.substFormat.toString()},rp.prototype.getLookupMethod=function(e,t){let n=this.getSubstitutionType(e,t);switch(n){case`11`:return e=>op.apply(this,[e,t]);case`12`:return e=>sp.apply(this,[e,t]);case`61`:return e=>mp.apply(this,[e,t]);case`62`:return e=>hp.apply(this,[e,t]);case`63`:return e=>lp.apply(this,[e,t]);case`41`:return e=>gp.apply(this,[e,t]);case`21`:return e=>bp.apply(this,[e,t]);case`51`:return e=>_p.apply(this,[e,t]);case`52`:return e=>vp.apply(this,[e,t]);case`53`:return e=>yp.apply(this,[e,t]);default:throw Error(`substitutionType : ${n} lookupType: ${e.lookupType} - substFormat: ${t.substFormat} is not yet supported`)}},rp.prototype.lookupFeature=function(e){let t=e.contextParams,n=t.index,r=this.getFeature({tag:e.tag,script:e.script});if(!r)return Error(`font '${(this.font.names.unicode||this.font.names.windows||this.font.names.macintosh).fullName.en}' doesn't support feature '${e.tag}' for script '${e.script}'.`);let i=this.getFeatureLookups(r),a=[].concat(t.context);for(let r=0;r<i.length;r++){let o=i[r],s=this.getLookupSubtables(o);for(let r=0;r<s.length;r++){let i=s[r],c=this.getSubstitutionType(o,i),l,u;switch(c===`71`?(c=this.getSubstitutionType(i,i.extension),l=this.getLookupMethod(i,i.extension),i=i.extension):l=this.getLookupMethod(o,i),c){case`11`:(u=l(t.current))&&a.splice(n,1,new ip({id:11,tag:e.tag,substitution:u}));break;case`12`:(u=l(t.current))&&a.splice(n,1,new ip({id:12,tag:e.tag,substitution:u}));break;case`63`:u=l(t),Array.isArray(u)&&u.length&&a.splice(n,1,new ip({id:63,tag:e.tag,substitution:u}));break;case`41`:(u=l(t))&&a.splice(n,1,new ip({id:41,tag:e.tag,substitution:u}));break;case`21`:(u=l(t.current))&&a.splice(n,1,new ip({id:21,tag:e.tag,substitution:u}));break;case`51`:case`52`:case`53`:case`61`:case`62`:u=l(t),Array.isArray(u)&&u.length&&a.splice(n,1,new ip({id:parseInt(c),tag:e.tag,substitution:u}))}t=new yf(a,n),(!Array.isArray(u)||u.length)&&(u=null)}}return a.length?a:null},rp.prototype.supports=function(e){if(!e.script)return!1;this.getScriptFeatures(e.script);let t=Object.prototype.hasOwnProperty.call(this.features,e.script);if(!e.tag)return t;let n=this.features[e.script].some(t=>t.tag===e.tag);return t&&n},rp.prototype.getLookupSubtables=function(e){return e.subtables||null},rp.prototype.getLookupByIndex=function(e){return this.font.tables.gsub.lookups[e]||null},rp.prototype.getFeatureLookups=function(e){return e.lookupListIndexes.map(this.getLookupByIndex.bind(this))},rp.prototype.getFeature=function(e){if(!this.font)return{FAIL:`No font was found`};Object.prototype.hasOwnProperty.call(this.features,e.script)||this.getScriptFeatures(e.script);let t=this.features[e.script];return t?t.tags[e.tag]?this.features[e.script].tags[e.tag]:null:{FAIL:`No feature for script ${e.script}`}};var xp=rp,Sp={startCheck:function(e){let t=e.current,n=e.get(-1);return n===null&&wf(t)||!wf(n)&&wf(t)},endCheck:function(e){let t=e.get(1);return t===null||!wf(t)}},Cp={startCheck:function(e){let t=e.current,n=e.get(-1);return(wf(t)||Ef(t))&&!wf(n)},endCheck:function(e){let t=e.get(1);switch(!0){case t===null:return!0;case!wf(t)&&!Ef(t):{let n=np(t);if(!n||n&&!e.lookahead.some(e=>wf(e)||Ef(e)))return!0;break}default:return!1}}};function wp(e,t,n){for(let r=0;r<e.substitution.length;r++){let i=e.substitution[r],a=t[n+r];Array.isArray(i)?i.length?a.setState(e.tag,i[0]):a.setState(`deleted`,!0):a.setState(e.tag,i)}}var Tp={11:function(e,t,n){t[n].setState(e.tag,e.substitution)},12:function(e,t,n){t[n].setState(e.tag,e.substitution)},63:wp,41:function(e,t,n){let r=t[n];r.setState(e.tag,e.substitution.ligGlyph);let i=e.substitution.components.length;for(let e=0;e<i;e++)(r=t[n+e+1]).setState(`deleted`,!0)},51:wp,52:wp,53:wp,61:wp,62:wp},Ep=function(e,t,n){e instanceof ip&&Tp[e.id]&&Tp[e.id](e,t,n)};function em(e){let t=[].concat(e.backtrack);for(let e=t.length-1;e>=0;e--){let n=t[e],r=Tf(n),i=Ef(n);if(!r&&!i)return!0;if(r)return!1}return!1}function tm(e){if(Tf(e.current))return!1;for(let t=0;t<e.lookahead.length;t++)if(!Ef(e.lookahead[t]))return!0;return!1}var nm=function(e){let t=`arab`,n=this.featuresTags[t],r=this.tokenizer.getRangeTokens(e);if(r.length===1)return;let i=new yf(r.map(e=>e.getState(`glyphIndex`)),0),a=new yf(r.map(e=>e.char),0);for(let e=0;e<r.length;e++){if(Ef(r[e].char))continue;i.setCurrentIndex(e),a.setCurrentIndex(e);let o=0,s;switch(em(a)&&(o|=1),tm(a)&&(o|=2),o){case 1:s=`fina`;break;case 2:s=`init`;break;case 3:s=`medi`}if(n.indexOf(s)===-1)continue;let c=this.query.lookupFeature({tag:s,script:t,contextParams:i});if(c instanceof Error)console.info(c.message);else for(let e=0;e<c.length;e++){let t=c[e];t instanceof ip&&(Ep(t,r,e),i.context[e]=t.substitution)}}};function rm(e,t){return new yf(e.map(e=>e.activeState.value),t||0)}var im=function(e){let t=this.tokenizer.getRangeTokens(e),n=rm(t);for(let e=0;e<n.context.length;e++){n.setCurrentIndex(e);let r=this.query.lookupFeature({tag:`rlig`,script:`arab`,contextParams:n});if(r.length){for(let n=0;n<r.length;n++)Ep(r[n],t,e);n=rm(t)}}},am={startCheck:function(e){return e.index===0&&e.context.length>1},endCheck:function(e){return e.index===e.context.length-1}};function om(e,t){return new yf(e.map(e=>e.activeState.value),t||0)}var sm=function(e){let t=`delf`,n=`ccmp`,r=this.tokenizer.getRangeTokens(e),i=om(r);for(let e=0;e<i.context.length;e++){if(!this.query.getFeature({tag:n,script:t,contextParams:i}))continue;i.setCurrentIndex(e);let a=this.query.lookupFeature({tag:n,script:t,contextParams:i});if(a.length){for(let t=0;t<a.length;t++)Ep(a[t],r,e);i=om(r)}}},cm={startCheck:function(e){let t=e.current,n=e.get(-1);return n===null&&tp(t)||!tp(n)&&tp(t)},endCheck:function(e){let t=e.get(1);return t===null||!tp(t)}};function lm(e,t){return new yf(e.map(e=>e.activeState.value),t||0)}var um=function(e){let t=this.tokenizer.getRangeTokens(e),n=lm(t);for(let e=0;e<n.context.length;e++){n.setCurrentIndex(e);let r=this.query.lookupFeature({tag:`liga`,script:`latn`,contextParams:n});if(r.length){for(let n=0;n<r.length;n++)Ep(r[n],t,e);n=lm(t)}}},dm={startCheck:function(e){let t=e.current,n=e.get(-1);return n===null&&ep(t)||!ep(n)&&ep(t)},endCheck:function(e){let t=e.get(1);return t===null||!ep(t)}};function fm(e,t){return new yf(e.map(e=>e.activeState.value),t||0)}var pm=function(e){let t=this.tokenizer.getRangeTokens(e),n=fm(t,0);for(let e=0;e<n.context.length;e++){n.setCurrentIndex(e);let r=this.query.lookupFeature({tag:`ccmp`,script:`thai`,contextParams:n});if(r.length){for(let n=0;n<r.length;n++)Ep(r[n],t,e);n=fm(t,e)}}};function mm(e,t){return new yf(e.map(e=>e.activeState.value),t||0)}var hm=function(e){let t=this.tokenizer.getRangeTokens(e),n=mm(t,0);for(let e=0;e<n.context.length;e++){n.setCurrentIndex(e);let r=this.query.lookupFeature({tag:`liga`,script:`thai`,contextParams:n});if(r.length){for(let n=0;n<r.length;n++)Ep(r[n],t,e);n=mm(t,e)}}};function gm(e,t){return new yf(e.map(e=>e.activeState.value),t||0)}var _m=function(e){let t=this.tokenizer.getRangeTokens(e),n=gm(t,0);for(let e=0;e<n.context.length;e++){n.setCurrentIndex(e);let r=this.query.lookupFeature({tag:`rlig`,script:`thai`,contextParams:n});if(r.length){for(let n=0;n<r.length;n++)Ep(r[n],t,e);n=gm(t,e)}}};function vm(e){if(e===null)return!1;let t=e.codePointAt(0);return t>=6155&&t<=6157||t>=65024&&t<=65039||t>=917760&&t<=917999}var ym={startCheck:function(e){let t=e.current,n=e.get(1);return n===null&&vm(t)||vm(n)},endCheck:function(e){let t=e.get(1);return t===null||!vm(t)}},bm=function(e){let t=this.query.font,n=this.tokenizer.getRangeTokens(e);if(n[1].setState(`deleted`,!0),t.tables.cmap&&t.tables.cmap.varSelectorList){let e=n[0].char.codePointAt(0),r=n[1].char.codePointAt(0),i=t.tables.cmap.varSelectorList[r];if(i!==void 0&&i.nonDefaultUVS){let r=i.nonDefaultUVS.uvsMappings;if(r[e]){let i=r[e].glyphID;t.glyphs.glyphs[i]!==void 0&&n[0].setState(`glyphIndex`,i)}}}};function xm(e){this.baseDir=e||`ltr`,this.tokenizer=new Cf,this.featuresTags={}}function Sm(e){let t=this.contextChecks[`${e}Check`];return this.tokenizer.registerContextChecker(e,t.startCheck,t.endCheck)}function Cm(){return Sm.call(this,`ccmpReplacement`),Sm.call(this,`latinWord`),Sm.call(this,`arabicWord`),Sm.call(this,`arabicSentence`),Sm.call(this,`thaiWord`),Sm.call(this,`unicodeVariationSequence`),this.tokenizer.tokenize(this.text)}function wm(){let e=this.tokenizer.getContextRanges(`arabicSentence`);for(let t=0;t<e.length;t++){let n=e[t],r=this.tokenizer.getRangeTokens(n);this.tokenizer.replaceRange(n.startIndex,n.endOffset,r.reverse())}}function Tm(){if(this.tokenizer.registeredModifiers.indexOf(`glyphIndex`)===-1)throw Error(`glyphIndex modifier is required to apply arabic presentation features.`)}function Em(){if(!Object.prototype.hasOwnProperty.call(this.featuresTags,`arab`))return;Tm.call(this);let e=this.tokenizer.getContextRanges(`arabicWord`);for(let t=0;t<e.length;t++){let n=e[t];nm.call(this,n)}}function eh(){Tm.call(this);let e=this.tokenizer.getContextRanges(`ccmpReplacement`);for(let t=0;t<e.length;t++){let n=e[t];sm.call(this,n)}}function th(){if(!this.hasFeatureEnabled(`arab`,`rlig`))return;Tm.call(this);let e=this.tokenizer.getContextRanges(`arabicWord`);for(let t=0;t<e.length;t++){let n=e[t];im.call(this,n)}}function nh(){if(!this.hasFeatureEnabled(`latn`,`liga`))return;Tm.call(this);let e=this.tokenizer.getContextRanges(`latinWord`);for(let t=0;t<e.length;t++){let n=e[t];um.call(this,n)}}function rh(){let e=this.tokenizer.getContextRanges(`unicodeVariationSequence`);for(let t=0;t<e.length;t++){let n=e[t];bm.call(this,n)}}function ih(){Tm.call(this);let e=this.tokenizer.getContextRanges(`thaiWord`);for(let t=0;t<e.length;t++){let n=e[t];this.hasFeatureEnabled(`thai`,`liga`)&&hm.call(this,n),this.hasFeatureEnabled(`thai`,`rlig`)&&_m.call(this,n),this.hasFeatureEnabled(`thai`,`ccmp`)&&pm.call(this,n)}}xm.prototype.setText=function(e){this.text=e},xm.prototype.contextChecks={ccmpReplacementCheck:am,latinWordCheck:cm,arabicWordCheck:Sp,arabicSentenceCheck:Cp,thaiWordCheck:dm,unicodeVariationSequenceCheck:ym},xm.prototype.registerFeatures=function(e,t){let n=t.filter(t=>this.query.supports({script:e,tag:t}));Object.prototype.hasOwnProperty.call(this.featuresTags,e)?this.featuresTags[e]=this.featuresTags[e].concat(n):this.featuresTags[e]=n},xm.prototype.applyFeatures=function(e,t){if(!e)throw Error(`No valid font was provided to apply features`);this.query||=new xp(e);for(let e=0;e<t.length;e++){let n=t[e];this.query.supports({script:n.script})&&this.registerFeatures(n.script,n.tags)}},xm.prototype.registerModifier=function(e,t,n){this.tokenizer.registerModifier(e,t,n)},xm.prototype.checkContextReady=function(e){return!!this.tokenizer.getContext(e)},xm.prototype.applyFeaturesToContexts=function(){this.checkContextReady(`ccmpReplacement`)&&eh.call(this),this.checkContextReady(`arabicWord`)&&(Em.call(this),th.call(this)),this.checkContextReady(`latinWord`)&&nh.call(this),this.checkContextReady(`arabicSentence`)&&wm.call(this),this.checkContextReady(`thaiWord`)&&ih.call(this),this.checkContextReady(`unicodeVariationSequence`)&&rh.call(this)},xm.prototype.hasFeatureEnabled=function(e,t){return(this.featuresTags[e]||[]).indexOf(t)!==-1},xm.prototype.processText=function(e){this.text&&this.text===e||(this.setText(e),Cm.call(this),this.applyFeaturesToContexts())},xm.prototype.getBidiText=function(e){return this.processText(e),this.tokenizer.getText()},xm.prototype.getTextGlyphs=function(e){this.processText(e);let t=[];for(let e=0;e<this.tokenizer.tokens.length;e++){let n=this.tokenizer.tokens[e];if(n.state.deleted)continue;let r=n.activeState.value;t.push(Array.isArray(r)?r[0]:r)}return t};var ah=xm;function oh(e){return{fontFamily:{en:e.familyName||` `},fontSubfamily:{en:e.styleName||` `},fullName:{en:e.fullName||e.familyName+` `+e.styleName},postScriptName:{en:e.postScriptName||(e.familyName+e.styleName).replace(/\s/g,``)},designer:{en:e.designer||` `},designerURL:{en:e.designerURL||` `},manufacturer:{en:e.manufacturer||` `},manufacturerURL:{en:e.manufacturerURL||` `},license:{en:e.license||` `},licenseURL:{en:e.licenseURL||` `},version:{en:e.version||`Version 0.1`},description:{en:e.description||` `},copyright:{en:e.copyright||` `},trademark:{en:e.trademark||` `}}}function sh(e){if(e||={},e.tables=e.tables||{},!e.empty){if(!e.familyName)throw Error(`When creating a new Font object, familyName is required.`);if(!e.styleName)throw Error(`When creating a new Font object, styleName is required.`);if(!e.unitsPerEm)throw Error(`When creating a new Font object, unitsPerEm is required.`);if(!e.ascender)throw Error(`When creating a new Font object, ascender is required.`);if(e.descender>0)throw Error(`When creating a new Font object, negative descender value is required.`);this.names={},this.names.unicode=oh(e),this.names.macintosh=oh(e),this.names.windows=oh(e),this.unitsPerEm=e.unitsPerEm||1e3,this.ascender=e.ascender,this.descender=e.descender,this.createdTimestamp=e.createdTimestamp,this.italicAngle=e.italicAngle||0,this.weightClass=e.weightClass||0;let t=0;e.fsSelection?t=e.fsSelection:(this.italicAngle<0?t|=this.fsSelectionValues.ITALIC:this.italicAngle>0&&(t|=this.fsSelectionValues.OBLIQUE),this.weightClass>=600&&(t|=this.fsSelectionValues.BOLD),t===0&&(t=this.fsSelectionValues.REGULAR)),e.panose&&Array.isArray(e.panose)||(e.panose=[0,0,0,0,0,0,0,0,0]),this.tables=Object.assign(e.tables,{os2:Object.assign({usWeightClass:e.weightClass||this.usWeightClasses.MEDIUM,usWidthClass:e.widthClass||this.usWidthClasses.MEDIUM,bFamilyType:e.panose[0]||0,bSerifStyle:e.panose[1]||0,bWeight:e.panose[2]||0,bProportion:e.panose[3]||0,bContrast:e.panose[4]||0,bStrokeVariation:e.panose[5]||0,bArmStyle:e.panose[6]||0,bLetterform:e.panose[7]||0,bMidline:e.panose[8]||0,bXHeight:e.panose[9]||0,fsSelection:t},e.tables.os2)})}this.supported=!0,this.glyphs=new us.GlyphSet(this,e.glyphs||[]),this.encoding=new xo(this),this.position=new tu(this),this.substitution=new lu(this),this.tables=this.tables||{},this.tables=new Proxy(this.tables,{set:(e,t,n)=>(e[t]=n,e.fvar&&(e.gvar||e.cff2)&&!this.variation&&(this.variation=new Cu(this)),!0)}),this.palettes=new uu(this),this.layers=new du(this),this.svgImages=new fu(this),this._push=null,this._hmtxTableData={},Object.defineProperty(this,"hinting",{get:function(){return this._hinting?this._hinting:this.outlinesFormat===`truetype`?this._hinting=new hf(this):null}})}sh.prototype.hasChar=function(e){return this.encoding.charToGlyphIndex(e)>0},sh.prototype.charToGlyphIndex=function(e){return this.encoding.charToGlyphIndex(e)},sh.prototype.charToGlyph=function(e){let t=this.charToGlyphIndex(e),n=this.glyphs.get(t);return n||=this.glyphs.get(0)},sh.prototype.updateFeatures=function(e){return this.defaultRenderOptions.features.map(t=>t.script===`latn`?{script:`latn`,tags:t.tags.filter(t=>e[t])}:t)},sh.prototype.stringToGlyphIndexes=function(e,t){let n=new ah;n.registerModifier(`glyphIndex`,null,e=>this.charToGlyphIndex(e.char));let r=t?this.updateFeatures(t.features):this.defaultRenderOptions.features;return n.applyFeatures(this,r),n.getTextGlyphs(e)},sh.prototype.stringToGlyphs=function(e,t){let n=this.stringToGlyphIndexes(e,t),r=n.length,i=Array(r),a=this.glyphs.get(0);for(let e=0;e<r;e+=1)i[e]=this.glyphs.get(n[e])||a;return i},sh.prototype.nameToGlyphIndex=function(e){return this.glyphNames.nameToGlyphIndex(e)},sh.prototype.nameToGlyph=function(e){let t=this.nameToGlyphIndex(e),n=this.glyphs.get(t);return n||=this.glyphs.get(0)},sh.prototype.glyphIndexToName=function(e){return this.glyphNames.glyphIndexToName?this.glyphNames.glyphIndexToName(e):``},sh.prototype.getKerningValue=function(e,t){e=e.index||e,t=t.index||t;let n=this.position.defaultKerningTables;return n?this.position.getKerningValue(n,e,t):this.kerningPairs[e+`,`+t]||0},sh.prototype.defaultRenderOptions={kerning:!0,features:[{script:`arab`,tags:[`init`,`medi`,`fina`,`rlig`]},{script:`latn`,tags:[`liga`,`rlig`]},{script:`thai`,tags:[`liga`,`rlig`,`ccmp`]}],hinting:!1,usePalette:0,drawLayers:!0,drawSVG:!0},sh.prototype.forEachGlyph=function(e,t,n,r,i,a){t=t===void 0?0:t,n=n===void 0?0:n,r=r===void 0?72:r,i=Object.assign({},this.defaultRenderOptions,i);let o=1/this.unitsPerEm*r,s=this.stringToGlyphs(e,i),c;if(i.kerning){let e=i.script||this.position.getDefaultScriptName();c=this.position.getKerningTables(e,i.language)}for(let e=0;e<s.length;e+=1){let l=s[e];if(a.call(this,l,t,n,r,i),l.advanceWidth&&(t+=l.advanceWidth*o),i.kerning&&e<s.length-1){let n=c?this.position.getKerningValue(c,l.index,s[e+1].index):this.getKerningValue(l,s[e+1]);t+=n*o}i.letterSpacing?t+=i.letterSpacing*r:i.tracking&&(t+=i.tracking/1e3*r)}return t},sh.prototype.getPath=function(e,t,n,r,i){i=Object.assign({},this.defaultRenderOptions,i);let a=new pi;if(a._layers=[],tc(this,a,r),a.stroke){let e=1/(a.unitsPerEm||1e3)*r;a.strokeWidth*=e}return this.forEachGlyph(e,t,n,r,i,(e,t,n,r)=>{let o=e.getPath(t,n,r,i,this);if(i.drawSVG||i.drawLayers){let e=o._layers;if(e&&e.length){for(let t=0;t<e.length;t++){let n=e[t];a._layers.push(n)}return}}a.extend(o)}),a},sh.prototype.getPaths=function(e,t,n,r,i){i=Object.assign({},this.defaultRenderOptions,i);let a=[];return this.forEachGlyph(e,t,n,r,i,function(e,t,n,r){let o=e.getPath(t,n,r,i,this);a.push(o)}),a},sh.prototype.getAdvanceWidth=function(e,t,n){return n=Object.assign({},this.defaultRenderOptions,n),this.forEachGlyph(e,0,0,t,n,function(){})},sh.prototype.draw=function(e,t,n,r,i,a){this.getPath(t,n,r,i,a).draw(e)},sh.prototype.drawPoints=function(e,t,n,r,i,a){a=Object.assign({},this.defaultRenderOptions,a),this.forEachGlyph(t,n,r,i,a,function(t,n,r,i){t.drawPoints(e,n,r,i,a,this)})},sh.prototype.drawMetrics=function(e,t,n,r,i,a){a=Object.assign({},this.defaultRenderOptions,a),this.forEachGlyph(t,n,r,i,a,function(t,n,r,i){t.drawMetrics(e,n,r,i)})},sh.prototype.getEnglishName=function(e){let t=(this.names.unicode||this.names.macintosh||this.names.windows)[e];if(t)return t.en},sh.prototype.validate=function(){let e=[],t=this;function n(t,n){t||(console.warn(`[opentype.js] ${n}`),e.push(n))}function r(e){let r=t.getEnglishName(e);n(r&&r.trim().length>0,`No English `+e+` specified.`)}if(r(`fontFamily`),r(`weightName`),r(`manufacturer`),r(`copyright`),r(`version`),n(this.unitsPerEm>0,`No unitsPerEm specified.`),this.tables.colr){let e=this.tables.colr.baseGlyphRecords,t=-1;for(let r=0;r<e.length;r++){let i=e[r].glyphID;if(n(t<e[r].glyphID,`baseGlyphs must be sorted by GlyphID in ascending order, but glyphID ${i} comes after ${t}`),t>e[r].glyphID)break;t=i}}return e},sh.prototype.toTables=function(){return xl.fontToTable(this)},sh.prototype.toBuffer=function(){return console.warn(`Font.toBuffer is deprecated. Use Font.toArrayBuffer instead.`),this.toArrayBuffer()},sh.prototype.toArrayBuffer=function(){let e=this.toTables().encode(),t=new ArrayBuffer(e.length),n=new Uint8Array(t);for(let t=0;t<e.length;t++)n[t]=e[t];return t},sh.prototype.download=function(){console.error(`DEPRECATED: platform-specific actions are to be implemented on user-side`)},sh.prototype.fsSelectionValues={ITALIC:1,UNDERSCORE:2,NEGATIVE:4,OUTLINED:8,STRIKEOUT:16,BOLD:32,REGULAR:64,USER_TYPO_METRICS:128,WWS:256,OBLIQUE:512},sh.prototype.macStyleValues={BOLD:1,ITALIC:2,UNDERLINE:4,OUTLINED:8,SHADOW:16,CONDENSED:32,EXTENDED:64},sh.prototype.usWidthClasses={ULTRA_CONDENSED:1,EXTRA_CONDENSED:2,CONDENSED:3,SEMI_CONDENSED:4,MEDIUM:5,SEMI_EXPANDED:6,EXPANDED:7,EXTRA_EXPANDED:8,ULTRA_EXPANDED:9},sh.prototype.usWeightClasses={THIN:100,EXTRA_LIGHT:200,LIGHT:300,NORMAL:400,MEDIUM:500,SEMI_BOLD:600,BOLD:700,EXTRA_BOLD:800,BLACK:900};var ch=sh,lh={make:function(){console.warn(`Writing of hvar tables is not yet supported.`)},parse:function(e,t){let n=new q.Parser(e,t),r=n.parseUShort(),i=n.parseUShort();return r!==1&&console.warn(`Unsupported hvar table version ${r}.${i}`),{version:[r,i],itemVariationStore:n.parsePointer32(function(){return this.parseItemVariationStore()}),advanceWidth:n.parsePointer32(function(){return this.parseDeltaSetIndexMap()}),lsb:n.parsePointer32(function(){return this.parseDeltaSetIndexMap()}),rsb:n.parsePointer32(function(){return this.parseDeltaSetIndexMap()})}}},uh=function(){return{coverage:this.parsePointer(K.coverage),attachPoints:this.parseList(K.pointer(K.uShortList))}},dh=function(){var e=this.parseUShort();if(U.argument(e===1||e===2||e===3,`Unsupported CaretValue table version.`),e===1)return{coordinate:this.parseShort()};if(e===2)return{pointindex:this.parseShort()};if(e===3)return{coordinate:this.parseShort()}},fh=function(){return this.parseList(K.pointer(dh))},ph=function(){return{coverage:this.parsePointer(K.coverage),ligGlyphs:this.parseList(K.pointer(fh))}},mh=function(){return this.parseUShort(),this.parseList(K.pointer(K.coverage))},hh={parse:function(e,t){t||=0;let n=new K(e,t),r=n.parseVersion(1);U.argument(r===1||r===1.2||r===1.3,`Unsupported GDEF table version.`);var i={version:r,classDef:n.parsePointer(K.classDef),attachList:n.parsePointer(uh),ligCaretList:n.parsePointer(ph),markAttachClassDef:n.parsePointer(K.classDef)};return r>=1.2&&(i.markGlyphSets=n.parsePointer(mh)),i}},gh=Array(10);gh[1]=function(){let e=this.offset+this.relativeOffset,t=this.parseUShort();if(t===1)return{posFormat:1,coverage:this.parsePointer(K.coverage),value:this.parseValueRecord()};if(t===2)return{posFormat:2,coverage:this.parsePointer(K.coverage),values:this.parseValueRecordList()};U.assert(!1,`0x`+e.toString(16)+`: GPOS lookup type 1 format must be 1 or 2.`)},gh[2]=function(){let e=this.offset+this.relativeOffset,t=this.parseUShort();U.assert(t===1||t===2,`0x`+e.toString(16)+`: GPOS lookup type 2 format must be 1 or 2.`);let n=this.parsePointer(K.coverage),r=this.parseUShort(),i=this.parseUShort();if(t===1)return{posFormat:t,coverage:n,valueFormat1:r,valueFormat2:i,pairSets:this.parseList(K.pointer(K.list(function(){return{secondGlyph:this.parseUShort(),value1:this.parseValueRecord(r),value2:this.parseValueRecord(i)}})))};if(t===2){let e=this.parsePointer(K.classDef),a=this.parsePointer(K.classDef),o=this.parseUShort(),s=this.parseUShort();return{posFormat:t,coverage:n,valueFormat1:r,valueFormat2:i,classDef1:e,classDef2:a,class1Count:o,class2Count:s,classRecords:this.parseList(o,K.list(s,function(){return{value1:this.parseValueRecord(r),value2:this.parseValueRecord(i)}}))}}},gh[3]=function(){return{error:`GPOS Lookup 3 not supported`}},gh[4]=function(){return{error:`GPOS Lookup 4 not supported`}},gh[5]=function(){return{error:`GPOS Lookup 5 not supported`}},gh[6]=function(){return{error:`GPOS Lookup 6 not supported`}},gh[7]=function(){return{error:`GPOS Lookup 7 not supported`}},gh[8]=function(){return{error:`GPOS Lookup 8 not supported`}},gh[9]=function(){let e=this.parseUShort();U.argument(e===1,`GPOS Extension Positioning subtable format must be 1`);let t=this.parseUShort();U.argument(t>=1&&t<=8,`GPOS Extension Positioning lookup type `+t+` is invalid`);let n=new K(this.data,this.offset+this.parseULong());return{extensionLookupType:t,extension:gh[t].call(n)}};function _h(e){for(let t=0;t<e.length;t++){let n=e[t];if(n.lookupType!==9||n.subtables.length===0)continue;let r=n.subtables[0].extensionLookupType;for(let e=0;e<n.subtables.length;e++)U.argument(n.subtables[e].extensionLookupType===r,`GPOS Extension Positioning subtables of one lookup must have the same lookup type`),n.subtables[e]=n.subtables[e].extension;n.lookupType=r}return e}var vh=Array(10),yh={parse:function(e,t){t||=0;let n=new K(e,t),r=n.parseVersion(1);return U.argument(r===1||r===1.1,`Unsupported GPOS table version `+r),r===1?{version:r,scripts:n.parseScriptList(),features:n.parseFeatureList(),lookups:_h(n.parseLookupList(gh))}:{version:r,scripts:n.parseScriptList(),features:n.parseFeatureList(),lookups:_h(n.parseLookupList(gh)),variations:n.parseFeatureVariationsList()}},make:function(e){return new G.Table(`GPOS`,[{name:`version`,type:`ULONG`,value:65536},{name:`scripts`,type:`TABLE`,value:new G.ScriptList(e.scripts)},{name:`features`,type:`TABLE`,value:new G.FeatureList(e.features)},{name:`lookups`,type:`TABLE`,value:new G.LookupList(e.lookups,vh)}])}},bh={parse:function(e,t){let n=new q.Parser(e,t),r=n.parseUShort();if(r===0)return function(e){let t={};e.skip(`uShort`);let n=e.parseUShort();U.argument(n===0,`Unsupported kern sub-table version.`),e.skip(`uShort`,2);let r=e.parseUShort();e.skip(`uShort`,3);for(let n=0;n<r;n+=1){let n=e.parseUShort(),r=e.parseUShort(),i=e.parseShort();t[n+`,`+r]=i}return t}(n);if(r===1)return function(e){let t={};e.skip(`uShort`),e.parseULong()>1&&console.warn(`Only the first kern subtable is supported.`),e.skip(`uLong`);let n=e.parseUShort()&255;if(e.skip(`uShort`),n===0){let n=e.parseUShort();e.skip(`uShort`,3);for(let r=0;r<n;r+=1){let n=e.parseUShort(),r=e.parseUShort(),i=e.parseShort();t[n+`,`+r]=i}}return t}(n);throw Error(`Unsupported kern table version (`+r+`).`)}},xh={parse:function(e,t,n,r){let i=new q.Parser(e,t),a=r?i.parseUShort:i.parseULong,o=[];for(let e=0;e<n+1;e+=1){let e=a.call(i);r&&(e*=2),o.push(e)}return o}};function Sh(e,t){let n=[],r=12;for(let i=0;i<t;i+=1){let t=q.getTag(e,r),i=q.getULong(e,r+4),a=q.getULong(e,r+8),o=q.getULong(e,r+12);n.push({tag:t,checksum:i,offset:a,length:o,compression:!1}),r+=16}return n}function Ch(e,t,n=0x8000000){let r=[],i=0,a=44;for(let o=0;o<t;o+=1){let t=q.getTag(e,a),o=q.getULong(e,a+4),s=q.getULong(e,a+8),c=q.getULong(e,a+12),l;if(o+s>e.byteLength)throw Error(`WOFF table `+t+` extends past the end of the file`);if(s>c)throw Error(`WOFF table `+t+` has a compressed length larger than its original length`);if(s<c&&c>s*1032)throw Error(`WOFF table `+t+` declares a decompressed length its compressed data cannot produce`);if(s<c){if((i+=c)>n)throw Error(`WOFF tables decompress to more than `+n+` bytes (see the maxDecompressedSize option)`);l=`WOFF`}else l=!1;r.push({tag:t,offset:o,compression:l,compressedLength:s,length:c}),a+=20}return r}function wh(e,t){if(t.compression===`WOFF`){let n=new Uint8Array(e.buffer,t.offset+2,t.compressedLength-2),r=new Uint8Array(t.length);if(ii(n,r),r.byteLength!==t.length)throw Error(`Decompression error: `+t.tag+` decompressed length doesn't match recorded length`);return{data:new DataView(r.buffer,0),offset:0}}return{data:e,offset:t.offset}}function Th(e,t={}){let n,r,i=new ch({empty:!0});e.constructor!==ArrayBuffer&&(e=new Uint8Array(e).buffer);let a=new DataView(e,0),o,s=[],c=q.getTag(a,0),l,u,d,f,p,m,h,g,_,v,y,b,x,S,C,w,T,E;if(c===`\0\0\0`||c===`true`||c===`typ1`)i.outlinesFormat=`truetype`,o=q.getUShort(a,4),s=Sh(a,o);else if(c===`OTTO`)i.outlinesFormat=`cff`,o=q.getUShort(a,4),s=Sh(a,o);else if(c===`wOFF`){let e=q.getTag(a,4);if(e===`\0\0\0`)i.outlinesFormat=`truetype`;else if(e===`OTTO`)i.outlinesFormat=`cff`;else throw Error(`Unsupported OpenType flavor `+c);o=q.getUShort(a,12),s=Ch(a,o,t.maxDecompressedSize)}else if(c===`wOF2`)throw Error(`WOFF2 require an external decompressor library, see examples at: https://github.com/opentypejs/opentype.js/issues/183#issuecomment-1147228025`);else throw Error(`Unsupported OpenType signature `+c);for(let e=0;e<o;e+=1){let t=s[e],o;switch(t.tag){case`avar`:h=t;break;case`cmap`:o=wh(a,t),i.tables.cmap=po.parse(o.data,o.offset),i.encoding=new So(i.tables.cmap);break;case`cvt `:o=wh(a,t),E=new q.Parser(o.data,o.offset),i.tables.cvt=E.parseShortList(t.length/2);break;case`fvar`:d=t;break;case`STAT`:f=t;break;case`gvar`:p=t;break;case`cvar`:m=t;break;case`fpgm`:o=wh(a,t),E=new q.Parser(o.data,o.offset),i.tables.fpgm=E.parseByteList(t.length);break;case`head`:o=wh(a,t),i.tables.head=uc.parse(o.data,o.offset),i.unitsPerEm=i.tables.head.unitsPerEm,n=i.tables.head.indexToLocFormat;break;case`hhea`:o=wh(a,t),i.tables.hhea=dc.parse(o.data,o.offset),i.ascender=i.tables.hhea.ascender,i.descender=i.tables.hhea.descender,i.numberOfHMetrics=i.tables.hhea.numberOfHMetrics;break;case`HVAR`:x=t;break;case`hmtx`:b=t;break;case`ltag`:o=wh(a,t),r=pc.parse(o.data,o.offset);break;case`COLR`:o=wh(a,t),i.tables.colr=Cc.parse(o.data,o.offset);break;case`CPAL`:o=wh(a,t),i.tables.cpal=as.parse(o.data,o.offset);break;case`maxp`:o=wh(a,t),i.tables.maxp=mc.parse(o.data,o.offset),i.numGlyphs=i.tables.maxp.numGlyphs;break;case`name`:w=t;break;case`OS/2`:o=wh(a,t),i.tables.os2=gc.parse(o.data,o.offset);break;case`post`:o=wh(a,t),i.tables.post=_c.parse(o.data,o.offset),i.glyphNames=new wo(i.tables.post);break;case`prep`:o=wh(a,t),E=new q.Parser(o.data,o.offset),i.tables.prep=E.parseByteList(t.length);break;case`glyf`:g=t;break;case`loca`:C=t;break;case`CFF `:l=t;break;case`CFF2`:u=t;break;case`kern`:S=t;break;case`GDEF`:_=t;break;case`GPOS`:v=t;break;case`GSUB`:y=t;break;case`meta`:T=t;break;case`gasp`:try{o=wh(a,t),i.tables.gasp=ml.parse(o.data,o.offset)}catch(e){console.warn(`Failed to parse gasp table, skipping.`),console.warn(e)}break;case`SVG `:o=wh(a,t),i.tables.svg=hl.parse(o.data,o.offset)}}let D=wh(a,w);if(i.tables.name=uo.parse(D.data,D.offset,r),i.names=i.tables.name,g&&C){let e=n===0,r=wh(a,C),o=xh.parse(r.data,r.offset,i.numGlyphs,e),s=wh(a,g);i.glyphs=xu.parse(s.data,s.offset,o,i,t)}else if(l){let e=wh(a,l);lc.parse(e.data,e.offset,i,t)}else if(u){let e=wh(a,u);lc.parse(e.data,e.offset,i,t)}else throw Error(`Font doesn't contain TrueType, CFF or CFF2 outlines.`);let O=wh(a,b);if(fc.parse(i,O.data,O.offset,i.numberOfHMetrics,i.numGlyphs,i.glyphs,t),t.lowMemory?function(e){e._IndexToUnicodeMap={};let t=e.tables.cmap.glyphIndexMap,n=Object.keys(t);for(let r=0;r<n.length;r+=1){let i=n[r],a=t[i];e._IndexToUnicodeMap[a]===void 0?e._IndexToUnicodeMap[a]={unicodes:[parseInt(i)]}:e._IndexToUnicodeMap[a].unicodes.push(parseInt(i))}}(i):function(e){let t,n=e.tables.cmap.glyphIndexMap,r=Object.keys(n);for(let i=0;i<r.length;i+=1){let a=r[i],o=n[a];(t=e.glyphs.get(o)).addUnicode(parseInt(a))}for(let n=0;n<e.glyphs.length;n+=1)t=e.glyphs.get(n),e.cffEncoding?t.name=e.cffEncoding.charset[n]:e.glyphNames.names&&(t.name=e.glyphNames.glyphIndexToName(n))}(i),S){let e=wh(a,S);i.kerningPairs=bh.parse(e.data,e.offset)}else i.kerningPairs={};if(_){let e=wh(a,_);i.tables.gdef=hh.parse(e.data,e.offset)}if(v){let e=wh(a,v);i.tables.gpos=yh.parse(e.data,e.offset),i.position.init()}if(y){let e=wh(a,y);i.tables.gsub=xc.parse(e.data,e.offset)}if(d){let e=wh(a,d);i.tables.fvar=tl.parse(e.data,e.offset,i.names)}if(f){let e=wh(a,f);i.tables.stat=cl.parse(e.data,e.offset,i.tables.fvar)}if(p){d||console.warn(`This font provides a gvar table, but no fvar table, which is required for variable fonts.`),g||console.warn(`This font provides a gvar table, but no glyf table. Glyph variation only works with TrueType outlines.`);let e=wh(a,p);i.tables.gvar=pl.parse(e.data,e.offset,i.tables.fvar,i.glyphs)}if(m){d||console.warn(`This font provides a cvar table, but no fvar table, which is required for variable fonts.`),i.tables.cvt||console.warn(`This font provides a cvar table, but no cvt table which could be made variable.`),g||console.warn(`This font provides a gvar table, but no glyf table. Glyph variation only works with TrueType outlines.`);let e=wh(a,m);i.tables.cvar=fl.parse(e.data,e.offset,i.tables.fvar,i.tables.cvt||[])}if(h){d||console.warn(`This font provides an avar table, but no fvar table, which is required for variable fonts.`);let e=wh(a,h);i.tables.avar=dl.parse(e.data,e.offset,i.tables.fvar)}if(x){d||console.warn(`This font provides an HVAR table, but no fvar table, which is required for variable fonts.`),b||console.warn(`This font provides an HVAR table, but no hmtx table to vary.`);let e=wh(a,x);i.tables.hvar=lh.parse(e.data,e.offset,i.tables.fvar)}if(T){let e=wh(a,T);i.tables.meta=Sc.parse(e.data,e.offset),i.metas=i.tables.meta}return i.palettes=new uu(i),i}var Eh={poppins:`Düz kalın`,anton:`Dar kalın`,comicrelief:`El yazısı`,cardo:`Klasik`,anonymous:`Eş aralıklı`},eg=new Map;function tg(e,t,n){for(let r=1;r<=t;r++)e.push(n(r/t))}function ng(e,t,n,r=0){let i=eg.get(t)||eg.values().next().value;if(!i)throw Error(`Yazı tipi yüklenmedi`);let a=String(e).split(`
`),o=[];if(a.forEach((e,t)=>{let a=0,s=n/i.unitsPerEm*1.4,c=[];for(let t of i.stringToGlyphs(e)){let e=[],n=t.getPath(0,0,i.unitsPerEm).commands,o=[0,0],l=e=>[a+e[0]*s,-e[1]*s],u=()=>{if(e.length>2){let t=e[0],n=e.at(-1);Math.hypot(t[0]-n[0],t[1]-n[1])<1e-6&&e.pop(),e.length>2&&c.push(e)}e=[]};for(let t of n)if(t.type===`M`)u(),o=[t.x,t.y],e.push(l(o));else if(t.type===`L`)o=[t.x,t.y],e.push(l(o));else if(t.type===`Q`){let n=o,r=[t.x1,t.y1],i=[t.x,t.y];tg(e,7,e=>l([0,1].map(t=>(1-e)**2*n[t]+2*e*(1-e)*r[t]+e*e*i[t]))),o=i}else if(t.type===`C`){let n=o,r=[t.x1,t.y1],i=[t.x2,t.y2],a=[t.x,t.y];tg(e,7,e=>l([0,1].map(t=>(1-e)**3*n[t]+3*e*(1-e)**2*r[t]+3*e*e*(1-e)*i[t]+e**3*a[t]))),o=a}else u();u(),a+=(t.advanceWidth||i.unitsPerEm/2)*s+r}let l=a-r;for(let e of c)o.push(e.map(e=>[e[0]-l/2,e[1]-t*n*1.45]))}),!o.length)throw Error(`Yazı boş`);return o.reduce((e,t)=>e+rg(t),0)<0?o.map(e=>e.reverse()):o}var rg=e=>e.reduce((t,n,r)=>{let i=e[(r+1)%e.length];return t+n[0]*i[1]-i[0]*n[1]},0)/2,ig=e({F:()=>yg,U:()=>vg,alt:()=>sg,cevre:()=>Tg,cok:()=>dg,daire:()=>fg,dik:()=>pg,don:()=>bg,fark2:()=>hg,havsa:()=>Eg,kalpN:()=>t_,kb:()=>ag,kutuYd:()=>ug,rev:()=>_g,sil:()=>og,tas:()=>xg,topla2:()=>mg,uz:()=>cg,yanal:()=>gg,yatX:()=>Cg,yatY:()=>Sg,yd:()=>lg,yildizN:()=>e_,zincir:()=>wg}),ag=(e,t,n,r,i=0,a=0,o=0)=>e.cop(e.cop(e.M.cube([t,n,r],!0)).translate([i,a,o+r/2])),og=(e,t,n,r=0,i=0,a=0,o=t)=>e.cop(En(e,t,n,o).translate([r,i,a])),sg=(e,t,n,r=0,i=0,a=0)=>e.cop(e.cop(e.M.cylinder(n,t/Math.sqrt(3),t/Math.sqrt(3),6)).translate([r,i,a])),cg=(e,t,n,r=0,i=0,a=0)=>e.cop(e.cop(e.M.extrude(t,n)).translate([r,i,a])),lg=(e,t,n,r)=>Tn(e,t,n,r),ug=(e,t,n,r,i,a=0,o=0,s=0)=>cg(e,lg(e,t,n,r),i,a,o,s),dg=(e,t)=>e.cop(new e.C([rg(t)<0?[...t].reverse():t])),fg=(e,t,n=0,r=0,i)=>e.cop(e.cop(e.C.circle(t,i||wn(t))).translate([n,r])),pg=(e,t,n,r,i)=>e.cop(e.cop(e.C.square([r,i])).translate([t,n])),mg=(e,t)=>e.cop(e.C.union(t)),hg=(e,t,n)=>e.cop(t.subtract(Array.isArray(n)?mg(e,n):n)),gg=(e,t,n)=>e.cop(e.cop(e.M.extrude(t,n,0,0,1,!0)).rotate([90,0,0])),_g=(e,t,n)=>e.cop(e.M.revolve([t],wn(Math.max(...t.map(e=>e[0]))),n)),vg=(e,t)=>e.cop(e.M.union(t)),yg=(e,t,n)=>e.cop(t.subtract(Array.isArray(n)?vg(e,n):n)),bg=(e,t,n,r,i)=>e.cop(t.rotate([n,r,i])),xg=(e,t,n,r,i)=>e.cop(t.translate([n,r,i])),Sg=(e,t,n,r,i,a)=>xg(e,bg(e,e.cop(e.M.cylinder(n,t,t,wn(t),!0)),90,0,0),r,i,a),Cg=(e,t,n,r,i,a)=>xg(e,bg(e,e.cop(e.M.cylinder(n,t,t,wn(t),!0)),0,90,0),r,i,a),wg=(e,t,n,r=20)=>{let i=e.cop(e.M.sphere(n,r)),a=t.map(t=>xg(e,i,...t));return vg(e,a.slice(1).map((t,n)=>e.cop(e.M.hull([a[n],t]))))},Tg=(e,t,n,r=0)=>Array.from({length:e},(i,a)=>{let o=r+a/e*Cn;return n(t*Math.cos(o),t*Math.sin(o),o,a)}),Eg=(e,t,n,r,i,a)=>vg(e,[og(e,t/2+.25,n+2,r,i,a-1),og(e,t/2+.2,t*.55,r,i,a+n-t*.55+.01,t*1.05+.2)]),e_=(e,t,n)=>Array.from({length:e*2},(r,i)=>{let a=Math.PI/2+i*Math.PI/e,o=i%2?n:t;return[o*Math.cos(a),o*Math.sin(a)]}),t_=e=>Array.from({length:72},(e,t)=>{let n=t/72*Cn;return[16*Math.sin(n)**3,13*Math.cos(n)-5*Math.cos(2*n)-2*Math.cos(3*n)-Math.cos(4*n)]}).map(([t,n])=>[-t*e/32,(n+2.5)*e/32]),{kb:n_,sil:r_,uz:i_,cok:a_,daire:o_,dik:s_,fark2:c_,topla2:l_,yanal:u_,rev:d_,U:f_,F:p_}=ig,m_=`Temel`,h_=`Delikler`,g_={sec:Object.keys(ir)},__={sec:Object.entries(Eh)},v_=e=>Object.entries(e).forEach(([e,t])=>typeof t==`number`&&[`x`,`y`,`z`,`d`,`t`,`h`,`et`].includes(e)&&V(t,`Ölçü`)),y_={yazi:{ad:`Yazı`,grup:m_,ara:`metin harf isim text`,boy:[0,0,`z`],esnek:!0,alan:{metin:H(`Metin`,`Örs`,{metin:!0}),tip:H(`Yazı tipi`,`poppins`,__),h:H(`Harf boyu`,14),z:H(`Kalınlık`,4),ara:H(`Harf aralığı`,0)},yap:(e,t)=>{v_(t);let n=e.yazi(t.metin,t.tip,t.h,t.ara),r=n.bounds();return i_(e,n,t.z,0,-(r.min[1]+r.max[1])/2)}},piramit:{ad:`Piramit`,grup:m_,boy:[`x`,`y`,`z`],esnek:!0,alan:{x:H(`En`,30),y:H(`Boy`,30),z:H(`Yükseklik`,25),n:H(`Taban kenarı`,4,{tam:!0})},yap:(e,t)=>{v_(t);let n=Math.round(t.n);if(n<3||n>40)throw Error(`Taban kenarı 3 ile 40 arasında olmalı`);let r=Math.PI/n-Math.PI/2,i=Array.from({length:n},(e,t)=>[Math.cos(r+t/n*Cn),Math.sin(r+t/n*Cn)]),a=e=>Math.max(...i.map(t=>t[e]))-Math.min(...i.map(t=>t[e]));return e.M.hull([...i.map(e=>[e[0]/a(0)*t.x,e[1]/a(1)*t.y,0]),[0,0,t.z]])}},yarimkure:{ad:`Yarım küre`,grup:m_,ara:`kubbe`,boy:[`d`,`d`,0],esnek:!0,alan:{d:H(`Çap`,30)},yap:(e,t)=>(v_(t),e.cop(e.M.sphere(t.d/2,wn(t.d/2))).trimByPlane([0,0,1],0))},yarimsilindir:{ad:`Yarım silindir`,grup:m_,ara:`kemer çatı`,boy:[`d`,`y`,0],esnek:!0,alan:{d:H(`Çap`,30),y:H(`Uzunluk`,30)},yap:(e,t)=>(v_(t),u_(e,e.cop(o_(e,t.d/2).intersect(s_(e,-t.d,0,2*t.d,t.d))),t.y))},kapsul:{ad:`Kapsül`,grup:m_,boy:[`d`,`d`,`z`],esnek:!0,alan:{d:H(`Çap`,16),z:H(`Boy`,36)},yap:(e,t)=>{if(v_(t),t.z<t.d)throw Error(`Boy çaptan küçük olamaz`);let n=e.cop(e.M.sphere(t.d/2,wn(t.d/2)));return e.M.hull([xg(e,n,0,0,t.d/2),xg(e,n,0,0,t.z-t.d/2)])}},yildiz:{ad:`Yıldız`,grup:`Ev ve atölye`,boy:[`d`,`d`,`z`],esnek:!0,alan:{d:H(`Çap`,34),z:H(`Kalınlık`,6),n:H(`Kol sayısı`,5,{tam:!0}),o:H(`İç oran`,.45)},yap:(e,t)=>{v_(t);let n=Math.round(t.n);if(n<3||n>40)throw Error(`Kol sayısı 3 ile 40 arasında olmalı`);if(t.o<=.05||t.o>=1)throw Error(`İç oran 0,05 ile 1 arasında olmalı`);return i_(e,a_(e,e_(n,t.d/2,t.d/2*t.o)),t.z)}},kalp:{ad:`Kalp`,grup:`Ev ve atölye`,boy:[`d`,`d`,`z`],esnek:!0,alan:{d:H(`Genişlik`,32),z:H(`Kalınlık`,6)},yap:(e,t)=>(v_(t),i_(e,a_(e,t_(t.d)),t.z))},dilim:{ad:`Daire dilimi`,grup:m_,ara:`pasta yay açı`,boy:[0,0,`z`],esnek:!0,alan:{d:H(`Dış çap`,40),i:H(`İç çap`,0,{min:0}),a:H(`Açı`,90),z:H(`Yükseklik`,8)},yap:(e,t)=>{if(v_(t),t.a<=0||t.a>360)throw Error(`Açı 0 ile 360 arasında olmalı`);if(t.i>=t.d)throw Error(`İç çap dış çaptan küçük olmalı`);return d_(e,[[t.i/2,0],[t.d/2,0],[t.d/2,t.z],[t.i/2,t.z]],t.a)}},damla:{ad:`Damla çubuk`,grup:m_,ara:`gözyaşı destek yatay`,boy:[0,`y`,0],esnek:!0,alan:{d:H(`Çap`,14),y:H(`Uzunluk`,30)},yap:(e,t)=>{v_(t);let n=t.d/2;return xg(e,u_(e,e.cop(e.C.hull([o_(e,n),a_(e,[[-.01,n*Math.SQRT2-.01],[.01,n*Math.SQRT2-.01],[0,n*Math.SQRT2]])])),t.y),0,0,n)}},cerceve:{ad:`Çerçeve`,grup:m_,ara:`kare boru içi boş`,boy:[`x`,`y`,`z`],esnek:!0,alan:{x:H(`En`,40),y:H(`Boy`,30),z:H(`Yükseklik`,10),et:H(`Et kalınlığı`,3),r:H(`Köşe`,3,{min:0})},yap:(e,t)=>{if(v_(t),2*t.et>=Math.min(t.x,t.y))throw Error(`Et kalınlığı fazla`);return i_(e,c_(e,lg(e,t.x,t.y,t.r),lg(e,t.x-2*t.et,t.y-2*t.et,t.r-t.et)),t.z)}},lprofil:{ad:`L profil`,grup:m_,ara:`köşebent`,boy:[`x`,`y`,`z`],esnek:!0,alan:{x:H(`Kol X`,25),y:H(`Uzunluk`,40),z:H(`Kol Z`,25),t:H(`Et`,3)},yap:(e,t)=>(v_(t),u_(e,l_(e,[s_(e,-t.x/2,0,t.x,t.t),s_(e,-t.x/2,0,t.t,t.z)]),t.y))},uprofil:{ad:`U profil`,grup:m_,ara:`kanal`,boy:[`x`,`y`,`z`],esnek:!0,alan:{x:H(`Genişlik`,30),y:H(`Uzunluk`,40),z:H(`Yükseklik`,20),t:H(`Et`,3)},yap:(e,t)=>(v_(t),u_(e,l_(e,[s_(e,-t.x/2,0,t.x,t.t),s_(e,-t.x/2,0,t.t,t.z),s_(e,t.x/2-t.t,0,t.t,t.z)]),t.y))},tprofil:{ad:`T profil`,grup:m_,boy:[`x`,`y`,`z`],esnek:!0,alan:{x:H(`Taban`,30),y:H(`Uzunluk`,40),z:H(`Yükseklik`,25),t:H(`Et`,3)},yap:(e,t)=>(v_(t),u_(e,l_(e,[s_(e,-t.x/2,0,t.x,t.t),s_(e,-t.t/2,0,t.t,t.z)]),t.y))},merdiven:{ad:`Basamak`,grup:m_,ara:`merdiven`,boy:[`x`,`y`,`z`],esnek:!0,alan:{x:H(`Uzunluk`,40),y:H(`Genişlik`,25),z:H(`Yükseklik`,30),n:H(`Basamak`,5,{tam:!0})},yap:(e,t)=>{v_(t);let n=Math.max(1,Math.min(60,Math.round(t.n)));return u_(e,l_(e,Array.from({length:n},(r,i)=>s_(e,-t.x/2+i*t.x/n,0,t.x-i*t.x/n,(i+1)*t.z/n))),t.y)}},yay:{ad:`Yay`,grup:m_,ara:`spiral helezon`,boy:[`d`,`d`,0],alan:{d:H(`Dış çap`,24),t:H(`Tel çapı`,3),h:H(`Hatve`,6),n:H(`Sarım`,6)},yap:(e,t)=>{if(v_(t),t.n<=0||t.n>40)throw Error(`Sarım 0 ile 40 arasında olmalı`);if(t.h<t.t+.4)throw Error(`Hatve tel çapından en az 0,4 mm büyük olmalı`);let n=t.d/2-t.t/2;if(n<t.t)throw Error(`Çap tele göre küçük`);let r=Math.atan2(t.h,Cn*n);return e.cop(e.cop(e.M.extrude(e.cop(e.C.circle(t.t/2,20)),1,Math.ceil(t.n*40))).warp(e=>{let i=e[2]*t.n*Cn,a=n+e[0],o=-e[1];e[0]=a*Math.cos(i)+o*Math.sin(r)*Math.sin(i);let s=e[2];e[1]=a*Math.sin(i)-o*Math.sin(r)*Math.cos(i),e[2]=s*t.n*t.h+o*Math.cos(r)+t.t/2}))}},yuvarlakdelik:{ad:`Yuvarlak delik`,grup:h_,delik:!0,boy:[`d`,`d`,`z`],alan:{d:H(`Çap`,8),z:H(`Derinlik`,20)},yap:(e,t)=>(v_(t),r_(e,t.d/2,t.z))},karedelik:{ad:`Dikdörtgen delik`,grup:h_,delik:!0,boy:[`x`,`y`,`z`],alan:{x:H(`X`,15),y:H(`Y`,10),z:H(`Derinlik`,20),r:H(`Köşe`,0,{min:0})},yap:(e,t)=>(v_(t),ug(e,t.x,t.y,t.r,t.z))},kanaldelik:{ad:`Kanal delik`,grup:h_,ara:`slot oval ayar`,delik:!0,boy:[`x`,`d`,`z`],alan:{x:H(`Boy`,20),d:H(`Genişlik`,5),z:H(`Derinlik`,20)},yap:(e,t)=>{if(v_(t),t.x<t.d)throw Error(`Boy genişlikten küçük olamaz`);return ug(e,t.x,t.d,t.d/2,t.z)}},havsadelik:{ad:`Havşa başlı delik`,grup:h_,ara:`konik gömme vida`,delik:!0,boy:[0,0,`z`],alan:{m:H(`Metrik (M)`,4,g_),z:H(`Derinlik`,10)},yap:(e,t)=>{v_(t);let n=+t.m;return f_(e,[r_(e,n/2+.25,t.z),r_(e,n/2+.2,Math.min(t.z,n*.55),0,0,t.z-Math.min(t.z,n*.55),n*1.05+.2)])}},somunyuva:{ad:`Somun yuvası`,grup:h_,ters:!0,ara:`altıgen cep`,delik:!0,boy:[0,0,`z`],alan:{m:H(`Metrik (M)`,4,g_),h:H(`Somun derinliği`,4),z:H(`Toplam derinlik`,15),pay:H(`Boşluk`,.3,{min:0})},yap:(e,t)=>{if(v_(t),t.h>t.z)throw Error(`Somun derinliği toplam derinlikten büyük`);return f_(e,[sg(e,ar(t.m).sw+t.pay,t.h),r_(e,t.m/2+.25,t.z)])}},gecme:{ad:`Pirinç somun deliği`,grup:h_,ara:`ısıl gömme insert`,delik:!0,alan:{m:H(`Metrik (M)`,3,{sec:[`2`,`3`,`4`,`5`,`6`,`8`]})},yap:(e,t)=>{let[n,r]={2:[3.2,4],3:[4,6],4:[5.6,8.5],5:[6.4,10],6:[8,13],8:[9.7,13]}[t.m];return f_(e,[r_(e,n/2,r+1),r_(e,n/2,.6,0,0,r+.41,n/2+.5)])}},miknatis:{ad:`Mıknatıs yuvası`,grup:h_,delik:!0,alan:{d:H(`Mıknatıs çapı`,8),h:H(`Mıknatıs kalınlığı`,3),pay:H(`Boşluk`,.15,{min:0})},yap:(e,t)=>(V(t.d,`Çap`),V(t.h,`Kalınlık`),r_(e,t.d/2+t.pay,t.h+.2))},anahtardelik:{ad:`Askı deliği`,grup:h_,ters:!0,ara:`keyhole duvar vida`,delik:!0,alan:{b:H(`Vida başı`,8),v:H(`Vida gövdesi`,4),l:H(`Kanal boyu`,10),z:H(`Derinlik`,6),t:H(`Ön et`,2)},yap:(e,t)=>{if([`b`,`v`,`l`,`z`,`t`].forEach(e=>V(t[e],`Ölçü`)),t.t>=t.z)throw Error(`Ön et derinlikten küçük olmalı`);return f_(e,[r_(e,t.b/2+.4,t.z),i_(e,e.cop(e.C.hull([o_(e,t.v/2+.3),o_(e,t.v/2+.3,0,t.l)])),t.z),i_(e,e.cop(e.C.hull([o_(e,t.b/2+.4),o_(e,t.b/2+.4,0,t.l)])),t.z-t.t)])}},panel:{ad:`Panel kesimi`,grup:h_,ara:`usb hdmi buton gösterge şalter soket rakor pano`,delik:!0,boy:[0,0,`z`],alan:{tip:H(`Kesim`,`usbc`,{sec:[[`usbc`,`USB-C soket`],[`usba`,`USB-A soket`],[`hdmi`,`HDMI soket`],[`rj45`,`RJ45 (Ethernet)`],[`dc`,`DC jak (8 mm)`],[`anahtar`,`Işıklı anahtar 19×13`],[`b12`,`Buton 12 mm`],[`b16`,`Buton 16 mm`],[`b22`,`Pano butonu 22 mm`],[`g48`,`Gösterge 48×48`],[`g96`,`Gösterge 96×48`],[`g9696`,`Gösterge 96×96`],[`pg7`,`Rakor PG7`],[`pg9`,`Rakor PG9`],[`pg11`,`Rakor PG11`],[`m16`,`Rakor M16`],[`m20`,`Rakor M20`]]}),z:H(`Derinlik`,10),pay:H(`Boşluk`,.2,{min:0})},yap:(e,t)=>{v_(t);let n={usbc:[9,3.2,1.6],usba:[13.2,5.8,.5],hdmi:[15.2,6,1],rj45:[16,13.6,.5],dc:8,anahtar:[19.2,13,.5],b12:12,b16:16,b22:22.3,g48:[45,45,.5],g96:[92,45,.5],g9696:[92,92,.5],pg7:12.5,pg9:15.2,pg11:18.6,m16:16,m20:20}[t.tip];return typeof n==`number`?r_(e,n/2+t.pay/2,t.z):ug(e,n[0]+t.pay,n[1]+t.pay,n[2],t.z)}},fanyuva:{ad:`Fan kesimi`,grup:h_,ara:`soğutma havalandırma`,delik:!0,boy:[0,0,`z`],alan:{b:H(`Fan`,`40`,{sec:[[`40`,`40 mm`],[`60`,`60 mm`],[`80`,`80 mm`],[`120`,`120 mm`]]}),z:H(`Derinlik`,10)},yap:(e,t)=>{v_(t);let[n,r,i]={40:[32,38,3.4],60:[50,58,4.4],80:[71.5,77,4.4],120:[105,115,4.4]}[t.b];return f_(e,[r_(e,r/2,t.z),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([r,a])=>r_(e,i/2,t.z,r*n/2,a*n/2))])}},menfez:{ad:`Havalandırma`,grup:h_,ara:`menfez ızgara yarık`,delik:!0,boy:[`x`,`y`,`z`],alan:{x:H(`X`,40),y:H(`Y`,20),z:H(`Derinlik`,10),s:H(`Yarık`,2),a:H(`Ara`,2)},yap:(e,t)=>{v_(t),V(t.s,`Yarık`),V(t.a,`Ara`);let n=Math.floor((t.x+t.a)/(t.s+t.a));if(n<1)throw Error(`Yarık sığmıyor`);if(n>200)throw Error(`Yarık sayısı fazla`);let r=n>1?(t.x-t.s)/(n-1):0;return f_(e,Array.from({length:n},(i,a)=>ug(e,t.s,t.y,t.s/2,t.z,(a-(n-1)/2)*r)))}}},{kb:b_,sil:x_,uz:S_,cok:C_,daire:w_,dik:T_,fark2:E_,topla2:e1,yanal:t1,rev:n1,U:r1,F:i1,tas:a1,don:o1,yatX:s1,yatY:c1,cevre:l1}=ig,u1=`Bağlantı`,d1=`Mekanik`,f1={sec:Object.keys(ir)},p1=(e,t)=>t.split(` `).forEach(t=>V(e[t],`Ölçü`)),m1={3:[5.5,2.5],4:[7,3],5:[8.5,4],6:[10,5],8:[13,6],10:[16,8],12:[18,10],16:[24,14]},h1=(e,t,n,r,i=0)=>{let a=ar(t),o=t/2+r+.3;return r1(e,[a1(e,or(e,+t,a.adim,n+2*a.adim,r),0,0,i-a.adim),x_(e,o,o,0,0,i-.01,.01),x_(e,.01,o,0,0,i+n-o+.01,o)])},g1=(e,t,n,r)=>{let i=ar(t);return e.cop(or(e,+t,i.adim,n,-r).intersect(x_(e,t/2+n,n,0,0,0,t/2-i.adim*.7)))},_1={imbus:{ad:`İmbus cıvata`,grup:u1,ara:`vida alyan silindir baş`,boy:[0,0,`boy`],alan:{m:H(`Metrik (M)`,8,f1),boy:H(`Boy`,25),pay:H(`Baskı payı`,.15,{min:0})},yap:(e,t)=>{V(t.boy,`Boy`);let n=+t.m,[r,i]=m1[n];return i1(e,r1(e,[x_(e,r/2,n),a1(e,g1(e,n,t.boy,t.pay),0,0,n-.001)]),sg(e,i+.3,n*.55,0,0,-.01))}},elvidasi:{ad:`Elle sıkma vidası`,grup:u1,ara:`topuz tırtıl kelebek`,boy:[0,0,`boy`],alan:{m:H(`Metrik (M)`,6,f1),boy:H(`Boy`,20),d:H(`Baş çapı`,22),h:H(`Baş kalınlığı`,7),pay:H(`Baskı payı`,.15,{min:0})},yap:(e,t)=>{if(p1(t,`boy d h`),t.d<+t.m+4)throw Error(`Baş çapı vidaya göre küçük`);let n=t.d*.09;return r1(e,[i1(e,x_(e,t.d/2,t.h),l1(8,t.d/2+n*.4,(r,i)=>x_(e,n,t.h+2,r,i,-1))),a1(e,g1(e,+t.m,t.boy,t.pay),0,0,t.h-.001)])}},kelebek:{ad:`Kelebek somun`,grup:u1,ara:`elle sıkma`,alan:{m:H(`Metrik (M)`,6,f1),w:H(`Kanat açıklığı`,34),pay:H(`Baskı payı`,.2,{min:0})},yap:(e,t)=>{let n=ar(t.m).somun+3,r=t.m/2+3,i=Math.max(3,t.m*.5);if(t.w<2*r+6)throw Error(`Kanat açıklığı küçük`);let a=a=>e.cop(e.M.hull([b_(e,1,i,n,a*(r-1.5)),b_(e,5,i,n*1.7,a*(t.w/2-2.5))]));return i1(e,r1(e,[x_(e,r,n),a(1),a(-1)]),r1(e,[h1(e,+t.m,n,t.pay),x_(e,t.m/2+t.pay+.3,n,0,0,n-.3)]))}},gijon:{ad:`Dişli çubuk`,grup:u1,ara:`gijon saplama`,boy:[0,0,`boy`],alan:{m:H(`Metrik (M)`,8,f1),boy:H(`Boy`,50),pay:H(`Baskı payı`,.15,{min:0})},yap:(e,t)=>(V(t.boy,`Boy`),g1(e,+t.m,t.boy,t.pay))},dislidelik:{ad:`Dişli delik`,grup:u1,ara:`kılavuz iç diş`,delik:!0,boy:[0,0,`z`],alan:{m:H(`Metrik (M)`,8,f1),z:H(`Derinlik`,15),pay:H(`Baskı payı`,.2,{min:0})},yap:(e,t)=>(V(t.z,`Derinlik`),h1(e,+t.m,t.z,t.pay).trimByPlane([0,0,1],-.01))},arapul:{ad:`Ara parça`,grup:u1,ara:`spacer mesafe burcu ayak yükseltme`,boy:[0,0,`z`],alan:{m:H(`Metrik (M)`,3,f1),z:H(`Yükseklik`,10),et:H(`Et`,2),alt:H(`Altıgen`,!1)},yap:(e,t)=>{p1(t,`z et`);let n=t.m/2+.2;return i1(e,t.alt?sg(e,2*(n+t.et),t.z):x_(e,n+t.et,t.z),x_(e,n,t.z+2,0,0,-1))}},kirlangic:{ad:`Kırlangıç geçme`,grup:u1,ara:`dovetail sürgü ray`,boy:[0,`l`,0],alan:{w:H(`Genişlik`,14),l:H(`Boy`,30),h:H(`Derinlik`,6),pay:H(`Boşluk`,.2,{min:0})},yap:(e,t)=>{p1(t,`w l h`);let n=t.h*.35,r=(r,i,a)=>C_(e,[[-t.w/2+n-r,i],[t.w/2-n+r,i],[t.w/2+r,a],[-t.w/2-r,a]]),i=t.w+12;if(t.w<2*n+3)throw Error(`Genişlik derinliğe göre az`);let a=e1(e,[T_(e,-i/2,0,i,4),r(0,3.99,4+t.h-.3)]),o=E_(e,T_(e,-i/2,0,i,t.h+4),r(t.pay,-.01,t.h));return r1(e,[a1(e,t1(e,a,t.l),-i/2-3,0,0),a1(e,t1(e,e.cop(e.cop(o.mirror([0,1])).translate([0,t.h+4])),t.l),i/2+3,0,0)])}},kabloayak:{ad:`Kablo bağı ayağı`,grup:u1,ara:`cırt kelepçe`,alan:{m:H(`Vida (M)`,4,f1),g:H(`Bağ genişliği`,5)},yap:(e,t)=>{V(t.g,`Genişlik`);let n=t.g+10,r=n+t.m*2+12;return-n/2,i1(e,r1(e,[ug(e,r,n,4,3),b_(e,10,n,6,r/2-10)]),[b_(e,14,t.g,2.4,r/2-10,0,1.6),Eg(e,+t.m,3,-r/2+t.m+4,0,0)])}},kremayer:{ad:`Kremayer`,grup:d1,ara:`rack düz dişli çubuk`,boy:[0,`w`,0],alan:{mod:H(`Modül`,1.5),n:H(`Diş sayısı`,16,{tam:!0}),w:H(`Genişlik`,8),h:H(`Sırt`,4),bos:H(`Diş boşluğu`,.15,{min:0})},yap:(e,t)=>{p1(t,`mod w h`);let n=Math.round(t.n),r=t.mod,i=Math.PI*r,a=Math.tan(20*Cn/360),o=t.h,s=o+1.25*r;if(n<2||n>200)throw Error(`Diş sayısı 2 ile 200 arasında olmalı`);let c=n*i,l=[[-c/2,0],[c/2,0],[c/2,o]];for(let e=n-1;e>=0;e--){let n=-c/2+(e+.5)*i,u=i/4-t.bos/2;l.push([n+u+1.25*r*a,o],[n+u-r*a,s+r],[n-u+r*a,s+r],[n-u-1.25*r*a,o])}return l.push([-c/2,o]),t1(e,C_(e,l),t.w)}},icdisli:{ad:`İç dişli`,grup:d1,ara:`çember ring`,boy:[0,0,`h`],alan:{mod:H(`Modül`,1.5),z:H(`Diş sayısı`,40,{tam:!0}),h:H(`Kalınlık`,8),et:H(`Çember eti`,4),bos:H(`Diş boşluğu`,.15,{min:0})},yap:(e,t)=>{p1(t,`mod h et`);let n=Math.round(t.z);if(n<20||n>200)throw Error(`Diş sayısı 20 ile 200 arasında olmalı`);return S_(e,E_(e,w_(e,t.mod*n/2+1.25*t.mod+t.et),C_(e,cr(t.mod,n,20,-t.bos,1.25,1))),t.h)}},planet:{ad:`Planet dişli takımı`,grup:d1,ara:`redüktör gezegen yerinde basılan`,boy:[0,0,`h`],alan:{mod:H(`Modül`,1.5),g:H(`Güneş dişi`,12,{tam:!0}),p:H(`Gezegen dişi`,12,{tam:!0}),h:H(`Kalınlık`,10),mil:H(`Mil deliği`,6,{min:0}),bos:H(`Diş boşluğu`,.3,{min:.1})},yap:(e,t)=>{p1(t,`mod h`);let n=Math.round(t.g),r=Math.round(t.p),i=n+2*r,a=t.mod;if(n<9||r<9||i>140)throw Error(`Diş sayıları 9 ve üstü olmalı, çember 140 dişi geçmemeli`);if((n+i)%3)throw Error(`Güneş + çember diş sayısı 3'e bölünmeli. Güneş ya da gezegen dişini değiştir`);if(t.mil>=a*n-2.5*a-2)throw Error(`Mil deliği güneş dişliye göre büyük`);let o=a*(n+r)/2,s=(t,n)=>e.cop(t.rotate(n*360/Cn)),c=(n,...r)=>C_(e,cr(a,n,20,t.bos,...r)),l=c(r,.92),u=[E_(e,c(n,.92),t.mil>0?w_(e,t.mil/2):w_(e,.01))];t.mil;for(let t=0;t<3;t++){let i=t/3*Cn,a=i+Math.PI+(i*n-Math.PI)/r;u.push(e.cop(e.cop(s(l,a)).translate([o*Math.cos(i),o*Math.sin(i)])))}return u.push(E_(e,w_(e,a*i/2+1.25*a+4),s(C_(e,cr(a,i,20,-t.bos,1.25,.92)),Math.PI*(r-1)/i))),r1(e,u.map(n=>S_(e,n,t.h)))}},gt2:{ad:`GT2 kasnak`,grup:d1,ara:`kayış triger motor`,boy:[0,0,`w`],alan:{z:H(`Diş sayısı`,20,{tam:!0}),w:H(`Kayış genişliği`,7),mil:H(`Mil`,5),set:H(`Set vidası`,!0)},yap:(e,t)=>{p1(t,`w mil`);let n=Math.round(t.z);if(n<14||n>200)throw Error(`Diş sayısı 14 ile 200 arasında olmalı`);let r=n/Math.PI-.254,i=t.set?7:0,a=Math.max(r,t.mil/2+3.5);if(t.mil/2+1.5>r-.76)throw Error(`Mil kasnağa göre büyük`);let o=E_(e,w_(e,r),l1(n,r-.2,(t,n)=>w_(e,.56,t,n,12))),s=r1(e,[x_(e,a,i+.01),x_(e,r+1.5,1.2,0,0,i),S_(e,o,t.w,0,0,i+1.2-.01),x_(e,r-.3,.81,0,0,i+1.2+t.w-.02,r+.8),x_(e,r+.8,.5,0,0,i+1.2+t.w+.78)]),c=[x_(e,t.mil/2+.1,100,0,0,-1)];return t.set&&c.push(s1(e,1.25,a+2,(a+2)/2,0,i/2)),i1(e,s,c)}},kavrama:{ad:`Mil kavraması`,grup:d1,ara:`coupler kaplin motor`,boy:[0,0,`l`],alan:{a:H(`Alt mil`,5),b:H(`Üst mil`,8),d:H(`Dış çap`,20),l:H(`Boy`,28),m:H(`Set vidası (M)`,3,f1)},yap:(e,t)=>{if(p1(t,`a b d l`),Math.max(t.a,t.b)+5>t.d)throw Error(`Dış çap millere göre küçük`);let n=[x_(e,t.a/2+.1,t.l/2+.5,0,0,-.5),x_(e,t.b/2+.1,t.l/2+1,0,0,t.l/2)];for(let r of[t.l*.22,t.l*.78])n.push(s1(e,t.m*.42,t.d,t.d/2,0,r),c1(e,t.m*.42,t.d,0,t.d/2,r));return i1(e,x_(e,t.d/2,t.l),n)}},topuz:{ad:`Potansiyometre düğmesi`,grup:d1,ara:`knob ses ayar düğme mil`,boy:[`d`,`d`,`h`],alan:{d:H(`Çap`,26),h:H(`Yükseklik`,16),mil:H(`Mil`,6),duz:H(`D kesim`,!0)},yap:(e,t)=>{if(p1(t,`d h mil`),t.mil+5>t.d||t.h<6)throw Error(`Düğme mile göre küçük`);let n=t.d/2,r=e.cop(w_(e,t.mil/2+.1).intersect(T_(e,-t.mil,-t.mil,2*t.mil,t.mil+(t.duz?t.mil*.25+.1:t.mil))));return i1(e,i1(e,n1(e,[[0,0],[n,0],[n-.8,t.h-1.5],[n-2.3,t.h],[0,t.h]]),l1(18,n+.5,(n,r)=>x_(e,1.3,t.h*.8,n,r,-1))),[S_(e,r,t.h-3,0,0,-.01),b_(e,1.4,n-2,2,0,n/2+.5,t.h-.8)])}},teker:{ad:`Tekerlek`,grup:d1,ara:`jant robot araba`,boy:[`d`,`d`,`w`],alan:{d:H(`Çap`,60),w:H(`Genişlik`,16),mil:H(`Mil`,5),n:H(`Kol`,5,{tam:!0})},yap:(e,t)=>{p1(t,`d w mil`);let n=t.d/2,r=n-Math.max(5,n*.18),i=t.mil/2+4,a=Math.round(t.n);if(r<i+4)throw Error(`Mil tekerleğe göre büyük`);if(a<3||a>12)throw Error(`Kol 3 ile 12 arasında olmalı`);let o=Math.min(t.w,6);return Cn/a,i1(e,r1(e,[i1(e,i1(e,x_(e,n,t.w),n1(e,[[r,-1],[r,t.w+1],[0,t.w+1],[0,-1]])),l1(Math.round(n),n+.5,(n,r,i)=>a1(e,o1(e,b_(e,2,1.6,t.w+2),0,0,i*360/Cn),n,r,-1))),x_(e,i,t.w),...l1(a,0,(t,n,a)=>o1(e,b_(e,r-i+4,5,o,(r+i)/2),0,0,a*360/Cn))]),x_(e,t.mil/2+.1,t.w+2,0,0,-1))}},kam:{ad:`Eksantrik kam`,grup:d1,ara:`cam`,boy:[0,0,`h`],alan:{d:H(`Çap`,26),e:H(`Kaçıklık`,5),h:H(`Kalınlık`,8),mil:H(`Mil`,6)},yap:(e,t)=>{if(p1(t,`d h mil`),Math.abs(t.e)+t.mil/2+2>t.d/2)throw Error(`Kaçıklık çapa göre fazla`);return i1(e,x_(e,t.d/2,t.h),x_(e,t.mil/2+.1,t.h+2,t.e,0,-1))}},kol:{ad:`Bağlantı kolu`,grup:d1,ara:`biyel link levye`,boy:[0,0,`h`],alan:{l:H(`Merkez arası`,50),a:H(`Delik 1`,6),b:H(`Delik 2`,6),et:H(`Et`,4),h:H(`Kalınlık`,6)},yap:(e,t)=>{if(p1(t,`l a b et h`),t.l<(t.a+t.b)/2+2)throw Error(`Merkez arası kısa`);let n=[w_(e,t.a/2+t.et,-t.l/2),w_(e,t.b/2+t.et,t.l/2)],r=[w_(e,t.a/2+.1,-t.l/2),w_(e,t.b/2+.1,t.l/2)];return S_(e,E_(e,e.cop(e.C.hull(n)),r),t.h)}},volan:{ad:`Vana volanı`,grup:d1,ara:`el çarkı su vana kol`,boy:[`d`,`d`,0],alan:{d:H(`Çap`,90),t:H(`Simit kalınlığı`,11),n:H(`Kol`,4,{tam:!0}),kare:H(`Kare mil`,9),pay:H(`Boşluk`,.25,{min:0})},yap:(e,t)=>{p1(t,`d t kare`);let n=Math.round(t.n),r=t.d/2-t.t/2,i=t.kare*.71+5,a=t.t;if(n<3||n>8)throw Error(`Kol 3 ile 8 arasında olmalı`);if(r<i+6)throw Error(`Çap mile göre küçük`);let o=e.cop(e.cop(w_(e,t.t/2,r,t.t/2,32)).intersect(T_(e,r-t.t,t.t*.12,2*t.t,t.t)));return i1(e,r1(e,[a1(e,e.cop(e.M.revolve(o,wn(r))),0,0,-t.t*.12),x_(e,i,a+3),...l1(n,0,(t,n,o)=>o1(e,b_(e,r-i+3,8,a*.55,(r+i)/2),0,0,o*360/Cn))]),b_(e,t.kare+t.pay,t.kare+t.pay,a+9,0,0,-1))}},yatak:{ad:`Yataklı rulman gövdesi`,grup:d1,ara:`pillow block rulman ayak`,boy:[0,0,0],alan:{tip:H(`Rulman`,`608`,{sec:Object.entries(lr).map(([e,t])=>[e,`${e} (${t.join(`×`)})`])}),et:H(`Et`,5),m:H(`Vida (M)`,5,f1),pay:H(`Boşluk`,.15,{min:0})},yap:(e,t)=>{V(t.et,`Et`);let[n,r,i]=lr[t.tip],a=r/2+t.et,o=Math.max(i+3,t.m*2+5),s=2*a+t.m*4+14,c=a+t.m+4;return i1(e,r1(e,[t1(e,e1(e,[w_(e,a,0,a),T_(e,-a,0,2*a,a)]),o),b_(e,s,o,6)]),[a1(e,o1(e,x_(e,r/2+t.pay,i+1),90,0,0),0,-o/2+i,a),c1(e,(n+(r-n)*.43)/2,o+2,0,0,a),x_(e,t.m/2+.25,9,c,0,-1),x_(e,t.m/2+.25,9,-c,0,-1)])}},nema17:{ad:`NEMA 17 motor braketi`,grup:d1,ara:`step motor`,alan:{h:H(`Merkez yüksekliği`,24),t:H(`Kalınlık`,4),l:H(`Taban boyu`,38),m:H(`Taban vidası (M)`,4,f1)},yap:(e,t)=>{if(p1(t,`h t l`),t.h<21.2+t.t*.2)throw Error(`Merkez yüksekliği en az 22 mm olmalı`);let n=t.t,r=t.h+22,i=i=>a1(e,v1(e,[[n-.01,n-.01],[t.l,n-.01],[n-.01,r*.8]],3),0,i,0);return a1(e,i1(e,r1(e,[b_(e,t.l,52,n,t.l/2),b_(e,n,52,r,n/2),i(24.5),i(-24.5)]),[s1(e,11.3,20,0,0,t.h),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([n,r])=>s1(e,1.7,20,0,n*15.5,t.h+r*15.5)),...[-1,1].map(n=>x_(e,t.m/2+.25,20,t.l*.65,n*13,-1))]),-t.l/2,0,0)}},tapa2020:{ad:`2020 profil tapası`,grup:d1,ara:`sigma alüminyum kapak`,alan:{t:H(`Kapak`,2.5),l:H(`Geçme boyu`,8),pay:H(`Boşluk`,.15,{min:0})},yap:(e,t)=>(p1(t,`t l`),r1(e,[ug(e,20,20,1.5,t.t),...l1(4,7.6,(n,r,i)=>a1(e,o1(e,b_(e,3.2,5.8-2*t.pay,t.l),0,0,i*360/Cn),n,r,t.t-.01))]))},kose2020:{ad:`2020 köşe bağlantısı`,grup:d1,ara:`sigma alüminyum braket`,alan:{a:H(`Kol`,28),t:H(`Kalınlık`,5),m:H(`Vida (M)`,5,f1)},yap:(e,t)=>{if(p1(t,`a t`),t.a<t.t+t.m*2+4)throw Error(`Kol vidaya göre kısa`);let n=t.t,r=r=>a1(e,v1(e,[[n-.01,n-.01],[t.a,n-.01],[n-.01,t.a]],3),0,r,0),i=(t.a+n)/2+1;return a1(e,i1(e,r1(e,[b_(e,t.a,20,n,t.a/2),b_(e,n,20,t.a,n/2),r(8.5),r(-8.5)]),[x_(e,t.m/2+.25,40,i,0,-1),s1(e,t.m/2+.25,40,0,0,i)]),-t.a/2,0,0)}}},v1=(e,t,n)=>t1(e,C_(e,t),n),{kb:y1,sil:b1,uz:x1,cok:S1,daire:C1,dik:w1,fark2:T1,topla2:E1,yanal:e0,U:t0,F:n0,tas:r0,yatX:i0,yatY:a0,kutuYd:o0}=ig,s0=`Elektronik`,c0={sec:Object.keys(ir)},l0=(e,t)=>t.split(` `).forEach(t=>V(e[t],`Ölçü`)),u0={uno:[`Arduino Uno`,68.6,53.4,[[14,2.5],[15.3,50.7],[66.1,7.6],[66.1,35.5]]],pi:[`Raspberry Pi 3/4/5`,85,56,[[3.5,3.5],[61.5,3.5],[3.5,52.5],[61.5,52.5]]],zero:[`Raspberry Pi Zero`,65,30,[[3.5,3.5],[61.5,3.5],[3.5,26.5],[61.5,26.5]]],mega:[`Arduino Mega`,101.6,53.4,[[14,2.5],[15.3,50.7],[66.1,7.6],[66.1,35.5],[90.2,50.7],[96.5,2.5]]],ozel:[`Kendi kartım`]},d0=e=>e.kart===`ozel`?[e.x,e.y,[[e.o,e.o],[e.x-e.o,e.o],[e.o,e.y-e.o],[e.x-e.o,e.y-e.o]]]:u0[e.kart].slice(1),f0={kart:H(`Kart`,`uno`,{sec:Object.entries(u0).map(([e,t])=>[e,t[0]])}),x:H(`Kart X`,60,{eger:[`kart`,`ozel`]}),y:H(`Kart Y`,40,{eger:[`kart`,`ozel`]}),o:H(`Delik kenar payı`,3.5,{eger:[`kart`,`ozel`]})},p0={kart:{ad:`Kart tablası`,grup:s0,ara:`arduino raspberry pi esp32 devre altlık`,alan:{...f0,t:H(`Taban`,2.4),h:H(`Ayak yüksekliği`,5),v:H(`Vida deliği`,2.5)},yap:(e,t)=>{l0(t,`t h v`);let[n,r,i]=d0(t);return V(n,`Kart X`),V(r,`Kart Y`),n0(e,t0(e,[o0(e,n+6,r+6,3,t.t),...i.map(([i,a])=>b1(e,t.v/2+1.8,t.h+t.t,i-n/2,a-r/2))]),i.map(([i,a])=>b1(e,t.v/2,t.h+t.t,i-n/2,a-r/2,1)))}},kartkutu:{ad:`Kart kutusu`,grup:s0,ara:`arduino raspberry pi esp32 kasa muhafaza`,alan:{...f0,h:H(`İç yükseklik`,26),et:H(`Duvar`,2),g:H(`Kart çevresi boşluk`,2.5),usb:H(`Kablo açıklığı`,!0),hava:H(`Havalandırma`,!0)},yap:(e,t)=>{l0(t,`h et`);let[n,r,i]=d0(t);V(n,`Kart X`),V(r,`Kart Y`);let a=n+2*t.g,o=r+2*t.g,s=t.et,c=a+2*s,l=o+2*s,u=[];if(t.usb&&u.push(y1(e,4*s,o-10,t.h-6,-c/2,0,s+6)),t.hava)for(let n=-a/2+10;n<=a/2-10;n+=5)u.push(y1(e,2,l+4,t.h*.4,n,0,s+t.h*.4));let d=n0(e,t0(e,[n0(e,o0(e,c,l,3,t.h+s),o0(e,a,o,1,t.h+9,0,0,s)),...i.map(([t,i])=>b1(e,3,4+s,t-n/2,i-r/2))]),[...u,...i.map(([t,i])=>b1(e,1.25,9,t-n/2,i-r/2,1))]),f=t0(e,[o0(e,c,l,3,s),n0(e,o0(e,a-.3,o-.3,1,4+s),o0(e,a-3.3,o-3.3,1,9,0,0,s))]),p=[];if(t.hava)for(let t=-a/4;t<=a/4+.01;t+=5)p.push(o0(e,2,o*.5,1,9,t,0,-1));return t0(e,[r0(e,d,0,-l/2-3,0),r0(e,p.length?n0(e,f,p):f,0,l/2+3,0)])}},dinray:{ad:`DIN ray klipsi`,grup:s0,ara:`pano 35mm ray montaj plc`,boy:[0,0,`w`],alan:{w:H(`Genişlik`,15),m:H(`Bağlantı vidası (M)`,4,c0),t:H(`Sırt kalınlığı`,6)},yap:(e,t)=>{if(l0(t,`w t`),t.t<4)throw Error(`Sırt en az 4 mm olmalı`);let n=t.t,r=r0(e,x1(e,T1(e,E1(e,[w1(e,-7,0,42.4,n),w1(e,-7,0,6.9,n+5.5),S1(e,[[-.2,n+1.5],[2.8,n+1.9],[2.8,n+3.2],[-.2,n+5.5]]),w1(e,37.4,0,2.4,n+6),w1(e,35.3,0,4.5,2.4),S1(e,[[37.5,n+1.6],[34,n+2],[34,n+2.6],[37.5,n+6]]),w1(e,39.699999999999996,n+3,5,3)]),w1(e,35.4,2.4,2,n-1)),t.w),-17.7,-n/2,0),i=e.cop(e.cop(b1(e,t.m/2+.2,40).rotate([90,0,0])).translate([0,20,t.w/2]));return n0(e,r,[r0(e,i,-9,0,0),r0(e,i,9,0,0)])}},butonkutu:{ad:`Buton kutusu`,grup:s0,ara:`22mm pano start stop acil durdurma`,alan:{n:H(`Buton sayısı`,2,{tam:!0}),d:H(`Delik çapı`,22.3),a:H(`Buton aralığı`,40),h:H(`Derinlik`,50),et:H(`Duvar`,2.5)},yap:(e,t)=>{l0(t,`d a h et`);let n=Math.round(t.n);if(n<1||n>6)throw Error(`Buton sayısı 1 ile 6 arasında olmalı`);if(t.a<t.d+6)throw Error(`Buton aralığı küçük`);let r=n*t.a+14,i=Math.max(t.d+28,50),a=t.et,o=r/2-5,s=i/2-5,c=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([e,t])=>[e*o,t*s]),l=n0(e,t0(e,[n0(e,o0(e,r,i,4,t.h+a),o0(e,r-2*a,i-2*a,2,t.h+9,0,0,a)),...c.map(([n,o])=>e.cop(b1(e,5,t.h+a,n,o).intersect(o0(e,r,i,4,t.h+a))))]),[...Array.from({length:n},(r,i)=>b1(e,t.d/2,20,(i-(n-1)/2)*t.a,0,-1)),...c.map(([n,r])=>b1(e,1.4,14,n,r,t.h+a-13))]),u=n0(e,o0(e,r,i,4,a),c.map(([t,n])=>b1(e,1.8,20,t,n,-1)));return t0(e,[r0(e,l,0,-i/2-3,0),r0(e,u,0,i/2+3,0)])}},sensor:{ad:`Sensör braketi`,grup:s0,ara:`proximity endüktif M12 M18 M30 fotosel`,boy:[0,0,`h`],alan:{d:H(`Sensör`,`18`,{sec:[[`8`,`M8`],[`12`,`M12`],[`18`,`M18`],[`30`,`M30`]]}),h:H(`Yükseklik`,45),t:H(`Kalınlık`,5),m:H(`Taban vidası (M)`,5,c0)},yap:(e,t)=>{l0(t,`h t`);let n=+t.d+16,r=t.t,i=+t.d;if(t.h<i+r+8)throw Error(`Yükseklik sensöre göre az`);let a=Math.min(34-r,t.h*.35),o=t=>r0(e,e0(e,S1(e,[[r-.01,r-.01],[r+a,r-.01],[r-.01,r+a]]),3),0,t,0);return r0(e,n0(e,t0(e,[y1(e,34,n,r,17),y1(e,r,n,t.h,r/2),o(n/2-1.5),o(-n/2+1.5)]),[i0(e,i/2+.25,40,0,0,t.h-i/2-6),x1(e,e.cop(e.C.hull([C1(e,t.m/2+.25,r+t.m+1),C1(e,t.m/2+.25,34-t.m-1)])),30,0,0,-1)]),-17,0,0)}},lcd:{ad:`LCD 16×2 çerçevesi`,grup:s0,ara:`ekran gösterge 1602`,alan:{t:H(`Kalınlık`,3),k:H(`Kenar`,6)},yap:(e,t)=>(l0(t,`t k`),n0(e,o0(e,80+2*t.k,36+2*t.k,4,t.t),[e.cop(e.M.hull([y1(e,72,25,.1,0,0,-.1),y1(e,72+2*t.t,25+2*t.t,.1,0,0,t.t)])),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([t,n])=>b1(e,1.7,20,t*37.5,n*15.5,-1))]))},pil:{ad:`Pil yuvası`,grup:s0,ara:`18650 AA AAA batarya tutucu`,alan:{tip:H(`Pil`,`18650`,{sec:[[`18650`,`18650`],[`21700`,`21700`],[`aa`,`AA`],[`aaa`,`AAA`]]}),n:H(`Adet`,2,{tam:!0}),h:H(`Yükseklik`,14),et:H(`Duvar`,2)},yap:(e,t)=>{l0(t,`h et`);let[n,r]={18650:[18.6,65.5],21700:[21.6,70.5],aa:[14.6,50.5],aaa:[10.8,44.8]}[t.tip],i=Math.round(t.n);if(i<1||i>12)throw Error(`Adet 1 ile 12 arasında olmalı`);let a=n+t.et,o=i*a+t.et,s=r+8;return n0(e,o0(e,o,s+2*t.et,2,t.h),Array.from({length:i},(o,c)=>{let l=(c-(i-1)/2)*a;return t0(e,[a0(e,n/2,r+1,l,0,t.et+n/2),y1(e,n,r+1,60,l,0,t.et+n/2),y1(e,n*.7,s,60,l,0,t.et+1)])}))}},kablokanal:{ad:`Kablo kanalı`,grup:s0,ara:`pano kapaklı oluk`,boy:[`w`,`l`,`h`],alan:{w:H(`Genişlik`,25),h:H(`Yükseklik`,20),l:H(`Boy`,80),et:H(`Et`,1.6),yar:H(`Yan yarıklar`,!0)},yap:(e,t)=>{l0(t,`w h l et`);let{w:n,h:r,l:i,et:a}=t;if(n<6*a||r<6*a)throw Error(`Kanal ete göre küçük`);let o=e0(e,T1(e,w1(e,-n/2,0,n,r),w1(e,-n/2+a,a,n-2*a,r)),i);if(t.yar){let t=[];for(let a=-i/2+6;a<=i/2-6;a+=8)t.push(y1(e,n+4,4,r,0,a,r*.35));t.length&&(o=n0(e,o,t))}let s=E1(e,[w1(e,-n/2-a-.3,0,n+2*a+.6,a),w1(e,-n/2-a-.3,0,a,a+5),w1(e,n/2+.3,0,a,a+5)]);return t0(e,[r0(e,o,-n/2-3,0,0),r0(e,e0(e,s,i),n/2+5,0,0)])}},kabloklips:{ad:`Kablo klipsi`,grup:s0,ara:`duvar kablo tutucu`,boy:[0,`w`,0],alan:{d:H(`Kablo çapı`,7),w:H(`Genişlik`,10),m:H(`Vida (M)`,3,c0),et:H(`Et`,2.4)},yap:(e,t)=>{l0(t,`d w et`);let n=t.d/2+.2,r=n+t.et,i=t.m*2+6;return n0(e,e0(e,T1(e,E1(e,[C1(e,r,0,n),w1(e,-r,0,2*r,n),w1(e,0,0,r+i,t.et)]),[C1(e,n,0,n),w1(e,-n,-9,2*n,n+9),w1(e,-99,-99,198,99)]),t.w),b1(e,t.m/2+.2,20,r+i/2,0,-1))}},kablotarak:{ad:`Kablo tarağı`,grup:s0,ara:`düzenleyici masa kablo`,alan:{n:H(`Kablo sayısı`,5,{tam:!0}),d:H(`Kablo çapı`,5),w:H(`Genişlik`,16),et:H(`Ara duvar`,4)},yap:(e,t)=>{l0(t,`d w et`);let n=Math.round(t.n);if(n<1||n>24)throw Error(`Kablo sayısı 1 ile 24 arasında olmalı`);let r=t.d+t.et,i=n*r+t.et,a=t.d+5;return e0(e,T1(e,w1(e,-i/2,0,i,a),Array.from({length:n},(i,o)=>{let s=(o-(n-1)/2)*r;return E1(e,[C1(e,t.d/2+.1,s,a-t.d/2-1),w1(e,s-t.d*.36,a-t.d/2,t.d*.72,t.d)])})),t.w)}},fanizgara:{ad:`Fan ızgarası`,grup:s0,ara:`koruma soğutma`,alan:{b:H(`Fan`,`80`,{sec:[[`40`,`40 mm`],[`60`,`60 mm`],[`80`,`80 mm`],[`120`,`120 mm`]]}),t:H(`Kalınlık`,2.4),c:H(`Çubuk`,2)},yap:(e,t)=>{l0(t,`t c`);let n=+t.b,[r,i,a]={40:[32,38,3.4],60:[50,58,4.4],80:[71.5,77,4.4],120:[105,115,4.4]}[n],o=[];for(let n=8;n<i/2;n+=7)o.push(T1(e,C1(e,n),C1(e,n-t.c)));return o.push(w1(e,-i/2-.5,-t.c/2,i+1,t.c),w1(e,-t.c/2,-i/2-.5,t.c,i+1)),x1(e,E1(e,[T1(e,lg(e,n,n,4),[C1(e,i/2),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([t,n])=>C1(e,a/2,t*r/2,n*r/2))]),...o]),t.t)}},etiket:{ad:`Pano etiketi`,grup:s0,ara:`yazı isim levha tabela`,alan:{metin:H(`Metin`,`POMPA 1`,{metin:!0}),tip:H(`Yazı tipi`,`poppins`,{tur:`tip`}),x:H(`Genişlik`,70),y:H(`Yükseklik`,22),t:H(`Kalınlık`,2),h:H(`Harf boyu`,9),z:H(`Harf kabartması`,.8),dl:H(`Vida delikleri`,!0)},yap:(e,t)=>{l0(t,`x y t h z`);let n=e.yazi(t.metin,t.tip,t.h),r=n.bounds();if(r.max[0]-r.min[0]>t.x-(t.dl?16:4))throw Error(`Yazı levhaya sığmıyor, harf boyunu küçült`);let i=t0(e,[o0(e,t.x,t.y,2.5,t.t),x1(e,n,t.z+.01,0,-(r.min[1]+r.max[1])/2,t.t-.01)]);return t.dl?n0(e,i,[-1,1].map(n=>b1(e,1.7,20,n*(t.x/2-4.5),0,-1))):i}}},{kb:m0,sil:h0,uz:g0,cok:_0,daire:v0,dik:y0,fark2:b0,topla2:x0,yanal:S0,rev:C0,U:w0,F:T0,tas:E0,don:ev,yatX:tv,yatY:nv,cevre:rv,kutuYd:iv,yd:av}=ig,ov=`Su ve boru`,sv=`Ev ve atölye`,cv=`Deneme baskıları`,lv={sec:Object.keys(ir)},uv=(e,t)=>t.split(` `).forEach(t=>V(e[t],`Ölçü`)),dv={15:[95,65,4,14,21.3],20:[105,75,4,14,26.9],25:[115,85,4,14,33.7],32:[140,100,4,18,42.4],40:[150,110,4,18,48.3],50:[165,125,4,18,60.3],80:[200,160,8,18,88.9],100:[220,180,8,18,114.3]},fv=(e,t,n)=>x0(e,t.slice(1).map((r,i)=>e.cop(e.C.hull([t[i],r].map(t=>v0(e,n/2,...t,20)))))),pv=(e,t,n)=>{let r=(t,n,r)=>iv(e,t,t,n,.01,0,0,r);return w0(e,[e.cop(e.M.hull([r(35.6,.8,0),r(37.2,1.6,.8)])),e.cop(e.M.hull([r(37.2,1.6,.79),r(37.2,1.6,2.6)])),e.cop(e.M.hull([r(37.2,1.6,2.59),r(41.5,3.75,4.75)]))])},mv={manson:{ad:`Boru manşonu`,grup:ov,ara:`ek bağlantı muf`,boy:[0,0,`l`],alan:{a:H(`Boru 1 dış çapı`,25),b:H(`Boru 2 dış çapı`,25),l:H(`Geçme boyu`,18),et:H(`Et`,3)},yap:(e,t)=>{uv(t,`a b l et`);let n=Math.max(4,Math.abs(t.a-t.b)/2+3),r=t.a/2+.15,i=t.b/2+.15,a=t.et,o=t.l,s=t.l+n,c=2*t.l+n;if(Math.min(r,i)<3.5)throw Error(`Boru çapı en az 7 mm olmalı`);return C0(e,[[r,0],[r+a,0],[r+a,o],[i+a,s],[i+a,c],[i,c],[i,s],[i-2,s],[r-2,o],[r,o]])}},dirsek:{ad:`Boru dirseği`,grup:ov,ara:`köşe 90 45`,alan:{d:H(`Boru dış çapı`,25),a:H(`Açı`,90),l:H(`Geçme boyu`,18),et:H(`Et`,3)},yap:(e,t)=>{if(uv(t,`d l et`),t.a<15||t.a>120)throw Error(`Açı 15 ile 120 arasında olmalı`);if(t.d<8)throw Error(`Boru çapı en az 8 mm olmalı`);let n=t.d/2+.15,r=n+t.et,i=t.d/2-1.8,a=r+3,o=(n,r)=>E0(e,ev(e,e.cop(e.M.revolve(v0(e,n,a,0),wn(a+n),t.a)),90,0,0),0,0,t.l),s=(t,n,r)=>h0(e,t,n,a,0,r),c=t.a,l=(n,r,i)=>E0(e,ev(e,E0(e,h0(e,n,r,0,0,i),a,0,0),0,-c,0),0,0,t.l);return E0(e,T0(e,w0(e,[o(r),s(r,t.l+.01,0),l(r,t.l+.01,-.01)]),[o(i),s(n,t.l+1,-1),s(i,3,t.l-1),l(n,t.l+1,0),l(i,3,-2)]),-a,0,0)}},te:{ad:`Boru T bağlantısı`,grup:ov,ara:`te ayrım`,alan:{d:H(`Boru dış çapı`,25),l:H(`Geçme boyu`,18),et:H(`Et`,3)},yap:(e,t)=>{if(uv(t,`d l et`),t.d<8)throw Error(`Boru çapı en az 8 mm olmalı`);let n=t.d/2+.15,r=n+t.et,i=t.d/2-1.8,a=2*(t.l+n);return T0(e,w0(e,[h0(e,r,a),tv(e,r,a/2,a/4,0,a/2)]),[h0(e,i,a+2,0,0,-1),h0(e,n,t.l+1,0,0,-1),h0(e,n,t.l+1,0,0,a-t.l),tv(e,i,a,a/2,0,a/2),tv(e,n,t.l+1,a/2-t.l/2+.5,0,a/2)])}},tapa:{ad:`Boru tapası`,grup:ov,ara:`kör kapak`,alan:{d:H(`Boru dış çapı`,25),l:H(`Geçme boyu`,15),et:H(`Et`,3)},yap:(e,t)=>{uv(t,`d l et`);let n=t.d/2+.15,r=n+t.et;return T0(e,h0(e,r,t.l+t.et),[h0(e,n,t.l+1,0,0,t.et),...rv(16,r+.6,(t,n)=>h0(e,1.3,200,t,n,-1))])}},rakor:{ad:`Hortum rakoru`,grup:ov,ara:`barb hortum bağlantı ek`,alan:{a:H(`Hortum 1 iç çapı`,10),b:H(`Hortum 2 iç çapı`,13),n:H(`Diş`,3,{tam:!0}),et:H(`Et`,1.8)},yap:(e,t)=>{uv(t,`a b et`);let n=Math.round(t.n);if(n<1||n>8)throw Error(`Diş 1 ile 8 arasında olmalı`);let r=t.a/2,i=t.b/2;if(Math.min(r,i)-t.et<1)throw Error(`Et kalınlığı hortuma göre fazla`);let a=n*5,o=Math.max(r,i)+3,s=[[r-t.et,0]];for(let e=0;e<n;e++)s.push([r-.2,e*5],[r+.7,e*5+5-.8]);s.push([r-.2,a],[o,a+o-r],[o,a+o-r+4],[i-.2,a+2*o-r-i+4]);let c=a+2*o-r-i+4;for(let e=0;e<n;e++)s.push([i+.7,c+e*5+.8],[i-.2,c+(e+1)*5]);return s.push([i-t.et,c+a],[i-t.et,c],[r-t.et,a]),C0(e,s)}},flans:{ad:`Flanş`,grup:ov,ara:`DN PN16 conta şablon kör`,boy:[0,0,`t`],alan:{dn:H(`Ölçü (PN16)`,`50`,{sec:Object.keys(dv).map(e=>[e,`DN`+e])}),t:H(`Kalınlık`,6),kor:H(`Kör flanş`,!1)},yap:(e,t)=>{V(t.t,`Kalınlık`);let[n,r,i,a,o]=dv[t.dn];return g0(e,b0(e,v0(e,n/2),[...t.kor?[]:[v0(e,o/2)],...rv(i,r/2,(t,n)=>v0(e,a/2,t,n),Math.PI/i)]),t.t)}},sehpa:{ad:`Boru sehpası`,grup:ov,ara:`destek ayak`,boy:[0,`w`,0],alan:{d:H(`Boru dış çapı`,32),h:H(`Boru altı yükseklik`,20),w:H(`Genişlik`,20),m:H(`Vida (M)`,5,lv)},yap:(e,t)=>{uv(t,`d h w`);let n=t.d/2+.3,r=t.d+12,i=t.m*2+8,a=t.h+n;return T0(e,S0(e,b0(e,x0(e,[y0(e,-r/2,0,r,a),y0(e,-r/2-i,0,r+2*i,5)]),v0(e,n,0,a)),t.w),[-1,1].map(n=>h0(e,t.m/2+.25,20,n*(r/2+i/2+1),0,-1)))}},suzgec:{ad:`Süzgeç`,grup:ov,ara:`filtre elek gider`,boy:[`d`,`d`,`z`],alan:{d:H(`Çap`,50),z:H(`Kalınlık`,2.4),o:H(`Delik`,3),a:H(`Ara`,1.8)},yap:(e,t)=>{uv(t,`d z o a`);let n=t.o+t.a,r=[],i=Math.ceil(t.d/n);if(i>60)throw Error(`Delikler çok küçük`);for(let a=-i;a<=i;a++)for(let o=-i;o<=i;o++){let i=(o+(a&1)/2)*n,s=a*n*.866;Math.hypot(i,s)+t.o/2<t.d/2-2.5&&r.push(v0(e,t.o/2,i,s,14))}if(!r.length)throw Error(`Delik sığmıyor`);return g0(e,b0(e,v0(e,t.d/2),r),t.z)}},huni:{ad:`Huni`,grup:ov,ara:`dolum`,alan:{d:H(`Ağız çapı`,90),b:H(`Boyun çapı`,14),h:H(`Koni yüksekliği`,50),l:H(`Boyun boyu`,30),et:H(`Et`,1.6)},yap:(e,t)=>{uv(t,`d b h l et`);let n=t.d/2,r=t.b/2,i=t.et;if(r-i<1.5||n<r+5)throw Error(`Boyun ölçüsü uygun değil`);return C0(e,[[n-i,0],[n,0],[n,4],[r,4+t.h],[r-.6,4+t.h+t.l],[r-.6-i,4+t.h+t.l],[r-i,4+t.h],[n-i,4]])}},kapakli:{ad:`Kapaklı kutu`,grup:sv,ara:`geçme saklama`,alan:{x:H(`İç X`,60),y:H(`İç Y`,40),z:H(`İç Z`,25),et:H(`Duvar`,2),r:H(`Köşe`,5,{min:0}),pay:H(`Kapak boşluğu`,.15,{min:0})},yap:(e,t)=>{uv(t,`x y z et`);let n=t.x+2*t.et,r=t.y+2*t.et,i=t.et,a=i/2,o=w0(e,[T0(e,iv(e,n,r,t.r,t.z+i-5),iv(e,t.x,t.y,t.r-i,300,0,0,i)),T0(e,iv(e,n-i,r-i,t.r-a,t.z+i),iv(e,t.x,t.y,t.r-i,300,0,0,i))]),s=T0(e,iv(e,n,r,t.r,i+5),iv(e,n-i+2*t.pay,r-i+2*t.pay,t.r-a,99,0,0,i));if(t.z<8)throw Error(`İç yükseklik en az 8 mm olmalı`);return w0(e,[E0(e,o,0,-r/2-3,0),E0(e,s,0,r/2+3,0)])}},kavanoz:{ad:`Vidalı kavanoz`,grup:sv,ara:`kapaklı kutu diş saklama`,alan:{d:H(`İç çap`,40),h:H(`İç yükseklik`,45),et:H(`Et`,2.4),pay:H(`Diş boşluğu`,.45,{min:.1})},yap:(e,t)=>{if(uv(t,`d h et`),t.d<15)throw Error(`İç çap en az 15 mm olmalı`);if(t.h<16)throw Error(`İç yükseklik en az 16 mm olmalı`);let n=t.d/2+t.et+1.8401999999999998,r=t.et,i=T0(e,w0(e,[h0(e,n,t.h+r-10),E0(e,e.cop(or(e,2*n,3,10,-t.pay/2).intersect(h0(e,n+10,10,0,0,0,n-1.2))),0,0,t.h+r-10-.01)]),h0(e,t.d/2,t.h+9,0,0,r)),a=n+r,o=T0(e,h0(e,a,10+r+.5),[e.cop(E0(e,or(e,2*n,3,16,t.pay/2),0,0,r).trimByPlane([0,0,1],r)),h0(e,n+.2,1.5,0,0,10+r-.9,n+1),...rv(24,a+.8,(t,n)=>h0(e,1.4,99,t,n,-1))]);return w0(e,[E0(e,i,-a-3,0,0),E0(e,o,a+3,0,0)])}},tepsi:{ad:`Çekmece bölmesi`,grup:sv,ara:`organizer düzenleyici vida kutusu`,boy:[`x`,`y`,`z`],alan:{x:H(`Dış X`,120),y:H(`Dış Y`,80),z:H(`Yükseklik`,25),nx:H(`X bölme`,3,{tam:!0}),ny:H(`Y bölme`,2,{tam:!0}),et:H(`Duvar`,1.6),r:H(`Köşe`,3,{min:0})},yap:(e,t)=>{uv(t,`x y z et`);let n=Math.round(t.nx),r=Math.round(t.ny);if(n<1||r<1||n*r>200)throw Error(`Bölme sayısı 1 ile 200 arasında olmalı`);let i=(t.x-(n+1)*t.et)/n,a=(t.y-(r+1)*t.et)/r;if(Math.min(i,a)<4)throw Error(`Bölmeler çok dar`);let o=[];for(let s=0;s<n;s++)for(let c=0;c<r;c++)o.push(e.cop(av(e,i,a,t.r-t.et).translate([(s-(n-1)/2)*(i+t.et),(c-(r-1)/2)*(a+t.et)])));return T0(e,iv(e,t.x,t.y,t.r,t.z),g0(e,x0(e,o),t.z,0,0,t.et))}},gridkutu:{ad:`Gridfinity kutusu`,grup:sv,ara:`grid organizer modüler çekmece`,alan:{nx:H(`X birim`,2,{tam:!0}),ny:H(`Y birim`,1,{tam:!0}),h:H(`Yükseklik birimi (7 mm)`,4,{tam:!0}),b:H(`Bölme`,2,{tam:!0}),et:H(`Duvar`,1.2)},yap:(e,t)=>{V(t.et,`Duvar`);let n=Math.round(t.nx),r=Math.round(t.ny),i=Math.round(t.h),a=Math.round(t.b);if(n<1||r<1||n>5||r>5)throw Error(`Birim sayısı 1 ile 5 arasında olmalı`);if(i<2||i>20)throw Error(`Yükseklik 2 ile 20 birim arasında olmalı`);if(a<1||a>12)throw Error(`Bölme 1 ile 12 arasında olmalı`);let o=n*42-.5,s=r*42-.5,c=pv(e),l=[];for(let t=0;t<n;t++)for(let i=0;i<r;i++)l.push(E0(e,c,(t-(n-1)/2)*42,(i-(r-1)/2)*42,0));let u=(o-(a+1)*t.et)/a;return T0(e,w0(e,[...l,iv(e,o,s,3.75,i*7-4.74,0,0,4.74)]),Array.from({length:a},(n,r)=>iv(e,u,s-2*t.et,2.55,i*7,(r-(a-1)/2)*(u+t.et),0,6.2)))}},gridtaban:{ad:`Gridfinity tabanı`,grup:sv,ara:`grid organizer plaka`,alan:{nx:H(`X birim`,3,{tam:!0}),ny:H(`Y birim`,2,{tam:!0})},yap:(e,t)=>{let n=Math.round(t.nx),r=Math.round(t.ny);if(n<1||r<1||n>5||r>5)throw Error(`Birim sayısı 1 ile 5 arasında olmalı`);let i=(t,n,r)=>iv(e,t,t,n,.02,0,0,r),a=w0(e,[e.cop(e.M.hull([i(36.3,1.15,-.02),i(37.7,1.85,.7)])),e.cop(e.M.hull([i(37.7,1.85,.69),i(37.7,1.85,2.5)])),e.cop(e.M.hull([i(37.7,1.85,2.49),i(41.8,3.9,4.64)]))]),o=[];for(let t=0;t<n;t++)for(let i=0;i<r;i++)o.push(E0(e,a,(t-(n-1)/2)*42,(i-(r-1)/2)*42,0));return T0(e,iv(e,n*42,r*42,4,4.65),o)}},saksi:{ad:`Saksı ve tabağı`,grup:sv,ara:`çiçek bitki`,alan:{d:H(`Ağız çapı`,80),h:H(`Yükseklik`,70),n:H(`Köşe (0 yuvarlak)`,0,{tam:!0,min:0}),et:H(`Et`,2.4)},yap:(e,t)=>{uv(t,`d h et`);let n=Math.round(t.n),r=t.d/2,i=r*.72,a=n>=3?n:wn(r),o=(t,n,r,i)=>E0(e,e.cop(e.M.cylinder(t,n,r,a)),0,0,i),s=[h0(e,r*.07+1.5,20,0,0,-5),...rv(5,i*.55,(t,n)=>h0(e,r*.05+1,20,t,n,-5))];if(n&&n<3)throw Error(`Köşe 0 ya da 3 ve üstü olmalı`);let c=T0(e,T0(e,o(t.h,i,r,0),o(t.h,i-t.et,r-t.et,t.et)),s),l=T0(e,o(9,i+5,i+8,0),o(9,i+5-t.et,i+8-t.et,t.et));return w0(e,[E0(e,c,-r-2,0,0),E0(e,l,i+12,0,0)])}},kalemlik:{ad:`Kalemlik`,grup:sv,ara:`masa petek fırça`,boy:[0,0,`h`],alan:{n:H(`Göz sayısı`,7,{sec:[[`1`,`1`],[`3`,`3`],[`7`,`7`]]}),s:H(`Göz genişliği`,26),h:H(`Yükseklik`,80),et:H(`Duvar`,2)},yap:(e,t)=>{uv(t,`s h et`);let n=t.s+t.et,r=n*Math.sqrt(3)/2,i={1:[[0,0]],3:[[-n/2,0],[n/2,0],[0,r]],7:[[0,0],[n,0],[-n,0],[n/2,r],[-n/2,r],[n/2,-r],[-n/2,-r]]}[t.n],a=(t,n,r)=>e.cop(e.cop(e.cop(e.C.circle(t/Math.sqrt(3),6)).rotate(30)).translate([n,r]));return T0(e,g0(e,x0(e,i.map(e=>a(t.s+2*t.et,...e))),t.h),g0(e,x0(e,i.map(e=>a(t.s,...e))),t.h,0,0,t.et))}},altlik:{ad:`Bardak altlığı`,grup:sv,ara:`coaster`,boy:[`d`,`d`,0],alan:{d:H(`Çap`,95),t:H(`Taban`,2),h:H(`Kenar`,3),n:H(`Kanal`,6,{tam:!0})},yap:(e,t)=>{uv(t,`d t h`);let n=t.d/2,r=Math.max(0,Math.min(20,Math.round(t.n))),i=T0(e,h0(e,n,t.t+t.h),h0(e,n-2.4,t.h+1,0,0,t.t)),a=(n-8)/Math.max(1,r);if(r&&a<2.4)throw Error(`Kanal sayısı fazla`);return r?w0(e,[i,...Array.from({length:r},(n,r)=>g0(e,b0(e,v0(e,4+r*a+1.2),v0(e,4+r*a)),1.01,0,0,t.t-.01))]):i}},kulp:{ad:`Çekmece kulpu`,grup:sv,ara:`dolap tutamak`,alan:{a:H(`Vida aralığı`,96),h:H(`Yükseklik`,28),t:H(`Kalınlık`,11),m:H(`Vida (M)`,4,lv)},yap:(e,t)=>{if(uv(t,`a h t`),t.t<+t.m+4)throw Error(`Kalınlık vidaya göre az`);let n=t.t,r=t.a/2;return T0(e,S0(e,x0(e,[e.cop(e.C.hull([y0(e,-r-n/2,0,n,.1),v0(e,n*.32,-r+n*.55,t.h-n*.32,24)])),e.cop(e.C.hull([y0(e,r-n/2,0,n,.1),v0(e,n*.32,r-n*.55,t.h-n*.32,24)])),e.cop(e.C.hull([v0(e,n*.32,-r+n*.55,t.h-n*.32,24),v0(e,n*.32,r-n*.55,t.h-n*.32,24)]))]),n),[-r,r].map(n=>h0(e,t.m*.43,t.h*.6,n,0,-.01)))}},dugme:{ad:`Dolap düğmesi`,grup:sv,ara:`topuz çekmece`,boy:[`d`,`d`,0],alan:{d:H(`Çap`,32),h:H(`Yükseklik`,26),m:H(`Vida (M)`,4,lv)},yap:(e,t)=>{uv(t,`d h`);let n=t.d/2,r=n*.5;if(r<t.m/2+2)throw Error(`Çap vidaya göre küçük`);let i=Array.from({length:13},(e,r)=>{let i=r/12*Math.PI/2;return[Math.max(0,n*Math.cos(i)),t.h*.62+t.h*.38*Math.sin(i)]});return T0(e,C0(e,[[0,0],[r*1.15,0],[r*.85,t.h*.28],[n,t.h*.55],...i]),h0(e,t.m*.43,t.h*.6,0,0,-.01))}},anahtarlik:{ad:`İsimli anahtarlık`,grup:sv,ara:`yazı hediye keychain`,alan:{metin:H(`Metin`,`ELİF`,{metin:!0}),tip:H(`Yazı tipi`,`poppins`,{tur:`tip`}),h:H(`Harf boyu`,14),t:H(`Taban`,2.4),z:H(`Harf kabartması`,1.6),k:H(`Kenar payı`,3),o:H(`Halka deliği`,5)},yap:(e,t)=>{uv(t,`h t z k o`);let n=e.yazi(t.metin,t.tip,t.h),r=n.bounds(),i=-(r.min[1]+r.max[1])/2,a=r.max[0]-r.min[0],o=r.max[1]-r.min[1],s=a+2*t.k,c=o+2*t.k,l=-s/2-t.o*.35;return w0(e,[g0(e,b0(e,x0(e,[av(e,s,c,Math.min(c/2,t.k+2)),e.cop(e.C.hull([v0(e,t.o/2+2.6,l),v0(e,t.o/2+2.6,-s/2+t.k)]))]),v0(e,t.o/2,l)),t.t),g0(e,n,t.z+.01,-(r.min[0]+r.max[0])/2,i,t.t-.01)])}},isimlik:{ad:`Masa isimliği`,grup:sv,ara:`yazı tabela ofis`,alan:{metin:H(`Metin`,`FATİH KÜTÜK`,{metin:!0}),tip:H(`Yazı tipi`,`poppins`,{tur:`tip`}),h:H(`Harf boyu`,14),z:H(`Harf kabartması`,1.4),x:H(`Genişlik`,140)},yap:(e,t)=>{uv(t,`h z x`);let n=e.yazi(t.metin,t.tip,t.h),r=n.bounds();if(r.max[0]-r.min[0]>t.x-6)throw Error(`Yazı sığmıyor, genişliği artır`);let i=Math.max(26,t.h*2),a=i*.85,o=ev(e,S0(e,_0(e,[[-a/2,0],[a/2,0],[a/2-i/Math.tan(60*Cn/360),i],[-a/2+3,i]].map(e=>e)),t.x),0,0,-90),s=i/Math.sin(60*Cn/360);return w0(e,[o,E0(e,ev(e,g0(e,n,t.z+.02,-(r.min[0]+r.max[0])/2,s/2-(r.min[1]+r.max[1])/2,-.02),60,0,0),0,-a/2,0)])}},kabartma:{ad:`Kurabiye kalıbı`,grup:sv,ara:`mutfak hamur`,alan:{s:H(`Şekil`,`kalp`,{sec:[[`kalp`,`Kalp`],[`yildiz`,`Yıldız`],[`daire`,`Daire`],[`cicek`,`Çiçek`]]}),d:H(`Genişlik`,60),h:H(`Yükseklik`,14),et:H(`Kesici et`,.9)},yap:(e,t)=>{uv(t,`d h et`);let n=t.d/2,r={kalp:()=>_0(e,t_(t.d)),yildiz:()=>_0(e,e_(5,n,n*.5)),daire:()=>v0(e,n),cicek:()=>x0(e,[v0(e,n*.55),...rv(6,n*.62,(t,r)=>v0(e,n*.38,t,r))])}[t.s](),i=t=>e.cop(r.offset(t,`Round`,2,32));return w0(e,[g0(e,b0(e,i(t.et),r),t.h),g0(e,b0(e,i(t.et+3),r),2.4)])}},skanca:{ad:`S kanca`,grup:sv,ara:`askı`,boy:[0,0,`w`],alan:{d:H(`Kanca çapı`,24),t:H(`Kalınlık`,5),w:H(`Genişlik`,8)},yap:(e,t)=>{uv(t,`d t w`);let n=t.d/2+t.t/2,r=(e,t,r,i)=>Array.from({length:25},(a,o)=>{let s=(r+(i-r)*o/24)*Cn/360;return[e+n*Math.cos(s),t+n*Math.sin(s)]});return g0(e,fv(e,[...r(0,n,-10,270),...r(0,-n,90,-190)],t.t),t.w)}},masakanca:{ad:`Masa kenarı askısı`,grup:sv,ara:`kulaklık çanta`,boy:[0,0,`w`],alan:{m:H(`Masa kalınlığı`,25),d:H(`Kanca açıklığı`,35),w:H(`Genişlik`,22),t:H(`Kalınlık`,6)},yap:(e,t)=>{uv(t,`m d w t`);let n=t.t,r=t.m+.4;return g0(e,x0(e,[fv(e,[[40,r+n/2],[0,r+n/2],[0,-n/2],[0,-t.d*.55-n/2],[t.d*.15,-t.d*.55-n*.8],[t.d,-t.d*.55-n*.8],[t.d+3,-t.d*.2]],n),fv(e,[[0,-n/2],[32,-n/2]],n)]),t.w,-20,0,0)}},aletraf:{ad:`Alet askısı`,grup:sv,ara:`tornavida pense duvar atölye`,alan:{n:H(`Delik sayısı`,6,{tam:!0}),d:H(`Delik çapı`,10),a:H(`Aralık`,24),l:H(`Derinlik`,32),t:H(`Kalınlık`,5),m:H(`Vida (M)`,4,lv)},yap:(e,t)=>{uv(t,`d a l t`);let n=Math.round(t.n);if(n<1||n>12)throw Error(`Delik sayısı 1 ile 12 arasında olmalı`);if(t.a<t.d+3||t.l<t.d+8)throw Error(`Aralık ya da derinlik deliğe göre az`);let r=n*t.a+8,i=t.t,a=n=>E0(e,S0(e,_0(e,[[i-.01,i-.01],[t.l*.8,i-.01],[i-.01,34*.8]]),3),0,n,0),o=n>1?[-1,1].map(e=>e*(r/2-12)):[0];return E0(e,T0(e,w0(e,[m0(e,t.l,r,i,t.l/2),m0(e,i,r,34,i/2),a(r/2-1.5),a(-r/2+1.5)]),[...Array.from({length:n},(r,a)=>h0(e,t.d/2,20,i+(t.l-i)/2,(a-(n-1)/2)*t.a,-1)),...o.map(n=>tv(e,t.m/2+.25,20,0,n,26))]),-t.l/2,0,0)}},matkap:{ad:`Matkap ucu standı`,grup:sv,ara:`uç atölye düzenleyici`,alan:{a:H(`En küçük`,2),b:H(`En büyük`,10),s:H(`Adım`,1),h:H(`Yükseklik`,25),pay:H(`Boşluk`,.4,{min:0})},yap:(e,t)=>{if(uv(t,`a b s h`),t.b<t.a)throw Error(`En büyük en küçükten az olamaz`);let n=[];for(let e=t.a;e<=t.b+1e-6;e+=t.s)n.push(e);if(n.length>40)throw Error(`Uç sayısı fazla`);let r=5,i=n.map(e=>{let t=r+e/2;return r+=e+4,t}),a=r+1,o=t.b+12;if(a>220)throw Error(`Sıra 220 mm'yi geçiyor`);return T0(e,iv(e,a,o,3,t.h),n.map((n,r)=>h0(e,(n+t.pay)/2,t.h,i[r]-a/2,0,3)))}},delikblok:{ad:`Delikli blok`,grup:sv,ara:`pil bit fırça düzenleyici`,alan:{nx:H(`X adet`,6,{tam:!0}),ny:H(`Y adet`,3,{tam:!0}),d:H(`Delik`,7),g:H(`Ara`,4),h:H(`Yükseklik`,18),alt:H(`Altıgen (bit ucu)`,!0)},yap:(e,t)=>{uv(t,`d g h`);let n=Math.round(t.nx),r=Math.round(t.ny),i=t.d+t.g;if(n<1||r<1||n*r>300)throw Error(`Adet 1 ile 300 arasında olmalı`);let a=[];for(let o=0;o<n;o++)for(let s=0;s<r;s++){let c=(o-(n-1)/2)*i,l=(s-(r-1)/2)*i;a.push(t.alt?e.cop(e.cop(e.C.circle(t.d/Math.sqrt(3),6)).translate([c,l])):v0(e,t.d/2,c,l))}return T0(e,iv(e,n*i+t.g+1,r*i+t.g+1,3,t.h),g0(e,x0(e,a),t.h,0,0,2.4))}},ayak:{ad:`Mobilya ayağı`,grup:sv,ara:`takoz cihaz ayak`,boy:[`a`,`a`,`h`],alan:{a:H(`Alt çap`,28),b:H(`Üst çap`,36),h:H(`Yükseklik`,20),m:H(`Vida (M)`,4,lv)},yap:(e,t)=>{uv(t,`a b h`);let n=+t.m;if(Math.min(t.a,t.b)<n*2.4+4||t.h<n*1.5+2)throw Error(`Ayak vidaya göre küçük`);return T0(e,e.cop(e.M.cylinder(t.h,t.a/2,t.b/2,wn(t.b/2))),[h0(e,n/2+.25,t.h+2,0,0,-1),h0(e,n*1.15,t.h-n*1.2,0,0,-.01)])}},koruyucu:{ad:`Köşe koruyucu`,grup:sv,ara:`masa koli nakliye`,alan:{a:H(`Kenar`,35),t:H(`Kalınlık`,3)},yap:(e,t)=>{if(uv(t,`a t`),t.a<3*t.t)throw Error(`Kenar kalınlığa göre küçük`);return T0(e,m0(e,t.a,t.a,t.a),m0(e,t.a,t.a,t.a,t.t,t.t,t.t))}},stoper:{ad:`Kapı takozu`,grup:sv,ara:`stoper kama`,boy:[`x`,`y`,`z`],alan:{x:H(`Boy`,90),y:H(`Genişlik`,30),z:H(`Yükseklik`,28)},yap:(e,t)=>{if(uv(t,`x y z`),t.z<8)throw Error(`Yükseklik en az 8 mm olmalı`);let n=Array.from({length:25},(e,n)=>{let r=n/24;return[t.x/2-r*t.x,2+(t.z-2)*r**1.35]}),r=_0(e,[[-t.x/2,0],[t.x/2,0],...n]),i=[];for(let n=-t.x/2+8;n<t.x/2-8;n+=8)i.push(m0(e,2,t.y+2,.8,n,0,-.01));return T0(e,S0(e,r,t.y),i)}},makara:{ad:`Makara`,grup:sv,ara:`kablo ip tel bobin`,boy:[`d`,`d`,0],alan:{d:H(`Çap`,60),g:H(`Göbek çapı`,24),w:H(`Sarım genişliği`,25),t:H(`Yanak`,2.4),o:H(`Mil deliği`,10)},yap:(e,t)=>{if(uv(t,`d g w t o`),t.g>=t.d-6||t.o>=t.g-3)throw Error(`Göbek ölçüsü uygun değil`);Math.min((t.d-t.g)/2,t.w*.3);let n=t.d/2,r=t.g/2,i=t.w+2*t.t;return C0(e,[[t.o/2,0],[n,0],[n,t.t],[r,t.t+.01],[r,i-t.t-(n-r)*.7>t.t+1?i-t.t-(n-r)*.7:t.t+1],[n,i-t.t],[n,i],[t.o/2,i]])}},zar:{ad:`Zar`,grup:sv,ara:`oyun`,boy:[`a`,`a`,`a`],alan:{a:H(`Kenar`,18)},yap:(e,t)=>{uv(t,`a`);let n=t.a,r=e.cop(m0(e,n,n,n).intersect(E0(e,e.cop(e.M.sphere(n*.71,64)),0,0,n/2))),i=e.cop(e.M.sphere(n*.1,20)),a=n*.24,o={1:[[0,0]],2:[[-a,-a],[a,a]],3:[[-a,-a],[0,0],[a,a]],4:[[-a,-a],[a,a],[-a,a],[a,-a]],5:[[-a,-a],[a,a],[-a,a],[a,-a],[0,0]],6:[[-a,-a],[-a,0],[-a,a],[a,-a],[a,0],[a,a]]},s=n/2,c=[];for(let[t,r]of[[1,(e,t)=>[e,t,n]],[6,(e,t)=>[e,t,0]],[2,(e,t)=>[e,-s,s+t]],[5,(e,t)=>[e,s,s+t]],[3,(e,t)=>[s,e,s+t]],[4,(e,t)=>[-s,e,s+t]]])for(let n of o[t])c.push(E0(e,i,...r(...n)));return T0(e,r,c)}},kalkup:{ad:`Kalibrasyon küpü`,grup:cv,ara:`20mm test xyz`,alan:{a:H(`Kenar`,20)},yap:(e,t)=>{uv(t,`a`);let n=t.a,r=n*.55,i=t=>{let n=e.yazi(t,`poppins`,r),i=n.bounds();return g0(e,n,2,-(i.min[0]+i.max[0])/2,-(i.min[1]+i.max[1])/2,-1)};return T0(e,m0(e,n,n,n),[E0(e,ev(e,i(`X`),90,0,0),0,-n/2,n/2),E0(e,ev(e,i(`Y`),90,0,90),n/2,0,n/2),E0(e,i(`Z`),0,0,n)])}},tolerans:{ad:`Geçme payı testi`,grup:cv,ara:`tolerans boşluk deneme`,alan:{d:H(`Pim çapı`,8),h:H(`Kalınlık`,8)},yap:(e,t)=>{uv(t,`d h`);let n=[.1,.15,.2,.25,.3,.4],r=t.d+7,i=n.length*r+4,a=t.d+18,o=e=>(e-(n.length-1)/2)*r;return w0(e,[T0(e,iv(e,i,a,3,t.h),n.flatMap((n,r)=>{let i=e.yazi(String(n).slice(1),`poppins`,4.5),s=i.bounds();return[h0(e,t.d/2+n,t.h+2,o(r),3.5,-1),g0(e,i,1,o(r)-(s.min[0]+s.max[0])/2,-a/2+2.2,t.h-.6)]})),h0(e,t.d/2,t.h*2.2,0,-a/2-t.d,0)])}},cikintitest:{ad:`Çıkıntı testi`,grup:cv,ara:`overhang açı destek`,alan:{w:H(`Genişlik`,12)},yap:(e,t)=>{uv(t,`w`);let n=[30,40,50,60,70];return w0(e,[m0(e,n.length*22,t.w+6,2),...n.map((n,r)=>{let i=n*Cn/360,a=(r-2)*22-9,o=13*Math.sin(i),s=13*Math.cos(i);return E0(e,S0(e,_0(e,[[a,0],[a+5,0],[a+5,3],[a+5+o,3+s],[a,3+s]]),t.w),0,0,1.99)})])}},koprutest:{ad:`Köprü testi`,grup:cv,ara:`bridge deneme`,alan:{w:H(`Genişlik`,8),h:H(`Yükseklik`,12)},yap:(e,t)=>{uv(t,`w h`);let n=[10,20,30,40],r=n.reduce((e,t)=>e+t,0)+25,i=[m0(e,r,t.w,1.6),m0(e,r,t.w,1.6,0,0,t.h)],a=-r/2;for(let r of[...n,0])i.push(m0(e,5,t.w,t.h+1.6,a+2.5)),a+=5+r;return w0(e,i)}},katman:{ad:`İlk katman testi`,grup:cv,ara:`tabla ayar yatak seviye`,alan:{x:H(`Tabla alanı`,160),z:H(`Katman`,.2)},yap:(e,t)=>{if(uv(t,`x z`),t.x<60)throw Error(`Alan en az 60 mm olmalı`);let n=t.x/2-12.5;return w0(e,[[0,0],[n,n],[-n,n],[n,-n],[-n,-n]].map(([n,r])=>m0(e,25,25,t.z,n,r)))}}},hv=[`Bağlantı`,`Delikler`,`Mekanik`,`Elektronik`,`Su ve boru`,`Temel`,`Ev ve atölye`,`Deneme baskıları`],gv={...ur,...y_,..._1,...p0,...mv};for(let e of Object.values(gv)){e.grup===`Temel`&&e.esnek===void 0&&(e.esnek=!0);for(let t of Object.values(e.alan))t.tur===`tip`&&(t.sec=Object.entries(Eh))}var _v={yuvarla:`M4 20V12a8 8 0 018-8h8M4 20h16V4|M4 12a8 8 0 018-8`,pah:`M4 20V12l8-8h8v16z`,cek:`M4 20V13h16v7zM12 13V3M8.500 6.500L12 3l3.500 3.500`,kabuk:`M4 5v15h16V5M8 5v11h8V5M4 5h4M16 5h4`,bol:`M4 5h6v14H4zM14 5h6v14h-6zM12 2v20`,cakisma:`M4 4h11v11H4zM9 9h11v11H9z|M9 9h6v6H9z`,geri:`M9 5L4 10l5 5M4 10h10a5 5 0 010 10h-3`,ileri:`M15 5l5 5-5 5M20 10H10a5 5 0 000 10h3`,kopya:`M8 8h12v12H8zM4 16V4h12`,yapistir:`M8 5H5v16h14V5h-3M9 3h6v4H9z`,cogalt:`M4 4h10v10H4zM10 18v2h10V10h-2M17 13v4M15 15h4`,sil:`M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6`,birlestir:`M4 4h11v5h5v11H9v-5H4z`,coz:`M4 4h9v9H4zM11 16v4h9v-9h-4`,kesisim:`M4 4h11v11H4zM9 9h11v11H9z|M9 9h6v6H9z`,delik:`M4 4h16v16H4z|M12 8a4 4 0 100 8 4 4 0 000-8z`,hizala:`M12 3v18M6 6h12v4H6zM8 14h8v4H8z`,aynala:`M12 3v18M9 7L3 18h6zM15 7l6 11h-6z`,dizi:`M3 3h5v5H3zM10 3h5v5h-5zM3 10h5v5H3zM10 10h5v5h-5zM18 5v12M5 18h12M20 19l-2 2-2-2`,yuzey:`M3 16l9 5 9-5-9-5zM12 3v9M8.5 8.500L12 12l3.500-3.500`,indir:`M4 20h16M12 4v11M7.500 10.500L12 15l4.500-4.500`,olc:`M3 15L15 3l6 6L9 21zM7 11l2 2M10 8l2.500 2.500M13 5l2 2`,kesit:`M4 4h16v16H4zM4 14L14 4M4 20L20 4M10 20L20 10`,cikinti:`M5 20V5h14v5H10v10z|M12 14l2 2 2-2 2 2`,ara:`M10.500 4a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM15.500 15.500L21 21`,ev:`M4 11l8-7 8 7v9H4z`,sigdir:`M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5`,arti:`M12 5v14M5 12h14`,eksi:`M5 12h14`,kilit:`M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3`,goz:`M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z|M12 9.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z`,kapali:`M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM4 20L20 4`,klasor:`M3 6h7l2 2h9v11H3z`,cizim:`M4 20l1-4L16.500 4.500l3 3L8 19zM14 7l3 3`,don:`M5 14a7 7 0 1012-6M17 3v5h-5`,disa:`M12 15V4M8 8l4-4 4 4M5 14v6h14v-6`,ice:`M12 4v11M8 11l4 4 4-4M5 14v6h14v-6`,yardim:`M9 9a3 3 0 115 2.200c-1.200 1-2 1.500-2 3M12 18v.5`,kapat:`M6 6l12 12M18 6L6 18`,izgara:`M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z`,gunes:`M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2`,ay:`M20 14.500A8.500 8.500 0 119.500 4a7 7 0 0010.500 10.500z`,asagi:`M6 9l6 6 6-6`,yukari:`M6 15l6-6 6 6`,kati:`M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9`,kesici:`M4 8h16v12H4z|M8 3h8v11H8z`},vv=(e,t=20)=>`<svg class="sim" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${(_v[e]||``).split(`|`).map((e,t)=>`<path d="${e}"${t?` fill="currentColor" fill-opacity=".35"`:``}/>`).join(``)}</svg>`,yv=e=>document.querySelector(e),bv=e=>Math.round(e*1e3)/1e3||0,xv=e=>String(Math.round(e*100)/100).replace(`.`,`,`);function Sv(e,t,n,r){if(!n)return[];let i=t[0]-e[0],a=t[1]-e[1],o=Math.hypot(i,a);if(!o)return[];let s=4*Math.atan(n),c=o/2/Math.sin(s/2),l=o/2/Math.tan(s/2),u=(e[0]+t[0])/2-a/o*l,d=(e[1]+t[1])/2+i/o*l,f=Math.atan2(e[1]-d,e[0]-u),p=r||Math.max(4,Math.ceil(Math.abs(s)*Math.max(Math.abs(c),3)/.8),Math.ceil(Math.abs(s)/.16));return Array.from({length:Math.min(p,180)-1},(e,t)=>{let n=f+s*(t+1)/Math.min(p,180);return[u+Math.abs(c)*Math.cos(n),d+Math.abs(c)*Math.sin(n)]})}function Cv(e,t){let n=[];return e.forEach((r,i)=>{n.push([r[0],r[1]]),r[2]&&(i<e.length-1||!t)&&n.push(...Sv(r,e[(i+1)%e.length],r[2]))}),n}var wv=e=>Array.from({length:e.k},(t,n)=>{let r=(e.aci||0)*Math.PI/180+n/e.k*2*Math.PI;return[e.m[0]+e.r*Math.cos(r),e.m[1]+e.r*Math.sin(r)]});function Tv(e,t,n){let r=t[0]-e[0],i=t[1]-e[1],a=Math.hypot(r,i);if(a<1e-6)return 0;let o=((n[0]-e[0])*r+(n[1]-e[1])*i)/a-a/2,s=(-(n[0]-e[0])*i+(n[1]-e[1])*r)/a;if(Math.abs(s)<.15)return 0;let c=(o*o+s*s-a*a/4)/(2*s),l=Math.hypot(a/2,c);return-(s>0?c+l:c-l)/(a/2)}function Ev(e){let t=e.filter((t,n)=>{let r=e[(n+e.length-1)%e.length],i=e[(n+1)%e.length],a=[t[0]-r[0],t[1]-r[1]],o=[i[0]-t[0],i[1]-t[1]];return(a[0]*o[0]+a[1]*o[1])/(Math.hypot(...a)*Math.hypot(...o)||1)<.94}),n=e.map(e=>e[0]),r=e.map(e=>e[1]);return[...t,[bv((Math.min(...n)+Math.max(...n))/2),bv((Math.min(...r)+Math.max(...r))/2)]]}var ey=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],ty=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ny=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],ry=e=>Math.hypot(...e),iy=e=>{let t=ry(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},ay=Math.cos(24*Math.PI/180);function oy({v:e,u:t}){let n=new Map,r=[],i=new Uint32Array(e.length/3);for(let t=0;t<i.length;t++){let a=`${Math.round(e[t*3]*2e3)},${Math.round(e[t*3+1]*2e3)},${Math.round(e[t*3+2]*2e3)}`,o=n.get(a);o===void 0&&(o=r.length,n.set(a,o),r.push([e[t*3],e[t*3+1],e[t*3+2]])),i[t]=o}let a=[],o=[],s=new Map,c=(e,t)=>e*r.length+t;for(let e=0;e<t.length;e+=3){let n=i[t[e]],l=i[t[e+1]],u=i[t[e+2]];if(n===l||l===u||n===u)continue;let d=ny(ey(r[l],r[n]),ey(r[u],r[n]));if(ry(d)<1e-9)continue;let f=a.length;a.push([n,l,u]),o.push(iy(d));for(let[e,t]of[[n,l],[l,u],[u,n]])s.set(c(e,t),f)}let l=[],u=new Map;for(let[e,t]of s){let n=Math.floor(e/r.length),i=e%r.length,a=s.get(c(i,n));if(n>i||a===void 0||ty(o[t],o[a])>ay)continue;let d=l.length;l.push({a:n,b:i,n1:o[t],n2:o[a]});for(let e of[n,i])(u.get(e)||u.set(e,[]).get(e)).push(d)}let d=new Int32Array(l.length).fill(-1),f=[],p=(e,t)=>iy(ey(r[t===e.a?e.b:e.a],r[t]));for(let e=0;e<l.length;e++){if(d[e]>=0)continue;let t=[],n=f.length;d[e]=n;let r=(e,t)=>{let r=[],i=e,a=t;for(;;){let e=p(l[i],a).map(e=>-e),t=u.get(a).filter(t=>t!==i&&d[t]<0&&ty(e,p(l[t],a))>.8);if(t.length!==1||u.get(a).filter(t=>t!==i&&ty(e,p(l[t],a))>.8).length!==1)break;i=t[0],d[i]=n;let o=l[i].a===a?l[i].b:l[i].a;r.push([a,o,i]),a=o}return r},i=r(e,l[e].b),a=r(e,l[e].a).reverse().map(([e,t,n])=>[t,e,n]);t.push(...a,[l[e].a,l[e].b,e],...i),f.push({nokta:[t[0][0],...t.map(e=>e[1])],parca:t.map(([e,,t])=>l[t].a===e?[l[t].n1,l[t].n2]:[l[t].n2,l[t].n1]),kapali:t.length>2&&t[0][0]===t.at(-1)[1]})}return{P:r,U:a,N:o,kenar:l,zincir:f,yari:s,anah:c}}function sy(e,t){let n=1e9,r=-1;return e.zincir.forEach((i,a)=>{for(let o=1;o<i.nokta.length;o++){let s=e.P[i.nokta[o-1]],c=ey(e.P[i.nokta[o]],s),l=Math.max(0,Math.min(1,ty(ey(t,s),c)/(ty(c,c)||1))),u=ry(ey(t,[s[0]+c[0]*l,s[1]+c[1]*l,s[2]+c[2]*l]));u<n-1e-7&&(n=u,r=a)}}),r<0?null:{z:e.zincir[r],i:r,uzak:n}}function cy(e,t,n){let r=1e9,i=-1;if(e.U.forEach(([a,o,s],c)=>{if(ty(e.N[c],n)<.995)return;let l=function(e,t,n,r,i){let a=ty(ey(e,t),i),o=[e[0]-i[0]*a,e[1]-i[1]*a,e[2]-i[2]*a],s=!0,c=1e9;for(let[a,l]of[[t,n],[n,r],[r,t]]){let t=ey(l,a);ty(ny(t,ey(o,a)),i)<0&&(s=!1);let n=Math.max(0,Math.min(1,ty(ey(e,a),t)/(ty(t,t)||1)));c=Math.min(c,ry(ey(e,[a[0]+t[0]*n,a[1]+t[1]*n,a[2]+t[2]*n])))}return s?Math.abs(a):c}(t,e.P[a],e.P[o],e.P[s],e.N[c]);l<r&&(r=l,i=c)}),i<0)return null;let a=e.N[i],o=ty(a,e.P[e.U[i][0]]),s=new Set([i]),c=[i];for(;c.length;){let t=c.pop(),[n,r,i]=e.U[t];for(let[t,l]of[[n,r],[r,i],[i,n]]){let n=e.yari.get(e.anah(l,t));n===void 0||s.has(n)||ty(e.N[n],a)<.9998||Math.abs(ty(a,e.P[e.U[n][0]])-o)>.02||(s.add(n),c.push(n))}}let l=new Map;for(let t of s){let[n,r,i]=e.U[t];for(let[t,a]of[[n,r],[r,i],[i,n]]){let n=e.yari.get(e.anah(a,t));n!==void 0&&s.has(n)||(l.get(t)||l.set(t,[]).get(t)).push(a)}}let u=[];for(let[t]of l)for(;l.get(t)?.length;){let n=[t],r=l.get(t).pop(),i=1e5;for(;r!==t&&i--;){n.push(r);let e=l.get(r);if(!e?.length)break;r=e.pop()}n.length>2&&u.push(n.map(t=>e.P[t]))}return{n:a,halka:u,ucgen:[...s],uzak:r}}function ly(e){let t=iy(Math.abs(e[2])>.9?ny([0,1,0],e):ny([0,0,1],e));return{x:t,y:ny(e,t)}}var uy={yuvarla:[`Kenar yuvarlatma`,`r`,`Yarıçap`],pah:[`Pah`,`r`,`Pah`],cek:[`Yüz çekme`,`m`,`Uzaklık`],kabuk:[`İçini boşaltma`,`et`,`Et kalınlığı`],kes:[`Kesme`,`o`,`Konum (%)`]},dy=e=>{let t=e.boundingBox();return{a:t.min,w:[0,1,2].map(e=>t.max[e]-t.min[e]||1)}},fy=(e,t)=>t.map((t,n)=>e.a[n]+t*e.w[n]),py=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],my=e=>{let t=e.getMesh(),n=t.numProp;return{v:n===3?t.vertProperties:Float32Array.from({length:t.numVert*3},(e,r)=>t.vertProperties[Math.floor(r/3)*n+r%3]),u:t.triVerts}};function hy(e,t,n,r,i,a){let o=r.parca.length,s=r.nokta.map(e=>n.P[e]),c=[],l=[],u=r.parca.map(([e,t],n)=>{let r=iy(ey(s[n+1],s[n])),i=iy(ny(e,r));return{t:r,n1:e,n2:t,d1:i,d2:iy(ny(r,t)),ic:ty(i,t)<0}}),d=u.filter(e=>e.ic).length*2>=o;for(let e=0;e<=o;e++){let t=u[e===0?r.kapali?o-1:0:e-1],n=u[e===o?r.kapali?0:o-1:e],f=(e,t)=>{let n=iy(py(e,t));return n.map(t=>t/Math.max(.4,ty(n,e)))},p=iy(py(t.t,n.t)),m=f(t.d1,n.d1),h=f(t.d2,n.d2),g=iy(m),_=iy(h),v=Math.acos(Math.max(-1,Math.min(1,ty(g,_))));if(v<.15||v>3.05)throw Error(`Bu kenarın açısı uygun değil`);let y=a===`pah`?i:i/Math.tan(v/2),b=r.kapali||e>0&&e<o?s[e]:py(s[e],p,e?.02:-.02),x=iy(py(g,_)).map(e=>+-e),S=py(b,m,y),C=py(b,h,y),w=[],T=n.n1,E=n.n2,D=d?1:-1;if(w.push(py(b,x,.04)),w.push(py(S,T,.02*D)),a===`pah`)w.push(S,C);else{let e=py(b,iy(py(g,_)),i/Math.sin(v/2)),t=ey(S,e),n=ey(C,e),r=Math.PI-v,a=Math.max(4,Math.min(20,Math.ceil(r/Math.PI*24))),o=iy(t),s=iy(n),c=Math.acos(Math.max(-1,Math.min(1,ty(o,s))));for(let r=0;r<=a;r++){let i=r/a,l=Math.sin((1-i)*c)/Math.sin(c),u=Math.sin(i*c)/Math.sin(c);w.push(py(py(e,o,l*ry(t)),s,u*ry(n)))}}w.push(py(C,E,.02*D)),c.push(w),l.push([S,C])}if(gy(s,l)){let n=r.kapali&&function(e,t,n,r,i,a){let o=[r[0].n1,r[0].n2].find(e=>r.every(t=>ty(t.n1,e)>.9999&&Math.abs(ty(t.n2,e))<.01||ty(t.n2,e)>.9999&&Math.abs(ty(t.n1,e))<.01));if(!o||!r.every(e=>e.ic))return null;let{x:s,y:c}=ly(o),l=n[0],u=n.map(e=>{let t=ey(e,l);return[ty(t,s),ty(t,c)]}),d=Math.abs(u.reduce((e,[t,n],r)=>{let[i,a]=u[(r+1)%u.length];return e+t*a-n*i},0)/2),f=t.cop(e.CrossSection.hull(u));if(Math.abs(f.area()-d)>d*.001)return null;let p=[],m=[],h=e=>{let n=e>1e-6?t.cop(f.offset(-e,`Miter`,4)):f;if(n.isEmpty())throw Error(vy);return n.toPolygons().flat()},g=(e,t)=>e.forEach(([e,n])=>m.push([e,n,t])),_=a===`pah`?1:12;for(let e=0;e<=_;e++){let t=e/_*Math.PI/2;p.push(a===`pah`?[i*(1-e),i*e]:[i*(1-Math.sin(t)),i*(1-Math.cos(t))])}for(let[e,t]of p)g(h(e),-t);g(h(0),-i-.1);let v=([e,t,n])=>l.map((r,i)=>r+s[i]*e+c[i]*t+o[i]*n),y=[...s,0,...c,0,...o,0,...l,1],b=t.cop(t.cop(e.Manifold.extrude(t.cop(f.offset(.05,`Miter`,4)),i+.05)).translate([0,0,-i])),x=t.cop(t.cop(e.Manifold.extrude(t.cop(f.offset(-i,`Miter`,4)),.11)).translate([0,0,-.01])),S=t.cop(t.cop(t.cop(b.subtract(t.cop(e.Manifold.hull(m)))).subtract(x)).transform(y)),C=h(i),w=n.map((e,t)=>[e,n[(t+1)%n.length],ty(r[t].n1,o)>.9?r[t].n2:r[t].n1]).sort((e,t)=>ry(ey(t[1],t[0]))-ry(ey(e[1],e[0])));return{m:S,disbukey:!0,iz:[0,1,2,3,4].map(e=>{let[t,n,r]=w[e%w.length];return[[v([...C[Math.floor(e*C.length/5)],0]),o,.05],[py(py(t,n).map(e=>e/2),o,-i),r,.05]]})}}(e,t,s.slice(0,o),u,i,a);if(n)return n;throw Error(_y)}let f=function(e,t,n,r){let i=[0];for(let t=1;t<e.length;t++)i.push(i[t-1]+ry(ey(e[t],e[t-1])));return[.1,.3,.5,.7,.9].map(e=>{let a=e*i.at(-1),o=0;for(;o<t.length-1&&i[o+1]<a;)o++;let s=(a-i[o])/(i[o+1]-i[o]||1),c=e=>py(n[o][e].map(e=>e*(1-s)),n[o+1][e],s);return[[c(0),t[o].n1,r],[c(1),t[o].n2,r]]})}(s,u,l,Math.min(.2,.05+i*.1)),p=c[0].length,m=[],h=[],g=r.kapali?o:o+1;for(let e=0;e<g;e++)for(let t of c[e])m.push(...t);for(let e=0;e<o;e++){let t=r.kapali?(e+1)%o:e+1;for(let n=0;n<p;n++){let r=(n+1)%p,i=e*p+n,a=e*p+r,o=t*p+n,s=t*p+r;h.push(i,a,s,i,s,o)}}if(!r.kapali)for(let e=1;e<p-1;e++)h.push(0,e+1,e),h.push(o*p,o*p+e,o*p+e+1);let _=n=>{let r=new e.Mesh({numProp:3,vertProperties:Float32Array.from(m),triVerts:Uint32Array.from(n)});r.merge();try{return t.cop(new e.Manifold(r))}catch{throw Error(_y)}},v=_(h);return v.volume()<0&&(v=_(h.flatMap((e,t)=>t%3?[]:[h[t],h[t+2],h[t+1]]))),{m:v,disbukey:d,iz:f}}var gy=(e,t)=>t.some((n,r)=>r&&[0,1].some(i=>{let a=ey(e[r],e[r-1]);return ty(ey(n[i],t[r-1][i]),a)<-.001*ty(a,a)})),_y=`Bu kenarda temiz bir sonuç çıkmıyor. Ölçüyü değiştir ya da başka kenar seç`,vy=`Bu ölçü kenara sığmıyor, küçült`;function yy(e,t,n){let{x:r,y:i}=ly(n.n),a=n.halka[0][0];return{c:t.cop(new e.CrossSection(n.halka.map(e=>e.map(e=>{let t=ey(e,a);return[ty(t,r),ty(t,i)]})))),mat:[...r,0,...i,0,...n.n,0,...a,1]}}function by(e,t,n){return e.cop(t.transform(n))}function xy(e,t,n,r,i){let a=dy(n),o=Math.max(2,Math.hypot(...a.w)*.1);if(r.t===`yuvarla`||r.t===`pah`){let s=i(r.r);if(!(s>0))throw Error(`Yarıçap sıfırdan büyük olmalı`);let c=oy(my(n)),l=new Set,u=[],d=[],f=[];for(let n of r.k){let i=sy(c,fy(a,n));if(!i||i.uzak>o)throw Error(`İşlemin kenarı artık yok. İşlemi sil ya da yeniden seç`);if(l.has(i.i))continue;l.add(i.i);let p=hy(e,t,c,i.z,s,r.t);f.push(p),(p.disbukey?u:d).push(p.m)}let p=n;d.length&&(p=t.cop(p.add(t.cop(e.Manifold.union(d))))),u.length&&(p=t.cop(p.subtract(t.cop(e.Manifold.union(u)))));let m=p.boundingBox();if(p.isEmpty()||!u.length&&[0,1,2].some(e=>m.min[e]<a.a[e]-.1||m.max[e]>a.a[e]+a.w[e]+.1))throw Error(vy);return function(e,t,n){for(let{iz:r}of n)for(let n of[0,1]){let i=r.map(e=>e[n]),a=e.windingNumber(i.map(([e,t])=>py(e,t,-1e-4))),o=e.windingNumber(i.map(([e,t])=>py(e,t,1e-4))),s=i.map(([e,t,n],r)=>py(e,t,a[r]>0&&o[r]<1?-1e-4:-n));for(let n of[e,t]){let e=n.windingNumber(s);if(e[2]<1&&e.filter(e=>e<1).length>2)throw Error(vy)}}let r=e=>{let t=e.decompose(),n=t.length;return t.forEach(e=>e.delete()),n};if(t.genus()!==e.genus()||r(t)!==r(e))throw Error(_y)}(n,p,f),p}if(r.t===`cek`){let s=i(r.m);if(!s)return n;let c=oy(my(n)),l=n;for(let[n,i]of r.y){let r=cy(c,fy(a,n),i);if(!r||r.uzak>o)throw Error(`İşlemin yüzü artık yok. İşlemi sil ya da yeniden seç`);let{c:u,mat:d}=yy(e,t,r),f=by(t,t.cop(t.cop(e.Manifold.extrude(u,Math.abs(s)+.02)).translate([0,0,s>0?-.02:s])),d);l=t.cop(s>0?l.add(f):l.subtract(f))}if(l.isEmpty())throw Error(`Parçadan geriye bir şey kalmadı`);return l}if(r.t===`kabuk`){let a=i(r.et);if(!(a>0))throw Error(`Et kalınlığı sıfırdan büyük olmalı`);return function(e,t,n,r,i){let a=e.Manifold,o=oy(my(n)),s=dy(n),c=i.map(([e,t])=>cy(o,fy(s,e),t));if(c.some(e=>!e||e.uzak>Math.max(2,Math.hypot(...s.w)*.1)))throw Error(`Açık bırakılacak yüz bulunamadı`);if(2*r>=Math.min(...s.w))throw Error(`Et kalınlığı parçaya göre fazla`);let l=t.cop(n.hull()),u=e=>c.some(t=>ty(t.n,e)>.9998),d;if(l.volume()-n.volume()<n.volume()*.002){let i=new Map;if(o.U.forEach(([e],t)=>{let n=o.N[t],r=ty(n,o.P[e]);i.set(n.map(e=>Math.round(e*400)).join()+`|`+Math.round(r*20),[n,r])}),i.size>900){d=t.cop(t.cop(t.cop(n.translate(s.a.map((e,t)=>-e-s.w[t]/2))).scale(s.w.map(e=>(e-2*r)/e))).translate(s.a.map((e,t)=>e+s.w[t]/2)));for(let n of c){let{c:i,mat:o}=yy(e,t,n),s=t.cop(i.offset(-r,`Round`,2,48));d=t.cop(d.add(by(t,t.cop(t.cop(a.extrude(s,2*r+1)).translate([0,0,-2*r])),o)))}}else{d=t.cop(t.cop(a.cube(s.w.map(e=>e+4))).translate(s.a.map(e=>e-2)));for(let[e,n]of i.values())u(e)||(d=t.cop(d.trimByPlane(e.map(e=>-e),-(n-r))))}}else{let i=c[0]||cy(o,[s.a[0]+s.w[0]/2,s.a[1]+s.w[1]/2,s.a[2]],[0,0,-1]),l=i&&yy(e,t,i),u=!1;if(l){let e=-o.P.map(e=>ty(ey(e,i.halka[0][0]),i.n)).reduce((e,t)=>Math.min(e,t),0),s=by(t,t.cop(t.cop(a.extrude(l.c,e)).translate([0,0,-e])),l.mat);if(Math.abs(s.volume()-n.volume())<n.volume()*.002&&c.length<3){let n=t.cop(l.c.offset(-r,`Round`,2,48));if(n.isEmpty())throw Error(`Et kalınlığı parçaya göre fazla`);let o=c.length>1&&ty(c[1].n,i.n)<-.99?-1:r;if(c.length>1&&o===r)throw Error(`Bu şekilde yalnız karşılıklı iki yüz açık bırakılabilir`);let s=c.length?1:-r;d=by(t,t.cop(t.cop(a.extrude(n,e-o+s)).translate([0,0,-e+o])),l.mat),u=!0}}if(!u){if(o.U.length>700)throw Error(`Bu şekil içini boşaltmak için fazla karmaşık. Birleştirmeden önce parçaları tek tek boşalt`);d=t.cop(n.minkowskiDifference(t.cop(a.sphere(r,8))));for(let n of c){let{c:i,mat:o}=yy(e,t,n),s=t.cop(i.offset(-r,`Round`,2,32));d=t.cop(d.add(by(t,t.cop(t.cop(a.extrude(s,r+1.02)).translate([0,0,-r-.02])),o)))}}}if(d.isEmpty())throw Error(`Et kalınlığı parçaya göre fazla`);return t.cop(n.subtract(d))}(e,t,n,a,r.y||[])}if(r.t===`kes`){let o=[0,0,0],s=Math.max(0,Math.min(100,i(r.o)))/100;o[r.e]=1;let c=a.a[r.e]+a.w[r.e]*s,l=t.cop(r.ust?n.trimByPlane(o,c):n.trimByPlane(o.map(e=>-e),-c));if(l.isEmpty())throw Error(`Kesim parçanın dışında kaldı`);if(r.pim){let{x:a,y:s}=ly(o),u=[...a,0,...s,0,...o,0,...o.map(e=>e*c),1],d=t.cop(n.transform(Sy(a,s,o))),f=t.cop(d.slice(c-1e-4)),p=i(r.pim)/2,m=function(e,t,n){let r=e.cop(t.offset(-(n+1.2),`Round`,2,24));if(r.isEmpty())return[];let i=r.toPolygons().flat();if(!i.length)return[];let a=-1,o=[i[0]],s=i.length>160?i.filter((e,t)=>t%Math.ceil(i.length/160)===0):i;for(let e of s)for(let t of s){let r=Math.hypot(e[0]-t[0],e[1]-t[1]);r>a&&(a=r,o=r>3*n+2?[e,t]:[e])}return o}(t,f,p);if(!m.length)throw Error(`Kesit pim için dar`);l=t.cop(l.subtract(t.cop(e.Manifold.union(m.map(n=>t.cop(t.cop(t.cop(e.Manifold.cylinder(16,p+.15,p+.15,28)).translate([n[0],n[1],-8])).transform(u)))))))}return l}throw Error(`Bilinmeyen işlem: ${r.t}`)}var Sy=(e,t,n)=>[e[0],t[0],n[0],0,e[1],t[1],n[1],0,e[2],t[2],n[2],0,0,0,0,1];function Cy(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function wy(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var Ty={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Ey=class extends y{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new tt(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new me(5,5,5),i=new vt({name:`CubemapFromEquirect`,uniforms:pn(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new we(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=ae),new ft(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},e2=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new ft(1,10,null),this._boxMesh=new we(new me(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=i2(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=r2(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=i2(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=r2(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function t2(e,t,n){return new Ey(e,{minFilter:m,generateMipmaps:t,type:te,colorSpace:B,depthBuffer:n})}function n2(e,t,n){return new vt({name:e,uniforms:t,vertexShader:Ty.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function r2(e){return n2(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function i2(e){return n2(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var a2=256,o2=256,s2=512,c2=class{constructor(e){this._cubeMapGenerator=new e2(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(I(6/i),16),a2),o=Math.min(2*a,o2),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=t2(a,!1,!1),n.texture.minFilter=ae);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=n2(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(I(n),o2),s2);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=t2(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},Y={common:{diffuse:{value:new R(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new j},alphaMap:{value:null},alphaMapTransform:{value:new j},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new j}},envmap:{envMap:{value:null},envMapRotation:{value:new j},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new j}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new j}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new j},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new j},normalScale:{value:new E(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new j},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new j}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new j}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new j}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new R(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new R(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new j},alphaTest:{value:0},uvTransform:{value:new j}},sprite:{diffuse:{value:new R(0xffffff)},opacity:{value:1},center:{value:new E(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new j},alphaMap:{value:null},alphaMapTransform:{value:new j},alphaTest:{value:0}}},l2={basic:{uniforms:bt([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.fog]),vertexShader:Ty.meshbasic_vert,fragmentShader:Ty.meshbasic_frag},lambert:{uniforms:bt([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new R(0)},envMapIntensity:{value:1}}]),vertexShader:Ty.meshlambert_vert,fragmentShader:Ty.meshlambert_frag},phong:{uniforms:bt([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new R(0)},specular:{value:new R(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ty.meshphong_vert,fragmentShader:Ty.meshphong_frag},standard:{uniforms:bt([Y.common,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.roughnessmap,Y.metalnessmap,Y.fog,Y.lights,{emissive:{value:new R(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ty.meshphysical_vert,fragmentShader:Ty.meshphysical_frag},toon:{uniforms:bt([Y.common,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.gradientmap,Y.fog,Y.lights,{emissive:{value:new R(0)}}]),vertexShader:Ty.meshtoon_vert,fragmentShader:Ty.meshtoon_frag},matcap:{uniforms:bt([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,{matcap:{value:null}}]),vertexShader:Ty.meshmatcap_vert,fragmentShader:Ty.meshmatcap_frag},points:{uniforms:bt([Y.points,Y.fog]),vertexShader:Ty.points_vert,fragmentShader:Ty.points_frag},dashed:{uniforms:bt([Y.common,Y.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ty.linedashed_vert,fragmentShader:Ty.linedashed_frag},depth:{uniforms:bt([Y.common,Y.displacementmap]),vertexShader:Ty.depth_vert,fragmentShader:Ty.depth_frag},normal:{uniforms:bt([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,{opacity:{value:1}}]),vertexShader:Ty.meshnormal_vert,fragmentShader:Ty.meshnormal_frag},sprite:{uniforms:bt([Y.sprite,Y.fog]),vertexShader:Ty.sprite_vert,fragmentShader:Ty.sprite_frag},background:{uniforms:{uvTransform:{value:new j},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ty.background_vert,fragmentShader:Ty.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new j}},vertexShader:Ty.backgroundCube_vert,fragmentShader:Ty.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ty.cube_vert,fragmentShader:Ty.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ty.equirect_vert,fragmentShader:Ty.equirect_frag},distance:{uniforms:bt([Y.common,Y.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ty.distance_vert,fragmentShader:Ty.distance_frag},shadow:{uniforms:bt([Y.lights,Y.fog,{color:{value:new R(0)},opacity:{value:1}}]),vertexShader:Ty.shadow_vert,fragmentShader:Ty.shadow_frag}};l2.physical={uniforms:bt([l2.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new j},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new j},clearcoatNormalScale:{value:new E(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new j},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new j},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new j},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new j},sheen:{value:0},sheenColor:{value:new R(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new j},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new j},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new j},transmissionSamplerSize:{value:new E},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new j},attenuationDistance:{value:0},attenuationColor:{value:new R(0)},specularColor:{value:new R(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new j},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new j},anisotropyVector:{value:new E},anisotropyMap:{value:null},anisotropyMapTransform:{value:new j}}]),vertexShader:Ty.meshphysical_vert,fragmentShader:Ty.meshphysical_frag};var u2={r:0,b:0,g:0},d2=new fe,f2=new j;f2.set(-1,0,0,0,1,0,0,0,1);function p2(e,t,n,r,i,a){let o=new R(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function g(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new c2(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function _(t,r){t.getRGB(u2,h(e)),n.buffers.color.setClear(u2.r,u2.g,u2.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,_(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,_(o,s)},render:function(t){let r=!1,i=g(t);i===null?_(o,s):i&&i.isColor&&(_(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=g(n);i&&i.isCubeTexture?(l===void 0&&(l=new we(new me(1,1,1),new vt({name:`BackgroundCubeMaterial`,uniforms:pn(l2.backgroundCube.uniforms),vertexShader:l2.backgroundCube.vertexShader,fragmentShader:l2.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(d2.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(f2),l.material.toneMapped=Te.getTransfer(i.colorSpace)!==xe,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new we(new yt(2,2),new vt({name:`BackgroundMaterial`,uniforms:pn(l2.background.uniforms),vertexShader:l2.background.vertexShader,fragmentShader:l2.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Te.getTransfer(i.colorSpace)!==xe,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function m2(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function h2(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function g2(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(le(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&le(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&le(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function _2(e){let t=this,n=null,r=0,i=!1,a=!1,o=new et,s=new j,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var v2=256,y2=3,b2=20,x2=256,S2=16,C2=3,w2=new O,T2=new R,E2=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new e2(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=w2}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(T2));let h=new ft(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(v2,I(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?v2:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=t2(e,!1,!1),n=Math.log2(e)-y2;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=t2(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=n2(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${x2}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=n2(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:S2}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/S2);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-C2)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(x2*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=n2(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${b2}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function e4(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new E2(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new E2(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new Ey(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function t4(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&ce(`WebGLRenderer: `+e+` extension not supported.`),t}}}function n4(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?ne:cn)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function r4(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function i4(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:_(`WebGLInfo: Unknown draw mode:`,r)}}}}function a4(e,t,n){let r=new WeakMap,i=new A;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new nn(h,p,m,u);g.type=lt,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new E(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function o4(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var s4={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function c4(e,t,n,r,i,a){let o=new y(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Ct;u.setAttribute(`position`,new ee([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new ee([0,2,0,0,2,0],2));let f=new ve({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),p=new we(u,f),m=new dt(-1,1,1,-1,0,1),h=null,g=null,_=!1,v,b=null,x=[],S=!1,C=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,S=x.length>0&&x[0].isRenderPass===!0;let t=o.width,n=o.height;x.length>0&&s===null&&(s=new y(t,n,{type:te,depthBuffer:!1,stencilBuffer:!1}),c=new y(t,n,{type:te,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new P(t,n),a===!0&&(l.format=sn,l.type=d)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(_||e.toneMapping===0&&x.length===0)return!1;if(b=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),v=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e){e.toneMapping=v,_=!0;let t=performance.now(),n=(t-C)/1e3;C=t;let r=o,i=s;for(let t=0;t<x.length;t++){let a=x[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(h!==e.outputColorSpace||g!==e.toneMapping){h=e.outputColorSpace,g=e.toneMapping,f.defines={},Te.getTransfer(h)===`srgb`&&(f.defines.SRGB_TRANSFER=``);let t=s4[g];t&&(f.defines[t]=``),f.needsUpdate=!0}f.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(b),e.render(p,m),b=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),f.dispose()}}var l4=new r,u4=new P(1,1),d4=new rt(1),f4=new nn,p4=new n,m4=new tt,h4=[],g4=[],_4=new Float32Array(16),v4=new Float32Array(9),y4=new Float32Array(4);function b4(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=h4[i];if(a===void 0&&(a=new Float32Array(i),h4[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function x4(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function S4(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function C4(e,t){let n=g4[t];n===void 0&&(n=new Int32Array(t),g4[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function w4(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function T4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(x4(n,t))return;e.uniform2fv(this.addr,t),S4(n,t)}}function E4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(x4(n,t))return;e.uniform3fv(this.addr,t),S4(n,t)}}function e3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(x4(n,t))return;e.uniform4fv(this.addr,t),S4(n,t)}}function t3(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(x4(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),S4(n,t)}else{if(x4(n,r))return;y4.set(r),e.uniformMatrix2fv(this.addr,!1,y4),S4(n,r)}}function n3(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(x4(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),S4(n,t)}else{if(x4(n,r))return;v4.set(r),e.uniformMatrix3fv(this.addr,!1,v4),S4(n,r)}}function r3(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(x4(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),S4(n,t)}else{if(x4(n,r))return;_4.set(r),e.uniformMatrix4fv(this.addr,!1,_4),S4(n,r)}}function i3(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function a3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(x4(n,t))return;e.uniform2iv(this.addr,t),S4(n,t)}}function o3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(x4(n,t))return;e.uniform3iv(this.addr,t),S4(n,t)}}function s3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(x4(n,t))return;e.uniform4iv(this.addr,t),S4(n,t)}}function c3(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function l3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(x4(n,t))return;e.uniform2uiv(this.addr,t),S4(n,t)}}function u3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(x4(n,t))return;e.uniform3uiv(this.addr,t),S4(n,t)}}function d3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(x4(n,t))return;e.uniform4uiv(this.addr,t),S4(n,t)}}function f3(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function p3(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?f3(u4):l4,n.setTexture2D(t||a,i)}function m3(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||p4,i)}function h3(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?f3(d4):m4,n.setTextureCube(t||a,i)}function g3(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||f4,i)}function _3(e,t){e.uniform1fv(this.addr,t)}function v3(e,t){let n=b4(t,this.size,2);e.uniform2fv(this.addr,n)}function y3(e,t){let n=b4(t,this.size,3);e.uniform3fv(this.addr,n)}function b3(e,t){let n=b4(t,this.size,4);e.uniform4fv(this.addr,n)}function x3(e,t){let n=b4(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function S3(e,t){let n=b4(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function C3(e,t){let n=b4(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function w3(e,t){e.uniform1iv(this.addr,t)}function T3(e,t){e.uniform2iv(this.addr,t)}function E3(e,t){e.uniform3iv(this.addr,t)}function e6(e,t){e.uniform4iv(this.addr,t)}function t6(e,t){e.uniform1uiv(this.addr,t)}function n6(e,t){e.uniform2uiv(this.addr,t)}function r6(e,t){e.uniform3uiv(this.addr,t)}function i6(e,t){e.uniform4uiv(this.addr,t)}function a6(e,t,n){let r=this.cache,i=t.length,a=C4(n,i),o;x4(r,a)||(e.uniform1iv(this.addr,a),S4(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?f3(u4):l4;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function o6(e,t,n){let r=this.cache,i=t.length,a=C4(n,i);x4(r,a)||(e.uniform1iv(this.addr,a),S4(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||p4,a[e])}function s6(e,t,n){let r=this.cache,i=t.length,a=C4(n,i),o;x4(r,a)||(e.uniform1iv(this.addr,a),S4(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?f3(d4):m4;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function c6(e,t,n){let r=this.cache,i=t.length,a=C4(n,i);x4(r,a)||(e.uniform1iv(this.addr,a),S4(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||f4,a[e])}var l6=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return w4;case 35664:return T4;case 35665:return E4;case 35666:return e3;case 35674:return t3;case 35675:return n3;case 35676:return r3;case 5124:case 35670:return i3;case 35667:case 35671:return a3;case 35668:case 35672:return o3;case 35669:case 35673:return s3;case 5125:return c3;case 36294:return l3;case 36295:return u3;case 36296:return d3;case 35678:case 36198:case 36298:case 36306:case 35682:return p3;case 35679:case 36299:case 36307:return m3;case 35680:case 36300:case 36308:case 36293:return h3;case 36289:case 36303:case 36311:case 36292:return g3}}(t.type)}},u6=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return _3;case 35664:return v3;case 35665:return y3;case 35666:return b3;case 35674:return x3;case 35675:return S3;case 35676:return C3;case 5124:case 35670:return w3;case 35667:case 35671:return T3;case 35668:case 35672:return E3;case 35669:case 35673:return e6;case 5125:return t6;case 36294:return n6;case 36295:return r6;case 36296:return i6;case 35678:case 36198:case 36298:case 36306:case 35682:return a6;case 35679:case 36299:case 36307:return o6;case 35680:case 36300:case 36308:case 36293:return s6;case 36289:case 36303:case 36311:case 36292:return c6}}(t.type)}},d6=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},f6=/(\w+)(\])?(\[|\.)?/g;function p6(e,t){e.seq.push(t),e.map[t.id]=t}function m6(e,t,n){let r=e.name,i=r.length;for(f6.lastIndex=0;;){let a=f6.exec(r),o=f6.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){p6(n,l===void 0?new l6(s,e,t):new u6(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new d6(s),p6(n,e)),n=e}}}var h6=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);m6(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function g6(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var _6=37297,v6=0,y6=new j;function b6(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var x6={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},S6=new O;function C6(e){return e!==``}function w6(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function T6(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var E6=/^[ \t]*#include +<([\w\d./]+)>/gm;function eb(e){return e.replace(E6,tb)}function tb(e,t){let n=Ty[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return eb(n)}var nb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function rb(e){return e.replace(nb,ib)}function ib(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function ab(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var ob={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},sb={302:`ENVMAP_MODE_REFRACTION`},cb={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function lb(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return ob[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:sb[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:cb[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(C6).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(C6).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(C6).join(`
`)).length>0&&(g+=`
`)):(h=[ab(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(C6).join(`
`),g=[ab(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Ty.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=x6[t];return n===void 0?(le(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Ty.colorspace_pars_fragment,function(e,t){let n=function(e){Te._getMatrix(y6,Te.workingColorSpace,e);let t=`mat3( ${y6.elements.map(e=>e.toFixed(4))} )`;switch(Te.getTransfer(e)){case b:return[t,`LinearTransferOETF`];case xe:return[t,`sRGBTransferOETF`];default:return le(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(Te.getLuminanceCoefficients(S6),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${S6.x.toFixed(4)}, ${S6.y.toFixed(4)}, ${S6.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(C6).join(`
`)),o=eb(o),o=w6(o,n),o=T6(o,n),s=eb(s),s=w6(s,n),s=T6(s,n),o=rb(o),s=rb(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let y=v+h+o,x=v+g+s,S=g6(i,i.VERTEX_SHADER,y),C=g6(i,i.FRAGMENT_SHADER,x);i.attachShader(m,S),i.attachShader(m,C),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function w(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(S)||``,a=i.getShaderInfoLog(C)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,S,C);else{let e=b6(i,S,`vertex`),n=b6(i,C,`fragment`);_(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):le(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(S),i.deleteShader(C),T=new h6(i,m),E=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=i.getProgramParameter(m,_6)),D},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=v6++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=S,this.fragmentShader=C,this}var ub=0,db=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new fb(e),t.set(e,n)),n}},fb=class{constructor(e){this.id=ub++,this.code=e,this.usedTimes=0}};function pb(e,t,n,r,i,a){let s=new o,c=new db,u=new Set,d=[],f=new Map,p=r.logarithmicDepthBuffer,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return u.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,s,l,d,f){var g;let _=l.fog,v=d.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?l.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=m[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&le(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,ee,k;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=l2[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=c.getVertexShaderStage(i),t=c.getFragmentShaderStage(i);c.update(i,e,t),ee=e.id,k=t.id}let te=e.getRenderTarget(),A=e.state.buffers.depth.getReversed(),j=d.isInstancedMesh===!0,M=d.isBatchedMesh===!0,N=!!i.map,P=!!i.matcap,ne=!!x,re=ne&&x.isPMREMTexture===!0,F=!!i.aoMap,I=!!i.lightMap,ie=!!i.bumpMap&&i.wireframe===!1,L=!!i.normalMap,ae=!!i.displacementMap,oe=!!i.emissiveMap,se=!!i.metalnessMap,ce=!!i.roughnessMap,ue=i.anisotropy>0,de=i.clearcoat>0,fe=i.diffuseRoughness>0,pe=i.dispersion>0,me=i.retroreflectivity>0,he=i.iridescence>0,ge=i.sheen>0,_e=i.transmission>0,ve=ue&&!!i.anisotropyMap,ye=de&&!!i.clearcoatMap,be=de&&!!i.clearcoatNormalMap,R=de&&!!i.clearcoatRoughnessMap,xe=fe&&!!i.diffuseRoughnessMap,Se=he&&!!i.iridescenceMap,Ce=he&&!!i.iridescenceThicknessMap,we=ge&&!!i.sheenColorMap,Ee=ge&&!!i.sheenRoughnessMap,et=!!i.specularMap,tt=!!i.specularColorMap,nt=!!i.specularIntensityMap,rt=_e&&!!i.transmissionMap,it=_e&&!!i.thicknessMap,at=!!i.gradientMap,ot=!!i.alphaMap,st=i.alphaTest>0,ct=!!i.alphaHash,lt=!!i.extensions,ut=0;i.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(ut=e.toneMapping);let dt=re?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,ft={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:ee,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:M,batchingColor:M&&d._colorsTexture!==null,instancing:j,instancingColor:j&&d.instanceColor!==null,instancingMorph:j&&d.morphTexture!==null,outputColorSpace:te===null?e.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:Te.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:N,matcap:P,envMap:ne,envMapMode:ne&&x.mapping,envMapPMREM:re,envMapMaxLod:re?dt.length-1:null,envMapSize:re?dt[0].width:null,aoMap:F,lightMap:I,bumpMap:ie,normalMap:L,displacementMap:ae,emissiveMap:oe,normalMapObjectSpace:L&&i.normalMapType===1,normalMapTangentSpace:L&&i.normalMapType===0,packedNormalMap:L&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:se,roughnessMap:ce,anisotropy:ue,anisotropyMap:ve,clearcoat:de,clearcoatMap:ye,clearcoatNormalMap:be,clearcoatRoughnessMap:R,diffuseRoughness:fe,diffuseRoughnessMap:xe,dispersion:pe,retroreflection:me,iridescence:he,iridescenceMap:Se,iridescenceThicknessMap:Ce,sheen:ge,sheenColorMap:we,sheenRoughnessMap:Ee,specularMap:et,specularColorMap:tt,specularIntensityMap:nt,transmission:_e,transmissionMap:rt,thicknessMap:it,gradientMap:at,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ot,alphaTest:st,alphaHash:ct,combine:i.combine,mapUv:N&&h(i.map.channel),aoMapUv:F&&h(i.aoMap.channel),lightMapUv:I&&h(i.lightMap.channel),bumpMapUv:ie&&h(i.bumpMap.channel),normalMapUv:L&&h(i.normalMap.channel),displacementMapUv:ae&&h(i.displacementMap.channel),emissiveMapUv:oe&&h(i.emissiveMap.channel),metalnessMapUv:se&&h(i.metalnessMap.channel),roughnessMapUv:ce&&h(i.roughnessMap.channel),anisotropyMapUv:ve&&h(i.anisotropyMap.channel),clearcoatMapUv:ye&&h(i.clearcoatMap.channel),clearcoatNormalMapUv:be&&h(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:R&&h(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xe&&h(i.diffuseRoughnessMap.channel),iridescenceMapUv:Se&&h(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ce&&h(i.iridescenceThicknessMap.channel),sheenColorMapUv:we&&h(i.sheenColorMap.channel),sheenRoughnessMapUv:Ee&&h(i.sheenRoughnessMap.channel),specularMapUv:et&&h(i.specularMap.channel),specularColorMapUv:tt&&h(i.specularColorMap.channel),specularIntensityMapUv:nt&&h(i.specularIntensityMap.channel),transmissionMapUv:rt&&h(i.transmissionMap.channel),thicknessMapUv:it&&h(i.thicknessMap.channel),alphaMapUv:ot&&h(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(L||ue),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:d.isPoints===!0&&!!v.attributes.uv&&(N||ot),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&L===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:p,reversedDepthBuffer:A,skinning:d.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:f.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&s.length>0,shadowMapType:e.shadowMap.type,toneMapping:ut,decodeVideoTexture:N&&i.map.isVideoTexture===!0&&Te.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&i.emissiveMap.isVideoTexture===!0&&Te.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:lt&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(lt&&i.extensions.multiDraw===!0||M)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ft.vertexUv1s=u.has(1),ft.vertexUv2s=u.has(2),ft.vertexUv3s=u.has(3),u.clear(),ft},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),s.disableAll(),e.instancing&&s.enable(0),e.instancingColor&&s.enable(1),e.instancingMorph&&s.enable(2),e.matcap&&s.enable(3),e.envMap&&s.enable(4),e.normalMapObjectSpace&&s.enable(5),e.normalMapTangentSpace&&s.enable(6),e.clearcoat&&s.enable(7),e.iridescence&&s.enable(8),e.alphaTest&&s.enable(9),e.vertexColors&&s.enable(10),e.vertexAlphas&&s.enable(11),e.vertexUv1s&&s.enable(12),e.vertexUv2s&&s.enable(13),e.vertexUv3s&&s.enable(14),e.vertexTangents&&s.enable(15),e.anisotropy&&s.enable(16),e.alphaHash&&s.enable(17),e.batching&&s.enable(18),e.dispersion&&s.enable(19),e.retroreflection&&s.enable(24),e.diffuseRoughness&&s.enable(25),e.batchingColor&&s.enable(20),e.gradientMap&&s.enable(21),e.packedNormalMap&&s.enable(22),e.vertexNormals&&s.enable(23),t.push(s.mask),s.disableAll(),e.fog&&s.enable(0),e.useFog&&s.enable(1),e.flatShading&&s.enable(2),e.logarithmicDepthBuffer&&s.enable(3),e.reversedDepthBuffer&&s.enable(4),e.skinning&&s.enable(5),e.morphTargets&&s.enable(6),e.morphNormals&&s.enable(7),e.morphColors&&s.enable(8),e.premultipliedAlpha&&s.enable(9),e.shadowMapEnabled&&s.enable(10),e.doubleSided&&s.enable(11),e.flipSided&&s.enable(12),e.useDepthPacking&&s.enable(13),e.dithering&&s.enable(14),e.transmission&&s.enable(15),e.sheen&&s.enable(16),e.opaque&&s.enable(17),e.pointsUvs&&s.enable(18),e.decodeVideoTexture&&s.enable(19),e.decodeVideoTextureEmissive&&s.enable(20),e.alphaToCoverage&&s.enable(21),e.numLightProbeGrids>0&&s.enable(22),e.hasPositionAttribute&&s.enable(23),t.push(s.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=m[e.type],n;if(t){let e=l2[t];n=l.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=f.get(n);return r===void 0?(r=new lb(e,n,t,i),d.push(r),f.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=d.indexOf(e);d[t]=d[d.length-1],d.pop(),f.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:d,dispose:function(){c.dispose()}}}function mb(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function hb(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function gb(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function _b(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||hb),r.length>1&&r.sort(t||gb),i.length>1&&i.sort(t||gb)}}}function vb(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new _b,e.set(t,[i])):n>=r.length?(i=new _b,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function yb(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new O,color:new R};break;case`SpotLight`:n={position:new O,direction:new O,color:new R,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new O,color:new R,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new O,skyColor:new R,groundColor:new R};break;case`RectAreaLight`:n={color:new R,position:new O,halfWidth:new O,halfHeight:new O}}return e[t.id]=n,n}}}var bb=0;function xb(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Sb(e){let t=new yb,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new E};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new E,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new O,a=new fe,o=new fe;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(xb);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Y.LTC_FLOAT_1,r.rectAreaLTC2=Y.LTC_FLOAT_2):(r.rectAreaLTC1=Y.LTC_HALF_1,r.rectAreaLTC2=Y.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=bb++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function Cb(e){let t=new Sb(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function wb(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Cb(e),t.set(n,[a])):r>=i.length?(a=new Cb(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var Tb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Eb=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,e8=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],t8=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],n8=new fe,r8=new O,i8=new O;function a8(e,t,n){let r=new i,a=new E,o=new E,s=new A,c=new ht,l=new St,u={},d=n.maxTextureSize,f={0:1,1:0,2:2},p=new vt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new E},radius:{value:4}},vertexShader:Tb,fragmentShader:Eb}),m=p.clone();m.defines.HORIZONTAL_PASS=1;let h=new Ct;h.setAttribute(`position`,new gt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new we(h,p),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,i){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;this.type===2&&(le(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=v!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],u=l.shadow;if(u===void 0){le(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(u.autoUpdate===!1&&u.needsUpdate===!1)continue;a.copy(u.mapSize);let m=u.getFrameExtents();a.multiply(m),o.copy(u.mapSize),(a.x>d||a.y>d)&&(a.x>d&&(o.x=Math.floor(d/m.x),a.x=o.x*m.x,u.mapSize.x=o.x),a.y>d&&(o.y=Math.floor(d/m.y),a.y=o.y*m.y,u.mapSize.y=o.y));let h=e.state.buffers.depth.getReversed();if(u.camera._reversedDepth=h,u.map===null||p===!0){if(u.map!==null&&(u.map.depthTexture!==null&&(u.map.depthTexture.dispose(),u.map.depthTexture=null),u.map.dispose()),this.type===3){if(l.isPointLight){le(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}u.map=new y(a.x,a.y,{format:de,type:te,minFilter:ae,magFilter:ae,generateMipmaps:!1}),u.map.texture.name=l.name+`.shadowMap`,u.map.depthTexture=new P(a.x,a.y,lt),u.map.depthTexture.name=l.name+`.shadowMapDepth`,u.map.depthTexture.format=_e,u.map.depthTexture.compareFunction=null,u.map.depthTexture.minFilter=z,u.map.depthTexture.magFilter=z}else l.isPointLight?(u.map=new Ey(a.x),u.map.depthTexture=new rt(a.x,k)):(u.map=new y(a.x,a.y),u.map.depthTexture=new P(a.x,a.y,k)),u.map.depthTexture.name=l.name+`.shadowMap`,u.map.depthTexture.format=_e,this.type===1?(u.map.depthTexture.compareFunction=h?518:515,u.map.depthTexture.minFilter=ae,u.map.depthTexture.magFilter=ae):(u.map.depthTexture.compareFunction=null,u.map.depthTexture.minFilter=z,u.map.depthTexture.magFilter=z);u.camera.updateProjectionMatrix()}u.map.isWebGLCubeRenderTarget!==!0&&(u.map.width!==a.x||u.map.height!==a.y)&&u.map.setSize(a.x,a.y);let g=u.map.isWebGLCubeRenderTarget?6:u.getViewportCount();l.isPointLight!==!0&&u.updateMatrices(l,i);let _=u.camera.layers.mask&0xfffffffe?u.camera.layers:i.layers;for(let t=0;t<g;t++){let a=u.getCamera(t);if(l.isPointLight){let e=u.camera,n=u.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),r8.setFromMatrixPosition(l.matrixWorld),e.position.copy(r8),i8.copy(e.position),i8.add(e8[t]),e.up.copy(t8[t]),e.lookAt(i8),e.updateMatrixWorld(),n.makeTranslation(-r8.x,-r8.y,-r8.z),n8.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),u._frustum.setFromProjectionMatrix(n8,e.coordinateSystem,e.reversedDepth)}if(u.map.isWebGLCubeRenderTarget)e.setRenderTarget(u.map,t),e.clear();else{t===0&&(e.setRenderTarget(u.map),e.clear());let n=u.getViewport(t);s.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),f.viewport(s)}r=u.getFrustum(t),S(n,i,a,l,_,this.type)}u.isPointLightShadow!==!0&&this.type===3&&b(u,i),u.needsUpdate=!1}v=this.type,_.needsUpdate=!1,e.setRenderTarget(c,l,u)};function b(n,r){let i=t.update(g);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null?n.mapPass=new y(a.x,a.y,{format:de,type:te}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),p.uniforms.shadow_pass.value=n.map.depthTexture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,p,g,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,m,g,null)}function x(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?l:c,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=u[e];r===void 0&&(r={},u[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,C)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?f[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function S(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=x(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=x(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)S(l[e],i,a,o,s,c)}function C(e){e.target.removeEventListener(`dispose`,C);for(let t in u){let n=u[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function o8(e,t){let n=new function(){let t=!1,n=new A,r=null,i=new A(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ae(e.DEPTH_TEST):oe(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=he[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ae(e.STENCIL_TEST):oe(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,v=null,y=null,b=null,x=null,S=new R(0,0,0),C=0,w=!1,T=null,E=null,D=null,O=null,ee=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),te=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),te=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),te=j>=1);let N=null,P={},ne=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),F=new A().fromArray(ne),I=new A().fromArray(re);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let L={};L[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),L[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),L[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),L[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ae(e.DEPTH_TEST),r.setFunc(3),ue(!1),de(1),ae(e.CULL_FACE),le(0);function ae(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function oe(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let se={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};se[103]=e.MIN,se[104]=e.MAX;let ce={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function le(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(oe(e.BLEND),p=!1);else if(p===!1&&(ae(e.BLEND),p=!0),t!==5){if(t!==m||u!==w){if((h!==100||y!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,y=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:_(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:_(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:_(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:_(`WebGLState: Invalid blending: `,t)}g=null,v=null,b=null,x=null,S.set(0,0,0),C=0,m=t,w=u}}else a||=n,o||=r,s||=i,(n!==h||a!==y)&&(e.blendEquationSeparate(se[n],se[a]),h=n,y=a),(r!==g||i!==v||o!==b||s!==x)&&(e.blendFuncSeparate(ce[r],ce[i],ce[o],ce[s]),g=r,v=i,b=o,x=s),(c.equals(S)===!1||l!==C)&&(e.blendColor(c.r,c.g,c.b,l),S.copy(c),C=l),m=t,w=!1}function ue(t){T!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),T=t)}function de(t){t===0?oe(e.CULL_FACE):(ae(e.CULL_FACE),t!==E&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),E=t}function fe(t,n,i){t?(ae(e.POLYGON_OFFSET_FILL),(O!==n||ee!==i)&&(O=n,ee=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):oe(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ae,disable:oe,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:le,setMaterial:function(t,a){t.side===2?oe(e.CULL_FACE):ae(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ue(o),t.blending===1&&t.transparent===!1?le(0):le(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),fe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ae(e.SAMPLE_ALPHA_TO_COVERAGE):oe(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ue,setCullFace:de,setLineWidth:function(t){t!==D&&(te&&e.lineWidth(t),D=t)},setPolygonOffset:fe,setScissorTest:function(t){t?ae(e.SCISSOR_TEST):oe(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||L[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){_(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){_(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){_(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){_(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){_(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){_(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){_(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){_(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){_(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){_(`WebGLState:`,e)}},scissor:function(t){F.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),F.copy(t))},viewport:function(t){I.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),I.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,P={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,v=null,y=null,b=null,x=null,S=new R(0,0,0),C=0,w=!1,T=null,E=null,D=null,O=null,ee=null,F.set(0,0,e.canvas.width,e.canvas.height),I.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function s8(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new E,u=new WeakMap,d=new Set,f,p=new WeakMap,h=new Set,g=new FinalizationRegistry(e=>h.delete(e)),v=!1;try{v=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function y(e,t){return v?new OffscreenCanvas(e,t):L(`canvas`)}function x(e,t,n){let r=1,i=Ce(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=y(n,a));let o=t?y(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),le(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&le(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function C(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function w(t){e.generateMipmap(t)}function T(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function D(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];le(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||le(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?b:Te.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function O(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,le(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function ee(e,t){return C(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function k(e){let t=new WeakRef(e);r.get(e).__ref=t,h.add(t),g.register(e,t,t)}function te(e){let t=r.get(e).__ref;t!==void 0&&(h.delete(t),g.unregister(t))}function A(e){M(e.target)}function j(e){N(e.target)}function M(e){e.removeEventListener(`dispose`,A),te(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&P(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function N(t){t.removeEventListener(`dispose`,j),te(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&M(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function P(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}let ne=0;function re(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)le(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)le(`WebGLRenderer: Texture marked for update but image is incomplete`);else{pe(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function F(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=de(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Te.getPrimaries(Te.workingColorSpace),r=o.colorSpace===``?null:Te.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=x(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Se(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),v=D(o.internalFormat,g,_,o.normalized,o.colorSpace),y=o.isVideoTexture!==!0,b=u.__version===void 0||c===!0,S=l.dataReady,T=ee(o,h),E;if(ue(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(v=O(o.format===sn,o.type),b){if(y)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,T,v,h.width,h.height);for(let t=0;t<6;t++){E=m[t].mipmaps;for(let r=0;r<E.length;r++){let i=E[r];o.format===1023?y?S&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?le(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?S&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(E=o.mipmaps,y&&b){E.length>0&&T++;let t=Ce(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,T,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?S&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<E.length;r++){let i=E[r].image[t].image;y?S&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?S&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<E.length;r++){let i=E[r];y?S&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}C(o)&&o.mipmapsAutoUpdate===!0&&w(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)}let I={[at]:e.REPEAT,[en]:e.CLAMP_TO_EDGE,[ge]:e.MIRRORED_REPEAT},ie={[z]:e.NEAREST,[be]:e.NEAREST_MIPMAP_NEAREST,[wt]:e.NEAREST_MIPMAP_LINEAR,[ae]:e.LINEAR,[S]:e.LINEAR_MIPMAP_NEAREST,[m]:e.LINEAR_MIPMAP_LINEAR},se={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ue(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&ce(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=z,s=s!==1003&&s!==1006&&a.mipmaps.length>0?be:z),e.texParameteri(n,e.TEXTURE_WRAP_S,I[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,I[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,I[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ie[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ie[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,se[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function de(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,A),k(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&P(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function fe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function pe(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=de(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Te.getPrimaries(Te.workingColorSpace),r=o.colorSpace===``?null:Te.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=x(o.image,!1,i.maxTextureSize);r=Se(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=D(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);ue(c,o);let g,_=o.mipmaps,v=o.isVideoTexture!==!0,y=f.__version===void 0||l===!0,b=u.dataReady,S=ee(o,r);if(o.isDepthTexture)h=O(o.format===sn,o.type),y&&(v?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){v&&y&&n.texStorage2D(e.TEXTURE_2D,S,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else v?(y&&n.texStorage2D(e.TEXTURE_2D,S,h,r.width,r.height),b&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=fe(n.start,r.width,4),c=fe(t.start,r.width,4);n.start<=i+1&&a===c&&fe(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){v&&y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,S,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(v){if(b){if(o.layerUpdates.size>0){let r=oe(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else le(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else v?b&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{v&&y&&n.texStorage2D(e.TEXTURE_2D,S,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?le(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):v?b&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(v){if(y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,S,h,r.width,r.height,r.depth),b){if(o.layerUpdates.size>0){let t=oe(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)v?(y&&n.texStorage3D(e.TEXTURE_3D,S,h,r.width,r.height,r.depth),b&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(y){if(v)n.texStorage2D(e.TEXTURE_2D,S,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<S;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(y||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(v&&y){let t=Ce(_[0]);n.texStorage2D(e.TEXTURE_2D,S,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(v){if(y){let t=Ce(r);n.texStorage2D(e.TEXTURE_2D,S,h,t.width,t.height)}b&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);C(o)&&o.mipmapsAutoUpdate===!0&&w(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function me(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=D(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),xe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,R(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function he(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=O(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;xe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,R(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,R(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=D(o.internalFormat,c,l,o.normalized,o.colorSpace);xe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,R(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,R(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function _e(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?F(i.depthTexture,0):re(i.depthTexture,0);let u=c.__webglTexture,d=R(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)xe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)xe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ve(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)_e(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?_e(i.__webglFramebuffer[0],t,0):_e(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),he(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),he(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ye=[];function R(e){return Math.min(i.maxSamples,e.samples)}function xe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Se(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Te.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&le(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):_(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ce(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=ne;return e>=i.maxTextures&&le(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),ne+=1,e},this.resetTextureUnits=function(){ne=0},this.getTextureUnits=function(){return ne},this.setTextureUnits=function(e){ne=e},this.setTexture2D=re,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?pe(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?pe(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=F,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&me(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ve(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,j),k(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&xe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=D(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=R(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),he(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ue(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)me(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else me(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);C(i)?w(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ue(c,a),me(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),C(a)&&w(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ue(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)me(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else me(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);C(i)?w(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&ve(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(C(a)&&a.mipmapsAutoUpdate===!0){let t=T(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),w(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(xe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ye.length=0,ye.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&ye.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ye))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ve,this.setupFrameBufferTexture=me,this.useMultisampledRTT=xe,this.dispose=function(){for(let e of h){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?N(t):M(t))}h.clear(),d.clear()}}function c8(e,t){return{convert:function(n,r=``){let i,a=Te.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var l8=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,u8=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,d8=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new u(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new vt({vertexShader:l8,fragmentShader:u8,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new we(new yt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},f8=class extends re{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,f=null,p=null,m=null,h=null,g=typeof XRWebGLBinding<`u`,_=new d8,v={},b=t.getContextAttributes(),x=null,S=null,C=[],w=[],D=new E,O=null,ee=null,te=new Se;te.viewport=new A;let j=new Se;j.viewport=new A;let M=[te,j],N=new mt,ne=null,re=null;function F(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function I(){r.removeEventListener(`select`,F),r.removeEventListener(`selectstart`,F),r.removeEventListener(`selectend`,F),r.removeEventListener(`squeeze`,F),r.removeEventListener(`squeezestart`,F),r.removeEventListener(`squeezeend`,F),r.removeEventListener(`end`,I),r.removeEventListener(`inputsourceschange`,ie);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}ne=null,re=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(x),m=null,p=null,f=null,r=null,S=null,oe.stop(),n.isPresenting=!1,e.setPixelRatio(O),e.setSize(D.width,D.height,!1),ee!==null){let e=ee.camera;e.fov=ee.fov,e.zoom=ee.zoom,e.updateProjectionMatrix(),ee=null}n.dispatchEvent({type:`sessionend`})}function ie(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function L(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new T,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new T,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new T,C[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&le(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&le(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return p===null?m:p},this.getBinding=function(){return f===null&&g&&(f=new XRWebGLBinding(r,t)),f},this.getFrame=function(){return h},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,F),r.addEventListener(`selectstart`,F),r.addEventListener(`selectend`,F),r.addEventListener(`squeeze`,F),r.addEventListener(`squeezestart`,F),r.addEventListener(`squeezeend`,F),r.addEventListener(`end`,I),r.addEventListener(`inputsourceschange`,ie),b.xrCompatible!==!0&&await t.makeXRCompatible(),O=e.getPixelRatio(),e.getSize(D),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;b.depth&&(o=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=b.stencil?sn:_e,a=b.stencil?d:k);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};f=this.getBinding(),p=f.createProjectionLayer(s),r.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),S=new y(p.textureWidth,p.textureHeight,{format:ye,type:on,depthTexture:new P(p.textureWidth,p.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}else{let n={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:i};m=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),S=new y(m.framebufferWidth,m.framebufferHeight,{format:ye,type:on,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),oe.setContext(r),oe.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),N.near=j.near=te.near=t,N.far=j.far=te.far=n,(ne!==N.near||re!==N.far)&&(r.updateRenderState({depthNear:N.near,depthFar:N.far}),ne=N.near,re=N.far),N.layers.mask=e.layers.mask|6,te.layers.mask=N.layers.mask&-5,j.layers.mask=N.layers.mask&-3;let i=e.parent,a=N.cameras;L(N,i);for(let e=0;e<a.length;e++)L(a[e],i);N.projectionMatrix.copy(te.projectionMatrix),N.projectionMatrixInverse.copy(te.projectionMatrixInverse),ee===null&&e.isPerspectiveCamera&&(ee={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=nt*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,N,i)},this.getCamera=function(){return N},this.getFoveation=function(){if(p!==null||m!==null)return s},this.setFoveation=function(e){s=e,p!==null&&(p.fixedFoveation=e),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(N)},this.getCameraTexture=function(e){return v[e]};let ae=null,oe=new Cy;oe.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),h=i,l!==null){let t=l.views;m!==null&&(e.setRenderTargetFramebuffer(S,m.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==N.cameras.length&&(N.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(m!==null)a=m.getViewport(r);else{let t=f.getViewSubImage(p,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=M[n];o===void 0&&(o=new Se,o.layers.enable(n),o.viewport=new A,M[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(N.matrix.copy(o.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),i===!0&&N.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){f=n.getBinding();let e=f.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),f=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new u,v[n]=e);let t=f.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ae&&ae(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),h=null}),this.setAnimationLoop=function(e){ae=e},this.dispose=function(){}}},p8=new fe,m8=new j;m8.set(-1,0,0,0,1,0,0,0,1);function h8(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(p8.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(m8),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,h(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function g8(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?le(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):le(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var _8=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),v8=null,y8=class{constructor(e={}){let{canvas:t=s(),context:n=null,depth:r=!0,stencil:o=!1,alpha:c=!1,antialias:l=!1,premultipliedAlpha:u=!0,preserveDrawingBuffer:f=!1,powerPreference:h=`default`,failIfMajorPerformanceCaveat:g=!1,reversedDepthBuffer:v=!1,outputBufferType:b=on}=e;this.isWebGLRenderer=!0;let S;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);S=n.getContextAttributes().alpha}else S=c;let w=b,T=new Set([ln,M,xt]),E=new Set([on,k,ct,d,ut,a]),D=new Uint32Array(4),ee=new Int32Array(4),j={textures:[],min:[],max:[],resolution:[],intensity:[]},N=null,P=null,ne=[],re=[],F=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,ie=!1,L=null,oe=null,se=null,ce=null;this._outputColorSpace=tn;let ue=0,pe=0,me=null,he=-1,ge=null,_e=new A,ve=new A,ye=null,be=new R(0),xe=0,Se=t.width,Ce=t.height,we=1,Ee=null,et=null,tt=new A(0,0,Se,Ce),nt=new A(0,0,Se,Ce),rt=!1,it=new i,at=new st,ot=!1,lt=!1,dt=new fe,ft=new O,pt=new A,mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ht=!1;function gt(){return me===null?we:1}let z=n;function _t(e,n){return t.getContext(e,n)}let vt,yt,B,bt,St,Ct,wt,Tt,Et,nn,rn,an,sn,cn,dn,fn,pn,mn,hn,gn,_n,vn,yn;try{let e={alpha:!0,depth:r,stencil:o,antialias:l,premultipliedAlpha:u,preserveDrawingBuffer:f,powerPreference:h,failIfMajorPerformanceCaveat:g};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,Sn,!1),t.addEventListener(`webglcontextrestored`,Cn,!1),t.addEventListener(`webglcontextcreationerror`,wn,!1),z===null){let t=`webgl2`;if((z=_t(t,e))===null)throw _t(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}bn()}catch(e){throw t.removeEventListener(`webglcontextlost`,Sn,!1),t.removeEventListener(`webglcontextrestored`,Cn,!1),t.removeEventListener(`webglcontextcreationerror`,wn,!1),_(`WebGLRenderer: `+e.message),e}function bn(){vt=new t4(z),vt.init(),_n=new c8(z,vt),yt=new g2(z,vt,e,_n),B=new o8(z,vt),yt.reversedDepthBuffer&&v&&B.buffers.depth.setReversed(!0),oe=z.createFramebuffer(),se=z.createFramebuffer(),ce=z.createFramebuffer(),bt=new i4(z),St=new mb,Ct=new s8(z,vt,B,St,yt,_n,bt),wt=new e4(I),Tt=new wy(z),vn=new m2(z,Tt),Et=new n4(z,Tt,bt,vn),nn=new o4(z,Et,Tt,vn,bt),mn=new a4(z,yt,Ct),dn=new _2(St),rn=new pb(I,wt,vt,yt,vn,dn),an=new h8(I,St),sn=new vb,cn=new wb(vt),pn=new p2(I,wt,B,nn,S,u),fn=new a8(I,nn,yt),yn=new g8(z,bt,yt,B),hn=new h2(z,vt,bt),gn=new r4(z,vt,bt),bt.programs=rn.programs,I.capabilities=yt,I.extensions=vt,I.properties=St,I.renderLists=sn,I.shadowMap=fn,I.state=B,I.info=bt}w!==1009&&(F=new c4(w,t.width,t.height,l,r,o));let xn=new f8(I,z);function Sn(e){e.preventDefault(),C(`WebGLRenderer: Context Lost.`),ie=!0}function Cn(){C(`WebGLRenderer: Context Restored.`),ie=!1;let e=bt.autoReset,t=fn.enabled,n=fn.autoUpdate,r=fn.needsUpdate,i=fn.type;bn(),bt.autoReset=e,fn.enabled=t,fn.autoUpdate=n,fn.needsUpdate=r,fn.type=i}function wn(e){_(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function V(e){let t=e.target;t.removeEventListener(`dispose`,V),function(e){(function(e){let t=St.get(e).programs;t!==void 0&&(t.forEach(function(e){rn.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&rn.releaseShaderCache(e)})(e),St.remove(e)}(t)}function H(e,t,n,r){L!==null&&e.isNodeMaterial&&L.setObject(r,e),ot===!0&&dn.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,cr(e,t,r),e.side=0,e.needsUpdate=!0,cr(e,t,r),e.side=2):cr(e,t,r)}this.xr=xn,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let e=vt.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=vt.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return we},this.setPixelRatio=function(e){e!==void 0&&e!==we&&(we=e,this.setSize(Se,Ce,!1))},this.getSize=function(e){return e.set(Se,Ce)},this.setSize=function(e,n,r=!0){xn.isPresenting?le(`WebGLRenderer: Can't change size while VR device is presenting.`):(Se=e,Ce=n,t.width=Math.floor(e*we),t.height=Math.floor(n*we),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),F!==null&&F.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(Se*we,Ce*we).floor()},this.setDrawingBufferSize=function(e,n,r){Se=e,Ce=n,we=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),F!==null&&F.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(w===1009)_(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){le(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}F.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(_e)},this.getViewport=function(e){return e.copy(tt)},this.setViewport=function(e,t,n,r){e.isVector4?tt.set(e.x,e.y,e.z,e.w):tt.set(e,t,n,r),B.viewport(_e.copy(tt).multiplyScalar(gt()).round())},this.getScissor=function(e){return e.copy(nt)},this.setScissor=function(e,t,n,r){e.isVector4?nt.set(e.x,e.y,e.z,e.w):nt.set(e,t,n,r),B.scissor(ve.copy(nt).multiplyScalar(gt()).round())},this.getScissorTest=function(){return rt},this.setScissorTest=function(e){B.setScissorTest(rt=e)},this.setOpaqueSort=function(e){Ee=e},this.setTransparentSort=function(e){et=e},this.getClearColor=function(e){return e.copy(pn.getClearColor())},this.setClearColor=function(){pn.setClearColor(...arguments)},this.getClearAlpha=function(){return pn.getClearAlpha()},this.setClearAlpha=function(){pn.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(me!==null){let t=me.texture.format;e=T.has(t)}if(e){let e=me.texture.type,t=E.has(e),n=pn.getClearColor(),r=pn.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(D[0]=i,D[1]=a,D[2]=o,D[3]=r,z.clearBufferuiv(z.COLOR,0,D)):(ee[0]=i,ee[1]=a,ee[2]=o,ee[3]=r,z.clearBufferiv(z.COLOR,0,ee))}else r|=z.COLOR_BUFFER_BIT}t&&(r|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&z.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),L=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Sn,!1),t.removeEventListener(`webglcontextrestored`,Cn,!1),t.removeEventListener(`webglcontextcreationerror`,wn,!1),F!==null&&F.dispose(),pn.dispose(),sn.dispose(),cn.dispose(),Ct.dispose(),St.dispose(),wt.dispose(),nn.dispose(),Et.dispose(),vn.dispose(),yn.dispose(),rn.dispose(),xn.dispose(),xn.removeEventListener(`sessionstart`,En),xn.removeEventListener(`sessionend`,er),tr.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=mt);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=mt),Ct.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=me===null?I.outputColorSpace:me.isXRRenderTarget===!0?me.texture.colorSpace:Te.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=wt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(me===null||me.isXRRenderTarget===!0)&&(h=I.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=St.get(r),y=P.state.lights;if(ot===!0&&(lt===!0||e!==ge)){let t=e===ge&&r.id===he;dn.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==dn.numPlanes||v.numIntersection!==dn.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===sr(P.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?function(e,t,n,r,i){let a=St.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=cr(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,s,h):cr(r,t,i),L&&r.isNodeMaterial&&L.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),D=v.uniforms;if(B.useProgram(S.program)&&(T=w=C=!0),r.id!==he&&(he=r.id,w=!0),C||ge!==e){B.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(z,`projectionMatrix`,e.projectionMatrix),E.setValue(z,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(z,ft.setFromMatrixPosition(e.matrixWorld)),yt.logarithmicDepthBuffer&&E.setValue(z,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(z,`isOrthographic`,e.isOrthographicCamera===!0),ge!==e&&(ge=e,T=w=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(z,`sunShadowMap`,y.state.sunShadowMap,Ct),y.state.directionalShadowMap.length>0&&E.setValue(z,`directionalShadowMap`,y.state.directionalShadowMap,Ct),y.state.spotShadowMap.length>0&&E.setValue(z,`spotShadowMap`,y.state.spotShadowMap,Ct),y.state.pointShadowMap.length>0&&E.setValue(z,`pointShadowMap`,y.state.pointShadowMap,Ct)),i.isSkinnedMesh){E.setOptional(z,i,`bindMatrix`),E.setOptional(z,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(z,`boneTexture`,e.boneTexture,Ct))}i.isBatchedMesh&&(E.setOptional(z,i,`batchingTexture`),E.setValue(z,`batchingTexture`,i._matricesTexture,Ct),E.setOptional(z,i,`batchingIdTexture`),E.setValue(z,`batchingIdTexture`,i._indirectTexture,Ct),E.setOptional(z,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(z,`batchingColorTexture`,i._colorsTexture,Ct));let O=n.morphAttributes;if((O.position!==void 0||O.normal!==void 0||O.color!==void 0)&&mn.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(z,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=(v8===null&&(v8=new un(_8,16,16,de,te),v8.name=`DFG_LUT`,v8.minFilter=ae,v8.magFilter=ae,v8.wrapS=en,v8.wrapT=en,v8.generateMipmaps=!1,v8.needsUpdate=!0),v8)),w){if(E.setValue(z,`toneMappingExposure`,I.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(D,T),a&&r.fog===!0&&an.refreshFogUniforms(D,a),an.refreshMaterialUniforms(D,r,we,Ce,P.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=j,t=0;for(let n of P.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;D.probesSH.value=e.textures,D.probesMin.value=e.min,D.probesMax.value=e.max,D.probesResolution.value=e.resolution,D.probesIntensity.value=e.intensity}h6.upload(z,lr(v),D,Ct)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(h6.upload(z,lr(v),D,Ct),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(z,`center`,i.center),E.setValue(z,`modelViewMatrix`,i.modelViewMatrix),E.setValue(z,`normalMatrix`,i.normalMatrix),E.setValue(z,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];yn.update(n,S),yn.bind(n,S)}}return S}(e,t,n,r,i);B.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=Et.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;vn.setup(i,r,s,n,c);let h,g=hn;if(c!==null&&(h=Tt.get(c),(g=gn).setIndex(h)),i.isMesh)r.wireframe===!0?(B.setLineWidth(r.wireframeLinewidth*gt()),g.setMode(z.LINES)):g.setMode(z.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),B.setLineWidth(e*gt()),i.isLineSegments?g.setMode(z.LINES):i.isLineLoop?g.setMode(z.LINE_LOOP):g.setMode(z.LINE_STRIP)}else i.isPoints?g.setMode(z.POINTS):i.isSprite&&g.setMode(z.TRIANGLES);if(i.isBatchedMesh){if(vt.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Tt.get(c).bytesPerElement:1,o=St.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(z,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),L!==null&&L.renderStart(e,t,n),P=cn.get(n),P.init(t),re.push(P),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(P.pushLight(e),e.castShadow&&P.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(P.pushLight(e),e.castShadow&&P.pushShadow(e))}),P.setupLights(),L!==null&&L.updateLights(P.state.lightsArray),lt=this.localClippingEnabled,(ot=dn.init(this.clippingPlanes,lt))===!0&&dn.setGlobalState(this.clippingPlanes,t),L!==null&&fn.render(P.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];H(o,n,t,e),r.add(o)}else H(i,n,t,e),r.add(i)}}),P=re.pop(),L!==null&&L.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=St.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}vt.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Tn=null;function En(){tr.stop()}function er(){tr.start()}let tr=new Cy;function nr(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)P.pushLight(e),e.castShadow&&P.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?at:it;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&pt.setFromMatrixPosition(e.matrixWorld).applyMatrix4(dt);let i=nn.update(e),a=e.material;a.visible&&N.push(e,i,a,n,pt.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?at:it;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=nn.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),pt.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),pt.copy(e.boundingSphere.center)),pt.applyMatrix4(e.matrixWorld).applyMatrix4(dt)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&N.push(e,i,c,n,pt.z,s,t)}}else a.visible&&N.push(e,i,a,n,pt.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)nr(i[e],t,n,r)}function rr(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;P.setupLightsView(n),ot===!0&&dn.setGlobalState(I.clippingPlanes,n),r&&B.viewport(_e.copy(r)),i.length>0&&ar(i,t,n),a.length>0&&ar(a,t,n),o.length>0&&ar(o,t,n),B.buffers.depth.setTest(!0),B.buffers.depth.setMask(!0),B.buffers.color.setMask(!0),B.setPolygonOffset(!1)}function ir(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(P.state.transmissionRenderTarget[r.id]===void 0){let e=vt.has(`EXT_color_buffer_half_float`)||vt.has(`EXT_color_buffer_float`);P.state.transmissionRenderTarget[r.id]=new y(1,1,{generateMipmaps:!0,type:e?te:on,minFilter:m,samples:Math.max(4,yt.samples),stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Te.workingColorSpace})}let i=P.state.transmissionRenderTarget[r.id],a=r.viewport||_e;i.setSize(a.z*I.transmissionResolutionScale,a.w*I.transmissionResolutionScale);let s=I.getRenderTarget(),c=I.getActiveCubeFace(),l=I.getActiveMipmapLevel();I.setRenderTarget(i),I.getClearColor(be),(xe=I.getClearAlpha())<1&&I.setClearColor(0xffffff,.5),I.clear(),ht&&pn.render(n);let u=I.toneMapping;I.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),P.setupLightsView(r),ot===!0&&dn.setGlobalState(I.clippingPlanes,r),ar(e,n,r),Ct.updateMultisampleRenderTarget(i),Ct.updateRenderTargetMipmap(i),vt.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,or(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Ct.updateMultisampleRenderTarget(i),Ct.updateRenderTargetMipmap(i))}I.setRenderTarget(s,c,l),I.setClearColor(be,xe),d!==void 0&&(r.viewport=d),I.toneMapping=u}function ar(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&or(o,t,n,s,l,c)}}function or(e,t,n,r,i,a){L!==null&&i.isNodeMaterial&&L.setObject(e,i),e.onBeforeRender(I,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(I,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,I.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,I.renderBufferDirect(n,t,r,i,e,a),i.side=2):I.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(I,t,n,r,i,a)}function sr(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function cr(e,t,n){t.isScene!==!0&&(t=mt);let r=St.get(e),i=P.state.lights,a=P.state.shadowsArray,o=i.state.version,s=rn.getParameters(e,i.state,a,t,n,P.state.lightProbeGridArray),c=rn.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=wt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,V),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return ur(e,s),d}else s.uniforms=rn.getUniforms(e),L!==null&&e.isNodeMaterial&&L.build(e,n,s),e.onBeforeCompile(s,I),d=rn.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=dn.uniform),ur(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=sr(P.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function lr(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=h6.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function ur(e,t){let n=St.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function dr(e){let t=St.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=yt.textureFormatReadable(e.format),t.__typeReadable=yt.textureTypeReadable(e.type)),t}tr.setAnimationLoop(function(e){Tn&&Tn(e)}),typeof self<`u`&&tr.setContext(self),this.setAnimationLoop=function(e){Tn=e,xn.setAnimationLoop(e),e===null?tr.stop():tr.start()},xn.addEventListener(`sessionstart`,En),xn.addEventListener(`sessionend`,er),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){_(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ie===!0)return;L!==null&&L.renderStart(e,t);let n=xn.enabled===!0&&xn.isPresenting===!0,r=F!==null&&(me===null||n)&&F.begin(I,me);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),xn.enabled===!0&&xn.isPresenting===!0&&(F===null||F.isCompositing()===!1)&&(xn.cameraAutoUpdate===!0&&xn.updateCamera(t),t=xn.getCamera()),e.isScene===!0&&e.onBeforeRender(I,e,t,me),P=cn.get(e,re.length),P.init(t),P.state.textureUnits=Ct.getTextureUnits(),re.push(P),dt.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?at.setFromArrayCamera(t):it.setFromProjectionMatrix(dt,p,t.reversedDepth),lt=this.localClippingEnabled,ot=dn.init(this.clippingPlanes,lt),N=sn.get(e,ne.length),N.init(),ne.push(N),this.info.render.frame++,xn.enabled===!0&&xn.isPresenting===!0){let e=I.xr.getDepthSensingMesh();e!==null&&nr(e,t,-1/0,I.sortObjects)}nr(e,t,0,I.sortObjects),N.finish(),L!==null&&L.updateLights(P.state.lightsArray),I.sortObjects===!0&&N.sort(Ee,et),(ht=xn.enabled===!1||xn.isPresenting===!1||xn.hasDepthSensing()===!1)&&pn.addToRenderList(N,e),this.info.autoReset===!0&&this.info.reset(),ot===!0&&dn.beginShadows();let i=P.state.shadowsArray;if(fn.render(i,e,t),ot===!0&&dn.endShadows(),(r&&F.hasRenderPass())===!1){let n=N.opaque,r=N.transmissive;if(P.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)ir(n,r,e,i[t]);ht&&pn.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];rr(N,e,n,n.viewport)}}else r.length>0&&ir(n,r,e,t),ht&&pn.render(e),rr(N,e,t)}me!==null&&pe===0&&(Ct.updateMultisampleRenderTarget(me),Ct.updateRenderTargetMipmap(me)),r&&F.end(I),e.isScene===!0&&e.onAfterRender(I,e,t),vn.resetDefaultState(),he=-1,ge=null,re.pop(),re.length>0?(P=re[re.length-1],Ct.setTextureUnits(P.state.textureUnits),ot===!0&&dn.setGlobalState(I.clippingPlanes,P.state.camera)):P=null,ne.pop(),N=ne.length>0?ne[ne.length-1]:null,L!==null&&L.renderEnd()},this.getActiveCubeFace=function(){return ue},this.getActiveMipmapLevel=function(){return pe},this.getRenderTarget=function(){return me},this.setRenderTargetTextures=function(e,t,n){let r=St.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),St.get(e.texture).__webglTexture=t,St.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=St.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){me=e,ue=t,pe=n;let r=null,i=!1,a=!1;if(e){let o=St.get(e);if(o.__useDefaultFramebuffer!==void 0){B.bindFramebuffer(z.FRAMEBUFFER,o.__webglFramebuffer),_e.copy(e.viewport),ve.copy(e.scissor),ye=e.scissorTest,B.viewport(_e),B.scissor(ve),B.setScissorTest(ye),he=-1;return}if(o.__webglFramebuffer===void 0)Ct.setupRenderTarget(e);else if(o.__hasExternalTextures)Ct.rebindTextures(e,St.get(e.texture).__webglTexture,St.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&St.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Ct.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=St.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Ct.useMultisampledRTT(e)===!1?St.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,_e.copy(e.viewport),ve.copy(e.scissor),ye=e.scissorTest}else _e.copy(tt).multiplyScalar(we).round(),ve.copy(nt).multiplyScalar(we).round(),ye=rt;if(n!==0&&(r=oe),B.bindFramebuffer(z.FRAMEBUFFER,r)&&B.drawBuffers(e,r),B.viewport(_e),B.scissor(ve),B.setScissorTest(ye),i){let r=St.get(e.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=St.get(e.textures[r]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=St.get(e.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,t.__webglTexture,n)}he=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){_(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=St.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=B.getBoundFramebuffer(z.READ_FRAMEBUFFER);B.bindFramebuffer(z.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+s);let u=dr(o);if(u.__formatReadable===!1){_(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){_(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&z.readPixels(t,n,r,i,_n.convert(c),_n.convert(l),a)}finally{B.bindFramebuffer(z.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=St.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=B.getBoundFramebuffer(z.READ_FRAMEBUFFER);B.bindFramebuffer(z.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+s);let f=dr(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,p),z.bufferData(z.PIXEL_PACK_BUFFER,a.byteLength,z.STREAM_READ),z.readPixels(t,n,r,i,_n.convert(u),_n.convert(d),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),B.bindFramebuffer(z.READ_FRAMEBUFFER,o);let m=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await x(z,m,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,p),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,a),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(p),z.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Ct.setTexture2D(e,0),B.activeTexture(z.TEXTURE0),z.copyTexSubImage2D(z.TEXTURE_2D,n,0,0,o,s,i,a),B.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=_n.convert(t.format),_=_n.convert(t.type),v;t.isData3DTexture?(Ct.setTexture3D(t,0),v=z.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Ct.setTexture2DArray(t,0),v=z.TEXTURE_2D_ARRAY):(Ct.setTexture2D(t,0),v=z.TEXTURE_2D),B.activeTexture(z.TEXTURE0),B.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,t.flipY),B.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),B.pixelStorei(z.UNPACK_ALIGNMENT,t.unpackAlignment);let y=B.getParameter(z.UNPACK_ROW_LENGTH),b=B.getParameter(z.UNPACK_IMAGE_HEIGHT),x=B.getParameter(z.UNPACK_SKIP_PIXELS),S=B.getParameter(z.UNPACK_SKIP_ROWS),C=B.getParameter(z.UNPACK_SKIP_IMAGES);B.pixelStorei(z.UNPACK_ROW_LENGTH,h.width),B.pixelStorei(z.UNPACK_IMAGE_HEIGHT,h.height),B.pixelStorei(z.UNPACK_SKIP_PIXELS,l),B.pixelStorei(z.UNPACK_SKIP_ROWS,u),B.pixelStorei(z.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=St.get(e),r=St.get(t),h=St.get(n.__renderTarget),g=St.get(r.__renderTarget);B.bindFramebuffer(z.READ_FRAMEBUFFER,h.__webglFramebuffer),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,St.get(e).__webglTexture,i,d+n),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,St.get(t).__webglTexture,a,m+n)),z.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,z.DEPTH_BUFFER_BIT,z.NEAREST);B.bindFramebuffer(z.READ_FRAMEBUFFER,null),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||St.has(e)){let n=St.get(e),r=St.get(t);B.bindFramebuffer(z.READ_FRAMEBUFFER,se),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,ce);for(let e=0;e<c;e++)w?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,n.__webglTexture,i),T?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,r.__webglTexture,a),i===0?T?z.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):z.copyTexSubImage2D(v,a,f,p,l,u,o,s):z.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,z.COLOR_BUFFER_BIT,z.NEAREST);B.bindFramebuffer(z.READ_FRAMEBUFFER,null),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?z.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?z.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):z.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):z.texSubImage2D(z.TEXTURE_2D,a,f,p,o,s,g,_,h);B.pixelStorei(z.UNPACK_ROW_LENGTH,y),B.pixelStorei(z.UNPACK_IMAGE_HEIGHT,b),B.pixelStorei(z.UNPACK_SKIP_PIXELS,x),B.pixelStorei(z.UNPACK_SKIP_ROWS,S),B.pixelStorei(z.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&z.generateMipmap(v),B.unbindTexture()},this.initRenderTarget=function(e){St.get(e).__webglFramebuffer===void 0&&Ct.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Ct.setTextureCube(e,0):e.isData3DTexture?Ct.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Ct.setTexture2DArray(e,0):Ct.setTexture2D(e,0),B.unbindTexture()},this.resetState=function(){ue=0,pe=0,me=null,B.reset(),vn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return p}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Te._getDrawingBufferColorSpace(e),t.unpackColorSpace=Te._getUnpackColorSpace()}},b8={type:`change`},x8={type:`start`},S8={type:`end`},C8=new Ce,w8=new et,T8=Math.cos(70*ue.DEG2RAD),E8=new O,ex=2*Math.PI,tx={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},nx=1e-6,rx=class extends _t{constructor(e,t=null){super(e,t),this.state=tx.NONE,this.target=new O,this.cursor=new O,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:`ArrowLeft`,UP:`ArrowUp`,RIGHT:`ArrowRight`,BOTTOM:`ArrowDown`},this.mouseButtons={LEFT:se.ROTATE,MIDDLE:se.DOLLY,RIGHT:se.PAN},this.touches={ONE:dn.ROTATE,TWO:dn.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle=``,this._domElementKeyEvents=null,this._lastPosition=new O,this._lastQuaternion=new pt,this._lastTargetPosition=new O,this._quat=new pt().setFromUnitVectors(e.up,new O(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new rn,this._sphericalDelta=new rn,this._scale=1,this._panOffset=new O,this._rotateStart=new E,this._rotateEnd=new E,this._rotateDelta=new E,this._panStart=new E,this._panEnd=new E,this._panDelta=new E,this._dollyStart=new E,this._dollyEnd=new E,this._dollyDelta=new E,this._dollyDirection=new O,this._mouse=new E,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=ax.bind(this),this._onPointerDown=ix.bind(this),this._onPointerUp=ox.bind(this),this._onContextMenu=px.bind(this),this._onMouseWheel=lx.bind(this),this._onKeyDown=ux.bind(this),this._onTouchStart=dx.bind(this),this._onTouchMove=fx.bind(this),this._onMouseDown=sx.bind(this),this._onMouseMove=cx.bind(this),this._interceptControlDown=mx.bind(this),this._interceptControlUp=hx.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e===`grab`?this.domElement.style.cursor=`grab`:this.domElement.style.cursor=``}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener(`pointerdown`,this._onPointerDown),this.domElement.addEventListener(`pointercancel`,this._onPointerUp),this.domElement.addEventListener(`contextmenu`,this._onContextMenu),this.domElement.addEventListener(`wheel`,this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener(`keydown`,this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction=`none`}disconnect(){this.state=tx.NONE,this.domElement.removeEventListener(`pointerdown`,this._onPointerDown),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.domElement.removeEventListener(`pointercancel`,this._onPointerUp),this.domElement.removeEventListener(`wheel`,this._onMouseWheel),this.domElement.removeEventListener(`contextmenu`,this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener(`keydown`,this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener(`keyup`,this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction=``,this._cursorStyle===`grab`&&(this.domElement.style.cursor=``)}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0),this.object.updateProjectionMatrix(),this.dispatchEvent(b8),this.update(),this.state=tx.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;E8.copy(t).sub(this.target),E8.applyQuaternion(this._quat),this._spherical.setFromVector3(E8),this.autoRotate&&this.state===tx.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(n)&&isFinite(r)&&(n<-Math.PI?n+=ex:n>Math.PI&&(n-=ex),r<-Math.PI?r+=ex:r>Math.PI&&(r-=ex),n<=r?this._spherical.theta=Math.max(n,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+r)/2?Math.max(n,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let e=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=e!=this._spherical.radius}if(E8.setFromSpherical(this._spherical),E8.applyQuaternion(this._quatInverse),t.copy(this.target).add(E8),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let e=null;if(this.object.isPerspectiveCamera){let t=E8.length();e=this._clampDistance(t*this._scale);let n=t-e;this.object.position.addScaledVector(this._dollyDirection,n),this.object.updateMatrixWorld(),i=!!n}else if(this.object.isOrthographicCamera){let t=new O(this._mouse.x,this._mouse.y,0);t.unproject(this.object);let n=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=n!==this.object.zoom;let r=new O(this._mouse.x,this._mouse.y,0);r.unproject(this.object),this.object.position.sub(r).add(t),this.object.updateMatrixWorld(),e=E8.length()}else console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.`),this.zoomToCursor=!1;e!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(e).add(this.object.position):(C8.origin.copy(this.object.position),C8.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(C8.direction))<T8?this.object.lookAt(this.target):(w8.setFromNormalAndCoplanarPoint(this.object.up,this.target),C8.intersectPlane(w8,this.target))))}else if(this.object.isOrthographicCamera){let e=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),e!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>nx||8*(1-this._lastQuaternion.dot(this.object.quaternion))>nx||this._lastTargetPosition.distanceToSquared(this.target)>nx?(this.dispatchEvent(b8),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e===null?ex/60/60*this.autoRotateSpeed:ex/60*this.autoRotateSpeed*e}_getZoomScale(e){let t=Math.abs(e*.01);return .95**(this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){E8.setFromMatrixColumn(t,0),E8.multiplyScalar(-e),this._panOffset.add(E8)}_panUp(e,t){this.screenSpacePanning===!0?E8.setFromMatrixColumn(t,1):(E8.setFromMatrixColumn(t,0),E8.crossVectors(this.object.up,E8)),E8.multiplyScalar(e),this._panOffset.add(E8)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;E8.copy(r).sub(this.target);let i=E8.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/n.clientHeight,this.object.matrix),this._panUp(2*t*i/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.`),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),r=e-n.left,i=t-n.top,a=n.width,o=n.height;this._mouse.x=r/a*2-1,this._mouse.y=-(i/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(ex*this._rotateDelta.x/t.clientHeight),this._rotateUp(ex*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(ex*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-ex*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(ex*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-ex*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateStart.set(n,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panStart.set(n,r)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(ex*this._rotateDelta.x/t.clientHeight),this._rotateUp(ex*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panEnd.set(n,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,(this._dollyEnd.y/this._dollyStart.y)**+this.zoomSpeed),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new E,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function ix(e){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(e.pointerId),this.domElement.ownerDocument.addEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.addEventListener(`pointerup`,this._onPointerUp)),this._isTrackingPointer(e)||(this._addPointer(e),e.pointerType===`touch`?this._onTouchStart(e):this._onMouseDown(e),this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grabbing`)))}function ax(e){this.enabled!==!1&&(e.pointerType===`touch`?this._onTouchMove(e):this._onMouseMove(e))}function ox(e){switch(this._removePointer(e),this._pointers.length){case 0:this.domElement.releasePointerCapture(e.pointerId),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.dispatchEvent(S8),this.state=tx.NONE,this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grab`);break;case 1:let t=this._pointers[0],n=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:n.x,pageY:n.y})}}function sx(e){let t;switch(e.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case se.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(e),this.state=tx.DOLLY;break;case se.ROTATE:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=tx.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=tx.ROTATE}break;case se.PAN:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=tx.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=tx.PAN}break;default:this.state=tx.NONE}this.state!==tx.NONE&&this.dispatchEvent(x8)}function cx(e){switch(this.state){case tx.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case tx.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case tx.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e)}}function lx(e){this.enabled!==!1&&this.enableZoom!==!1&&this.state===tx.NONE&&(e.preventDefault(),this.dispatchEvent(x8),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(S8))}function ux(e){this.enabled!==!1&&this._handleKeyDown(e)}function dx(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case dn.ROTATE:if(this.enableRotate===!1){this.state=tx.NONE;break}this._handleTouchStartRotate(e),this.state=tx.TOUCH_ROTATE;break;case dn.PAN:if(this.enablePan===!1){this.state=tx.NONE;break}this._handleTouchStartPan(e),this.state=tx.TOUCH_PAN;break;default:this.state=tx.NONE}break;case 2:switch(this.touches.TWO){case dn.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=tx.TOUCH_DOLLY_PAN;break;case dn.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=tx.TOUCH_DOLLY_ROTATE;break;default:this.state=tx.NONE}break;default:this.state=tx.NONE}this.state!==tx.NONE&&this.dispatchEvent(x8)}function fx(e){switch(this._trackPointer(e),this.state){case tx.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case tx.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case tx.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case tx.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=tx.NONE}}function px(e){this.enabled!==!1&&e.preventDefault()}function mx(e){e.key===`Control`&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}function hx(e){e.key===`Control`&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}new Int32Array(new Float64Array(1).buffer);function gx(e,t=Math.PI/3,n=1e-4){n=Math.max(n,2**-52);let r=e.index?e.toNonIndexed():e,i=r.attributes.position,a=i.count,o;if(i.isBufferAttribute===!0&&i.itemSize===3&&i.normalized===!1)o=i.array;else{o=new Float64Array(a*3);for(let e=0;e<a;e++)o[3*e+0]=i.getX(e),o[3*e+1]=i.getY(e),o[3*e+2]=i.getZ(e)}let s=Math.cos(t),c=(1+1e-10)/n,l=a/3,u=new Float64Array(l*3);for(let e=0;e<l;e++){let t=9*e,n=o[t+0],r=o[t+1],i=o[t+2],a=o[t+3],s=o[t+4],c=o[t+5],l=o[t+6],d=o[t+7],f=o[t+8],p=l-a,m=d-s,h=f-c,g=n-a,_=r-s,v=i-c,y=m*v-h*_,b=h*g-p*v,x=p*_-m*g,S=1/(Math.sqrt(y*y+b*b+x*x)||1);u[3*e+0]=y*S,u[3*e+1]=b*S,u[3*e+2]=x*S}let d=new Int32Array(a),f=new Float64Array(a*3),p=1;for(;p<a*2;)p<<=1;let m=p-1,h=new Int32Array(p),g=0;for(let e=0;e<a;e++){let t=3*e,n=Math.trunc(o[t+0]*c),r=Math.trunc(o[t+1]*c),i=Math.trunc(o[t+2]*c),a=(Math.imul(n,73856093)^Math.imul(r,19349663)^Math.imul(i,83492791))&m;for(;;){let t=h[a];if(t===0){let t=3*g;f[t+0]=n,f[t+1]=r,f[t+2]=i,h[a]=g+1,d[e]=g++;break}let o=3*(t-1);if(f[o+0]===n&&f[o+1]===r&&f[o+2]===i){d[e]=t-1;break}a=a+1&m}}let _=new Int32Array(g+1);for(let e=0;e<a;e++)_[d[e]+1]++;for(let e=0;e<g;e++)_[e+1]+=_[e];let v=new Int32Array(a),y=_.slice(0,g);for(let e=0;e<l;e++){let t=3*e;v[y[d[t+0]]++]=e,v[y[d[t+1]]++]=e,v[y[d[t+2]]++]=e}let b=new Float32Array(a*3);for(let e=0;e<l;e++){let t=3*e,n=u[t+0],r=u[t+1],i=u[t+2];for(let e=0;e<3;e++){let a=t+e,o=d[a],c=0,l=0,f=0;for(let e=_[o],t=_[o+1];e<t;e++){let t=3*v[e],a=u[t+0],o=u[t+1],d=u[t+2];n*a+r*o+i*d>s&&(c+=a,l+=o,f+=d)}let p=1/(Math.sqrt(c*c+l*l+f*f)||1);b[3*a+0]=c*p,b[3*a+1]=l*p,b[3*a+2]=f*p}}return r.setAttribute(`normal`,new gt(b,3,!1)),r}var X=(e,t,n)=>new O(e,t,n),_x=`#1769d2`,vx={acik:{zemin:`#e9edf1`,tabla:`#fbfcfd`,ince:`#e3e8ec`,kalin:`#c6ced6`,cerceve:`#8a97a5`,secim:`#1769d2`,kenar:`#26323a`},koyu:{zemin:`#171b21`,tabla:`#1c222a`,ince:`#2b333d`,kalin:`#3d4854`,cerceve:`#5c6977`,secim:`#65a5ff`,kenar:`#0c1116`}},yx=Math.PI/180,bx=e=>Math.round(e*1e4)/1e4||0,xx=(e,t)=>[e[3]*t[0]+e[0]*t[3]+e[1]*t[2]-e[2]*t[1],e[3]*t[1]-e[0]*t[2]+e[1]*t[3]+e[2]*t[0],e[3]*t[2]+e[0]*t[1]-e[1]*t[0]+e[2]*t[3],e[3]*t[3]-e[0]*t[0]-e[1]*t[1]-e[2]*t[2]],Sx=(e,t)=>{let n=[0,0,0,Math.cos(t*yx/2)];return n[e]=Math.sin(t*yx/2),n},Cx=([e,t,n])=>xx(Sx(2,n),xx(Sx(1,t),Sx(0,e)));function wx([e,t,n,r]){let i=Math.max(-1,Math.min(1,2*(r*t-n*e)));return Math.abs(i)>.9999999?[0,Math.sign(i)*90,-Math.sign(i)*2*Math.atan2(e,r)/yx]:[Math.atan2(2*(r*e+t*n),1-2*(e*e+t*t))/yx,Math.asin(i)/yx,Math.atan2(2*(r*n+e*t),1-2*(t*t+n*n))/yx]}var Tx=(e,t)=>xx(xx(e,[...t,0]),[-e[0],-e[1],-e[2],e[3]]).slice(0,3),Ex={x:0,y:1,z:2};function e5(e,t,n){let r=Ex[n];return e=e.map((e,t)=>t===3||t===r?e:-e),t?t===n?{q:e,ayna:void 0}:{q:xx(e,Sx(3-r-Ex[t],180)),ayna:void 0}:{q:e,ayna:n}}var t5=e=>[0,1,2].map(t=>Tx(e,[0,1,2].map(e=>+(t===e)))).flat(),n5=(e,t)=>{let n=[];for(let r=0;r<3;r++)for(let i=0;i<3;i++)n.push(e[i]*t[r*3]+e[i+3]*t[r*3+1]+e[i+6]*t[r*3+2]);return n},r5=e=>[e[0],0,0,0,e[1],0,0,0,e[2]],i5=(e,t)=>Array.isArray(e)?[0,1,2].map(n=>xn(e[n]??1,t)):[,,,].fill(xn(e??1,t));function a5(e,t){let n=(e,n)=>xn(e??n,t),r=e=>[0,1,2].map(t=>n(e?.[t],0)),i=r(e.kon),a=r(e.don),o=i5(e.olcek,t),s=o.every(e=>e===o[0]),c=o[0],l=Cx(a),u=!a.some(Boolean)&&s&&c===1&&!e.ayna&&!e.mat;return e.cocuk.map(a=>{if(u)return{...a,kon:[0,1,2].map(e=>i[e]?typeof(a.kon?.[e]??0)==`number`?bx((a.kon?.[e]??0)+i[e]):`(${a.kon[e]}) + ${bx(i[e])}`:a.kon?.[e]??0)};if(a.isl?.length&&(!s||c!==1||e.mat))return{...e,id:a.id,ad:a.ad,renk:a.renk,islem:a.islem,gizli:a.gizli,isl:void 0,kip:void 0,cocuk:[{...a,id:a.id+`i`,islem:void 0,gizli:void 0}]};let d=r(a.kon),f=Cx(r(a.don)),p=a.ayna;if(!s||e.mat){let n=e=>r5([0,1,2].map(t=>e&&Ex[e]===t?-1:1)),r=n5(t5(l),n5(n(e.ayna),n5(r5(o),e.mat||r5([1,1,1])))),s=n5(r,n5(t5(f),n5(n(a.ayna),n5(r5(i5(a.olcek,t)),a.mat||r5([1,1,1]))))),c=[0,1,2].map(e=>r[e]*d[0]+r[e+3]*d[1]+r[e+6]*d[2]+i[e]);return{...a,mat:s.map(e=>Math.round(e*1e9)/1e9),ayna:void 0,olcek:void 0,don:[0,0,0],kon:c.map(bx)}}e.ayna&&(d[Ex[e.ayna]]*=-1,{q:f,ayna:p}=e5(f,p,e.ayna));let m=a.olcek;return{...a,ayna:p,kon:Tx(l,d.map(e=>e*c)).map((e,t)=>bx(e+i[t])),don:wx(xx(l,f)).map(bx),olcek:c===1?m:Array.isArray(m)?i5(m,t).map(e=>bx(e*c)):bx(n(m,1)*c)}})}var o5=(e,t=1e3)=>Math.round(e*t)/t||0,s5=e=>typeof e==`string`&&!/^-?\d+([.,]\d+)?$/.test(e.trim()),c5=new Set([`grup`,`eskiz`,`ag`,`cizim`]);function l5(e,t){if(!e.mat&&e.tur===`eskiz`&&t===2&&e.p?.mod!==`dondur`||!e.mat&&e.tur===`cizim`&&t===2)return`olcu`;let n=gv[e.tur];return c5.has(e.tur)||e.mat?`olcek`:n?.boy?.[t]?`olcu`:n?.esnek?`olcek`:null}function u5(e,t,n,r,i,a=[0,0,-1]){let o=structuredClone(r),s=gv[o.tur],c=e.tek(r,t).yk,l=e=>[0,1,2].map(t=>e.max[t]-e.min[t]),u=()=>Array.isArray(o.olcek)?o.olcek.map(e=>xn(e??1,n)):[,,,].fill(xn(o.olcek??1,n)),d=c,f=new Set;for(let r of[0,1,2]){let a=i[r];if(a==null)continue;if(!(a>0))throw Error(`Ölçü sıfırdan büyük olmalı`);let c=o.mat?null:o.tur===`eskiz`||o.tur===`cizim`?r===2?`h`:null:s?.boy?.[r],p=!1;if(!(c&&f.has(c))){if(c){f.add(c);let i=o.p?.[c]??s?.alan[c].v??(o.tur===`cizim`?3:10);if(s5(i))throw Error(`Bu ölçü "${i}" formülüne bağlı. Değeri formülden değiştir`);let m=xn(i,n),h=u()[r],g=m,_=h,v=null,y=0;for(let n=0;n<6;n++){let n=l(d)[r];if(Math.abs(n-a)<.004){p=!0;break}v!==null&&Math.abs(g-v)>1e-6&&Math.abs(n-y)>1e-6&&(_=(n-y)/(g-v)),v=g,y=n,g=o5(g+(a-n)/_,1e3);let i={...o,p:{...o.p,[c]:g}};d=e.tek(i,t).yk,o=i}if(!p&&Math.abs(l(d)[r]-a)<.06&&(p=!0),!p){if(!s?.esnek&&!c5.has(o.tur))continue;o.p={...o.p,[c]:i},d=e.tek(o,t).yk}}if(!p){if(!s?.esnek&&!c5.has(o.tur)&&!o.mat)throw Error(`Bu parçanın o ölçüsü sağdaki alanlardan değişir`);let n=u(),i=n[r],c=l(d)[r]/i,f=null,m=0;if(s5(Array.isArray(o.olcek)?o.olcek[r]:o.olcek))throw Error(`Ölçek bir formüle bağlı. Değeri formülden değiştir`);for(let s=0;s<8;s++){let s=l(d)[r];if(Math.abs(s-a)<.004){p=!0;break}if(f!==null&&Math.abs(i-f)>1e-9&&Math.abs(s-m)>1e-9&&(c=(s-m)/(i-f)),f=i,m=s,!((i=o5(i+(a-s)/c,1e6))>0))break;let u=[...n];u[r]=i,o={...o,olcek:u.every(e=>e===u[0])?u[0]:u},d=e.tek(o,t).yk}if(!p&&Math.abs(l(d)[r]-a)>.06)throw Error(`Parça bu ölçüye getirilemiyor`)}}}let p=(e,t)=>a[t]<0?e.min[t]:a[t]>0?e.max[t]:(e.min[t]+e.max[t])/2,m=[0,1,2].map(e=>p(c,e)-p(d,e)),h=Tx(Cx([0,1,2].map(e=>xn(o.don?.[e]??0,n))),m);return o.kon=[0,1,2].map(e=>d5(o.kon?.[e]??0,h[e])),o}function d5(e,t){if(!(t=o5(t)))return e;if(typeof e==`number`)return o5(e+t);if(!s5(e))return o5(parseFloat(e.replace(`,`,`.`))+t);let n=e.match(/^\((.*)\) \+ (-?[\d.]+)$/s),r=o5((n?+n[2]:0)+t),i=n?n[1]:e;return r?`(${i}) + ${r}`:i}var f5=e=>Math.round(e*1e3)/1e3||0,p5=e=>String(Math.round(e*100)/100||0).replace(`.`,`,`),m5=e=>p5(e)+` mm`,h5=e=>(e>0?`+`:``)+p5(e),g5=[`x`,`y`,`z`],_5=[X(1,0,0),X(0,1,0),X(0,0,1)],v5=`http://www.w3.org/2000/svg`,y5=[`En`,`Boy`,`Yükseklik`],b5=[`Öne, arkaya yatır`,`Sağa, sola yatır`,`Döndür`],x5=(e,t)=>`M`+e.map(e=>`${e[0].toFixed(1)} ${e[1].toFixed(1)}`).join(`L`)+(t?`Z`:``),S5=(e,t,n=13,r=8.5)=>{let i=Math.hypot(t[0]-e[0],t[1]-e[1])||1,a=(t[0]-e[0])/i,o=(t[1]-e[1])/i;return x5([[t[0]+a*7,t[1]+o*7],[t[0]-a*(n-7)-o*r,t[1]-o*(n-7)+a*r],[t[0]-a*(n-7)+o*r,t[1]-o*(n-7)-a*r]],!0)},C5=e=>document.querySelector(e),Z=(e,t={},...n)=>{let r=Object.assign(document.createElement(e),t);return r.append(...n),r},w5=e=>Math.round(e*1e3)/1e3||0,T5=e=>typeof e==`number`?String(w5(e)).replace(`.`,`,`):String(e),E5=e=>/^-?\d+([.,]\d+)?$/.test(e)?parseFloat(e.replace(`,`,`.`)):e,e7=/sayısı|oran|ölçek|adet|sarım|harf aralığı/i,t7=`repeating-linear-gradient(45deg,#4f7fb5 0 2px,#dbe7f4 2px 5px)`,n7=`kutu.silindir.koni.kure.boru.simit.prizma.kama.civata.somun.civatadelik.pul.disli.rulmanyuva.tirtil.mentese.proje.braket.kelepce.kanca.telefon.petek.vazo.yazi.piramit.yarimkure.yarimsilindir.kapsul.yildiz.kalp.dilim.damla.cerceve.lprofil.uprofil.tprofil.merdiven.yay.yuvarlakdelik.karedelik.kanaldelik.havsadelik.somunyuva.gecme.miknatis.anahtardelik.panel.fanyuva.menfez.imbus.elvidasi.kelebek.gijon.dislidelik.arapul.kirlangic.kabloayak.kremayer.icdisli.planet.gt2.kavrama.topuz.teker.kam.kol.volan.yatak.nema17.tapa2020.kose2020.kart.kartkutu.dinray.butonkutu.sensor.lcd.pil.kablokanal.kabloklips.kablotarak.fanizgara.etiket.manson.dirsek.te.tapa.rakor.flans.sehpa.suzgec.huni.kapakli.kavanoz.tepsi.gridkutu.gridtaban.saksi.kalemlik.altlik.kulp.dugme.anahtarlik.isimlik.kabartma.skanca.masakanca.aletraf.matkap.delikblok.ayak.koruyucu.stoper.makara.zar.kalkup.tolerans.cikintitest.koprutest.katman`.split(`.`),r7=e=>document.querySelector(e),i7=e=>Math.round(e*1e3)/1e3||0;function a7(e){let t=n7.indexOf(e),n=document.createElement(`i`);return n.className=`kucukR`,n.style.backgroundPosition=`${-(t%12)*80}px ${-Math.floor(t/12)*64}px`,n}var o7=e({ayir:()=>b7,bag:()=>h7,bagSil:()=>v7,bagYaz:()=>_7,baglar:()=>g7,hepsi:()=>d7,oku:()=>f7,sil:()=>m7,yaz:()=>p7,yazEger:()=>y7}),s7,c7=()=>s7??=new Promise((e,t)=>{let n=indexedDB.open(`ors`,2);n.onupgradeneeded=()=>{for(let e of[`tasarim`,`bulut`])n.result.objectStoreNames.contains(e)||n.result.createObjectStore(e,{keyPath:`id`})},n.onsuccess=()=>{n.result.onversionchange=()=>{n.result.close(),s7=null},e(n.result)},n.onerror=()=>{s7=null,t(n.error)},n.onblocked=()=>dispatchEvent(new Event(`depo-bekliyor`))}),l7=async(e,t,n=`tasarim`)=>{let r=await c7();return new Promise((i,a)=>{let o=r.transaction(n,e),s=t(o.objectStore(n));o.oncomplete=()=>i(s.result),o.onerror=()=>a(o.error),o.onabort=()=>a(o.error)})},u7=async e=>{let t=await c7();return new Promise((n,r)=>{let i=t.transaction([`tasarim`,`bulut`],`readwrite`),a;e(i.objectStore(`tasarim`),i.objectStore(`bulut`),e=>{a=e}),i.oncomplete=()=>n(a),i.onerror=()=>r(i.error),i.onabort=()=>r(i.error)})},d7=()=>l7(`readonly`,e=>e.getAll()).then(e=>e.sort((e,t)=>t.zaman-e.zaman)),f7=e=>l7(`readonly`,t=>t.get(e)),p7=e=>l7(`readwrite`,t=>t.put(e)),m7=e=>l7(`readwrite`,t=>t.delete(e)),h7=e=>l7(`readonly`,t=>t.get(e),`bulut`),g7=()=>l7(`readonly`,e=>e.getAll(),`bulut`),_7=e=>l7(`readwrite`,t=>t.put(e),`bulut`),v7=e=>l7(`readwrite`,t=>t.delete(e),`bulut`),y7=(e,t,n)=>u7((r,i,a)=>{let o=r.get(e.id);o.onsuccess=()=>{if(o.result&&o.result.zaman!==t)return a(!1);if(r.put(e),a(!0),n){let t=i.get(e.id);t.onsuccess=()=>{t.result||i.put({id:e.id,hesap:n,surum:0,zaman:0})}}}}),b7=(e,t,n,r)=>u7((i,a,o)=>{let s=i.get(n.id);s.onsuccess=()=>{let c=s.result;if(c){let n=c.ad.slice(0,80-t.length)+t,s={...c,id:e,ad:n,belge:{...c.belge,ad:n}};i.put(s),a.put({id:e,hesap:r.hesap,surum:0,zaman:0}),o(s)}i.put(n),a.put(r)}}),x7=()=>`t${Date.now().toString(36)}${Math.random().toString(36).slice(2,6).padEnd(4,`0`)}`,S7=0,C7=`#9aabbb`,w7=`#4b86a6`,T7=`#7f9f5c`,E7=`#c9a24b`,e9=`#66737f`,t9=(e,t=[0,0,0],n={},r={})=>({id:`s${++S7}`,tur:e,kon:t,don:[0,0,0],renk:C7,p:n,...r}),n9={islem:`delik`},r9=[{ad:`Anahtar askısı`,not:`Duvara vidalanır, dört askı`,kur:()=>[t9(`grup`,[0,0,0],{},{ad:`Anahtar askısı`,cocuk:[t9(`kutu`,[0,0,0],{x:150,y:46,z:5,r:6},{ad:`Levha`}),...[-52,-17.5,17.5,52].flatMap((e,t)=>[t9(`silindir`,[e,-9,4],{d:8,z:24},{ad:`Çubuk ${t+1}`}),t9(`kure`,[e,-9,22],{d:13},{ad:`Uç ${t+1}`})]),t9(`yazi`,[0,11,4.9],{metin:`ANAHTARLAR`,h:12,z:1.4},{ad:`Yazı`}),...[-66,66].map((e,t)=>t9(`havsadelik`,[e,11,-2],{m:4,z:7.01},{ad:`Vida deliği ${t+1}`,...n9}))]})]},{ad:`İsimli anahtarlık`,not:`Yazıyı değiştir, bas`,kur:()=>[t9(`anahtarlik`,[0,18,0],{metin:`ELİF`},{ad:`Anahtarlık 1`}),t9(`anahtarlik`,[0,-18,0],{metin:`YUSUF`,tip:`anton`},{ad:`Anahtarlık 2`,renk:w7})]},{ad:`Arduino kutusu`,not:`Kapaklı, havalandırmalı, kablo açıklıklı`,kur:()=>[t9(`kartkutu`,[0,0,0],{},{ad:`Arduino Uno kutusu`,renk:w7})]},{ad:`Çekmece düzeni`,not:`Gridfinity tabanı ve kutuları`,kur:()=>[t9(`gridtaban`,[-56,50,0],{nx:2,ny:2},{ad:`Taban`,renk:e9}),t9(`gridkutu`,[44,70,0],{nx:2,ny:1,b:2,h:4},{ad:`İkili kutu`}),t9(`gridkutu`,[44,22,0],{nx:2,ny:1,b:4,h:4},{ad:`Dörtlü kutu`,renk:w7}),t9(`gridkutu`,[-77,-46,0],{nx:1,ny:2,b:1,h:6},{ad:`Derin kutu`,renk:T7}),t9(`gridkutu`,[0,-46,0],{nx:2,ny:2,b:3,h:4},{ad:`Geniş kutu`,renk:E7})]},{ad:`Boru bağlantı seti`,not:`25 mm boru: dirsek, T, manşon, tapa`,kur:()=>[t9(`dirsek`,[-55,20,0],{},{ad:`Dirsek`,renk:w7}),t9(`te`,[5,20,0],{},{ad:`T bağlantı`,renk:w7}),t9(`manson`,[60,20,0],{},{ad:`Manşon`,renk:w7}),t9(`tapa`,[60,-30,0],{},{ad:`Tapa`,renk:w7}),t9(`sehpa`,[-15,-32,0],{d:25},{ad:`Boru sehpası`})]},{ad:`Pompa pano seti`,not:`22 mm buton kutusu ve etiketleri`,kur:()=>[t9(`butonkutu`,[-28,0,0],{n:2},{ad:`Buton kutusu`,renk:E7}),...[`POMPA 1`,`START`,`STOP`].map((e,t)=>t9(`etiket`,[66,30-t*30,0],{metin:e},{ad:`Etiket ${e}`,renk:e9}))]},{ad:`Dişli düzeneği`,not:`Planet takımı, dişli ve kremayer`,kur:()=>[t9(`planet`,[-42,20,0],{},{ad:`Planet takımı`}),t9(`disli`,[38,22,0],{z:24},{ad:`Dişli`,renk:w7}),t9(`disli`,[76,22,0],{z:12},{ad:`Küçük dişli`,renk:T7}),t9(`kremayer`,[10,-38,0],{n:22},{ad:`Kremayer`,renk:E7})]},{ad:`Yazıcı ayar seti`,not:`Küp, geçme payı, çıkıntı, köprü`,kur:()=>[t9(`kalkup`,[-60,28,0],{},{ad:`Küp`}),t9(`tolerans`,[15,30,0],{},{ad:`Geçme payı`,renk:w7}),t9(`cikintitest`,[0,-18,0],{},{ad:`Çıkıntı`,renk:E7}),t9(`koprutest`,[0,-44,0],{},{ad:`Köprü`,renk:T7})]}],i9=e=>document.querySelector(e),a9=(e,t={},...n)=>{let r=Object.assign(document.createElement(e),t);return r.append(...n),r},o9=e=>document.querySelector(e),s9=(e,t={},...n)=>{let r=Object.assign(document.createElement(e),t);return r.append(...n),r},c9={giris:{ad:`Giriş yap`,alan:[`eposta`,`sifre`],dugme:`Giriş yap`,yol:`giris`},kayit:{ad:`Hesap aç`,alan:[`ad`,`eposta`,`yeni`],dugme:`Hesap aç`,yol:`kayit`},unuttum:{ad:`Şifremi unuttum`,not:`Hesabının e-posta adresini yaz, şifre yenileme bağlantısı gönderelim.`,alan:[`eposta`],dugme:`Bağlantı gönder`,yol:`unuttum`},sifre:{ad:`Yeni şifre belirle`,alan:[`yeni`],dugme:`Şifreyi değiştir`,yol:`sifre`},dogrula:{ad:`E-postanı doğrula`,not:`Hesap açarken belirlediğin şifreyi yaz.`,alan:[`sifre`],dugme:`Doğrula ve gir`,yol:`dogrula`}},l9={ad:[`Adın`,`text`,`name`],eposta:[`E-posta`,`email`,`email`],sifre:[`Şifre`,`password`,`current-password`],yeni:[`Şifre (en az 10 karakter)`,`password`,`new-password`]},u9=new it,d9=new O,f9=class extends v{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new ee([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new ee([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=this.attributes.instanceStart;if(n!==void 0&&n.count===t.length/6)n.data.array=t,n.data.needsUpdate=!0;else{let e=new w(t,6,1);this.setAttribute(`instanceStart`,new fn(e,3,0)),this.setAttribute(`instanceEnd`,new fn(e,3,3))}return this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=this.attributes.instanceColorStart;if(n!==void 0&&n.count===t.length/6)n.data.array=t,n.data.needsUpdate=!0;else{let e=new w(t,6,1);this.setAttribute(`instanceColorStart`,new fn(e,3,0)),this.setAttribute(`instanceColorEnd`,new fn(e,3,3))}return this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new N(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new it);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),u9.setFromBufferAttribute(t),this.boundingBox.union(u9))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new pe),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)d9.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(d9)),d9.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(d9));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}};Y.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new E},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},l2.line={uniforms:l.merge([Y.common,Y.fog,Y.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = perspective ? normalize( mix( start.xyz, end.xyz, 0.5 ) ) : vec3( 0.0, 0.0, - 1.0 );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;

				// only shift the depth of vertices in front of the camera (#35137)
				if ( clip.w > 0.0 ) clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				float len;

				if ( isOrthographic ) {

					// View rays are parallel to the z axis so the distance reduces to camera-space XY
					vec2 lineDir = worldEnd.xy - worldStart.xy;
					float t = clamp( dot( worldPos.xy - worldStart.xy, lineDir ) / dot( lineDir, lineDir ), 0.0, 1.0 );
					len = length( worldStart.xy + lineDir * t - worldPos.xy );

				} else {

					// Find the closest points on the view ray and the line segment
					vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
					vec3 lineDir = worldEnd - worldStart;
					vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

					vec3 p1 = worldStart + lineDir * params.x;
					vec3 p2 = rayEnd * params.y;
					vec3 delta = p1 - p2;
					len = length( delta );

				}

				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var p9=class extends vt{constructor(e){super({type:`LineMaterial`,uniforms:l.clone(l2.line.uniforms),vertexShader:l2.line.vertexShader,fragmentShader:l2.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return`WORLD_UNITS`in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return`USE_DASH`in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return`USE_ALPHA_TO_COVERAGE`in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE=``:delete this.defines.USE_ALPHA_TO_COVERAGE)}},m9=new A,h9=new O,g9=new O,_9=new A,v9=new A,y9=new A,b9=new O,x9=new fe,S9=new t,C9=new O,w9=new it,T9=new pe,E9=new A,eS,tS;function nS(e,t,n){return E9.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),E9.multiplyScalar(1/E9.w),E9.x=tS/n.width,E9.y=tS/n.height,E9.applyMatrix4(e.projectionMatrixInverse),E9.multiplyScalar(1/E9.w),Math.abs(Math.max(E9.x,E9.y))}var rS=class extends we{constructor(e=new f9,t=new p9({color:Math.random()*0xffffff})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,i=0,a=t.count;e<a;e++,i+=2)h9.fromBufferAttribute(t,e),g9.fromBufferAttribute(n,e),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+h9.distanceTo(g9);let i=e.attributes.instanceDistanceStart;if(i!==void 0&&i.count===t.count)i.data.array=r,i.data.needsUpdate=!0;else{let t=new w(r,2,1);e.setAttribute(`instanceDistanceStart`,new fn(t,1,0)),e.setAttribute(`instanceDistanceEnd`,new fn(t,1,1))}return this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;if(r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`),n===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;eS=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material,c,l;tS=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),T9.copy(o.boundingSphere).applyMatrix4(a),c=n?tS*.5:nS(r,Math.max(r.near,T9.distanceToPoint(eS.origin)),s.resolution),T9.radius+=c,eS.intersectsSphere(T9)!==!1&&(o.boundingBox===null&&o.computeBoundingBox(),w9.copy(o.boundingBox).applyMatrix4(a),l=n?tS*.5:nS(r,Math.max(r.near,w9.distanceToPoint(eS.origin)),s.resolution),w9.expandByScalar(l),eS.intersectsBox(w9)!==!1&&(n?function(e,t){let n=e.matrixWorld,r=e.geometry,i=r.attributes.instanceStart,a=r.attributes.instanceEnd,o=Math.min(r.instanceCount,i.count);for(let r=0,s=o;r<s;r++){S9.start.fromBufferAttribute(i,r),S9.end.fromBufferAttribute(a,r),S9.applyMatrix4(n);let o=new O,s=new O;eS.distanceSqToSegment(S9.start,S9.end,s,o),s.distanceTo(o)<tS*.5&&t.push({point:s,pointOnLine:o,distance:eS.origin.distanceTo(s),object:e,face:null,faceIndex:r,uv:null,uv1:null})}}(this,t):function(e,t,n){let r=t.projectionMatrix,i=e.material.resolution,a=e.matrixWorld,o=e.geometry,s=o.attributes.instanceStart,c=o.attributes.instanceEnd,l=Math.min(o.instanceCount,s.count),u=-t.near;eS.at(1,y9),y9.w=1,y9.applyMatrix4(t.matrixWorldInverse),y9.applyMatrix4(r),y9.multiplyScalar(1/y9.w),y9.x*=i.x/2,y9.y*=i.y/2,y9.z=0,b9.copy(y9),x9.multiplyMatrices(t.matrixWorldInverse,a);for(let t=0,o=l;t<o;t++){if(_9.fromBufferAttribute(s,t),v9.fromBufferAttribute(c,t),_9.w=1,v9.w=1,_9.applyMatrix4(x9),v9.applyMatrix4(x9),_9.z>u&&v9.z>u)continue;if(_9.z>u){let e=_9.z-v9.z,t=(_9.z-u)/e;_9.lerp(v9,t)}else if(v9.z>u){let e=v9.z-_9.z,t=(v9.z-u)/e;v9.lerp(_9,t)}_9.applyMatrix4(r),v9.applyMatrix4(r),_9.multiplyScalar(1/_9.w),v9.multiplyScalar(1/v9.w),_9.x*=i.x/2,_9.y*=i.y/2,v9.x*=i.x/2,v9.y*=i.y/2,S9.start.copy(_9),S9.start.z=0,S9.end.copy(v9),S9.end.z=0;let o=S9.closestPointToPointParameter(b9,!0);S9.at(o,C9);let l=ue.lerp(_9.z,v9.z,o),d=l>=-1&&l<=1,f=b9.distanceTo(C9)<tS*.5;if(d&&f){S9.start.fromBufferAttribute(s,t),S9.end.fromBufferAttribute(c,t),S9.start.applyMatrix4(a),S9.end.applyMatrix4(a);let r=new O,i=new O;eS.distanceSqToSegment(S9.start,S9.end,i,r),n.push({point:i,pointOnLine:r,distance:eS.origin.distanceTo(i),object:e,face:null,faceIndex:t,uv:null,uv1:null})}}}(this,r,t)))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(m9),this.material.uniforms.resolution.value.set(m9.z,m9.w))}},iS=e=>Math.round(e*1e3)/1e3||0,aS=e=>String(iS(e)).replace(`.`,`,`),oS={yuvarla:[1,2,3,5,8],pah:[.5,1,2,3,5],kabuk:[1.2,1.6,2,3,4]},sS={yuvarla:`Kenar yuvarla`,pah:`Pah kır`,cek:`Yüzü çek`,kabuk:`İçini boşalt`,bol:`Parçayı böl`,yuzciz:`Yüze çiz`},cS={yuzciz:`Üstüne çizilecek yüze tıkla. Boşluğa tıkla: tablaya çiz`,yuvarla:`Yuvarlanacak kenarlara tıkla`,pah:`Pah kırılacak kenarlara tıkla`,cek:`Yüzü tutup sürükle ya da tıklayıp ölçü yaz`,kabuk:`Açık kalacak yüzlere tıkla`},lS=Uint8Array,uS=Uint16Array,dS=Int32Array,fS=new lS([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),pS=new lS([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),mS=new lS([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),hS=function(e,t){for(var n=new uS(31),r=0;r<31;++r)n[r]=t+=1<<e[r-1];for(var i=new dS(n[30]),r=1;r<30;++r)for(var a=n[r];a<n[r+1];++a)i[a]=a-n[r]<<5|r;return{b:n,r:i}},gS=hS(fS,2),_S=gS.b,vS=gS.r;_S[28]=258,vS[258]=28;for(var yS=hS(pS,0),bS=yS.b,xS=yS.r,SS=new uS(32768),CS=0;CS<32768;++CS){var wS=(CS&43690)>>1|(CS&21845)<<1;wS=(wS&52428)>>2|(wS&13107)<<2,wS=(wS&61680)>>4|(wS&3855)<<4,SS[CS]=((wS&65280)>>8|(wS&255)<<8)>>1}for(var TS=(function(e,t,n){for(var r=e.length,i=0,a=new uS(t);i<r;++i)e[i]&&++a[e[i]-1];var o=new uS(t);for(i=1;i<t;++i)o[i]=o[i-1]+a[i-1]<<1;var s;if(n){s=new uS(1<<t);var c=15-t;for(i=0;i<r;++i)if(e[i])for(var l=i<<4|e[i],u=t-e[i],d=o[e[i]-1]++<<u,f=d|(1<<u)-1;d<=f;++d)s[SS[d]>>c]=l}else for(s=new uS(r),i=0;i<r;++i)e[i]&&(s[i]=SS[o[e[i]-1]++]>>15-e[i]);return s}),ES=new lS(288),CS=0;CS<144;++CS)ES[CS]=8;for(var CS=144;CS<256;++CS)ES[CS]=9;for(var CS=256;CS<280;++CS)ES[CS]=7;for(var CS=280;CS<288;++CS)ES[CS]=8;for(var eC=new lS(32),CS=0;CS<32;++CS)eC[CS]=5;var tC=TS(ES,9,0),nC=TS(ES,9,1),rC=TS(eC,5,0),iC=TS(eC,5,1),aC=function(e){for(var t=e[0],n=1;n<e.length;++n)e[n]>t&&(t=e[n]);return t},oC=function(e,t,n){var r=t/8|0;return(e[r]|e[r+1]<<8)>>(t&7)&n},sC=function(e,t){var n=t/8|0;return(e[n]|e[n+1]<<8|e[n+2]<<16)>>(t&7)},cC=function(e){return(e+7)/8|0},lC=function(e,t,n){return(t==null||t<0)&&(t=0),(n==null||n>e.length)&&(n=e.length),new lS(e.subarray(t,n))},uC=[`unexpected EOF`,`invalid block type`,`invalid length/literal`,`invalid distance`,`stream finished`,`no stream handler`,,`no callback`,`invalid UTF-8 data`,`invalid extra field`,`date not in range 1980-2099`,`filename too long`,`stream finishing`,`invalid zip data`,`comment too long`],dC=function(e,t,n){var r=Error(t||uC[e]);if(r.code=e,Error.captureStackTrace&&Error.captureStackTrace(r,dC),!n)throw r;return r},fC=function(e,t,n,r){var i=e.length,a=r?r.length:0,o=i*8,s=!n,c=t.i,l=s||c!=2,u=t.f||0,d=t.p||0,f=t.b||0,p=t.l,m=t.d,h=t.m,g=t.n;if(!i||u&&!p)return s?new lS(0):n.subarray(0,t.b||0);s&&(n=new lS(i*3));var _=function(e){var t=n.length;if(e>t){var r=new lS(Math.max(t*2,e));r.set(n),n=r}};do{if(!p){u=oC(e,d,1);var v=oC(e,d+1,3);if(d+=3,!v){var y=cC(d)+4,b=e[y-4]|e[y-3]<<8,x=y+b;if(x>i){c&&dC(0);break}l&&_(f+b),n.set(e.subarray(y,Math.min(x,y+n.length-f)),f),t.b=f+=b,t.p=d=x*8,t.f=u;continue}if(v==1)p=nC,m=iC,h=9,g=5;else if(v==2){var S=oC(e,d,31)+257,C=oC(e,d+10,15)+4,w=S+oC(e,d+5,31)+1;d+=14;for(var T=new lS(w),E=new lS(19),D=0;D<C;++D)E[mS[D]]=oC(e,d+D*3,7);d+=C*3;for(var O=aC(E),ee=(1<<O)-1,k=TS(E,O,1),D=0;D<w;){var te=k[oC(e,d,ee)];d+=te&15;var y=te>>4;if(y<16)T[D++]=y;else{var A=0,j=0;for(y==16?(j=3+oC(e,d,3),d+=2,A=T[D-1]):y==17?(j=3+oC(e,d,7),d+=3):y==18&&(j=11+oC(e,d,127),d+=7);j--;)T[D++]=A}}var M=T.subarray(0,S),N=T.subarray(S);h=aC(M),g=aC(N),p=TS(M,h,1),m=TS(N,g,1)}else dC(1);if(d>o){c&&dC(0);break}}l&&_(f+131072);for(var P=(1<<h)-1,ne=(1<<g)-1,re=d;;re=d){var A=p[sC(e,d)&P],F=A>>4;if((d+=A&15)>o){c&&dC(0);break}if(A||dC(2),F<256)n[f++]=F;else if(F==256){re=d,p=null;break}else{var I=F-254;if(F>264){var D=F-257,ie=fS[D];I=oC(e,d,(1<<ie)-1)+_S[D],d+=ie}var L=m[sC(e,d)&ne],ae=L>>4;L||dC(3),d+=L&15;var N=bS[ae];if(ae>3){var ie=pS[ae];N+=sC(e,d)&(1<<ie)-1,d+=ie}if(d>o){c&&dC(0);break}l&&_(f+131072);var oe=f+I;if(f<N){var se=a-N,ce=Math.min(N,oe);for(se+f<0&&dC(3);f<ce;++f)n[f]=r[se+f]}for(;f<oe;++f)n[f]=n[f-N]}}t.l=p,t.p=re,t.b=f,t.f=u,p&&(u=1,t.m=h,t.d=m,t.n=g)}while(!u&&(l||f<n.length));return f!=n.length&&s?lC(n,0,f):n.subarray(0,f)},pC=function(e,t,n){n<<=t&7;var r=t/8|0;e[r]|=n,e[r+1]|=n>>8},mC=function(e,t,n){n<<=t&7;var r=t/8|0;e[r]|=n,e[r+1]|=n>>8,e[r+2]|=n>>16},hC=function(e,t){for(var n=[],r=0;r<e.length;++r)e[r]&&n.push({s:r,f:e[r]});var i=n.length,a=n.slice();if(i<=1){var o=i&&n[0].s,s=new lS(o+1);return s[o]=1,{t:s,l:1}}n.sort(function(e,t){return e.f-t.f}),n.push({s:-1,f:25001});var c=n[0],l=n[1],u=0,d=1,f=2;for(n[0]={s:-1,f:c.f+l.f,l:c,r:l};d!=i-1;)c=n[n[u].f<n[f].f?u++:f++],l=n[u!=d&&n[u].f<n[f].f?u++:f++],n[d++]={s:-1,f:c.f+l.f,l:c,r:l};for(var p=a[0].s,r=1;r<i;++r)a[r].s>p&&(p=a[r].s);var m=new uS(p+1),h=gC(n[d-1],m,0);if(h>t){var r=0,g=0,_=h-t,v=1<<_;for(a.sort(function(e,t){return m[t.s]-m[e.s]||e.f-t.f});r<i;++r){var y=a[r].s;if(m[y]>t)g+=v-(1<<h-m[y]),m[y]=t;else break}for(g>>=_;g>0;){var b=a[r].s;m[b]<t?g-=1<<t-m[b]++-1:++r}for(;r>=0&&g;--r){var x=a[r].s;m[x]==t&&(--m[x],++g)}h=t}return{t:new lS(m),l:h}},gC=function(e,t,n){return e.s==-1?Math.max(gC(e.l,t,n+1),gC(e.r,t,n+1)):t[e.s]=n},_C=function(e){for(var t=e.length;t&&!e[--t];);for(var n=new uS(++t),r=0,i=e[0],a=1,o=function(e){n[r++]=e},s=1;s<=t;++s)if(e[s]==i&&s!=t)++a;else{if(!i&&a>2){for(;a>138;a-=138)o(32754);a>2&&(o(a>10?a-11<<5|28690:a-3<<5|12305),a=0)}else if(a>3){for(o(i),--a;a>6;a-=6)o(8304);a>2&&(o(a-3<<5|8208),a=0)}for(;a--;)o(i);a=1,i=e[s]}return{c:n.subarray(0,r),n:t}},vC=function(e,t){for(var n=0,r=0;r<t.length;++r)n+=e[r]*t[r];return n},yC=function(e,t,n){var r=n.length,i=cC(t+2);e[i]=r,e[i+1]=r>>8,e[i+2]=e[i]^255,e[i+3]=e[i+1]^255;for(var a=0;a<r;++a)e[i+a+4]=n[a];return(i+4+r)*8},bC=function(e,t,n,r,i,a,o,s,c,l,u){pC(t,u++,n),++i[256];for(var d=hC(i,15),f=d.t,p=d.l,m=hC(a,15),h=m.t,g=m.l,_=_C(f),v=_.c,y=_.n,b=_C(h),x=b.c,S=b.n,C=new uS(19),w=0;w<v.length;++w)++C[v[w]&31];for(var w=0;w<x.length;++w)++C[x[w]&31];for(var T=hC(C,7),E=T.t,D=T.l,O=19;O>4&&!E[mS[O-1]];--O);var ee=l+5<<3,k=vC(i,ES)+vC(a,eC)+o,te=vC(i,f)+vC(a,h)+o+14+3*O+vC(C,E)+2*C[16]+3*C[17]+7*C[18];if(c>=0&&ee<=k&&ee<=te)return yC(t,u,e.subarray(c,c+l));var A,j,M,N;if(pC(t,u,1+(te<k)),u+=2,te<k){A=TS(f,p,0),j=f,M=TS(h,g,0),N=h;var P=TS(E,D,0);pC(t,u,y-257),pC(t,u+5,S-1),pC(t,u+10,O-4),u+=14;for(var w=0;w<O;++w)pC(t,u+3*w,E[mS[w]]);u+=3*O;for(var ne=[v,x],re=0;re<2;++re)for(var F=ne[re],w=0;w<F.length;++w){var I=F[w]&31;pC(t,u,P[I]),u+=E[I],I>15&&(pC(t,u,F[w]>>5&127),u+=F[w]>>12)}}else A=tC,j=ES,M=rC,N=eC;for(var w=0;w<s;++w){var ie=r[w];if(ie>255){var I=ie>>18&31;mC(t,u,A[I+257]),u+=j[I+257],I>7&&(pC(t,u,ie>>23&31),u+=fS[I]);var L=ie&31;mC(t,u,M[L]),u+=N[L],L>3&&(mC(t,u,ie>>5&8191),u+=pS[L])}else mC(t,u,A[ie]),u+=j[ie]}return mC(t,u,A[256]),u+j[256]},xC=new dS([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),SC=new lS(0),CC=function(e,t,n,r,i,a){var o=a.z==null?e.length:a.z,s=new lS(r+o+5*(1+Math.ceil(o/7e3))+i),c=s.subarray(r,s.length-i),l=a.l,u=(a.r||0)&7,d=a.w||0;if(t){u&&(c[0]=a.r>>3);for(var f=xC[t-1],p=f>>13,m=f&8191,h=(1<<n)-1,g=a.p||new uS(32768),_=a.h||new uS(h+1),v=Math.ceil(n/3),y=2*v,b=function(t){return(e[t]^e[t+1]<<v^e[t+2]<<y)&h},x=new dS(25e3),S=new uS(288),C=new uS(32),w=0,T=0,E=a.i||0,D=0,O=d;E+2<o;++E){var ee=b(E),k=E&32767,te=_[ee];if(g[k]=te,_[ee]=k,d<=E){var A=o-E;if((w>7e3||D>24576)&&(A>423||!l)){u=bC(e,c,0,x,S,C,T,D,O,E-O,u),D=w=T=0,O=E;for(var j=0;j<286;++j)S[j]=0;for(var j=0;j<30;++j)C[j]=0}var M=2,N=0,P=m,ne=k-te&32767;if(A>2&&ee==b(E-ne))for(var re=Math.min(p,A)-1,F=Math.min(32767,E),I=Math.min(258,A);ne<=F&&--P&&k!=te;){if(e[E+M]==e[E+M-ne]){for(var ie=0;ie<I&&e[E+ie]==e[E+ie-ne];++ie);if(ie>M){if(M=ie,N=ne,ie>re)break;for(var L=Math.min(ne,ie-2),ae=0,j=0;j<L;++j){var oe=E-ne+j&32767,se=oe-g[oe]&32767;se>ae&&(ae=se,te=oe)}}}k=te,te=g[k],ne+=k-te&32767}if(N){x[D++]=268435456|vS[M]<<18|xS[N];var ce=vS[M]&31,le=xS[N]&31;T+=fS[ce]+pS[le],++S[257+ce],++C[le],d=E+M,++w}else x[D++]=e[E],++S[e[E]]}}for(E=Math.max(E,d);E<o;++E)x[D++]=e[E],++S[e[E]];u=bC(e,c,l,x,S,C,T,D,O,E-O,u),l||(a.r=u&7|c[u/8|0]<<3,u-=7,a.h=_,a.p=g,a.i=E)}else{for(var ue=Math.max(o,d+l),E=d;E<ue;E+=65535){var de=E+65535;de>=o&&(c[u/8|0]=l,de=o),u=yC(c,u+1,e.subarray(E,de))}a.i=o}return lC(s,0,r+cC(u)+i)},wC=(function(){for(var e=new Int32Array(256),t=0;t<256;++t){for(var n=t,r=9;--r;)n=(n&1&&-306674912)^n>>>1;e[t]=n}return e})(),TC=function(){var e=-1;return{p:function(t){for(var n=e,r=0;r<t.length;++r)n=wC[n&255^t[r]]^n>>>8;e=n},d:function(){return~e}}},EC=function(e,t,n,r,i){if(!i&&(i={l:1},t.dictionary)){var a=t.dictionary.subarray(-32768),o=new lS(a.length+e.length);o.set(a),o.set(e,a.length),e=o,i.w=a.length}return CC(e,t.level==null?6:t.level,t.mem==null?i.l?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):20:12+t.mem,n,r,i)},ew=function(e,t){var n={};for(var r in e)n[r]=e[r];for(var r in t)n[r]=t[r];return n},tw=function(e,t){return e[t]|e[t+1]<<8},nw=function(e,t){return(e[t]|e[t+1]<<8|e[t+2]<<16|e[t+3]<<24)>>>0},rw=function(e,t){return nw(e,t)+nw(e,t+4)*4294967296},iw=function(e,t,n){for(;n;++t)e[t]=n,n>>>=8},aw=function(e,t,n){for(;n;++t)n-=e[t]=n%256,n/=256};function ow(e,t){return EC(e,t||{},0,0)}function sw(e,t){return fC(e,{i:2},t&&t.out,t&&t.dictionary)}var cw=function(e,t,n,r){for(var i in e){var a=e[i],o=t+i,s=r;Array.isArray(a)&&(s=ew(r,a[1]),a=a[0]),ArrayBuffer.isView(a)?n[o]=[a,s]:(n[o+=`/`]=[new lS(0),s],cw(a,o,n,r))}},lw=typeof TextEncoder<`u`&&new TextEncoder,uw=typeof TextDecoder<`u`&&new TextDecoder;try{uw.decode(SC,{stream:!0})}catch{}var dw=function(e){for(var t=``,n=0;;){var r=e[n++],i=(r>127)+(r>223)+(r>239);if(n+i>e.length)return{s:t,r:lC(e,n-1)};i?i==3?(r=((r&15)<<18|(e[n++]&63)<<12|(e[n++]&63)<<6|e[n++]&63)-65536,t+=String.fromCharCode(55296|r>>10,56320|r&1023)):i&1?t+=String.fromCharCode((r&31)<<6|e[n++]&63):t+=String.fromCharCode((r&15)<<12|(e[n++]&63)<<6|e[n++]&63):t+=String.fromCharCode(r)}};function fw(e,t){if(t){for(var n=new lS(e.length),r=0;r<e.length;++r)n[r]=e.charCodeAt(r);return n}if(lw)return lw.encode(e);for(var i=e.length,a=new lS(e.length+(e.length>>1)),o=0,s=function(e){a[o++]=e},r=0;r<i;++r){if(o+5>a.length){var c=new lS(o+8+(i-r<<1));c.set(a),a=c}var l=e.charCodeAt(r);l<128||t?s(l):(l<2048?s(192|l>>6):(l>55295&&l<57344?(l=65536+((l&1023)<<10)|e.charCodeAt(++r)&1023,s(240|l>>18),s(128|l>>12&63)):s(224|l>>12),s(128|l>>6&63)),s(128|l&63))}return lC(a,0,o)}function pw(e,t){if(t){for(var n=``,r=0;r<e.length;r+=16384)n+=String.fromCharCode.apply(null,e.subarray(r,r+16384));return n}if(uw)return uw.decode(e);var i=dw(e),a=i.s,n=i.r;return n.length&&dC(8),a}var mw=function(e,t){return t+30+tw(e,t+26)+tw(e,t+28)},hw=function(e,t,n){var r,i=tw(e,t+28),a=tw(e,t+30),o=function(e,t,n){return t?pw(e):n?n(e):pw(e,!0)}(e.subarray(t+46,t+46+i),tw(e,t+8)&2048,n),s=t+46+i,c=gw(e,s,a,nw(e,t+20),nw(e,t+24),nw(e,t+42)),l=c[0],u=c[1],d=c[2];return[tw(e,t+10),(r=nw(e,t+12),new Date((r>>25)+1980,(r>>21&15)-1,r>>16&31,r>>11&31,r>>5&63,(r&31)<<1)),l,u,o,s+a+tw(e,t+32),nw(e,t+38),d]},gw=function(e,t,n,r,i,a){var o=r==0xffffffff,s=i==0xffffffff,c=a==0xffffffff,l=t+n;if(o+s+c){for(;t+4<l;t+=4+tw(e,t+2))if(tw(e,t)==1)return[o?rw(e,t+4+8*s):r,s?rw(e,t+4):i,c?rw(e,t+4+8*(s+o)):a,1]}return[r,i,a,0]},_w=function(e){var t=0;if(e)for(var n in e){var r=e[n].length;t+=r+4}return t>65535&&dC(9),t},vw=function(e,t,n){return Math.max(e,t,n)>0xffffffff?n<0?20:28:0},yw=function(e,t,n,r,i,a,o,s){var c=r.length,l=s&&s.length,u=n.extra,d=n.size;u&&u[1]&&dC(9),iw(e,t,o>=0?33639248:67324752),t+=4,o>=0&&(e[t++]=20,e[t++]=n.os),e[t]=20,t+=2,e[t++]=n.flag<<1|(a<0&&8),e[t++]=i&&8,e[t++]=n.compression,e[t++]=n.compression>>8;var f=new Date(n.mtime==null?Date.now():n.mtime),p=f.getFullYear()-1980;if((p<0||p>119)&&dC(10),iw(e,t,p<<25|f.getMonth()+1<<21|f.getDate()<<16|f.getHours()<<11|f.getMinutes()<<5|f.getSeconds()>>1),t+=4,a>=0){var m=vw(d,a,o);if(m){var h=new lS(m-4);u=ew(u||{},{1:h}),aw(h,0,d),aw(h,8,a),o>=0&&(aw(h,16,o),o=0xffffffff),d=a=0xffffffff}iw(e,t,n.crc),iw(e,t+4,a),iw(e,t+8,d)}for(var g in iw(e,t+12,c),iw(e,t+14,_w(u)),t+=16,o>=0&&(iw(e,t,l),iw(e,t+6,n.attrs),iw(e,t+10,o),t+=14),e.set(r,t),t+=c,u){var _=u[g],v=_.length;iw(e,t,+g),iw(e,t+2,v),e.set(_,t+4),t+=4+v}return l&&(e.set(s,t),t+=l),t},bw=function(e,t){return e>65535||t>0xffffffff?98:22},xw=function(e,t,n,r,i,a){(r>65535||a>0xffffffff)&&(iw(e,t,0x6064b50),e[t+4]=44,e[t+12]=e[t+14]=45,aw(e,t+24,r),aw(e,t+32,r),aw(e,t+40,i),aw(e,t+48,a),iw(e,t+56,0x7064b50),aw(e,t+64,t+n),e[t+72]=1,r=65535,i=a=0xffffffff,t+=76),iw(e,t,0x6054b50),iw(e,t+8,r),iw(e,t+10,r),iw(e,t+12,i),iw(e,t+16,a)};function Sw({v:e,u:t}){let n=t.length/3,r=new ArrayBuffer(84+n*50),i=new DataView(r);i.setUint32(80,n,!0);let a=84;for(let r=0;r<n;r++){let n=[0,1,2].map(n=>{let i=t[r*3+n]*3;return[e[i],e[i+1],e[i+2]]}),o=n[1].map((e,t)=>e-n[0][t]),s=n[2].map((e,t)=>e-n[0][t]),c=[o[1]*s[2]-o[2]*s[1],o[2]*s[0]-o[0]*s[2],o[0]*s[1]-o[1]*s[0]],l=Math.hypot(...c)||1;c=c.map(e=>e/l);for(let e of[c,...n])for(let t of e)i.setFloat32(a,t,!0),a+=4;a+=2}return new Uint8Array(r)}function Cw({v:e,u:t}){let n=`# Örs CAD
`;for(let t=0;t<e.length;t+=3)n+=`v ${e[t].toFixed(5)} ${e[t+1].toFixed(5)} ${e[t+2].toFixed(5)}
`;for(let e=0;e<t.length;e+=3)n+=`f ${t[e]+1} ${t[e+1]+1} ${t[e+2]+1}
`;return fw(n)}var ww=e=>String(e).replace(/[<>&"]/g,e=>({"<":`&lt;`,">":`&gt;`,"&":`&amp;`,'"':`&quot;`})[e]);function Tw(e){let t=new Map,n=[],r=new Uint32Array(e.length/3);for(let i=0;i<r.length;i++){let a=`${Math.round(e[i*3]*1e4)},${Math.round(e[i*3+1]*1e4)},${Math.round(e[i*3+2]*1e4)}`,o=t.get(a);o===void 0&&(o=n.length/3,t.set(a,o),n.push(e[i*3],e[i*3+1],e[i*3+2])),r[i]=o}let i=[];for(let e=0;e<r.length;e+=3)r[e]!==r[e+1]&&r[e+1]!==r[e+2]&&r[e]!==r[e+2]&&i.push(r[e],r[e+1],r[e+2]);return{v:new Float32Array(n),u:new Uint32Array(i)}}function Ew(e){let t=new DataView(e),n=e.byteLength>84?t.getUint32(80,!0):0;if(n&&84+n*50===e.byteLength){let e=new Float32Array(n*9);for(let r=0;r<n;r++)for(let n=0;n<9;n++)e[r*9+n]=t.getFloat32(84+r*50+12+n*4,!0);return Tw(e)}let r=[...new TextDecoder().decode(e).matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].flatMap(e=>[+e[1],+e[2],+e[3]]);if(!r.length||r.length%9||r.some(e=>!Number.isFinite(e)))throw Error(`STL okunamadı`);return Tw(r)}function eT(e){let t=[],n=[];for(let r of e.split(`
`)){let e=r.trim().split(/\s+/);if(e[0]===`v`&&t.push(+e[1],+e[2],+e[3]),e[0]===`f`){let r=e.slice(1).map(e=>{let n=parseInt(e);return n<0?t.length/3+n:n-1});for(let e=2;e<r.length;e++)n.push(r[0],r[e-1],r[e])}}if(!n.length)throw Error(`OBJ içinde yüzey yok`);return Tw(n.flatMap(e=>[t[e*3],t[e*3+1],t[e*3+2]]))}var tT={micron:.001,millimeter:1,centimeter:10,inch:25.4,foot:304.8,meter:1e3},nT=[1,0,0,0,1,0,0,0,1,0,0,0],rT=(e,t)=>{let n=[];for(let r=0;r<4;r++)for(let i=0;i<3;i++)n.push(e[r*3]*t[i]+e[r*3+1]*t[3+i]+e[r*3+2]*t[6+i]+(r===3?t[9+i]:0));return n};function iT(e){let t=function(e,t){for(var n=Object.create(null),r=e.length,i=r-22;nw(e,i)!=0x6054b50;--i)(i<0||r-i>65558)&&dC(13);var a=tw(e,i+8),o=nw(e,i+16);if(nw(e,i-20)==0x7064b50){var s=rw(e,i-12);nw(e,s)==0x6064b50&&(a=nw(e,s+32),o=rw(e,s+48))}if(!a)return n;for(var c=t,l=0;l<a;++l){var u=hw(e,o,c),d=u[0];u[1];var f=u[2],p=u[3],m=u[4],h=u[5];u[6];var g=mw(e,u[7]);((o=h)>r||g+f>r||d==8&&p>f*1032)&&dC(13),d?d==8?n[m]=sw(e.subarray(g,g+f),{out:new lS(p)}):dC(14,`unknown compression type `+d):n[m]=lC(e,g,g+f)}return n}(new Uint8Array(e)),n=new Map,r=(e,t)=>RegExp(`(?:^|\\s)(?:\\w+:)?${t}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(e)?.slice(1).find(e=>e!==void 0),i=e=>{let t=r(e,`transform`)?.trim().split(/\s+/).map(Number);return t?.length===12&&t.every(Number.isFinite)?t:nT},a=e=>e.replace(/^\//,``);for(let[e,i]of Object.entries(t))if(e.endsWith(`.model`)){let t=pw(i),a=new Map;for(let e of t.matchAll(/<(?:\w+:)?object\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?object>/g))a.set(r(e[1],`id`),{ad:r(e[1],`name`),tip:r(e[1],`type`),ic:e[2]});n.set(e,{n:a,s:t,b:tT[r(/<(?:\w+:)?model\b([^>]*)>/.exec(t)?.[1]||``,`unit`)||`millimeter`]||1})}let o=[...n].find(([,e])=>/<(?:\w+:)?item\b/.test(e.s))||[...n][0];if(!o)throw Error(`3MF içinde model yok`);let s=[];function c(e,t,l,u,d){let f=n.get(e)?.n.get(t);if(!f||d>20||f.tip===`support`)return;if(s.length>=1e3)throw Error(`dosyada 1000'den fazla parça var`);let p=[...f.ic.matchAll(/<(?:\w+:)?vertex\b([^>]*)>/g)].map(e=>[`x`,`y`,`z`].map(t=>+r(e[1],t))),m=[...f.ic.matchAll(/<(?:\w+:)?triangle\b([^>]*)>/g)].flatMap(e=>[`v1`,`v2`,`v3`].map(t=>+r(e[1],t)));if(m.length){if(m.some(e=>!p[e]))throw Error(`3MF üçgenleri bozuk`);let e=p.map(e=>[0,1,2].map(t=>(e[0]*l[t]+e[1]*l[3+t]+e[2]*l[6+t]+l[9+t])*o[1].b));if(l[0]*(l[4]*l[8]-l[5]*l[7])-l[1]*(l[3]*l[8]-l[5]*l[6])+l[2]*(l[3]*l[7]-l[4]*l[6])<0)for(let e=0;e<m.length;e+=3)[m[e+1],m[e+2]]=[m[e+2],m[e+1]];s.push({ad:f.ad||u,...Tw(m.flatMap(t=>e[t]))})}for(let t of f.ic.matchAll(/<(?:\w+:)?component\b([^>]*)>/g))c(r(t[1],`path`)?a(r(t[1],`path`)):e,r(t[1],`objectid`),rT(i(t[1]),l),f.ad||u,d+1)}for(let e of o[1].s.matchAll(/<(?:\w+:)?item\b([^>]*)>/g))c(r(e[1],`path`)?a(r(e[1],`path`)):o[0],r(e[1],`objectid`),i(e[1]),void 0,0);if(!s.length)for(let e of o[1].n.keys())c(o[0],e,nT,void 0,0);if(!s.length)throw Error(`3MF içinde üçgen ağı yok`);return s}function aT(e){let t=e.map(e=>{let t=[1e9,1e9,1e9],n=[-1e9,-1e9,-1e9];for(let r=0;r<e.v.length;r++)t[r%3]=Math.min(t[r%3],e.v[r]),n[r%3]=Math.max(n[r%3],e.v[r]);return{a:t,b:n}}),n=[0,1,2].map(e=>Math.min(...t.map(t=>t.a[e]))),r=[0,1].map(e=>Math.max(...t.map(t=>t.b[e]))),i=[(n[0]+r[0])/2,(n[1]+r[1])/2,n[2]];return e.map((e,n)=>({ad:e.ad,...oT(e),kon:[(t[n].a[0]+t[n].b[0])/2-i[0],(t[n].a[1]+t[n].b[1])/2-i[1],t[n].a[2]-i[2]].map(e=>Math.round(e*1e4)/1e4)}))}function oT({v:e,u:t}){let n=[1e9,1e9,1e9],r=[-1e9,-1e9,-1e9];for(let t=0;t<e.length;t++)n[t%3]=Math.min(n[t%3],e[t]),r[t%3]=Math.max(r[t%3],e[t]);let i=[(n[0]+r[0])/2,(n[1]+r[1])/2,n[2]];return{v:e.map((e,t)=>e-i[t%3]),u:t}}async function sT(e){let{SVGLoader:t}=await vn(async()=>{let{SVGLoader:e}=await import(`./SVGLoader-C9TzxKXM.js`);return{SVGLoader:e}},__vite__mapDeps([0,1]),import.meta.url),n=[];for(let r of new t().parse(e).paths){let e=r.userData?.style||{},t=[];n.push({kural:e.fillRule||`nonzero`,c:t});for(let n of r.subPaths){let r=n.getPoints(10).map(e=>[e.x,-e.y]);r.length>1&&Math.hypot(r[0][0]-r.at(-1)[0],r[0][1]-r.at(-1)[1])<1e-4&&r.pop(),r.length>2&&e.fill!==`none`&&t.push(r)}}let r=n.flatMap(e=>e.c);if(!r.length)throw Error(`SVG içinde dolu bir şekil yok. Çizgileri "yola çevir" ile dolu şekle dönüştür`);let i=r.flat(),a=i.map(e=>e[0]),o=i.map(e=>e[1]),s=(e,t)=>e.reduce((e,n)=>t(e,n)),c=s(a,Math.min),l=s(a,Math.max),u=s(o,Math.min),d=s(o,Math.max),f=50/Math.max(l-c,d-u);return n.filter(e=>e.c.length).map(({kural:e,c:t})=>({kural:e,c:t.map(e=>e.map(e=>[(e[0]-(c+l)/2)*f,(e[1]-(u+d)/2)*f].map(e=>Math.round(e*1e4)/1e4)))}))}var cT=e=>document.querySelector(e),lT={kopya:`Seçili parçaları panoya alır.`,yapistir:`Kopyaladığın parçaları yanına koyar.`,cogalt:`Kopyasını çıkarır. Kopyayı taşıyıp yine basarsan aynı aralıkla çoğaltır.`,sil:`Seçili parçaları siler. Ctrl+Z geri getirir.`,geri:`Son değişikliği geri alır.`,ileri:`Geri aldığın değişikliği yeniden yapar.`,kesici:`Parçayı kesiciye çevirir. Kesici, değdiği katıdan çıkarılır.`,kilit:`Parça yanlışlıkla taşınmaz ve değişmez.`,gizle:`Parçayı görünmez yapar, silmez.`,yuvarla:`Seçtiğin kenarları yuvarlar. Önce kenara tıkla, sonra yarıçapı yaz.`,pah:`Seçtiğin kenarları eğik keser.`,cek:`Bir yüzü tutup dışarı uzatır ya da içeri kısaltır.`,kabuk:`Parçanın içini boşaltır. Tıkladığın yüzler açık kalır.`,bol:`Parçayı ikiye keser. İstersen birleştirmek için pim yuvası açar.`,birlestir:`Seçili parçaları tek parça yapar. İçindekiler sonradan değişebilir.`,delik:`Bir parçayı ötekinin içinden çıkarır.`,kesisim:`Yalnız ortak bölge kalır.`,coz:`Birleşik parçayı yeniden ayırır.`,hizala:`Parçaları kenarlarından ya da ortalarından hizalar.`,aynala:`Seçtiğin eksende ters çevirir.`,dizi:`Sıra, ızgara ya da daire biçiminde çoğaltır.`,yuzey:`Parçayı tıkladığın yüze oturtur.`,indir:`Parçayı tablaya indirir.`,cizim:`Ölçülü 2B çizim yapar, katıya çevirir.`,olc:`İki nokta arasını ölçer.`,cakisma:`İç içe giren parçaları kırmızı gösterir.`,kesit:`Modeli kesip içini gösterir, parçayı değiştirmez.`,cikinti:`Destek isteyen yüzleri kırmızı gösterir.`},uT=[{id:`baslangic`,grup:`Başlarken`,ad:`İlk parçan`,ara:`başla yeni nasıl ilk tasarım`,g:[`Ortasında deliği olan bir levha yapalım.`,[`Sağdaki panelde **Kutu**yu tut, tablaya bırak.`,`Üstündeki ölçülere tıkla ve yaz: 60, 40, 5.`,`Panelde türü **Delikler** yap, **Yuvarlak delik**i levhanın üstüne bırak.`,`Altta çıkan **Deliği aç** düğmesine bas.`,`**Dışa aktar** menüsünden STL ya da 3MF indir, dilimleyicinde aç.`]]},{id:`ekran`,grup:`Başlarken`,ad:`Ekranda ne nerede`,ara:`arayüz panel menü düzen`,g:[{l:[[`Üst satır`,`Tasarımın adı, arama, baskı durumu, dosya işlemleri`],[`Araç şeridi`,`Seçtiğin parçaya göre değişir. Hepsi **Tüm araçlar** içinde`],[`Sağ panel`,`Hazır parçalar ve tasarımdaki parçaların listesi`],[`Özellik kartı`,`Seçili parçanın ölçüleri. Başlığındaki okla küçülür`],[`Sol üst`,`Görünüm küpü ve yakınlaştırma`],[`Alt satır`,`O an ne yapabileceğin, tabla, yakalama adımı, tema`]]}]},{id:`gorunum`,grup:`Başlarken`,ad:`Görünümü çevirme ve yaklaştırma`,ara:`kamera döndür kaydır zoom küp bakış`,g:[{l:[[`Sağ tuşla sürükle`,`Görünümü çevir`],[`Orta tuşla sürükle`,`Görünümü kaydır`],[`Tekerlek`,`Yaklaş, uzaklaş`],[`F`,`Seçili parçaya yaklaş`],[`Küpün yüzü`,`O yönden bak`]]}]},{id:`secme`,grup:`Parçayla çalışma`,ad:`Seçme ve taşıma`,ara:`taşı sürükle çoklu seçim yakalama yapışma ok tuşu`,g:[`Parçaya tıkla, seçilir. Tutup sürükle, taşınır. Yakındaki parçaların kenarına ve ortasına yapışır.`,{l:[[`Shift + tık`,`Seçime ekle ya da çıkar`],[`Boşlukta sürükle`,`Kutu içindekileri seç`],[`Shift basılı sürükle`,`Tek yönde taşı`],[`Ctrl basılı sürükle`,`Yapışmadan taşı`],[`Alt basılı sürükle`,`Kopyasını taşı`],[`Ok tuşları`,`Yakalama adımı kadar taşı. Shift: 10 kat. Ctrl + yukarı, aşağı: yükseklik`]]}]},{id:`boyut`,grup:`Parçayla çalışma`,ad:`Boyutlandırma`,ara:`büyüt küçült ölçü tutamaç kare en boy yükseklik`,g:[{l:[[`Beyaz kareler`,`Köşedekiler eni ve boyu birlikte, üstteki yüksekliği değiştirir`],[`Mavi çubuklar`,`Yalnız o yönde değiştirir`],[`Ölçünün üstü`,`Tıkla, tam değeri yaz, Enter`],[`Shift`,`Oranı korur`],[`Alt`,`Ortadan büyütür`]]},`Dişli ya da cıvata gibi parçalarda dış ölçü diş sayısı ve modülden çıkar. Onlarda ölçü özellik kartından değişir.`]},{id:`dondur`,grup:`Parçayla çalışma`,ad:`Döndürme ve kaldırma`,ara:`çevir açı derece yatır yükselt ok yay tabla`,g:[`Çift başlı yayı tut ve çevir. Açı 15 derecede bir yakalar, Shift basılıysa 1 derece döner. Tabladaki yay parçayı olduğu yerde, üstteki iki yay yana ve öne çevirir.`,`Düz ok parçayı tabladan kaldırır. Yanındaki sayı tabladan yüksekliktir, tıklayıp yazabilirsin. **Tablaya** aracı parçayı geri indirir.`,`Tam açı yazmak için özellik kartında **Konum, dönüş, ölçek** bölümünü aç.`]},{id:`cogaltma`,grup:`Parçayla çalışma`,ad:`Çoğaltma ve dizme`,ara:`kopya dizi ızgara daire tekrar`,g:[`**Çoğalt** (Ctrl+D) kopyayı yana koyar. Kopyayı yerine taşıyıp yine Ctrl+D dersen aynı aralıkla devam eder.`,`**Diz** aracı sıra, ızgara ve daire biçiminde çoğaltır. Sonuç ayrı parçalardır; adet sonradan tek yerden değişmez.`]},{id:`hizalama`,grup:`Parçayla çalışma`,ad:`Hizalama, aynalama, yüzeye koyma`,ara:`ortala simetri ayna yüzey otur`,g:[`**Hizala** için en az iki parça seç. Çıkan noktalardan birine tıkla. Yerinde kalacak parçayı seçmek için önce o parçaya tıkla.`,`**Aynala** parçayı seçtiğin eksende ters çevirir.`,`**Yüzeye** aracıyla parçayı başka bir parçanın yüzüne oturtursun.`]},{id:`eskiz`,grup:`Çizim`,ad:`Eskiz: ölçülü 2B çizim`,ara:`çiz çizgi daire yay dikdörtgen kanal katı uzat döndür boru`,g:[[`**Eskiz** aracını aç. Tasarımda parça varsa önce çizeceğin yüze ya da boşluğa tıkla.`,`Çizgi, dikdörtgen, daire, kanal ya da çokgen seç.`,`Çizerken sayı yaz, Enter: ölçü tam olur. Dikdörtgende 40x25 yazılır.`,`**Boşluk çiz** işaretliyken çizdiğin şekil içeriden çıkarılır.`,`**Katı yap** ile bitir.`],`Katı yapınca kartta **Yükselt**, **Döndür** ya da **Boru, çubuk** seçilir. **Eskizi düzenle** ile çizime geri dönülür.`,`Paralel, teğet, eşit gibi kısıtlar henüz yok.`]},{id:`delik`,grup:`Katı işlemleri`,ad:`Delik açma`,ara:`kes çıkar kesici oyuk boşluk vida deliği`,g:[`Delik, bir parçanın ötekinden çıkarılmasıdır. Çıkarılan parçaya kesici denir.`,[`Panelde **Delikler** türünden birini parçanın üstüne bırak ve **Deliği aç** de.`,`Ya da iki parça seç, **Delik aç**a bas. Kesici seçilmemişse son seçtiğin parça kesici olur.`,`Kartta **Kesici** seçerek hangi parçanın keseceğini kendin de belirleyebilirsin.`],`Açılan delik kaybolmaz: **Çöz** ile geri ayırıp yerini ve çapını değiştirebilirsin.`]},{id:`birlestir`,grup:`Katı işlemleri`,ad:`Birleştirme, kesiştirme, çözme`,ara:`grup topla ortak ayır`,g:[{l:[[`Birleştir`,`Seçili parçalar tek parça olur. Seçimde kesici varsa onu da çıkarır`],[`Kesiştir`,`Yalnız ortak bölge kalır`],[`Çöz`,`Birleşik parçayı içindekilere ayırır`]]}]},{id:`yuvarla`,grup:`Katı işlemleri`,ad:`Kenar yuvarlama ve pah`,ara:`radius fillet chamfer köşe kavis`,g:[[`**Yuvarla** ya da **Pah** aracını aç.`,`Kenarlara tıkla. Yeniden tıklayınca seçimden çıkar.`,`Ölçüyü yaz, **Uygula**.`],`İşlem parçada kayıtlı kalır. Kartın **İşlemler** bölümünden ölçüsünü değiştir, kapat ya da sil.`,`**"Şekle sığmıyor"** diyorsa yarıçap yandaki yüzden büyüktür, küçült. Eğri yüzeylerin birleştiği kenarlar çoğunlukla yuvarlanamaz; program bozuk parça üretmek yerine hata verir.`]},{id:`cek`,grup:`Katı işlemleri`,ad:`Yüz çekme, içini boşaltma, bölme`,ara:`uzat kabuk et kalınlığı pim kes yarı`,g:[{l:[[`Çek`,`Yüzü tut, sürükle ya da tıklayıp ölçü yaz. Eksi değer kısaltır`],[`İçini boşalt`,`Et kalınlığını yaz. Açık kalacak yüzlere tıkla`],[`Böl`,`Yönü ve yeri seç. Geçme pimi seçersen iki yarıya yuva açılır, pim de eklenir`]]}]},{id:`degisken`,grup:`Katı işlemleri`,ad:`Değişken ve formül`,ara:`parametre ifade hesap bağlı ölçü`,g:[`Ölçü alanlarına işlem yazılabilir: 60/2 + 3. sin, cos, sqrt, min, max da çalışır.`,`Aynı ölçüyü birçok yerde kullanmak için **Tasarım** sekmesindeki **Değişkenler** bölümüne ad ve değer ekle: genislik = 60. Sonra ölçü alanına genislik/2 yaz. Değişkeni değiştirince hepsi güncellenir.`]},{id:`baski`,grup:`Baskıya hazırlık`,ad:`Baskı kontrolü`,ara:`yazıcı destek çıkıntı tabla gram pla uyarı sığmıyor`,g:[`Üst satırdaki rozet parçanın basılıp basılamayacağını özetler. Tıklayınca boyut, yaklaşık PLA ağırlığı ve uyarılar açılır.`,{l:[[`Çıkıntı`,`Destek isteyen yüzleri kırmızı gösterir`],[`Kesit`,`İçini görmek için modeli keser`],[`Çakışma`,`İç içe giren parçaları bulur`],[`Ölç`,`İki nokta arasını ölçer`]]},`Ağırlık yüzde 20 dolgu varsayımıyla kaba bir tahmindir. Kesin değer için dilimleyiciye bak.`]},{id:`gecme`,grup:`Baskıya hazırlık`,ad:`Geçme payı ve vida`,ara:`tolerans boşluk sıkı gevşek somun cıvata diş`,g:[`Baskıda delik biraz küçük, mil biraz büyük çıkar. Bu yüzden birbirine geçen parçalara boşluk bırakılır. Çoğu parçada **Baskı payı** ya da **Boşluk** alanı vardır.`,`Doğru değer yazıcıya ve malzemeye göre değişir. Önce **Deneme baskıları** içindeki **Geçme payı testi** parçasını bas, rahat geçen değeri kullan.`]},{id:`dosya`,grup:`Dosyalar`,ad:`Dışa ve içe aktarma`,ara:`stl 3mf obj svg ors png indir aç kaydet`,g:[{l:[[`STL`,`Her dilimleyicide açılır. Parçalar tek gövde olur`],[`3MF`,`Parçalar ayrı ve renkli kalır`],[`OBJ`,`Başka 3B programlarda açmak için`],[`.ors`,`Örs dosyası. Ölçüler ve işlemler düzenlenebilir kalır`],[`PNG`,`Ekrandaki görünümün resmi`]]},`İçe alınanlar: STL, OBJ, 3MF, SVG ve .ors. Dosyayı pencereye sürükleyip bırakabilirsin. STL, OBJ ve 3MF üçgen ağı olarak gelir; içindeki ölçü alanları geri gelmez.`,`STEP henüz yok.`]},{id:`kayit`,grup:`Dosyalar`,ad:`Kayıt ve gizlilik`,ara:`otomatik kaydet nerede bulut yedek üyelik`,g:[`Tasarımların kendiliğinden bu bilgisayarda, tarayıcının deposunda saklanır. Giriş yapmadıysan hiçbiri sunucuya gönderilmez. Web sürümünde hesabınla girdiysen kaydettiğin tasarımlar hesabına da kaydedilir.`,`Tarayıcı verisini silersen tasarımlar da silinir. Önemli işleri **Dışa aktar, Örs dosyası** ile yedekle.`]},{id:`sorun`,grup:`Yardım`,ad:`Sık karşılaşılan sorunlar`,ara:`hata çalışmıyor olmuyor neden`,g:[{l:[[`Ölçü sürüklenmiyor`,`O parçanın ölçüsü kendi alanlarından hesaplanır. Karttan değiştir`],[`Parça taşınmıyor`,`Kilitli olabilir. Karttaki kilide tıkla`],[`Delik çıktıda yok`,`Kesici henüz uygulanmamış. İkisini seç, **Delik aç**`],[`Kenar yuvarlanmıyor`,`Yarıçapı küçült. Eğri birleşimlerde çalışmayabilir`],[`Parça kayboldu`,`**F** ile görünümü sığdır, **Tasarım** sekmesinde göz simgesine bak`],[`Yanlış bir şey yaptım`,`**Ctrl+Z**. Son 150 adım geri alınır`]]}]},{id:`kisayol`,grup:`Yardım`,ad:`Kısayollar`,ara:`klavye tuş ctrl`,g:[]},{id:`sinir`,grup:`Yardım`,ad:`Bugünkü sınırlar`,ara:`yapamıyor eksik step montaj kısıt`,g:[`Eskiz kısıtları, montaj ve hareket, STEP, işlem geçmişi ağacı henüz yok. Eğri yüzeylerin birleştiği kenarlarda yuvarlatma ve pah çoğunlukla yapılamaz. Bazı hazır parçalar gerçek yazıcıda denenmedi.`,`Örs açık kaynaktır (MIT) ve yapay zekâ yardımıyla geliştirilmektedir.`]}],dT=e=>e.replace(/[&<>]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`})[e]),fT=e=>dT(e).replace(/\*\*(.+?)\*\*/g,`<b>$1</b>`),pT=[[`#yan`,`Parçalar burada`,`Bir parçayı tut, tablaya bırak. Türü üstteki listeden seçilir.`,`sol`],[`#cubuk`,`Araçlar seçime göre değişir`,`Parça seçince ona uygulanabilen araçlar görünür. Hepsi "Tüm araçlar" içinde.`,`alt`],[`#araAc`,`Aradığını yaz`,`"5 mm yuvarla" ya da "delik nasıl açılır" yaz. Araçları, parçaları ve kılavuzu birlikte arar.`,`alt`],[`#disaAc`,`Baskıya gönder`,`STL ya da 3MF indir, dilimleyicinde aç. Takıldığında sağ alttaki Yardım kılavuzu açar.`,`altsag`]],mT=e=>String(e).toLocaleLowerCase(`tr`).replace(/[ıİşğüöç]/g,e=>`iisguoc`[`ıİşğüöç`.indexOf(e)]).normalize(`NFD`).replace(/[\u0300-\u036f]/g,``),hT=new Set([`mm`,`ve`,`bir`,`cap`,`capinda`,`yaricap`,`yaricapli`,`olarak`,`yap`,`ekle`,`icin`,`nasil`,`ile`]);function gT(e,t,n){let r=t.split(/[^a-z0-9]+/).filter(Boolean),i=n.split(/[^a-z0-9]+/).filter(Boolean),a=0;for(let t of e){let e=0;for(let[n,a]of[[r,1],[i,.55]])for(let r of n){let n=r===t?10:r.startsWith(t)?7:r.length>3&&t.startsWith(r)?6:t.length>2&&r.includes(t)?3:0;e=Math.max(e,n*a)}if(!e)return 0;a+=e}return a/e.length-r.length*.05}var _T=e=>e.map(e=>String(e).replace(`.`,`,`)).join(` × `)+` mm`;function vT(e,{sayi:t,metrik:n,kelime:r=[]}){let i={},a=[];if(n!=null){if(!(e.alan.m?.sec?.map(e=>String(Array.isArray(e)?e[0]:e)))?.includes(String(n)))return null;i.m=typeof e.alan.m.v==`number`?n:String(n),a.push(`M`+String(n).replace(`.`,`,`))}if(!t.length)return{p:i,not:a.join(`, `)};let o=e.boy||[],s=(e,t)=>o[e]?(i[o[e]]=t,!0):!1;if(t.length===1){let e=t[0];if(r.some(e=>e.startsWith(`kup`))&&o[0]&&o[1]&&o[2])[0,1,2].forEach(t=>s(t,e));else if(o[0]&&o[0]===o[1])s(0,e);else if(n!=null&&o[2])s(2,e);else return null}else if(o[0]&&o[0]===o[1]){if(t.length>2||!s(2,t[1]))return null;s(0,t[0])}else if(!t.every((e,t)=>s(t,e)))return null;return a.push(_T(t)),{p:i,not:a.join(`, `)}}function yT(e,{araclar:t=[],parcalar:n={},konular:r=[]},i=9){let a=function(e){let t=mT(e),n=null,r=[];t=t.replace(/(^|\s)m(\d+(?:[.,]\d+)?)(?=\s|$)/,(e,t,r)=>(n=parseFloat(r.replace(`,`,`.`)),t)),t=t.replace(/(^|\s)(\d+(?:[.,]\d+)?(?:\s*[x×*]\s*\d+(?:[.,]\d+)?){0,2})\s*(?:mm)?(?=\s|$)/g,(e,t,n)=>(r.push(...n.split(/[x×*]/).map(e=>parseFloat(e.trim().replace(`,`,`.`)))),t));let i=t.split(/[\s,.;:?!()]+/).filter(Boolean),a=i.filter(e=>!hT.has(e));return{sayi:r.filter(e=>e>0),metrik:n,kelime:a.length?a:i}}(String(e).replace(/(\d)\s*[x×*]\s*$/i,`$1`)),o=[],s=a.sayi.length||a.metrik!=null;if(!a.kelime.length){if(!s)return[];let e=e=>{let t=n[e],r=t&&vT(t,a);return r?[{tip:`parca`,id:e,ad:`${t.ad}, ${r.not}`,p:r.p}]:[]};return a.metrik==null?a.sayi.length===1?t.filter(e=>e.olcu).map(e=>({tip:`arac`,id:e.id,ad:`${e.ad}, ${_T(a.sayi)}`,deger:a.sayi[0]})).slice(0,i):e(a.sayi.length===3?`kutu`:`silindir`):Object.keys(n).filter(e=>n[e].alan.m).flatMap(e).slice(0,i)}for(let e of t){let t=gT(a.kelime,mT(e.ad),mT(e.ara||``));if(!t)continue;let n=e.olcu&&a.sayi.length===1?a.sayi[0]:void 0;o.push({tip:`arac`,id:e.id,ad:e.ad+(n?`, ${_T([n])}`:``),deger:n,s:t+1+(n?3:0)})}for(let[e,t]of Object.entries(n)){let n=gT(a.kelime,mT(t.ad),mT(`${t.grup} ${t.ara||``}`));if(!n)continue;let r=s?vT(t,a):null;o.push({tip:`parca`,id:e,ad:t.ad+(r?.not?`, ${r.not}`:``),p:r?.p,s:n+(r?2:0)})}for(let e of r){let t=gT(a.kelime,mT(e.ad),mT(e.ara||``));t&&o.push({tip:`konu`,id:e.id,ad:e.ad,s:t-1.5})}o.sort((e,t)=>t.s-e.s);let c=o.filter(e=>e.tip===`konu`).slice(0,3);return[...o.filter(e=>e.tip!==`konu`).slice(0,i-Math.min(c.length,2)),...c].slice(0,i).map(({s:e,...t})=>t)}var bT=e=>document.querySelector(e),xT={arac:`Araç`,parca:`Parça`,konu:`Kılavuz`},Q=e=>document.querySelector(e),ST=e=>structuredClone(e),CT=e=>Math.round(e*1e3)/1e3||0,wT=[`#9aabbb`,`#4b86a6`,`#e0834a`,`#7f9f5c`,`#d3a543`,`#5a9c92`,`#c4605a`,`#66737f`,`#f2f2ee`,`#2f3a41`],TT=await async function(e={}){var t=e,n=!!globalThis.window,r=!!globalThis.WorkerGlobalScope,i=globalThis.process?.versions?.node&&globalThis.process?.type!=`renderer`;if(i){let{createRequire:e}=await vn(async()=>{let{createRequire:e}=await import(`./__vite-browser-external-P5HMpSKU.js`).then(e=>ie(e.default,1));return{createRequire:e}},__vite__mapDeps([2,3]),import.meta.url);var a=e(import.meta.url)}var o=!1;t.setup=function(){if(o)return;function e(e,t,n=(e=>e)){if(t)for(let r of t)e.push_back(n(r));return e}function n(e=0){return typeof e!=`object`&&(e={segments:e}),{...t._DefaultCircularQuality(),...e}}o=!0,t.initTBB(),t.segmentsFor=function(e,r){return t._SegmentsFor(n(r),e)},t.forDivisions=function(e,n){return t._ForDivisions(e,n)};function r(e,t=(e=>e)){let n=[],r=e.size();for(let i=0;i<r;i++)n.push(t(e.get(i)));return n}function i(e,t,n){let r={failed:!1,failure:void 0},i=oi(e(r),t),a;try{a=n(i)}finally{si(i)}if(r.failed)throw a.delete(),r.failure;return a}function a(e){return e._IsEmpty()?e.status():`NoError`}function s(e){let n=a(e);if(n!==`NoError`)throw new t.ManifoldError(n)}function c(e){for(let n of e){let r=a(n);if(r!==`NoError`){for(let t of e)t.delete();throw new t.ManifoldError(r)}}return e}function l(e){return c([e])[0]}function u(e){return typeof e?.[0]==`number`||typeof e?.x==`number`}function d(e){let t=Array.isArray(e)?e:[...e];if(t.length===0)return{points:new Float64Array,offsets:new Uint32Array([0])};u(t[0])&&(t=[t]);let n=t.length,r=0,i=t!==e;for(let e=0;e<n;e++){let n=t[e];Array.isArray(n)||(i||=(t=t.slice(),!0),n=[...n],t[e]=n),r+=n.length}let a=new Float64Array(r*2),o=new Uint32Array(n+1),s=0,c=0;for(let e=0;e<n;e++){let n=t[e],r=n.length;for(let e=0;e<r;e++){let t=n[e];Array.isArray(t)?(a[s++]=t[0],a[s++]=t[1]):(a[s++]=t.x,a[s++]=t.y)}c+=r,o[e+1]=c}return{points:a,offsets:o}}function f(e){return e[0]instanceof Array?{x:e[0][0],y:e[0][1]}:typeof e[0]==`number`?{x:e[0],y:e[1]??0}:e[0]}function p(e){return e[0]instanceof Array?{x:e[0][0],y:e[0][1],z:e[0][2]}:typeof e[0]==`number`?{x:e[0],y:e[1]??0,z:e[2]??0}:e[0]}function m(e,t){if(e.length!==t)throw TypeError(`Expected matrix with ${t} elements`)}let h=t.CrossSection;function g(e,n){if(e instanceof h)return n(e);let r=new t.CrossSection(e);try{return n(r)}finally{r.delete()}}t.CrossSection.prototype.translate=function(...e){return this._Translate(f(e))},t.CrossSection.prototype.scale=function(e){return typeof e==`number`?this._Scale({x:e,y:e}):this._Scale(f([e]))},t.CrossSection.prototype.transform=function(e){return m(e,9),this._Transform(e)},t.CrossSection.prototype.mirror=function(e){return this._Mirror(f([e]))},t.CrossSection.prototype.warp=function(e){return i(t=>function(n){if(!t.failed)try{let t=[I(n,`double`),I(n+8,`double`)];e(t),L(n,t[0],`double`),L(n+8,t[1],`double`)}catch(e){t.failed=!0,t.failure=e}},`vi`,e=>this._Warp(e))},t.CrossSection.prototype.warpBatch=function(e){return i(n=>function(r,i){if(!n.failed)try{let n=t.HEAPF64??T;if(!n)throw Error(`WASM heap is not initialized (HEAPF64 unavailable)`);let a=new Float64Array(n.buffer,r,i*2).slice();e(a,i);let o=t.HEAPF64??T;new Float64Array(o.buffer,r,i*2).set(a)}catch(e){n.failed=!0,n.failure=e}},`vii`,e=>this._WarpBatch(e))},t.CrossSection.prototype.decompose=function(){let e=this._Decompose(),t=r(e);return e.delete(),t},t.CrossSection.prototype.bounds=function(){let e=this._Bounds();return{min:[`x`,`y`].map(t=>e.min[t]),max:[`x`,`y`].map(t=>e.max[t])}},t.CrossSection.prototype.windingNumber=function(e){let n=new t.Vector_vec2;for(let t of e)n.push_back(f([t]));let i=this._WindingNumber(n);n.delete();let a=r(i);return i.delete(),a},t.CrossSection.prototype.offset=function(e,t=`Round`,r=2,i=0){return this._Offset(e,function(e){if(e===`Square`)return 0;if(e===`Round`)return 1;if(e===`Miter`)return 2;if(e===`Bevel`)return 3;throw TypeError(`Unknown JoinType`)}(t),r,n(i))},t.CrossSection.prototype.simplify=function(e=0){return this._Simplify(e)},t.CrossSection.prototype.extrude=function(e,n=0,r=0,i=[1,1],a=!1){typeof i==`number`&&(i=[i,i]),i=f([i]);let o=this._ToPolygons(),s=t._Extrude(o,e,n,r,i);o.delete();let c=l(s);if(!a)return c;let u=c._Translate({x:0,y:0,z:-e/2});return c.delete(),u},t.CrossSection.prototype.revolve=function(e=0,r=360){let i=this._ToPolygons(),a=t._Revolve(i,n(e),r);return i.delete(),l(a)},t.CrossSection.prototype.add=function(e){return g(e,e=>this._add(e))},t.CrossSection.prototype.subtract=function(e){return g(e,e=>this._subtract(e))},t.CrossSection.prototype.intersect=function(e){return g(e,e=>this._intersect(e))},t.CrossSection.prototype.toPolygons=function(){let{points:e,offsets:t}=this._ToPolygonsPacked(),n=t.length-1,r=Array(n);for(let i=0;i<n;i++){let n=t[i],a=t[i+1],o=Array(a-n);for(let t=n,r=0;t<a;t++,r++)o[r]=[e[t*2],e[t*2+1]];r[i]=o}return r},t.Manifold.prototype.warp=function(e){return l(i(t=>function(n){if(!t.failed)try{let t=[I(n,`double`),I(n+8,`double`),I(n+16,`double`)];e(t),L(n,t[0],`double`),L(n+8,t[1],`double`),L(n+16,t[2],`double`)}catch(e){t.failed=!0,t.failure=e}},`vi`,e=>this._Warp(e)))},t.Manifold.prototype.warpBatch=function(e){return l(i(n=>function(r,i){if(!n.failed)try{let n=t.HEAPF64??T;if(!n)throw Error(`WASM heap is not initialized (HEAPF64 unavailable)`);let a=new Float64Array(n.buffer,r,i*3).slice();e(a,i);let o=t.HEAPF64??T;new Float64Array(o.buffer,r,i*3).set(a)}catch(e){n.failed=!0,n.failure=e}},`vii`,e=>this._WarpBatch(e)))};for(let e of[`hull`,`refine`,`refineToLength`,`refineToTolerance`,`minkowskiSum`,`minkowskiDifference`,`withPrecision`,`calculateCurvature`,`removeDegenerates`]){let n=t.Manifold.prototype[`_`+e[0].toUpperCase()+e.slice(1)];t.Manifold.prototype[e]=function(...e){return l(n.apply(this,e))}}t.Manifold.prototype.asOriginal=function(e=-1){return l(this._AsOriginal(e))};for(let e of[`isEmpty`,`numVert`,`numEdge`,`numTri`,`numProp`,`numPropVert`,`genus`,`volume`,`surfaceArea`,`originalID`]){let n=t.Manifold.prototype[`_`+e[0].toUpperCase()+e.slice(1)];t.Manifold.prototype[e]=function(...e){return s(this),n.apply(this,e)}}t.Manifold.prototype.getPrecision=function(){let e=this._GetPrecision();return s(this),e},t.Manifold.prototype.minGap=function(e,t){return s(this),s(e),this._MinGap(e,t)},t.Manifold.prototype.calculateNormals=function(e=52.5){return l(this._CalculateNormals(e))},t.Manifold.prototype.smoothByNormals=function(){return l(this._SmoothByNormals())},t.Manifold.prototype.setProperties=function(e,t){let n=this._NumProp();return l(i(r=>function(i,a,o){if(!r.failed)try{let r=[];for(let t=0;t<e;++t)r[t]=I(i+8*t,`double`);let s=[];for(let e=0;e<3;++e)s[e]=I(a+8*e,`double`);let c=[];for(let e=0;e<n;++e)c[e]=I(o+8*e,`double`);t(r,s,c);for(let t=0;t<e;++t)L(i+8*t,r[t],`double`)}catch(e){r.failed=!0,r.failure=e}},`viii`,t=>this._SetProperties(e,t)))},t.Manifold.prototype.translate=function(...e){return this._Translate(p(e))},t.Manifold.prototype.rotate=function(e,t,n){return Array.isArray(e)?this._Rotate(...e):this._Rotate(e,t??0,n??0)},t.Manifold.prototype.scale=function(e){return typeof e==`number`?this._Scale({x:e,y:e,z:e}):this._Scale(p([e]))},t.Manifold.prototype.transform=function(e){return m(e,16),this._Transform(e)},t.Manifold.prototype.mirror=function(e){return this._Mirror(p([e]))},t.Manifold.prototype.trimByPlane=function(e,t=0){return this._TrimByPlane(p([e]),t)},t.Manifold.prototype.slice=function(e=0){s(this);let t=this._Slice(e),n=new h(t);return t.delete(),n},t.Manifold.prototype.project=function(){s(this);let e=this._Project(),t=new h(e);return e.delete(),t},t.Manifold.prototype.windingNumber=function(e){s(this);let n=new t.Vector_vec3;for(let t of e)n.push_back(p([t]));let i=this._WindingNumber(n);n.delete();let a=r(i);return i.delete(),a},t.Manifold.prototype.rayCast=function(e,t){s(this);let n=this._RayCast(p([e]),p([t])),i=r(n,e=>({originalID:e.originalID,faceID:e.faceID,distance:e.distance,position:[`x`,`y`,`z`].map(t=>e.position[t]),normal:[`x`,`y`,`z`].map(t=>e.normal[t]),crossing:e.crossing}));return n.delete(),i},t.Manifold.prototype.split=function(e){let t=this._Split(e),n=r(t);return t.delete(),c(n)},t.Manifold.prototype.splitByPlane=function(e,t=0){let n=this._SplitByPlane(p([e]),t),i=r(n);return n.delete(),c(i)},t.Manifold.prototype.decompose=function(){let e=this._Decompose(),t=r(e);return e.delete(),c(t)},t.Manifold.prototype.boundingBox=function(){s(this);let e=this._boundingBox();return{min:[`x`,`y`,`z`].map(t=>e.min[t]),max:[`x`,`y`,`z`].map(t=>e.max[t])}},t.Manifold.prototype.simplify=function(e=0){return l(this._Simplify(e))};class _{constructor(e,{numProp:t=3,triVerts:n=new Uint32Array,vertProperties:r=new e,mergeFromVert:i=new Uint32Array,mergeToVert:a=new Uint32Array,runIndex:o=new Uint32Array,runOriginalID:s=new Uint32Array,faceID:c=new Uint32Array,halfedgeTangent:l=new e,runTransform:u=new e,runFlags:d=new Uint8Array}={}){this.numProp=t,this.triVerts=n,this.vertProperties=r,this.mergeFromVert=i,this.mergeToVert=a,this.runIndex=o,this.runOriginalID=s,this.faceID=c,this.halfedgeTangent=l,this.runTransform=u,this.runFlags=d}get numTri(){return this.triVerts.length/3}get numVert(){return this.vertProperties.length/this.numProp}get numRun(){return this.runOriginalID.length}verts(e){return this.triVerts.subarray(3*e,3*(e+1))}position(e){return this.vertProperties.subarray(this.numProp*e,this.numProp*e+3)}extras(e){return this.vertProperties.subarray(this.numProp*e+3,this.numProp*(e+1))}tangent(e){return this.halfedgeTangent.subarray(4*e,4*(e+1))}transform(e){let t=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];if(!(e>=0&&12*(e+1)<=(this.runTransform?.length??0)))return t;for(let n of[0,1,2,3])for(let r of[0,1,2])t[4*n+r]=this.runTransform[12*e+3*n+r];return t}backside(e){return this.runFlags!=null&&e<this.runFlags.length&&!!(this.runFlags[e]&1)}hasNormals(e){return this.runFlags!=null&&e<this.runFlags.length&&!!(this.runFlags[e]&2)}}class v extends _{constructor(e){super(Float32Array,e)}merge(e=0){return new v(t._Merge(this,e))}}class y extends _{constructor(e){super(Float64Array,e)}merge(e=0){return new y(t._Merge64(this,e))}}let b=Symbol.for(`manifold-3d.Mesh64`);function x(e){return function(...n){n.length==1&&(n=n[0]);let r=new t.Vector_crossSection;for(let e of n)g(e,e=>r.push_back(e));let i=t[`_crossSection`+e](r);return r.delete(),i}}function S(t,n){e(t,n,e=>e instanceof Array?{x:e[0],y:e[1]}:e)}y.prototype[b]=!0,t.Mesh=v,t.Mesh64=y,t.Manifold.prototype.getMesh=function(){return s(this),new v(this._GetMeshJS())},t.Manifold.prototype.getMesh64=function(){return s(this),new y(this._GetMesh64JS())},t.ManifoldError=function(e,...n){let r=t._ErrorMessage(t.status[e]?.value??-1),i=Error.apply(this,[r,...n]);i.name=this.name=`ManifoldError`,this.message=i.message,this.stack=i.stack,this.code=e},t.ManifoldError.prototype=Object.create(Error.prototype,{constructor:{value:t.ManifoldError,writable:!0,configurable:!0}}),t.CrossSection=function(e){let{points:n,offsets:r}=d(e);return t._OfPolygonsPacked(n,r)},t.CrossSection.evenOdd=function(e){let{points:n,offsets:r}=d(e);return t._EvenOdd(n,r)},t.CrossSection.nonZero=function(e){let{points:n,offsets:r}=d(e);return t._NonZero(n,r)},t.CrossSection.square=function(...e){let n;n=e.length==0?{x:1,y:1}:typeof e[0]==`number`?{x:e[0],y:e[0]}:f(e);let r=e[1]||!1;return t._Square(n,r)},t.CrossSection.circle=function(e,r=0){return t._Circle(e,n(r))},t.CrossSection.union=x(`UnionN`),t.CrossSection.difference=x(`DifferenceN`),t.CrossSection.intersection=x(`IntersectionN`),t.CrossSection.hull=function(...e){e.length==1&&(e=e[0]);let n=new t.Vector_vec2;for(let r of e)if(r instanceof h)t._crossSectionCollectVertices(n,r);else if(u(r))S(n,[r]);else{let e=u(r[0])?[r]:r;for(let t of e)S(n,t)}let r=t._crossSectionHullPoints(n);return n.delete(),r},t.CrossSection.prototype=Object.create(h.prototype),Object.defineProperty(t.CrossSection,Symbol.hasInstance,{get:()=>e=>e instanceof h});let C=t.Manifold;function w(e){return function(...n){n.length==1&&(n=n[0]);let r=new t.Vector_manifold;for(let e of n)r.push_back(e);let i=t[`_manifold`+e+`N`](r);return r.delete(),i}}function E(e,t,n){return i(n=>function(r){if(n.failed)return t-1;try{return e([I(r,`double`),I(r+8,`double`),I(r+16,`double`)])}catch(e){return n.failed=!0,n.failure=e,t-1}},`di`,n)}function D(t,n){e(t,n,e=>e instanceof Array?{x:e[0],y:e[1],z:e[2]}:e)}t.Manifold=function(e){return l(e?.[b]?t._FromMesh64(e):t._FromMesh(e))},t.Manifold.tetrahedron=function(){return l(t._Tetrahedron())},t.Manifold.cube=function(...e){let n;n=e.length==0?{x:1,y:1,z:1}:typeof e[0]==`number`?{x:e[0],y:e[0],z:e[0]}:p(e);let r=e[1]||!1;return l(t._Cube(n,r))},t.Manifold.cylinder=function(e,r,i=-1,a=0,o=!1){return l(t._Cylinder(e,r,i,n(a),o))},t.Manifold.sphere=function(e,r=0){return l(t._Sphere(e,n(r)))},t.Manifold.extrude=function(e,t,n=0,r=0,i=[1,1],a=!1){return g(e,e=>e.extrude(t,n,r,i,a))},t.Manifold.revolve=function(e,t=0,n=360){return g(e,e=>e.revolve(t,n))},t.Manifold.reserveIDs=function(e){return t._ReserveIDs(e)},t.Manifold.union=w(`Union`),t.Manifold.difference=w(`Difference`),t.Manifold.intersection=w(`Intersection`),t.Manifold.levelSet=function(e,n,r,i=0,a=-1){let o={min:{x:n.min[0],y:n.min[1],z:n.min[2]},max:{x:n.max[0],y:n.max[1],z:n.max[2]}};return l(E(e,i,e=>t._LevelSet(e,o,r,i,a)))},t.ExecutionContext.prototype.fromMesh=function(e){return l(e?.[b]?this._FromMesh64(e):this._FromMesh(e))},t.ExecutionContext.prototype.levelSet=function(e,t,n,r=0,i=-1){let a={min:{x:t.min[0],y:t.min[1],z:t.min[2]},max:{x:t.max[0],y:t.max[1],z:t.max[2]}};return l(E(e,r,e=>this._LevelSet(e,a,n,r,i)))},t.Manifold.hull=function(...n){n.length==1&&(n=n[0]);let r=[],i=new t.Vector_vec3;for(let e of n)e instanceof C?r.push(e):u(e)?D(i,[e]):D(i,e);if(i.size()==0){let n=new t.Vector_manifold;e(n,r),i.delete();let a=t._manifoldHull(n);return n.delete(),l(a)}let o=1/0;for(let e of r){let n=a(e);if(n!==`NoError`)throw i.delete(),new t.ManifoldError(n);t._manifoldCollectVertices(i,e),e._IsEmpty()||(o=Math.min(o,e._GetPrecision()))}let s=t._manifoldHullPoints(i);if(i.delete(),!isFinite(o)||o==s._GetPrecision())return l(s);let c=s._WithPrecision(o);s.delete();let d=c._Hull();return c.delete(),l(d)},t.Manifold.prototype=Object.create(C.prototype),Object.defineProperty(t.Manifold,Symbol.hasInstance,{get:()=>e=>e instanceof C}),t.triangulate=function(e,n=-1,r=!0){let{points:i,offsets:a}=d(e),o=t._Triangulate(i,a,n,r),s=o.length/3,c=Array(s);for(let e=0,t=0;e<s;e++,t+=3)c[e]=[o[t],o[t+1],o[t+2]];return c},t.version=function(){let e=t._Version();return[e[0],e[1],e[2]]}};var s=import.meta.url,c=``,l,u;if(i){var d=a("node:fs");s.startsWith(`file:`)&&(c=a("node:path").dirname(a("node:url").fileURLToPath(s))+`/`),u=e=>(e=h(e)?new URL(e):e,d.readFileSync(e)),l=async(e,t=!0)=>(e=h(e)?new URL(e):e,d.readFileSync(e,t?void 0:`utf8`)),process.argv.length>1&&process.argv[1].replace(/\\/g,`/`),process.argv.slice(2)}else if(n||r){try{c=new URL(`.`,s).href}catch{}r&&(u=e=>{var t=new XMLHttpRequest;return t.open(`GET`,e,!1),t.responseType=`arraybuffer`,t.send(null),new Uint8Array(t.response)}),l=async e=>{if(h(e))return new Promise((t,n)=>{var r=new XMLHttpRequest;r.open(`GET`,e,!0),r.responseType=`arraybuffer`,r.onload=()=>{r.status==200||r.status==0&&r.response?t(r.response):n(r.status)},r.onerror=n,r.send(null)});var t=await fetch(e,{credentials:`same-origin`});if(t.ok)return t.arrayBuffer();throw Error(t.status+` : `+t.url)}}console.log.bind(console);var f=console.error.bind(console),p,m=!1,h=e=>e.startsWith(`file://`),g,_,v,y,b,x,S,C,w,T,E,D,O=!1;function ee(){var e=di.buffer;v=new Int8Array(e),b=new Int16Array(e),y=new Uint8Array(e),x=new Uint16Array(e),S=new Int32Array(e),C=new Uint32Array(e),w=new Float32Array(e),T=new Float64Array(e),E=new BigInt64Array(e),D=new BigUint64Array(e)}function k(e){t.onAbort?.(e),e=`Aborted(`+e+`)`,f(e),m=!0,e+=`. Build with -sASSERTIONS for more info.`;var n=new WebAssembly.RuntimeError(e);throw _?.(n),n}var te;async function A(e){if(!p)try{var t=await l(e);return new Uint8Array(t)}catch{}return function(e){if(e==te&&p)return new Uint8Array(p);if(u)return u(e);throw`both async and sync fetching of the wasm failed`}(e)}async function j(e,t){try{var n=await A(e);return await WebAssembly.instantiate(n,t)}catch(e){f(`failed to asynchronously prepare wasm: ${e}`),k(e)}}async function M(e,t,n){if(!e&&!h(t)&&!i)try{var r=fetch(t,{credentials:`same-origin`});return await WebAssembly.instantiateStreaming(r,n)}catch(e){f(`wasm streaming compile failed: ${e}`),f(`falling back to ArrayBuffer instantiation`)}return j(t,n)}var N=e=>{for(;e.length>0;)e.shift()(t)},P=[],ne=e=>P.push(e),re=[],F=e=>re.push(e);function I(e,t=`i8`){switch(t.endsWith(`*`)&&(t=`*`),t){case`i1`:case`i8`:return v[e>>>0];case`i16`:return b[e>>>1>>>0];case`i32`:return S[e>>>2>>>0];case`i64`:return E[e>>>3>>>0];case`float`:return w[e>>>2>>>0];case`double`:return T[e>>>3>>>0];case`*`:return C[e>>>2>>>0];default:k(`invalid type for getValue: ${t}`)}}function L(e,t,n=`i8`){switch(n.endsWith(`*`)&&(n=`*`),n){case`i1`:case`i8`:v[e>>>0]=t;break;case`i16`:b[e>>>1>>>0]=t;break;case`i32`:S[e>>>2>>>0]=t;break;case`i64`:E[e>>>3>>>0]=BigInt(t);break;case`float`:w[e>>>2>>>0]=t;break;case`double`:T[e>>>3>>>0]=t;break;case`*`:C[e>>>2>>>0]=t;break;default:k(`invalid type for setValue: ${n}`)}}class ae{constructor(e){this.excPtr=e,this.ptr=e-24}set_type(e){C[this.ptr+4>>>2>>>0]=e}get_type(){return C[this.ptr+4>>>2>>>0]}set_destructor(e){C[this.ptr+8>>>2>>>0]=e}get_destructor(){return C[this.ptr+8>>>2>>>0]}set_caught(e){e=+!!e,v[this.ptr+12>>>0]=e}get_caught(){return v[this.ptr+12>>>0]!=0}set_rethrown(e){e=+!!e,v[this.ptr+13>>>0]=e}get_rethrown(){return v[this.ptr+13>>>0]!=0}init(e,t){this.set_adjusted_ptr(0),this.set_type(e),this.set_destructor(t)}set_adjusted_ptr(e){C[this.ptr+16>>>2>>>0]=e}get_adjusted_ptr(){return C[this.ptr+16>>>2>>>0]}}var oe=0,se=0,ce=()=>k(``),le={},ue=e=>{for(;e.length;){var t=e.pop();e.pop()(t)}};function de(e){return this.fromWireType(C[e>>>2>>>0])}var fe={},pe={},me={},he=class extends Error{constructor(e){super(e),this.name=`InternalError`}},ge=e=>{throw new he(e)},_e=(e,t,n)=>{e.forEach(e=>me[e]=t);function r(t){var r=n(t);r.length!==e.length&&ge(`Mismatched type converter count`);for(var i=0;i<e.length;++i)Se(e[i],r[i])}var i=Array(t.length),a=[],o=0;for(let[e,n]of t.entries())pe.hasOwnProperty(n)?i[e]=pe[n]:(a.push(n),fe.hasOwnProperty(n)||(fe[n]=[]),fe[n].push(()=>{i[e]=pe[n],++o===a.length&&r(i)}));a.length===0&&r(i)},ve=function(e){e>>>=0;var t=le[e];delete le[e];var n=t.rawConstructor,r=t.rawDestructor,i=t.fields,a=i.map(e=>e.getterReturnType).concat(i.map(e=>e.setterArgumentType));_e([e],a,e=>{var a={};for(var[o,s]of i.entries()){let t=e[o],n=s.getter,r=s.getterContext,c=e[o+i.length],l=s.setter,u=s.setterContext;a[s.fieldName]={read:e=>t.fromWireType(n(r,e)),write:(e,t)=>{var n=[];l(u,e,c.toWireType(n,t)),ue(n)},optional:t.optional}}return[{name:t.name,fromWireType:e=>{var t={};for(var n in a)t[n]=a[n].read(e);return r(e),t},toWireType:(e,t)=>{for(var i in a)if(!(i in t)&&!a[i].optional)throw TypeError(`Missing field: "${i}"`);var o=n();for(i in a)a[i].write(o,t[i]);return e!==null&&e.push(r,o),o},readValueFromPointer:de,destructorFunction:r}]})},ye=e=>{e>>>=0;for(var t=``;;){var n=y[e++>>>0];if(!n)return t;t+=String.fromCharCode(n)}},be=class extends Error{constructor(e){super(e),this.name=`BindingError`}},R=e=>{throw new be(e)};function xe(e,t,n={}){var r=t.name;if(e||R(`type "${r}" must have a positive integer typeid pointer`),pe.hasOwnProperty(e)){if(n.ignoreDuplicateRegistrations)return;R(`Cannot register type '${r}' twice`)}if(pe[e]=t,delete me[e],fe.hasOwnProperty(e)){var i=fe[e];delete fe[e],i.forEach(e=>e())}}function Se(e,t,n={}){return xe(e,t,n)}var Ce=(e,t,n)=>{switch(t){case 1:return n?e=>v[e>>>0]:e=>y[e>>>0];case 2:return n?e=>b[e>>>1>>>0]:e=>x[e>>>1>>>0];case 4:return n?e=>S[e>>>2>>>0]:e=>C[e>>>2>>>0];case 8:return n?e=>E[e>>>3>>>0]:e=>D[e>>>3>>>0];default:throw TypeError(`invalid integer width (${t}): ${e}`)}},we=function(e,t,n,r,i){e>>>=0,t>>>=0,n>>>=0,t=ye(t);let a=r===0n,o=e=>e;if(a){let e=n*8;o=t=>BigInt.asUintN(e,t),i=o(i)}Se(e,{name:t,fromWireType:o,toWireType:(e,t)=>(typeof t==`number`&&(t=BigInt(t)),t),readValueFromPointer:Ce(t,n,!a),destructorFunction:null})},Te=e=>{R(e.$$.ptrType.registeredClass.name+` instance already deleted`)},Ee=!1,et=e=>{},tt=e=>{e.smartPtr?e.smartPtrType.rawDestructor(e.smartPtr):e.ptrType.registeredClass.rawDestructor(e.ptr)},nt=e=>{--e.count.value,e.count.value===0&&tt(e)},rt=e=>globalThis.FinalizationRegistry?(Ee=new FinalizationRegistry(e=>{nt(e.$$)}),rt=e=>{var t=e.$$;if(t.smartPtr){var n={$$:t};Ee.register(e,n,e)}return e},et=e=>Ee.unregister(e),rt(e)):(rt=e=>e,e),it=[],at=()=>{for(;it.length;){var e=it.pop();e.$$.deleteScheduled=!1,e.delete()}},ot,st=()=>{let e=ct.prototype;Object.assign(e,{isAliasOf(e){if(!(this instanceof ct)||!(e instanceof ct))return!1;var t=this.$$.ptrType.registeredClass,n=this.$$.ptr;e.$$=e.$$;for(var r=e.$$.ptrType.registeredClass,i=e.$$.ptr;t.baseClass;)n=t.upcast(n),t=t.baseClass;for(;r.baseClass;)i=r.upcast(i),r=r.baseClass;return t===r&&n===i},clone(){if(this.$$.ptr||Te(this),this.$$.preservePointerOnDelete)return this.$$.count.value+=1,this;var e=rt(Object.create(Object.getPrototypeOf(this),{$$:{value:(e=>({count:e.count,deleteScheduled:e.deleteScheduled,preservePointerOnDelete:e.preservePointerOnDelete,ptr:e.ptr,ptrType:e.ptrType,smartPtr:e.smartPtr,smartPtrType:e.smartPtrType}))(this.$$)}}));return e.$$.count.value+=1,e.$$.deleteScheduled=!1,e},delete(){this.$$.ptr||Te(this),this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete&&R(`Object already scheduled for deletion`),et(this),nt(this.$$),this.$$.preservePointerOnDelete||(this.$$.smartPtr=void 0,this.$$.ptr=void 0)},isDeleted(){return!this.$$.ptr},deleteLater(){return this.$$.ptr||Te(this),this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete&&R(`Object already scheduled for deletion`),it.push(this),it.length===1&&ot&&ot(at),this.$$.deleteScheduled=!0,this}});let t=Symbol.dispose;t&&(e[t]=e.delete)};function ct(){}var lt=(e,t)=>Object.defineProperty(t,"name",{value:e}),ut={},dt=(e,t,n)=>{if(e[t].overloadTable===void 0){var r=e[t];e[t]=function(...r){return e[t].overloadTable.hasOwnProperty(r.length)||R(`Function '${n}' called with an invalid number of arguments (${r.length}) - expects one of (${e[t].overloadTable})!`),e[t].overloadTable[r.length].apply(this,r)},e[t].overloadTable=[],e[t].overloadTable[r.argCount]=r}},ft=(e,n,r)=>{t.hasOwnProperty(e)?((r===void 0||t[e].overloadTable!==void 0&&t[e].overloadTable[r]!==void 0)&&R(`Cannot register public name '${e}' twice`),dt(t,e,e),t[e].overloadTable.hasOwnProperty(r)&&R(`Cannot register multiple overloads of a function with the same number of arguments (${r})!`),t[e].overloadTable[r]=n):(t[e]=n,t[e].argCount=r)},pt=48,mt=57,ht=e=>{e=e.replace(/[^a-zA-Z0-9_]/g,`$`);var t=e.charCodeAt(0);return t>=pt&&t<=mt?`_${e}`:e};function gt(e,t,n,r,i,a,o,s){this.name=e,this.constructor=t,this.instancePrototype=n,this.rawDestructor=r,this.baseClass=i,this.getActualType=a,this.upcast=o,this.downcast=s,this.pureVirtualFunctions=[]}var z=(e,t,n)=>{for(;t!==n;)t.upcast||R(`Expected null or instance of ${n.name}, got an instance of ${t.name}`),e=t.upcast(e),t=t.baseClass;return e},_t=e=>{if(e===null)return`null`;var t=typeof e;return t===`object`||t===`array`||t===`function`?e.toString():``+e};function vt(e,t){if(t===null)return this.isReference&&R(`null is not a valid ${this.name}`),0;t.$$||R(`Cannot pass "${_t(t)}" as a ${this.name}`),t.$$.ptr||R(`Cannot pass deleted object as a pointer of type ${this.name}`);var n=t.$$.ptrType.registeredClass;return z(t.$$.ptr,n,this.registeredClass)}function yt(e,t){var n;if(t===null)return this.isReference&&R(`null is not a valid ${this.name}`),this.isSmartPointer?(n=this.rawConstructor(),e!==null&&e.push(this.rawDestructor,n),n):0;t&&t.$$||R(`Cannot pass "${_t(t)}" as a ${this.name}`),t.$$.ptr||R(`Cannot pass deleted object as a pointer of type ${this.name}`),!this.isConst&&t.$$.ptrType.isConst&&R(`Cannot convert argument of type ${t.$$.smartPtrType?t.$$.smartPtrType.name:t.$$.ptrType.name} to parameter type ${this.name}`);var r=t.$$.ptrType.registeredClass;if(n=z(t.$$.ptr,r,this.registeredClass),this.isSmartPointer)switch(t.$$.smartPtr===void 0&&R(`Passing raw pointer to smart pointer is illegal`),this.sharingPolicy){case 0:t.$$.smartPtrType===this?n=t.$$.smartPtr:R(`Cannot convert argument of type ${t.$$.smartPtrType?t.$$.smartPtrType.name:t.$$.ptrType.name} to parameter type ${this.name}`);break;case 1:n=t.$$.smartPtr;break;case 2:if(t.$$.smartPtrType===this)n=t.$$.smartPtr;else{var i=t.clone();n=this.rawShare(n,Sn.toHandle(()=>i.delete())),e!==null&&e.push(this.rawDestructor,n)}break;default:R(`Unsupported sharing policy`)}return n}function B(e,t){if(t===null)return this.isReference&&R(`null is not a valid ${this.name}`),0;t.$$||R(`Cannot pass "${_t(t)}" as a ${this.name}`),t.$$.ptr||R(`Cannot pass deleted object as a pointer of type ${this.name}`),t.$$.ptrType.isConst&&R(`Cannot convert argument of type ${t.$$.ptrType.name} to parameter type ${this.name}`);var n=t.$$.ptrType.registeredClass;return z(t.$$.ptr,n,this.registeredClass)}var bt=(e,t,n)=>{if(t===n)return e;if(n.baseClass===void 0)return null;var r=bt(e,t,n.baseClass);return r===null?null:n.downcast(r)},xt={},St=(e,t)=>{for(t===void 0&&R(`ptr should not be undefined`);e.baseClass;)t=e.upcast(t),e=e.baseClass;return t},Ct=(e,t)=>(t=St(e,t),xt[t]),wt=(e,t)=>(t.ptrType&&t.ptr||ge(`makeClassHandle requires ptr and ptrType`),!!t.smartPtrType!=!!t.smartPtr&&ge(`Both smartPtrType and smartPtr must be specified`),t.count={value:1},rt(Object.create(e,{$$:{value:t,writable:!0}})));function Tt(e){var t=this.getPointee(e);if(!t)return this.destructor(e),null;var n=Ct(this.registeredClass,t);if(n!==void 0){if(n.$$.count.value===0)return n.$$.ptr=t,n.$$.smartPtr=e,n.clone();var r=n.clone();return this.destructor(e),r}function i(){return this.isSmartPointer?wt(this.registeredClass.instancePrototype,{ptrType:this.pointeeType,ptr:t,smartPtrType:this,smartPtr:e}):wt(this.registeredClass.instancePrototype,{ptrType:this,ptr:e})}var a=ut[this.registeredClass.getActualType(t)];if(!a)return i.call(this);var o=this.isConst?a.constPointerType:a.pointerType,s=bt(t,this.registeredClass,o.registeredClass);return s===null?i.call(this):this.isSmartPointer?wt(o.registeredClass.instancePrototype,{ptrType:o,ptr:s,smartPtrType:this,smartPtr:e}):wt(o.registeredClass.instancePrototype,{ptrType:o,ptr:s})}var Et=()=>{Object.assign(en.prototype,{getPointee(e){return this.rawGetPointee&&(e=this.rawGetPointee(e)),e},destructor(e){this.rawDestructor?.(e)},readValueFromPointer:de,fromWireType:Tt})};function en(e,t,n,r,i,a,o,s,c,l,u){this.name=e,this.registeredClass=t,this.isReference=n,this.isConst=r,this.isSmartPointer=i,this.pointeeType=a,this.sharingPolicy=o,this.rawGetPointee=s,this.rawConstructor=c,this.rawShare=l,this.rawDestructor=u,!i&&t.baseClass===void 0?(this.toWireType=r?vt:B,this.destructorFunction=null):this.toWireType=yt}var tn=(e,n,r)=>{t.hasOwnProperty(e)||ge(`Replacing nonexistent public symbol`),t[e].overloadTable!==void 0&&r!==void 0?t[e].overloadTable[r]=n:(t[e]=n,t[e].argCount=r)},nn=e=>fi.get(e),rn=(e,t,n=[],r=!1)=>{var i=nn(t)(...n);return e[0]==`p`?i>>>0:i},an=(e,t,n=!1)=>(...r)=>rn(e,t,r,n),on=(e,t,n=!1)=>{e=ye(e);var r=e.includes(`p`)?an(e,t,n):nn(t);return typeof r!=`function`&&R(`unknown function pointer with signature ${e}: ${t}`),r};class sn extends Error{}var cn=e=>{var t=ci(e),n=ye(t);return ui(t),n},ln=(e,t)=>{var n=[],r={};function i(e){r[e]||pe[e]||(me[e]?me[e].forEach(i):(n.push(e),r[e]=!0))}throw t.forEach(i),new sn(`${e}: `+n.map(cn).join([`, `]))},un=(e,t)=>{for(var n=[],r=0;r<e;r++)n.push(C[t+r*4>>>2>>>0]);return n};function dn(e){for(var t=1;t<e.length;++t)if(e[t]!==null&&e[t].destructorFunction===void 0)return!0;return!1}var fn={ftfn:function(e,t,n,r,i,a,o,s){return function(e){return a(n(r,s(null,e)))}},ftf:function(e,t,n,r,i,a,o){return function(){return a(n(r))}},tffn:function(e,t,n,r,i,a,o){return function(){n(r,o(null,this))}},ttfn:function(e,t,n,r,i,a,o){return function(){return a(n(r,o(null,this)))}},ttfnn:function(e,t,n,r,i,a,o,s){return function(e){return a(n(r,o(null,this),s(null,e)))}},ttfnntnnn:function(e,t,n,r,i,a,o,s,c,l,u,d,f){return function(e,t,i,p,m){var h=o(null,this),g=s(null,e),_=c(null,t),v=n(r,h,g,_,l(null,i),u(null,p),d(null,m));return f(_),a(v)}},tffnt:function(e,t,n,r,i,a,o,s,c){return function(e){var t=o(null,this),i=s(null,e);n(r,t,i),c(i)}},tffnnt:function(e,t,n,r,i,a,o,s,c,l){return function(e,t){var i=o(null,this),a=s(null,e),u=c(null,t);n(r,i,a,u),l(u)}},ttfnnt:function(e,t,n,r,i,a,o,s,c,l){return function(e,t){var i=o(null,this),u=s(null,e),d=c(null,t),f=n(r,i,u,d);return l(d),a(f)}},tffnn:function(e,t,n,r,i,a,o,s){return function(e){n(r,o(null,this),s(null,e))}},tffnnn:function(e,t,n,r,i,a,o,s,c){return function(e,t){n(r,o(null,this),s(null,e),c(null,t))}},ttfnnn:function(e,t,n,r,i,a,o,s,c){return function(e,t){return a(n(r,o(null,this),s(null,e),c(null,t)))}},ttfnt:function(e,t,n,r,i,a,o,s,c){return function(e){var t=o(null,this),i=s(null,e),l=n(r,t,i);return c(i),a(l)}},ttfnnnnt:function(e,t,n,r,i,a,o,s,c,l,u,d){return function(e,t,i,f){var p=o(null,this),m=s(null,e),h=c(null,t),g=l(null,i),_=u(null,f),v=n(r,p,m,h,g,_);return d(_),a(v)}},ftfnn:function(e,t,n,r,i,a,o,s,c){return function(e,t){return a(n(r,s(null,e),c(null,t)))}},ftftn:function(e,t,n,r,i,a,o,s,c,l){return function(e,t){var i=s(null,e),o=n(r,i,c(null,t));return l(i),a(o)}},ftfnt:function(e,t,n,r,i,a,o,s,c,l){return function(e,t){var i=s(null,e),o=c(null,t),u=n(r,i,o);return l(o),a(u)}},fffnn:function(e,t,n,r,i,a,o,s,c){return function(e,t){n(r,s(null,e),c(null,t))}},ttfntn:function(e,t,n,r,i,a,o,s,c,l){return function(e,t){var i=o(null,this),u=s(null,e),d=n(r,i,u,c(null,t));return l(u),a(d)}},ttfnnnn:function(e,t,n,r,i,a,o,s,c,l){return function(e,t,i){return a(n(r,o(null,this),s(null,e),c(null,t),l(null,i)))}},ttfntt:function(e,t,n,r,i,a,o,s,c,l,u){return function(e,t){var i=o(null,this),d=s(null,e),f=c(null,t),p=n(r,i,d,f);return l(d),u(f),a(p)}},ftfnnntn:function(e,t,n,r,i,a,o,s,c,l,u,d,f){return function(e,t,i,o,p){var m=s(null,e),h=c(null,t),g=l(null,i),_=u(null,o),v=n(r,m,h,g,_,d(null,p));return f(_),a(v)}},ftfnnnnt:function(e,t,n,r,i,a,o,s,c,l,u,d,f){return function(e,t,i,o,p){var m=s(null,e),h=c(null,t),g=l(null,i),_=u(null,o),v=d(null,p),y=n(r,m,h,g,_,v);return f(v),a(y)}},ftfnnnn:function(e,t,n,r,i,a,o,s,c,l,u){return function(e,t,i,o){return a(n(r,s(null,e),c(null,t),l(null,i),u(null,o)))}},ftfntn:function(e,t,n,r,i,a,o,s,c,l,u){return function(e,t,i){var o=s(null,e),d=c(null,t),f=n(r,o,d,l(null,i));return u(d),a(f)}},ftfntnnn:function(e,t,n,r,i,a,o,s,c,l,u,d,f){return function(e,t,i,o,p){var m=s(null,e),h=c(null,t),g=n(r,m,h,l(null,i),u(null,o),d(null,p));return f(h),a(g)}},fff:function(e,t,n,r,i,a,o){return function(){n(r)}}};function pn(e,t,n,r,i,a){var o=t.length;o<2&&R(`argTypes array size mismatch! Must at least get return value and 'this' types!`);for(var s=t[1]!==null&&n!==null,c=dn(t),l=!t[0].isVoid,u=t[0],d=t[1],f=[e,R,r,i,ue,u.fromWireType.bind(u),d?.toWireType.bind(d)],p=2;p<o;++p){var m=t[p];f.push(m.toWireType.bind(m))}if(!c)for(var p=s?1:2;p<t.length;++p)t[p].destructorFunction!==null&&f.push(t[p].destructorFunction);return lt(e,fn[function(e,t,n,r){let i=[t?`t`:`f`,n?`t`:`f`,r?`t`:`f`];for(let n=t?1:2;n<e.length;++n){let t=e[n],r=``;r=t.destructorFunction===void 0?`u`:t.destructorFunction===null?`n`:`t`,i.push(r)}return i.join(``)}(t,s,l,a)](...f))}var mn=function(e,t,n,r,i,a){e>>>=0,n>>>=0,r>>>=0,i>>>=0,a>>>=0;var o=un(t,n);i=on(r,i),_e([],[e],e=>{e=e[0];var n=`constructor ${e.name}`;if(e.registeredClass.constructor_body===void 0&&(e.registeredClass.constructor_body=[]),e.registeredClass.constructor_body[t-1]!==void 0)throw new be(`Cannot register multiple constructors with identical number of parameters (${t-1}) for class '${e.name}'! Overload resolution is currently only performed using the parameter count, not actual type info!`);return e.registeredClass.constructor_body[t-1]=()=>{ln(`Cannot construct ${e.name} due to unbound types`,o)},_e([],o,r=>(r.splice(1,0,null),e.registeredClass.constructor_body[t-1]=pn(n,r,null,i,a),[])),[]})},hn=e=>{e=e.trim();let t=e.indexOf(`(`);return t===-1?e:e.slice(0,t)},gn=function(e,t,n,r,i,a,o,s,c,l){e>>>=0,t>>>=0,r>>>=0,i>>>=0,a>>>=0,o>>>=0;var u=un(n,r);t=ye(t),t=hn(t),a=on(i,a,c),_e([],[e],e=>{e=e[0];var r=`${e.name}.${t}`;t.startsWith(`@@`)&&(t=Symbol[t.substring(2)]),s&&e.registeredClass.pureVirtualFunctions.push(t);function i(){ln(`Cannot call ${r} due to unbound types`,u)}var l=e.registeredClass.instancePrototype,d=l[t];return d===void 0||d.overloadTable===void 0&&d.className!==e.name&&d.argCount===n-2?(i.argCount=n-2,i.className=e.name,l[t]=i):(dt(l,t,r),l[t].overloadTable[n-2]=i),_e([],u,i=>{var s=pn(r,i,e,a,o,c);return l[t].overloadTable===void 0?(s.argCount=n-2,l[t]=s):l[t].overloadTable[n-2]=s,[]}),[]})},_n=function(e,n,r){e>>>=0,n>>>=0,e=ye(e),_e([],[n],n=>(n=n[0],t[e]=n.fromWireType(r),[]))},yn=[],bn=[0,1,,1,null,1,!0,1,!1,1];function xn(e){(e>>>=0)>9&&--bn[e+1]===0&&(bn[e]=void 0,yn.push(e))}var Sn={toValue:e=>(e||R(`Cannot use deleted val. handle = ${e}`),bn[e]),toHandle:e=>{switch(e){case void 0:return 2;case null:return 4;case!0:return 6;case!1:return 8;default:{let t=yn.pop()||bn.length;return bn[t]=e,bn[t+1]=1,t}}}},Cn={name:`emscripten::val`,fromWireType:e=>{var t=Sn.toValue(e);return xn(e),t},toWireType:(e,t)=>Sn.toHandle(t),readValueFromPointer:de,destructorFunction:null},wn=(e,t,n)=>{switch(t){case 1:return n?function(e){return this.fromWireType(v[e>>>0])}:function(e){return this.fromWireType(y[e>>>0])};case 2:return n?function(e){return this.fromWireType(b[e>>>1>>>0])}:function(e){return this.fromWireType(x[e>>>1>>>0])};case 4:return n?function(e){return this.fromWireType(S[e>>>2>>>0])}:function(e){return this.fromWireType(C[e>>>2>>>0])};default:throw TypeError(`invalid integer width (${t}): ${e}`)}},V=(e,t)=>{var n=pe[e];return n===void 0&&R(`${t} has unknown type ${cn(e)}`),n},H=(e,t)=>{switch(t){case 4:return function(e){return this.fromWireType(w[e>>>2>>>0])};case 8:return function(e){return this.fromWireType(T[e>>>3>>>0])};default:throw TypeError(`invalid float width (${t}): ${e}`)}},Tn=function(e,t,n){e>>>=0,t>>>=0,n>>>=0,t=ye(t),Se(e,{name:t,fromWireType:e=>e,toWireType:(e,t)=>t,readValueFromPointer:H(t,n),destructorFunction:null})},En=function(e,t,n,r,i){e>>>=0,t>>>=0,n>>>=0,t=ye(t);let a=r===0,o=e=>e;if(a){var s=32-8*n;o=e=>e<<s>>>s,i=o(i)}Se(e,{name:t,fromWireType:o,toWireType:(e,t)=>t,readValueFromPointer:Ce(t,n,r!==0),destructorFunction:null})},er=(e,t,n)=>{let r=(e,t)=>{let n=0;return{next(){if(n>=e)return{done:!0};let r=n;return n++,{value:t(r),done:!1}},[Symbol.iterator](){return this}}};e[Symbol.iterator]||(e[Symbol.iterator]=function(){let e=this[t]();return r(e,e=>this[n](e))})},tr=function(e,t,n,r){e>>>=0,t>>>=0,n>>>=0,r>>>=0,n=ye(n),r=ye(r),_e([],[e,t],e=>(er(e[0].registeredClass.instancePrototype,n,r),[]))},nr=Object.assign({optional:!0},Cn),rr=(e,t,n,r)=>{if(n>>>=0,!(r>0))return 0;for(var i=n,a=n+r-1,o=0;o<e.length;++o){var s=e.codePointAt(o);if(s<=127){if(n>=a)break;t[n++>>>0]=s}else if(s<=2047){if(n+1>=a)break;t[n++>>>0]=192|s>>6,t[n++>>>0]=128|s&63}else if(s<=65535){if(n+2>=a)break;t[n++>>>0]=224|s>>12,t[n++>>>0]=128|s>>6&63,t[n++>>>0]=128|s&63}else{if(n+3>=a)break;t[n++>>>0]=240|s>>18,t[n++>>>0]=128|s>>12&63,t[n++>>>0]=128|s>>6&63,t[n++>>>0]=128|s&63,o++}}return t[n>>>0]=0,n-i},ir=e=>{for(var t=0,n=0;n<e.length;++n){var r=e.charCodeAt(n);r<=127?t++:r<=2047?t+=2:r>=55296&&r<=57343?(t+=4,++n):t+=3}return t},ar=globalThis.TextDecoder&&new TextDecoder,or=(e,t,n,r)=>{var i=t+n;if(r)return i;for(;e[t]&&!(t>=i);)++t;return t},sr=(e,t=0,n,r)=>{t>>>=0;var i=or(e,t,n,r);if(i-t>16&&e.buffer&&ar)return ar.decode(e.subarray(t,i));for(var a=``;t<i;){var o=e[t++];if(!(o&128))a+=String.fromCharCode(o);else{var s=e[t++]&63;if((o&224)==192)a+=String.fromCharCode((o&31)<<6|s);else{var c=e[t++]&63;if((o=(o&240)==224?(o&15)<<12|s<<6|c:(o&7)<<18|s<<12|c<<6|e[t++]&63)<65536)a+=String.fromCharCode(o);else{var l=o-65536;a+=String.fromCharCode(55296|l>>10,56320|l&1023)}}}}return a},cr=globalThis.TextDecoder?new TextDecoder(`utf-16le`):void 0,lr=(e,t,n)=>{var r=e>>>1,i=or(x,r,t/2,n);if(i-r>16&&cr)return cr.decode(x.subarray(r>>>0,i>>>0));for(var a=``,o=r;o<i;++o){var s=x[o>>>0];a+=String.fromCharCode(s)}return a},ur=(e,t,n)=>{if((n??=0x7fffffff)<2)return 0;n-=2;for(var r=t,i=n<e.length*2?n/2:e.length,a=0;a<i;++a){var o=e.charCodeAt(a);b[t>>>1>>>0]=o,t+=2}return b[t>>>1>>>0]=0,t-r},dr=e=>e.length*2,fr=(e,t,n)=>{for(var r=``,i=e>>>2,a=0;!(a>=t/4);a++){var o=C[i+a>>>0];if(!o&&!n)break;r+=String.fromCodePoint(o)}return r},pr=(e,t,n)=>{if(t>>>=0,(n??=0x7fffffff)<4)return 0;for(var r=t,i=r+n-4,a=0;a<e.length;++a){var o=e.codePointAt(a);if(o>65535&&a++,S[t>>>2>>>0]=o,(t+=4)+4>i)break}return S[t>>>2>>>0]=0,t-r},mr=e=>{for(var t=0,n=0;n<e.length;++n)e.codePointAt(n)>65535&&n++,t+=4;return t},hr=function(e,t){e>>>=0,t>>>=0,t=ye(t),Se(e,{isVoid:!0,name:t,fromWireType:()=>void 0,toWireType:(e,t)=>void 0})},gr=[],_r=e=>{var t=gr.length;return gr.push(e),t},vr=(e,t)=>{for(var n=Array(e),r=0;r<e;++r)n[r]=V(C[t+r*4>>>2>>>0],`parameter ${r}`);return n},yr=(e,t,n)=>{var r=[],i=e(r,n);return r.length&&(C[t>>>2>>>0]=Sn.toHandle(r)),i},br={},xr=e=>{var t=br[e];return t===void 0?ye(e):t},Sr=function(e,t,n){t>>>=0;var r=8,[i,...a]=vr(e,t),o=i.toWireType.bind(i),s=a.map(e=>e.readValueFromPointer.bind(e));e--;var c=Array(e);return _r(lt(`methodCaller<(${a.map(e=>e.name)}) => ${i.name}>`,(t,i,a,l)=>{for(var u=0,d=0;d<e;++d)c[d]=s[d](l+u),u+=r;var f;switch(n){case 0:f=Sn.toValue(t).apply(null,c);break;case 2:f=Reflect.construct(Sn.toValue(t),c);break;case 3:f=c[0];break;case 1:f=Sn.toValue(t)[xr(i)](...c)}return yr(o,a,f)}))},Cr=(e,t)=>Math.ceil(e/t)*t,wr=e=>{var t=(e-di.buffer.byteLength+65535)/65536|0;try{return di.grow(t),ee(),1}catch{}},Tr=(e,t)=>{if(Er)for(var n=e;n<e+t;n++){var r=nn(n);r&&Er.set(r,n)}},Er,ei=[],ti=(e,t)=>fi.set(e,t),ni=e=>{let t=e.length;return[t%128|128,t>>7,...e]},ri={i:127,p:127,j:126,f:125,d:124,e:111},ii=e=>ni(Array.from(e,e=>ri[e])),ai=(e,t)=>{var n=Uint8Array.of(0,97,115,109,1,0,0,0,1,...ni([1,96,...ii(t.slice(1)),...ii(t[0]===`v`?``:t[0])]),2,7,1,1,101,1,102,0,0,7,5,1,1,102,0,0),r=new WebAssembly.Module(n);return new WebAssembly.Instance(r,{e:{f:e}}).exports.f},oi=(e,t)=>{var n=(e=>(Er||(Er=new WeakMap,Tr(0,fi.length)),Er.get(e)||0))(e);if(n)return n;var r=ei.length?ei.pop():fi.grow(1);try{ti(r,e)}catch(n){if(!(n instanceof TypeError))throw n;ti(r,ai(e,t))}return Er.set(e,r),r},si=e=>{Er.delete(nn(e)),ti(e,null),ei.push(e)};if(st(),Et(),t.noExitRuntime&&t.noExitRuntime,t.print&&t.print,t.printErr&&(f=t.printErr),t.wasmBinary&&(p=t.wasmBinary),t.arguments&&t.arguments,t.thisProgram&&t.thisProgram,t.preInit)for(typeof t.preInit==`function`&&(t.preInit=[t.preInit]);t.preInit.length>0;)t.preInit.shift()();t.addFunction=oi,t.removeFunction=si;var ci,li,ui,di,fi,pi={q:function(e,t,n){throw e>>>=0,t>>>=0,n>>>=0,new ae(e).init(t,n),oe=e,se++,oe},C:ce,l:ve,x:we,F:function(e,t,n,r){e>>>=0,t>>>=0,t=ye(t),Se(e,{name:t,fromWireType:function(e){return!!e},toWireType:function(e,t){return t?n:r},readValueFromPointer:function(e){return this.fromWireType(y[e>>>0])},destructorFunction:null})},i:function(e,t,n,r,i,a,o,s,c,l,u,d,f){e>>>=0,t>>>=0,n>>>=0,r>>>=0,i>>>=0,a>>>=0,o>>>=0,s>>>=0,c>>>=0,l>>>=0,u>>>=0,d>>>=0,f>>>=0,u=ye(u),a=on(i,a),s&&=on(o,s),l&&=on(c,l),f=on(d,f);var p=ht(u);ft(p,function(){ln(`Cannot construct ${u} due to unbound types`,[r])}),_e([e,t,n],r?[r]:[],t=>{t=t[0];var n,i;r?(n=t.registeredClass,i=n.instancePrototype):i=ct.prototype;var o=lt(u,function(...e){if(Object.getPrototypeOf(this)!==c)throw new be(`Use 'new' to construct ${u}`);if(d.constructor_body===void 0)throw new be(`${u} has no accessible constructor`);var t=d.constructor_body[e.length];if(t===void 0)throw new be(`Tried to invoke ctor of ${u} with invalid number of parameters (${e.length}) - expected (${Object.keys(d.constructor_body).toString()}) parameters instead!`);return t.apply(this,e)}),c=Object.create(i,{constructor:{value:o}});o.prototype=c;var d=new gt(u,o,c,f,n,a,s,l);d.baseClass&&(d.baseClass.__derivedClasses??=[],d.baseClass.__derivedClasses.push(d));var m=new en(u,d,!0,!1,!1),h=new en(u+`*`,d,!1,!1,!1),g=new en(u+` const*`,d,!1,!0,!1);return ut[e]={pointerType:h,constPointerType:g},tn(p,o),[m,h,g]})},k:mn,a:gn,I:_n,D:function(e){return e>>>=0,Se(e,Cn)},A:function(e,n,r,i,a){e>>>=0,n>>>=0,r>>>=0,n=ye(n);let o=a===0?`object`:a===1?`number`:`string`;switch(o){case`object`:{function t(){}t.values={},Se(e,{name:n,constructor:t,valueType:o,fromWireType:function(e){return this.constructor.values[e]},toWireType:(e,t)=>t.value,readValueFromPointer:wn(n,r,i),destructorFunction:null}),ft(n,t);break}case`number`:var s={};Se(e,{name:n,keysMap:s,valueType:o,fromWireType:e=>e,toWireType:(e,t)=>t,readValueFromPointer:wn(n,r,i),destructorFunction:null}),ft(n,s),delete t[n].argCount;break;case`string`:var c={},l={},s={};Se(e,{name:n,valuesMap:c,reverseMap:l,keysMap:s,valueType:o,fromWireType:function(e){return this.reverseMap[e]},toWireType:function(e,t){return this.valuesMap[t]},readValueFromPointer:wn(n,r,i),destructorFunction:null}),ft(n,s),delete t[n].argCount}},z:function(e,t,n){e>>>=0,t>>>=0;var r=V(e,`enum`);switch(t=ye(t),r.valueType){case`object`:var i=r.constructor,a=Object.create(r.constructor.prototype,{value:{value:n},constructor:{value:lt(`${r.name}_${t}`,function(){})}});i.values[n]=a,i[t]=a;break;case`number`:r.keysMap[t]=n;break;case`string`:r.valuesMap[t]=n,r.reverseMap[n]=t,r.keysMap[t]=t}},w:Tn,c:function(e,t,n,r,i,a,o,s){e>>>=0,n>>>=0,r>>>=0,i>>>=0,a>>>=0;var c=un(t,n);e=ye(e),e=hn(e),i=on(r,i,o),ft(e,function(){ln(`Cannot call ${e} due to unbound types`,c)},t-1),_e([],c,n=>{var r=[n[0],null].concat(n.slice(1));return tn(e,pn(e,r,null,i,a,o),t-1),[]})},j:En,n:tr,d:function(e,t,n){e>>>=0,n>>>=0;var r=[Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array,BigInt64Array,BigUint64Array][t];function i(e){var t=C[e>>>2>>>0],n=C[e+4>>>2>>>0];return new r(v.buffer,n,t)}n=ye(n),Se(e,{name:n,fromWireType:i,readValueFromPointer:i},{ignoreDuplicateRegistrations:!0})},o:function(e,t){e>>>=0,t>>>=0,Se(e,nr)},E:function(e,t){e>>>=0,t>>>=0,t=ye(t);var n=!0;Se(e,{name:t,fromWireType(e){var t=C[e>>>2>>>0],r=e+4,i;if(n)i=((e,t,n)=>(e>>>=0)?sr(y,e,t,n):``)(r,t,!0);else{i=``;for(var a=0;a<t;++a)i+=String.fromCharCode(y[r+a>>>0])}return ui(e),i},toWireType(e,t){t instanceof ArrayBuffer&&(t=new Uint8Array(t));var r,i=typeof t==`string`;i||ArrayBuffer.isView(t)&&t.BYTES_PER_ELEMENT==1||R(`Cannot pass non-string to std::string`),r=n&&i?ir(t):t.length;var a=li(4+r+1),o=a+4;if(C[a>>>2>>>0]=r,i){if(n)((e,t,n)=>rr(e,y,t,n))(t,o,r+1);else for(var s=0;s<r;++s){var c=t.charCodeAt(s);c>255&&(ui(a),R(`String has UTF-16 code units that do not fit in 8 bits`)),y[o+s>>>0]=c}}else y.set(t,o>>>0);return e!==null&&e.push(ui,a),a},readValueFromPointer:de,destructorFunction(e){ui(e)}})},s:function(e,t,n){e>>>=0,t>>>=0,n>>>=0,n=ye(n);var r,i,a;t===2?(r=lr,i=ur,a=dr):(r=fr,i=pr,a=mr),Se(e,{name:n,fromWireType:e=>{var n=C[e>>>2>>>0],i=r(e+4,n*t,!0);return ui(e),i},toWireType:(e,r)=>{typeof r!=`string`&&R(`Cannot pass non-string to C++ string type ${n}`);var o=a(r),s=li(4+o+t);return C[s>>>2>>>0]=o/t,i(r,s+4,o+t),e!==null&&e.push(ui,s),s},readValueFromPointer:de,destructorFunction(e){ui(e)}})},m:function(e,t,n,r,i,a){e>>>=0,t>>>=0,n>>>=0,r>>>=0,i>>>=0,a>>>=0,le[e]={name:ye(t),rawConstructor:on(n,r),rawDestructor:on(i,a),fields:[]}},h:function(e,t,n,r,i,a,o,s,c,l){e>>>=0,t>>>=0,n>>>=0,r>>>=0,i>>>=0,a>>>=0,o>>>=0,s>>>=0,c>>>=0,l>>>=0,le[e].fields.push({fieldName:ye(t),getterReturnType:n,getter:on(r,i),getterContext:a,setterArgumentType:o,setter:on(s,c),setterContext:l})},G:hr,r:function(e,t){e>>>=0,t>>>=0,e=Sn.toValue(e),t=Sn.toValue(t),e.set(t)},g:Sr,b:xn,p:function(e,t){return e>>>=0,t>>>=0,e=Sn.toValue(e),t=Sn.toValue(t),e==t},H:function(e,t){return e>>>=0,t>>>=0,e=Sn.toValue(e),t=Sn.toValue(t),Sn.toHandle(e[t])},y:function(e){(e>>>=0)>9&&(bn[e+1]+=1)},f:function(e,t,n,r,i){return e>>>=0,t>>>=0,n>>>=0,r>>>=0,i>>>=0,gr[e](t,n,r,i)},t:function(e){return e>>>=0,Sn.toHandle(xr(e))},u:function(){return Sn.toHandle({})},e:function(e){e>>>=0,ue(Sn.toValue(e)),xn(e)},v:function(e,t,n){e>>>=0,t>>>=0,n>>>=0,e=Sn.toValue(e),t=Sn.toValue(t),n=Sn.toValue(n),e[t]=n},B:function(e){e>>>=0;var t=y.length,n=0xffff0000;if(e>n)return!1;for(var r=1;r<=4;r*=2){var i=t*(1+.2/r);if(i=Math.min(i,e+0x6000000),wr(Math.min(n,Cr(Math.max(e,i),65536))))return!0}return!1}},mi=await async function(){function e(e,t){return mi=e.exports,mi=function(e){e=Object.assign({},e);var t=e=>t=>e(t)>>>0;return e.L=t(e.L),e.N=t(e.N),e._emscripten_stack_alloc=t(e._emscripten_stack_alloc),e.emscripten_stack_get_current=(e=>()=>e()>>>0)(e.emscripten_stack_get_current),e}(mi),function(e){ci=e.L,li=e.N,ui=e.O,di=e.J,fi=e.M}(mi),ee(),mi}var n={a:pi};return t.instantiateWasm?new Promise((r,i)=>{t.instantiateWasm(n,(t,n)=>{r(e(t,n))})}):(te??=t.locateFile?function(e){return t.locateFile?t.locateFile(e,c):c+e}(`manifold.wasm`):new URL(new URL(`manifold-BjgfFrW-.wasm`,import.meta.url).href,``+import.meta.url).href,function(t){return e(t.instance)}(await M(p,te,n)))}();return function(){if(t.preRun)for(typeof t.preRun==`function`&&(t.preRun=[t.preRun]);t.preRun.length;)F(t.preRun.shift());function e(){t.calledRun=!0,m||(O=!0,mi.K(),g?.(t),t.onRuntimeInitialized?.(),function(){if(t.postRun)for(typeof t.postRun==`function`&&(t.postRun=[t.postRun]);t.postRun.length;)ne(t.postRun.shift());N(P)}())}N(re),t.setStatus?(t.setStatus(`Running...`),setTimeout(()=>{setTimeout(()=>t.setStatus(``),1),e()},1)):e()}(),O?t:new Promise((e,t)=>{g=e,_=t})}({locateFile:()=>yn});TT.setup();var ET=function(e){let t=e.Manifold,n=e.CrossSection,r=new Map,i=new Map,a=0,o=0;function s(){let e=new Set;return{cop:t=>(t&&typeof t.delete==`function`&&e.add(t),t),bosalt(t){for(let n of e)n!==t&&n.delete();e.clear()}}}function c(e,t,n){let r={};for(let[i,a]of Object.entries(e)){let e=t?.[i]??a.v;if(typeof a.v==`boolean`)r[i]=!!e;else if(a.metin){if(r[i]=String(e).slice(0,200),!r[i].trim())throw Error(`${a.e} boş olamaz`)}else if(a.sec){if(!a.sec.map(e=>String(Array.isArray(e)?e[0]:e)).includes(String(e)))throw Error(`${a.e}: listede yok (${e})`);r[i]=/^\d+(\.\d+)?$/.test(String(e))?+e:String(e)}else{try{r[i]=xn(e,n)}catch(e){throw Error(`${a.e}: ${e.message}`)}if(a.min!==void 0&&r[i]<a.min)throw Error(`${a.e} en az ${a.min} olmalı`)}}return r}function l(e,t){let r;for(let i of t){let t=e.cop(new n([rg(i)<0?[...i].reverse():i]));r=r?e.cop(e.cop(r.subtract(t)).add(e.cop(t.subtract(r)))):t}return r}function u(e,t,r){let i=t.eskiz;if(!i?.sekiller?.length)throw Error(`Eskiz boş`);let a=[],o=[],s=(t,r)=>e.cop(e.cop(n.circle(r,wn(r))).translate([t[0],t[1]]));for(let t of i.sekiller){let i;if(!t.acik){if(t.tur===`daire`){let e=xn(t.r,r);if(!(e>0))throw Error(`Daire yarıçapı sıfırdan büyük olmalı`);i=s(t.m,e)}else if(t.tur===`dortgen`){let[n,r]=[t.a,t.b],a=Math.abs(n[0]-r[0]),o=Math.abs(n[1]-r[1]);if(!a||!o)continue;i=e.cop(Tn(e,a,o,t.yr||0).translate([(n[0]+r[0])/2,(n[1]+r[1])/2]))}else if(t.tur===`kanal`)i=e.cop(n.hull([s(t.a,t.r),s(t.b,t.r)]));else if(t.tur===`duzgun`)i=l(e,[wv(t)]);else{let n=Cv(t.n);if(n.length<3)continue;i=l(e,[n])}(t.delik?o:a).push(i)}}if(!a.length)throw Error(i.sekiller.some(e=>e.acik)?`Açık çizgi katı olmaz. İşlemi "Boru" yap ya da çizgiyi kapat`:`Eskizde kapalı şekil yok`);let c=e.cop(n.union(a));o.length&&(c=e.cop(c.subtract(e.cop(n.union(o)))));let u=xn(t.p?.yuv??0,r);if(u>0&&(c=e.cop(e.cop(e.cop(e.cop(c.offset(-u,`Round`,2,wn(u))).offset(2*u,`Round`,2,wn(u)))).offset(-u,`Round`,2,wn(u)))),c.isEmpty())throw Error(`Yuvarlatma şekli yok etti, yarıçapı küçült`);return c}function d(e,n,r){let i=n.p,a=xn(i.cap??6,r),o=xn(i.ic??0,r);if(!(a>0))throw Error(`Çap sıfırdan büyük olmalı`);if(o<0||o>=a)throw Error(`İç çap dış çaptan küçük olmalı`);let s=(r,i)=>{let o=[];for(let s of n.eskiz?.sekiller||[]){if(s.tur!==`cokgen`)continue;let n=Cv(s.n,s.acik);if(s.acik||(n=[...n,n[0]]),i&&s.acik){let e=(e,t)=>{let n=Math.hypot(e[0]-t[0],e[1]-t[1])||1;return[e[0]+(e[0]-t[0])/n*r*3,e[1]+(e[1]-t[1])/n*r*3]};n=[e(n[0],n[1]),...n,e(n.at(-1),n.at(-2))]}let c=e.cop(t.sphere(r,28)),l=n.map(t=>e.cop(c.translate([t[0],t[1],a/2])));if(l.length>600)throw Error(`Çizgi çok uzun ya da çok kıvrımlı`);for(let n=1;n<l.length;n++)o.push(e.cop(t.hull([l[n-1],l[n]])))}if(!o.length)throw Error(`Boru için "Çizgi" ile bir yol çiz`);return e.cop(t.union(o))},c=s(a/2);return o>0?e.cop(c.subtract(s(o/2,!0))):c}function f(e,t){return p(e,t).m}function p(p,g){let _=JSON.stringify([h(p),g]),v=r.get(_);if(v)return v.tur=a,p.cocuk&&p.cocuk.forEach(e=>!e.gizli&&f(e,g)),v;let y=s(),b,x,S=y.cop(function(e,r){let a=s(),o={M:t,C:n,cop:a.cop,yazi:(e,t,r,i)=>a.cop(new n(ng(e,t,r,i)))},p,h=!1;try{if(e.tur===`grup`){let n=[],i=[],o=[];for(let t of e.cocuk){if(t.gizli)continue;let e=f(t,r);(t.islem===`delik`?i:t.islem===`kesisim`?o:n).push(e)}if(!n.length)throw Error(`Grupta katı parça yok`);p=a.cop(e.kip===`kesisim`&&n.length>1?t.intersection(n):t.union(n)),o.length&&(p=a.cop(p.intersect(a.cop(t.union(o))))),i.length&&(p=a.cop(p.subtract(a.cop(t.union(i)))))}else if(e.tur===`ag`)p=a.cop(m(i.get(e.ag)));else if(e.tur===`cizim`){let n=xn(e.p?.h??3,r);if(!(n>0))throw Error(`Kalınlık sıfırdan büyük olmalı`);let i=l(o,e.cizim);if(i.isEmpty())throw Error(`Çizimde kapalı şekil yok`);p=a.cop(t.extrude(i,n))}else if(e.tur===`eskiz`){let n=e.p||{};if(n.mod===`boru`)p=d(o,e,r);else{let i=u(o,e,r);if(n.mod===`dondur`)p=a.cop(t.revolve(i,96,xn(n.aci??360,r)));else{let e=xn(n.h??10,r);if(!(e>0))throw Error(`Yükseklik sıfırdan büyük olmalı`);let o=xn(n.burgu??0,r),s=xn(n.incel??1,r);p=a.cop(t.extrude(i,e,Math.ceil(Math.abs(o)/4),o,Math.max(0,s)))}}}else{let t=Object.hasOwn(gv,e.tur)&&gv[e.tur];if(!t)throw Error(`Bilinmeyen parça: ${e.tur}`);p=a.cop(t.yap(o,c(t.alan,e.p,r)))}if(p.isEmpty())throw Error(`Sonuç boş kaldı`);let n=p.status?.();if(n&&n!==`NoError`&&n!==0&&n.value!==void 0&&n.value!==0)throw Error(`Geometri hatası`);return h=!0,p}finally{a.bosalt(h?p:null)}}(p,g));try{let t=(e,t,n)=>xn(e?.[t]??n,g),n=Array.isArray(p.olcek)?[0,1,2].map(e=>t(p.olcek,e,1)):[,,,].fill(xn(p.olcek??1,g)),r=S;if(p.mat){let e=p.mat;r=y.cop(r.transform([e[0],e[1],e[2],0,e[3],e[4],e[5],0,e[6],e[7],e[8],0,0,0,0,1]))}if(n.some(e=>e!==1)){if(!n.every(e=>e>0))throw Error(`Ölçek sıfırdan büyük olmalı`);r=y.cop(r.scale(n))}for(let t of p.isl||[])if(!t.kapali)try{r=y.cop(xy(e,{cop:y.cop},r,t,e=>xn(e,g)))}catch(e){throw typeof e==`number`||!e.message?Error(`İşlem bu şekle uygulanamadı`):e}p.ayna&&(r=y.cop(r.mirror(p.ayna===`x`?[1,0,0]:p.ayna===`y`?[0,1,0]:[0,0,1]))),x=r.boundingBox(),r=y.cop(r.rotate([t(p.don,0,0),t(p.don,1,0),t(p.don,2,0)])),b=r.translate([t(p.kon,0,0),t(p.kon,1,0),t(p.kon,2,0)])}finally{y.bosalt(b)}let C={m:b,yk:{min:[...x.min],max:[...x.max]},tur:a,no:++o};return r.set(_,C),C}function m(n){if(!n?.v?.length||!n?.u?.length)throw Error(`İçe aktarılan model bulunamadı`);let r=new e.Mesh({numProp:3,vertProperties:Float32Array.from(n.v),triVerts:Uint32Array.from(n.u)});r.merge();try{return new t(r)}catch{throw Error(`Model kapalı bir katı değil, yüzeyinde açıklık var`)}}let h=e=>({t:e.tur,p:e.p,e:e.eskiz,k:e.kon,d:e.don,o:e.olcek,a:e.ayna,m:e.mat,kp:e.kip,is:e.isl,ag:e.ag,cz:e.cizim,i:e.islem,g:e.gizli,c:e.cocuk?.map(h)});return{M:t,C:n,aglar:i,degiskenler:Sn,kur(e,t=[]){a++;let n=Sn(t),i=[];for(let t of e)try{let e=p(t,n);i.push({id:t.id,m:e.m,yk:e.yk,no:e.no})}catch(e){i.push({id:t.id,hata:typeof e==`number`?`Geometri çekirdeği hatası`:e.message})}for(let[e,t]of r)t.tur<a-1&&(t.m.delete(),r.delete(e));return{sonuc:i,deg:n}},dolgu(e){let t=s(),r=e=>t.cop(new n(e));try{let n;for(let{kural:i,c:a}of e){let e=i===`evenodd`?l(t,a):t.cop(r(a).add(r(a.map(e=>[...e].reverse()))));n=n?t.cop(n.add(e)):e}return n.toPolygons().map(e=>e.map(e=>[e[0],e[1]]))}finally{t.bosalt()}},tek(e,t=[]){let n=p(e,Sn(t));return{m:n.m,yk:n.yk,no:n.no}},olcu(e){let t=e.boundingBox();return{kutu:t,boyut:[0,1,2].map(e=>t.max[e]-t.min[e]),hacim:e.volume(),alan:e.surfaceArea()}},ag(e){let t=e.getMesh(),n=t.numProp,r=t.vertProperties;if(n!==3){let e=new Float32Array(t.numVert*3);for(let i=0;i<t.numVert;i++)for(let t=0;t<3;t++)e[i*3+t]=r[i*n+t];r=e}return{v:new Float32Array(r),u:new Uint32Array(t.triVerts)}},birlesim(e){return e.length===1?{m:e[0],sil:!1}:{m:t.union(e),sil:!0}},onbellekBoyu:()=>r.size}}(TT);await async function(e){await Promise.all(Object.keys(Eh).map(async t=>function(e,t){eg.set(e,Th(t))}(t,await e(t))))}(async e=>{let t=await fetch(`./yazi/${e}.ttf`);if(!t.ok)throw Error(`Yazı tipi yüklenemedi`);return t.arrayBuffer()}).catch(e=>console.error(e));var eE=1,tE=[],nE=[],rE=[],$={belge:{ad:`Adsız tasarım`,dugum:[],deg:[]},secili:new Set,son:new Map,deg:{},hata:``,pano:null,sonCogalt:null,bul:e=>$.belge.dugum.find(t=>t.id===e),parca:e=>gv[e],dinle:e=>rE.push(e),sayi:(e,t=$.deg)=>xn(e,t),anlik:()=>JSON.stringify($.belge),koy(e){let t=$.belge.dugum.findIndex(t=>t.id===e.id);t>=0&&($.belge.dugum[t]=e)},degistir(e,t){let n=$.anlik();e(),t||$.gecmiseYaz(n),$.guncelle()},gecmiseYaz(e){e!==$.anlik()&&(tE.push(e),tE.length>150&&tE.shift(),nE.length=0)},isle(e){$.gecmiseYaz(e),$.guncelle()},don(e){$.belge=JSON.parse(e),$.guncelle()},geri(){if(TO.aktif())return TO.kapat(!1);tE.length&&(nE.push($.anlik()),iE(tE.pop()))},ileri(){nE.length&&(tE.push($.anlik()),iE(nE.pop()))},geriVar:()=>tE.length,ileriVar:()=>nE.length,gecmisSil(){tE.length=nE.length=0},hesap(e){let t=e=>xn(e??0,$.deg),n=(e,n)=>$.son.set(e.id,{m:n.m,yk:n.yk,no:n.no,olcu:ET.olcu(n.m),deger:{kon:[0,1,2].map(n=>t(e.kon?.[n])),don:[0,1,2].map(n=>t(e.don?.[n]))}}),r;if(e)for(let t of e)n($.bul(t),ET.tek($.bul(t),$.belge.deg));else{try{r=ET.kur($.belge.dugum,$.belge.deg)}catch(e){$.hata=e.message,lE(`Değişken hatası: `+e.message,1);return}$.hata=``,$.deg=r.deg,$.son.clear();for(let e of r.sonuc){let t=$.bul(e.id);e.hata?$.son.set(t.id,{hata:e.hata}):n(t,e)}}},ciz(){bE.parcaCiz(ET,$.belge.dugum.filter(e=>!e.gizli&&$.son.get(e.id)?.m).map(e=>{let t=$.son.get(e.id);return{d:e,m:t.m,no:t.no,secili:$.secili.has(e.id)}})),eD.kur()},hafif(e){$.hesap(e),bE.parcaCiz(ET,$.belge.dugum.filter(e=>!e.gizli&&$.son.get(e.id)?.m).map(e=>{let t=$.son.get(e.id);return{d:e,m:t.m,no:t.no,secili:$.secili.has(e.id)}})),CO.sayilar()},guncelle(){$.hesap(),$.ciz();let e=$.belge.dugum.find(e=>$.son.get(e.id)?.hata);e&&!$.hata?lE(`${e.ad}: ${$.son.get(e.id).hata}`,1):$.hata||uE(),Q(`#baslangic`).hidden=!!$.belge.dugum.length;for(let e of rE)e()},sec(e,t){if(!TO.aktif()){fE(),t?$.secili.has(e)?$.secili.delete(e):$.secili.add(e):$.secili=new Set(e?[e]:[]),$.ciz(),uE();for(let e of rE)e(!0)}},cogaltYerinde(){let e=[...$.secili].map(e=>{let t=oE(ST($.bul(e)));return t.ad=sE(t.ad),t});$.sonCogalt=[...$.secili].map((t,n)=>[t,e[n].id]),$.belge.dugum.push(...e),$.secili=new Set(e.map(e=>e.id)),$.hesap(),$.ciz()},birakildi:e=>gE(e)};function iE(e){$.belge=JSON.parse(e),$.secili=new Set([...$.secili].filter($.bul)),Q(`#belgeAd`).value=$.belge.ad,fE(),$.guncelle()}var aE=()=>`n${Date.now().toString(36)}${(eE++).toString(36)}`,oE=e=>({...e,id:aE(),...e.cocuk?{cocuk:e.cocuk.map(oE)}:{}});function sE(e){let t=e.replace(/ \d+$/,``),n=new Set($.belge.dugum.map(e=>e.ad));if(!n.has(t))return t;let r=2;for(;n.has(`${t} ${r}`);)r++;return`${t} ${r}`}var cE;function lE(e,t){let n=Q(`#durum`);n.textContent=e,n.classList.toggle(`kotu`,!!t),clearTimeout(cE),e&&(cE=setTimeout(uE,t?9e3:5e3)),t&&(n.title=``)}function uE(){if($.hata||eD.surer||eD.kip===`delik`)return;let e=$.secili.size,t=Q(`#durum`);t.classList.remove(`kotu`),clearTimeout(cE);let n=$.belge.dugum.find(e=>$.secili.has(e.id)&&$.son.get(e.id)?.hata);n?(t.textContent=`${n.ad}: ${$.son.get(n.id).hata}`,t.classList.add(`kotu`)):t.textContent=$.belge.dugum.length?e?e===1?`Sürükle: taşı. Kareler: boyutlandır. Ölçüye tıkla: değer yaz`:`${e} parça seçili. Birleştir: Ctrl+G. Hizala: L`:`Parçaya tıkla: seç. Boşlukta sürükle: çoklu seçim. Sağ tuş: çevir`:``}function dE(e,t,n){let r=Q(`#oneri`);r.replaceChildren(e+` `);let i=Object.assign(document.createElement(`button`),{className:`ana`,textContent:t});i.onclick=()=>{fE(),n()},r.append(i),r.hidden=!1}function fE(){Q(`#oneri`).hidden=!0}function pE(e){let t=$.son.get(e.id)?.m;if(!t)return[];let n=$.son.get(e.id).olcu.kutu;return $.belge.dugum.filter(t=>t!==e&&!t.gizli&&t.islem===`delik`!=(e.islem===`delik`)).filter(e=>{let r=$.son.get(e.id);if(!r?.m)return!1;let i=r.olcu.kutu;return![0,1,2].some(e=>n.min[e]>=i.max[e]||n.max[e]<=i.min[e])&&mE(t,r.m)})}var mE=(e,t)=>{let n=e.intersect(t),r=!n.isEmpty()&&n.volume()>=1e-4;return n.delete(),r};function hE(e,t){if([...e,...t].some(e=>e.kilit))return lE(`Parça kilitli`,1);let n=t.map(e=>({...e,islem:`delik`})),r=e.map((e,t)=>dD([e,...t?n.map(ST).map(oE):n]));try{for(let e of r)ET.tek(e,$.belge.deg)}catch(e){return lE(`Delik açılamadı: ${e.message}`,1)}return $.degistir(()=>{$.belge.dugum=$.belge.dugum.filter(n=>!e.includes(n)&&!t.includes(n));for(let e of r)e.ad=sE(e.cocuk[0].ad),$.belge.dugum.push(e);$.secili=new Set(r.map(e=>e.id))}),eD.kip!==`normal`&&(eD.kip=`normal`),fE(),lE(`Delik açıldı. Çöz ile geri ayırabilirsin`),!0}function gE(e){fE();for(let t of[...e].map($.bul).filter(Boolean)){let e=pE(t);if(!e.length)continue;let n=t.islem===`delik`?e:[t],r=t.islem===`delik`?[t]:e;dE(n.length===1?`${r[0].ad}, ${n[0].ad} içinde.`:`${r[0].ad} ${n.length} parçaya değiyor.`,`Deliği aç`,()=>hE(n,r));return}}function _E(){if(eD.kip===`delik`)return SD(`normal`);let e=rD();if(!e.length)return lE(`Önce delik açılacak parçayı seç`,1);let t=e.filter(e=>e.islem===`delik`),n=e.filter(e=>e.islem!==`delik`);if(e.length>1&&n.length){if(t.length)return hE(n,t);let e=n.at(-1),r=n.slice(0,-1).filter(t=>mE($.son.get(t.id).m,$.son.get(e.id).m));return r.length?hE(r,[e]):lE(`${e.ad} öteki parçaya değmiyor. Önce içine taşı`,1)}if(!n.length){let e=new Set(t.flatMap(pE));return e.size?hE([...e],t):lE(`Kesici hiçbir parçaya değmiyor. Parçanın içine taşı`,1)}let r=n[0],i=pE(r);if(i.length)return hE([r],i);if(!$.belge.dugum.some(e=>e!==r&&!e.gizli))return xO(`ekle`),wO.ac(`Delikler`),lE(`Sağdaki deliklerden birini parçanın üstüne bırak`);TO.aktif()&&TO.kapat(!0),eD.kip=`delik`,vE=r.id,bO(),lE(`${r.ad} parçasını kesecek parçaya tıkla. Esc: vazgeç`),clearTimeout(cE)}var vE=null,yE=e=>$.degistir(()=>{let t=$.bul(e);t.islem===`delik`?delete t.islem:t.islem=`delik`}),bE=function(e){let t=vx.acik,n=null,r=new y8({canvas:e,antialias:!0,preserveDrawingBuffer:!0});r.setPixelRatio(Math.min(devicePixelRatio,2)),r.localClippingEnabled=!0,r.shadowMap.enabled=!0;let i=new Ee;i.background=new R(t.zemin);let a=new Se(32,1,1,6e3);a.up.set(0,0,1),a.position.set(120,-190,135);let o=new rx(a,e);o.target.set(0,0,8),o.enableDamping=!0,o.dampingFactor=.18,o.maxDistance=2500,o.minDistance=8,o.mouseButtons={LEFT:null,MIDDLE:se.PAN,RIGHT:se.ROTATE},i.add(new f(`#ffffff`,`#b9c3c7`,2.5));let s=new c(`#fff6ea`,2.1);s.position.set(-90,-130,210),s.castShadow=!0,s.shadow.mapSize.set(2048,2048),Object.assign(s.shadow.camera,{left:-190,right:190,top:190,bottom:-190,far:700}),s.shadow.bias=-4e-4,s.shadow.normalBias=.35,i.add(s);let l=new D,u=new D,d=new D;i.add(d,l,u);let p=new et(X(0,1,0),0),m={kesit:!1,cikinti:!1},h=!0,_=()=>{h=!0};o.addEventListener(`change`,_);function v(e,r){n=[e,r],y(d),d.clear();let i=new we(new yt(e,r),new ot({color:t.tabla,roughness:1}));i.position.z=-.08,i.receiveShadow=!0,d.add(i);let a=[],o=[],s=(e,t)=>e.push(...t);for(let t=-Math.floor(e/20)*10;t<=e/2+.01;t+=10)s(t%50?a:o,[t,-r/2,0,t,r/2,0]);for(let t=-Math.floor(r/20)*10;t<=r/2+.01;t+=10)s(t%50?a:o,[-e/2,t,0,e/2,t,0]);let c=[-e/2,-r/2,0,e/2,-r/2,0,e/2,-r/2,0,e/2,r/2,0,e/2,r/2,0,-e/2,r/2,0,-e/2,r/2,0,-e/2,-r/2,0];for(let[e,n]of[[a,t.ince],[o,t.kalin],[c,t.cerceve]]){let t=new Ct;t.setAttribute(`position`,new ee(e,3));let r=new F(t,new g({color:n}));r.position.z=-.04,d.add(r)}_()}let y=e=>e.traverse(e=>{e.geometry?.dispose(),e.material?.dispose?.()}),b=new Map,x=new Map;function S(e,t,n){let r=b.get(t);if(r)return r;let i=e.ag(n),a=new Ct;a.setAttribute(`position`,new gt(i.v,3)),a.setIndex(new gt(i.u,1));let o=new an(a,28),s=gx(a,.5);return s.computeBoundingBox(),a.dispose(),r={y:s,kenar:o},b.set(t,r),r}function C(e,n,{delik:r,secili:i,gecici:a}){let o=m.cikinti&&!r,s=e.y;o&&(s=function(e,t){let n=e.clone(),r=n.attributes.position,i=new Float32Array(r.count*3),a=X(),o=X(),s=X(),c=new R(t),l=new R(`#d0230f`);for(let e=0;e<r.count;e+=3){a.fromBufferAttribute(r,e),o.fromBufferAttribute(r,e+1).sub(a),s.fromBufferAttribute(r,e+2).sub(a);let t=o.cross(s).normalize(),n=Math.min(r.getZ(e),r.getZ(e+1),r.getZ(e+2)),u=t.z<-.7072&&n>.15?l:c;for(let t=0;t<3;t++)i.set([u.r,u.g,u.b],(e+t)*3)}return n.setAttribute(`color`,new gt(i,3)),n}(e.y,n.renk));let c=new we(s,new ot({color:o?`#fff`:r?`#7f9cbc`:n.renk,vertexColors:o,roughness:.68,transparent:r||a,opacity:a?.7:r?.42:1,depthWrite:!r,side:m.kesit?2:0,clippingPlanes:m.kesit?[p]:[],clipShadows:!0,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1}));i&&(c.material.emissive.set(_x),c.material.emissiveIntensity=.07),c.castShadow=!r&&!a,c.receiveShadow=!r;let l=e.kenar.attributes.position.count;return c.add(new F(e.kenar,new g({color:i?_x:r?`#4a6787`:t.kenar,transparent:!0,opacity:l>9e3?i?.25:.07:i?1:.38,clippingPlanes:m.kesit?[p]:[]}))),c.userData={id:n.id,renkli:o?s:null},c.matrixAutoUpdate=!1,c}function w(e){e.parent?.remove(e),e.userData.renkli?.dispose(),e.material.dispose(),e.children.forEach(e=>e.material.dispose())}let T=(e,t)=>{let n=x.get(e);n&&(n.m.matrix.copy(t),n.m.matrixWorldNeedsUpdate=!0,_())},O=new Tt,k=t=>{let n=e.getBoundingClientRect();return O.setFromCamera(new E((t.clientX-n.left)/n.width*2-1,1-(t.clientY-n.top)/n.height*2),a),O.ray},te=(e,t,n)=>k(e).intersectPlane(new et().setFromNormalAndCoplanarPoint(t,n),X()),A=t=>{let n=t.clone().project(a);return[(n.x+1)/2*e.clientWidth,(1-n.y)/2*e.clientHeight,n.z]},j=t=>2*Math.tan(a.fov*Math.PI/360)*a.position.distanceTo(t)/e.clientHeight,M=null;function N(e,t,n=260){n?M={t0:performance.now(),sure:n,h0:o.target.clone(),k0:a.position.clone(),h:e.clone(),k:t.clone()}:(o.target.copy(e),a.position.copy(t),o.update()),_()}let P={iso:[.52,-.78,.56],ust:[0,-1e-4,1],alt:[0,-1e-4,-1],on:[0,-1,1e-4],arka:[0,1,1e-4],sag:[1,0,1e-4],sol:[-1,0,1e-4]},ne=e=>{let t=a.position.clone().sub(o.target).multiplyScalar(e);N(o.target.clone(),o.target.clone().add(t),160)},re=[];return new ResizeObserver(()=>{let t=e.parentElement.clientWidth,n=e.parentElement.clientHeight;t&&n&&(r.setSize(t,n,!1),a.aspect=t/n,a.updateProjectionMatrix(),_())}).observe(e.parentElement),r.setAnimationLoop(function(e){if(M){let e=Math.min(1,(performance.now()-M.t0)/M.sure),t=1-(1-e)**3,n=M.k0.distanceTo(M.h0)*(1-t)+M.k.distanceTo(M.h)*t;o.target.lerpVectors(M.h0,M.h,t);let r=M.k0.clone().sub(M.h0).normalize(),i=M.k.clone().sub(M.h).normalize(),s=new pt().slerp(new pt().setFromUnitVectors(r,i),t);a.position.copy(o.target).add(r.applyQuaternion(s).multiplyScalar(n)),e>=1&&(a.position.copy(M.k),M=null),h=!0}if(o.update(),h){h=!1,a.updateMatrixWorld();for(let e of re)e();r.render(i,a)}}),{rn:r,sahne:i,kam:a,orb:o,ust:u,parcalar:l,ayar:m,kesitD:p,boya:_,tema:function(e){t=vx[e]||vx.acik,_x=t.secim,i.background.set(t.zemin),n&&v(...n),_()},tablaKur:v,parcaCiz:function(e,t){let n=new Set,r=new Set;for(let{d:i,m:a,no:o,secili:s}of t){let t=i.islem===`delik`,c=[o,s,i.renk,t,m.kesit,m.cikinti,_x].join(`|`);n.add(i.id),r.add(o);let u=x.get(i.id);if(u?.imza===c){u.m.matrix.identity(),u.m.matrixWorldNeedsUpdate=!0;continue}u&&w(u.m);let d=C(S(e,o,a),i,{delik:t,secili:s});l.add(d),x.set(i.id,{m:d,imza:c})}for(let[e,t]of x)n.has(e)||(w(t.m),x.delete(e));if(b.size>r.size+60)for(let[e,t]of b)r.has(e)||(t.y.dispose(),t.kenar.dispose(),b.delete(e));_()},onizle:T,geoAl:S,agYap:C,sok:w,birak:y,isin:k,vur:function(e,t){k(e),l.updateMatrixWorld(!0);let n=O.intersectObjects(l.children,!1).filter(e=>!t?.has(e.object.userData.id)&&(!m.kesit||p.distanceToPoint(e.point)>=0))[0];return n?{id:n.object.userData.id,nokta:n.point.clone(),normal:n.face.normal.clone().transformDirection(n.object.matrixWorld),ucgen:[`a`,`b`,`c`].map(e=>X().fromBufferAttribute(n.object.geometry.attributes.position,n.face[e]).applyMatrix4(n.object.matrixWorld))}:null},duzlem:te,eksendeki:function(e,t,n){let r=k(e),i=X().subVectors(t,r.origin),a=n.dot(r.direction),o=n.dot(i),s=r.direction.dot(i),c=1-a*a;return c<1e-4?null:(a*s-o)/c},izdusum:A,pxmm:j,ucur:N,bak:function(t,n,r){let i=n.getCenter(X()),s=Math.max(n.getSize(X()).length()/2,14),c=t?X(...P[t]):a.position.clone().sub(o.target),l=Math.min(1,e.clientWidth/e.clientHeight);N(i,i.clone().add(c.normalize().multiplyScalar(s/Math.tan(a.fov*Math.PI/360)/l*1.32)),r)},olcekle:ne,sonra:re}}(Q(`#tuval`)),xE={"220x220x250":`Ender 3 (220×220)`,"256x256x256":`Bambu X1/P1/A1 (256×256)`,"250x210x220":`Prusa MK4 (250×210)`,"180x180x180":`A1 mini / Mini (180×180)`,"300x300x400":`Büyük boy (300×300)`},SE=(e,t)=>{try{if(t===void 0)return localStorage.getItem(`ors-`+e);localStorage.setItem(`ors-`+e,t)}catch{return null}};Q(`#tablaSec`).append(...Object.entries(xE).map(([e,t])=>new Option(t,e))),xE[SE(`tabla`)]&&(Q(`#tablaSec`).value=SE(`tabla`)),SE(`adim`)&&(Q(`#adimSec`).value=SE(`adim`)),$.tabla=()=>Q(`#tablaSec`).value.split(`x`).map(Number);var CE=()=>{bE.tablaKur(...$.tabla()),SE(`tabla`,Q(`#tablaSec`).value)};CE(),Q(`#tablaSec`).onchange=()=>{CE();for(let e of rE)e()},Q(`#adimSec`).onchange=e=>SE(`adim`,e.target.value);var wE=()=>+Q(`#adimSec`).value,TE=document.documentElement;function EE(e,t){TE.dataset.tema=e,t&&SE(`tema`,e),bE.tema(e),Q(`#temaAc`).innerHTML=vv(e===`koyu`?`gunes`:`ay`,16)+`<span>${e===`koyu`?`Açık`:`Koyu`} tema</span>`}EE(TE.dataset.tema===`koyu`?`koyu`:`acik`),Q(`#temaAc`).onclick=()=>{EE(TE.dataset.tema===`koyu`?`acik`:`koyu`,!0),$.ciz()};var eD=function({S:e,G:t,K:n,kat:r,adim:i,durum:a,tercih:o=()=>null}){let s=`normal`,c=null,l=null,u=X(),d=[],f=!0,p=null,m=null,h=[],_=(e,t,n=``,i={})=>{let a=Object.assign(document.createElement(`div`),{className:e,innerHTML:n,...i});return a.p=t,r.append(a),a},v=(e,t={},n=m)=>{let r=document.createElementNS(v5,e);for(let e in t)r.setAttribute(e,t[e]);return n.append(r),r},y=e=>t.izdusum(e.clone().add(u)),b=e=>t.izdusum(e),x=e=>X(...e),S=t=>{let n=new it;for(let r of t){let t=e.son.get(r);t?.olcu&&n.union(new it(x(t.olcu.kutu.min),x(t.olcu.kutu.max)))}return n},C=()=>[...e.secili].filter(t=>e.son.get(t)?.olcu),w=()=>C().filter(t=>!e.bul(t).kilit),T=new D;t.ust.add(T);let E=(e,t)=>{let n=new Ct().setFromPoints(e),r=new F(n,new g({color:t,depthTest:!1}));r.renderOrder=9,T.add(r)},O=()=>{t.birak(T),T.clear()},ee=e=>+(o(`tut-`+e)||0),k=e=>{let t=ee(e);t<2&&o(`tut-`+e,String(t+1))};function te(e,t,n,r){let i=_(`tt tad`+(t&&ee(t)<2&&!p?` yazili`:``),r,n);return e.addEventListener(`pointerenter`,()=>{l||i.classList.add(`ustte`)}),e.addEventListener(`pointerleave`,()=>i.classList.remove(`ustte`)),i}function A(){if(r.replaceChildren(),h=[],m=document.createElementNS(v5,`svg`),m.setAttribute(`aria-hidden`,`true`),r.append(m),O(),t.boya(),function(){if(d.length){for(let e of d)_(`tt olcun`,e);if(d.length===2){let[e,t]=d,n=e.clone().add(t).multiplyScalar(.5);E([e,t],`#e0368c`);let r=t.clone().sub(e);_(`tt etiket olcu`,n,`${p5(r.length())} mm<small>X ${p5(Math.abs(r.x))} · Y ${p5(Math.abs(r.y))} · Z ${p5(Math.abs(r.z))}</small>`)}}}(),!f)return;let o=C();if(!o.length){s=s===`olc`?s:`normal`;return}if(s===`hizala`&&o.length>1)return function(n){let r=c&&e.secili.has(c)?S([c]):S(n),i=S(n),o=(e,t,n)=>n===1?(e.min.getComponent(t)+e.max.getComponent(t))/2:n?e.max.getComponent(t):e.min.getComponent(t),s=(t,i)=>n.filter(t=>t!==c&&!e.bul(t).kilit).map(e=>{let n=X();return n.setComponent(t,o(r,t,i)-o(S([e]),t,i)),[e,n]}),l=t.pxmm(i.getCenter(X()))*30,u=[e=>X(o(r,0,e),i.min.y-l,0),e=>X(i.max.x+l,o(r,1,e),0),e=>X(i.min.x-l*.7,i.max.y+l*.7,o(r,2,e))],d=[[`Sola`,`Ortaya`,`Sağa`],[`Öne`,`Ortaya`,`Arkaya`],[`Alta`,`Ortaya`,`Üste`]];u.forEach((r,i)=>[0,1,2].forEach(o=>{let c=_(`tt nokta`,r(o),``,{title:`${d[i][o]} hizala`});s(i,o).every(([,e])=>e.length()<.001)&&c.classList.add(`tamam`),c.onpointerenter=()=>{s(i,o).forEach(([e,n])=>t.onizle(e,new fe().makeTranslation(n))),a(`${d[i][o]} hizala`)},c.onpointerleave=()=>{n.forEach(e=>t.onizle(e,new fe))},c.onpointerdown=e=>e.stopPropagation(),c.onclick=()=>{let t=s(i,o);e.degistir(()=>t.forEach(([e,t])=>de([e],t)))}})),a(c?`${e.bul(c).ad} yerinde kalır, ötekiler ona hizalanır`:`Bir noktaya tıkla. Sabit kalacak parçayı seçmek için parçaya tıkla`)}(o);if(s===`aynala`)return function(t){let n=S(t),r=n.getCenter(X());[[`x`,X(n.max.x,r.y,n.min.z),`⟷`],[`y`,X(r.x,n.min.y,n.min.z),`⟷`],[`z`,X(n.min.x,n.min.y,r.z),`↕`]].forEach(([n,i,a],o)=>{let s=_(`tt ayna`,i,`${a} ${n.toUpperCase()}`,{title:`${n.toUpperCase()} ekseninde aynala`});s.disa=r,s.itme=34,s.onpointerdown=e=>e.stopPropagation(),s.onclick=()=>e.degistir(()=>me(t,n,r.getComponent(o)))}),a(`Yönü seç`)}(o);if(s===`olc`)return;s=`normal`;let l=S(o),g=o.some(t=>e.bul(t).kilit),x=X((l.min.x+l.max.x)/2,(l.min.y+l.max.y)/2,l.max.z);if(p||j(l),g){_(`tt kilit`,x,vv(`kilit`,16),{title:`Kilitli. Sağdaki karttan aç`});return}if(o.length===1?function(r){let i=e.bul(r),{s:a,w:o,eks:s,ters:c}=re(r),{min:l,max:u}=a.yk,d=[0,1,2].map(e=>l5(i,e)),f=[0,1,2].map(e=>(l[e]+u[e])/2),m=(t,r)=>e.degistir(()=>e.koy(u5(n,e.belge.deg,e.deg,i,[0,1,2].map(e=>e===t?r:null)))),g=[0,1,2].map(e=>u[e]-l[e]),x=()=>I(c(t.kam.position),l,u),S=(...e)=>!p||e.every((e,t)=>e===p.yon[t]),C=(e,t)=>[e<0?l[0]:u[0],t<0?l[1]:u[1],l[2]];if(d[0]&&d[1]){for(let[e,t]of[[-1,-1],[1,-1],[1,1],[-1,1]])if(S(e,t,0)){let n=M(`tt kose`+(p?` tutulan`:``),o(...C(e,t)),`Boyutlandır. Shift: oranı koru, Alt: ortadan`,n=>le(n,r,[e,t,0]));if(n.gor=()=>{let n=x();return p||n[0][+(e>0)]||n[1][+(t>0)]},!p){let r=te(n,null,`En ve boy`,o(...C(e,t)));r.kay=[0,30]}}}if(!p&&d[0]&&d[1]&&ee(`boyut`)<2){let e=_(`tt tad yazili`,()=>{let e=null;for(let[t,n]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let r=y(o(...C(t,n)));(!e||r[1]>e[1])&&(e=r)}return e},`En ve boy`);e.kay=[0,46]}for(let e of[0,1])if(d[e])for(let t of[-1,1]){let n=e?[0,t,0]:[t,0,0];if(!S(...n))continue;1-e;let i=[-1,1].map(n=>o(...e?C(n,t):C(t,n))),a=[...f];a[2]=l[2],a[e]=t<0?l[e]:u[e];let s=M(`tt kenar`+(p?` tutulan`:``),o(...a),y5[e],e=>le(e,r,n),`<i></i>`);s.cubuk=i,s.gor=()=>p||x()[e][+(t>0)],p||(te(s,null,y5[e],o(...a)).kay=[0,28])}if(d[2]&&S(0,0,1)){let e=o(f[0],f[1],u[2]),t=M(`tt kose tepe`+(p?` tutulan`:``),e,`Yükseklik`,e=>le(e,r,[0,0,1]));p||(te(t,`yukseklik`,`Yükseklik`,e).kay=[-18,0,1])}for(let e of[0,1,2]){if(p&&!p.yon[e])continue;let n=d[e]&&!p?P(null,g[e],y5[e],t=>m(e,t)):_(`tt etiket `+(p?`ana`:`sabit`),null,m5(g[e])+(p?`<small>${h5(g[e]-p.B0[e])} mm</small>`:``),{title:`Bu ölçü sağdaki karttan değişir`});e===2?ne(()=>{let e=X(1,0,0).applyQuaternion(t.kam.quaternion),n=null;for(let[e,t]of[[l[0],l[1]],[u[0],l[1]],[u[0],u[1]],[l[0],u[1]]]){let r=o(e,t,f[2]),i=y(r)[0];(!n||i>n.q)&&(n={q:i,x:e,y:t})}return[o(n.x,n.y,l[2]),o(n.x,n.y,u[2]),e]},n,!!p,!0):ne(()=>{let n=1-e,r=e=>{let t=[...f];return t[2]=l[2],t[n]=e,t},i=o(...r(l[n])).distanceTo(t.kam.position)<o(...r(u[n])).distanceTo(t.kam.position),a=r(i?l[n]:u[n]),c=[...a],d=[...a];return c[e]=l[e],d[e]=u[e],[o(...c),o(...d),s(n).multiplyScalar(i?-1:1)]},n,!!p)}if(p?.eski){let e=v(`path`,{class:`eskiK`});h.push(()=>e.setAttribute(`d`,p?p.eski.map(e=>x5(e.map(b))).join(``):``))}}(o[0]):function(e,n){let r=n.min.toArray(),i=n.max.toArray();for(let[a,o]of[[0,0],[1,0],[1,1],[0,1]]){let s=X(a?i[0]:r[0],o?i[1]:r[1],r[2]),c=M(`tt kose`,s,`Birlikte büyüt`,t=>ue(t,e,n,[a,o]));c.gor=()=>{let e=I(t.kam.position,r,i);return e[0][a]||e[1][o]},te(c,null,`Birlikte büyüt`,s).kay=[0,30]}}(o,l),p)return;let w=M(`tt yukselt`,x,`Yukarı, aşağı taşı`,n=>function(n,r){let o=S(r),s=X((o.min.x+o.max.x)/2,(o.min.y+o.max.y)/2,o.max.z),c=t.eksendeki(n,s,_5[2])||0,l=X();se(`yukselt`),j(o,!0);let d=_(`tt etiket ana`,s,m5(o.min.z));d.kay=[24,-74,0],oe(n,e=>{let n=t.eksendeki(e,s,_5[2]);if(n==null)return;let u=ce(n-c);Math.abs(o.min.z+u)<Math.max(.6,(i()||1)*.6)&&(u=-o.min.z),l.set(0,0,u),pe(r,l),d.textContent=m5(o.min.z+u),a(`Tabladan yükseklik ${m5(o.min.z+u)}`)},t=>{u.set(0,0,0),t?(k(`kaldir`),e.degistir(()=>de(r,l))):e.ciz()})}(n,o),`<svg width="32" height="72" viewBox="0 0 32 72" aria-hidden="true"><path d="M12 69V24H3L16 4l13 20h-9v45z"/></svg>`);if(w.kay=[0,-62],te(w,`kaldir`,`Tabladan kaldır`,x).kay=[0,-112],Math.abs(l.min.z)>.01){let t=P(x,l.min.z,`Tabladan yükseklik`,t=>e.degistir(()=>de(o,X(0,0,t-l.min.z))));t.kay=[22,-74,0],t.classList.add(`zet`)}for(let e of[2,1,0])L(o,l,e)}function j(e,t){let n=v(`g`,{class:`iz`}),r=v(`path`,{},n),i=t&&v(`path`,{class:`inen`},n);h.push(()=>{let t=e.min.z+u.z;if(t<.05){n.setAttribute(`visibility`,`hidden`);return}n.setAttribute(`visibility`,`visible`);let a=[[e.min.x,e.min.y],[e.max.x,e.min.y],[e.max.x,e.max.y],[e.min.x,e.max.y]].map(([e,n])=>[b(X(e,n,0)),b(X(e,n,t))]);r.setAttribute(`d`,x5(a.map(e=>e[0]),!0)),i?.setAttribute(`d`,a.map(e=>x5(e)).join(``))})}function M(e,t,n,r,i=``){let a=_(e,t,i,{title:n});return N(a,r),a}let N=(e,t)=>e.addEventListener(`pointerdown`,e=>{e.button||(e.preventDefault(),e.stopPropagation(),t(e))});function P(t,n,r,i){let o=_(`tt etiket`,t,``,{title:`${r}: tıkla ve yaz`});return o.textContent=m5(n),o.v=n,o.addEventListener(`pointerdown`,e=>e.stopPropagation()),o.onclick=()=>{if(o.querySelector(`input`))return;let t=Object.assign(document.createElement(`input`),{value:p5(n),ariaLabel:r});o.replaceChildren(t),t.focus(),t.select();let s=!1,c=r=>{if(!s){if(s=!0,r&&t.value.trim()&&t.value!==p5(n))try{i(e.sayi(t.value))}catch(e){a(e.message,1),A()}else A()}};t.onkeydown=e=>{e.stopPropagation(),e.key===`Enter`&&c(!0),e.key===`Escape`&&c(!1)},t.onblur=()=>c(!0)},o}function ne(e,n,r,i){let a=v(`g`,{class:`olcuC`+(r?` ana`:``)}),o=v(`path`,{class:`uz`},a),s=v(`path`,{},a),c=[0,1].map(()=>v(`circle`,{r:r?4:2.5},a));n.p=()=>n.yer||[0,0,2],h.push(()=>{let[l,u,d]=e(),f=d.clone().multiplyScalar(t.pxmm(l.clone().lerp(u,.5))*(i?34:42)),p=y(l),m=y(u),h=y(l.clone().add(f)),g=y(u.clone().add(f)),_=Math.hypot(h[0]-g[0],h[1]-g[1])>18&&h[2]<1&&g[2]<1;a.setAttribute(`visibility`,_?`visible`:`hidden`),n.yer=[(h[0]+g[0])/2,(h[1]+g[1])/2,_||r?0:2],i&&(n.kay=[9,0,0]),_&&(o.setAttribute(`d`,x5([p,h])+x5([m,g])),s.setAttribute(`d`,x5([h,g])),[h,g].forEach((e,t)=>{c[t].setAttribute(`cx`,e[0]),c[t].setAttribute(`cy`,e[1])}))})}function re(t){let n=e.son.get(t),r=new pt(...Cx(n.deger.don)),i=x(n.deger.kon);return{s:n,q:r,k:i,w:(e,t,n)=>X(e,t,n).applyQuaternion(r).add(i),eks:e=>_5[e].clone().applyQuaternion(r),ters:e=>e.clone().sub(i).applyQuaternion(r.clone().invert())}}let I=(e,t,n)=>{let r=[[e.x<t[0],e.x>n[0]],[e.y<t[1],e.y>n[1]]];return r.flat().some(Boolean)?r:[[!0,!0],[!0,!0]]};function ie(e,n,r){let i=e.getCenter(X()),a=e.getSize(X()).multiplyScalar(.5),o=(n+1)%3,s=(n+2)%3;n===2&&(i.z=e.min.z);let c=Math.hypot(a.getComponent(o),a.getComponent(s))+r*t.pxmm(i);return{m:i,R:c,p:e=>i.clone().addScaledVector(_5[o],Math.cos(e)*c).addScaledVector(_5[s],Math.sin(e)*c)}}function L(n,r,i){let o=v(`g`,{class:`yay`}),s=v(`path`,{class:`hl`},o),c=v(`path`,{class:`vur`},o),l=v(`path`,{class:`hale`},o),u=v(`path`,{class:`hale`},o),d=v(`path`,{class:`cz`+(i===2?` kalin`:``)},o),f=v(`path`,{class:`uc`},o);v(`title`,{},o).textContent=b5[i]+`. Shift: 1 derece adım`;let p=[0,0,2],m=te(o,i===2?`don`:null,b5[i],()=>p);N(c,o=>function(n,r,i,o){let s=o.getCenter(X()),c=ie(o,i,34),l=_5[i],u=t.kam.position.clone().sub(c.m).normalize(),d=Math.abs(u.dot(l))<.12,[f,p]=t.izdusum(c.m),m=t.rn.domElement.getBoundingClientRect(),g=_5[(i+1)%3],y=_5[(i+2)%3],S=Math.sign(u.dot(l))||1,C=e=>{let n=d?null:t.duzlem(e,l,c.m);return n?(n.sub(c.m),Math.atan2(n.dot(y),n.dot(g))):-Math.atan2(e.clientY-m.top-p,e.clientX-m.left-f)*S},w=C(n),T={};r.forEach(t=>{let n=e.son.get(t);T[t]={q:new pt(...Cx(n.deger.don)),k:x(n.deger.kon)}});let E=0;se();let D=v(`g`,{class:`aciolcer`}),O=v(`path`,{class:`cember`},D),ee=v(`path`,{class:`cent`},D),te=v(`path`,{class:`dilim`},D),A=v(`circle`,{r:10},D),j=_(`tt etiket ana`,()=>{let e=b(c.p(w+E*Math.PI/180)),t=Math.hypot(e[0]-f,e[1]-p)||1;return[e[0]+(e[0]-f)/t*44,e[1]+(e[1]-p)/t*30,e[2]]},`0°`);h.push(()=>{let e=e=>b(c.p(e));O.setAttribute(`d`,x5(Array.from({length:96},(t,n)=>e(n*Math.PI/48)),!0)),ee.setAttribute(`d`,Array.from({length:72},(e,t)=>{let n=w+t*Math.PI/36,r=c.p(n),i=r.clone().sub(c.m).multiplyScalar(t%3?.035:.075);return x5([b(r),b(r.clone().add(i))])}).join(``));let t=E*Math.PI/180,n=Math.max(2,Math.ceil(Math.abs(E)/4));te.setAttribute(`d`,x5([b(c.m),...Array.from({length:n+1},(r,i)=>e(w+t*i/n))],!0));let r=e(w+t);A.setAttribute(`cx`,r[0]),A.setAttribute(`cy`,r[1])}),t.boya(),oe(n,e=>{let n=(C(e)-w)*180/Math.PI;n=(n+540)%360-180;let o=e.shiftKey?1:15;E=Math.round(n/o)*o||0;let c=new pt().setFromAxisAngle(l,E*Math.PI/180),u=new fe().makeTranslation(s).multiply(new fe().makeRotationFromQuaternion(c)).multiply(new fe().makeTranslation(s.clone().negate()));r.forEach(e=>t.onizle(e,u)),j.textContent=`${E}°`,t.boya(),a(`${b5[i]}: ${E}° (Shift: 1° adım)`)},t=>{t&&E?(k(`don`),e.degistir(()=>{let t=new pt().setFromAxisAngle(l,E*Math.PI/180);for(let n of r){let r=e.bul(n),i=T[n];r.don=wx(t.clone().multiply(i.q).toArray()).map(f5);let a=i.k.clone().sub(s).applyQuaternion(t).add(s).sub(i.k);r.kon=[0,1,2].map(e=>d5(r.kon?.[e]??0,a.getComponent(e)))}})):e.ciz()})}(o,n,i,r)),h.push(()=>{let e=ie(r,i,i===2?52:44),n=t.kam.position.clone().sub(e.m).normalize(),a=Math.abs(n.dot(_5[i]))>.13;if(o.setAttribute(`visibility`,a?`visible`:`hidden`),!a){p=[0,0,2];return}let h;if(i===2){let n=null;for(let[i,a]of[[r.min.x,r.min.y],[r.max.x,r.min.y],[r.max.x,r.max.y],[r.min.x,r.max.y]]){let o=t.izdusum(X(i,a,r.min.z))[0];(!n||o<n.q)&&(n={q:o,t:Math.atan2(a-e.m.y,i-e.m.x)})}h=n.t}else{let e=n.z<-.05?-1:1,t=n.getComponent(1-i)>0?-1:1;h=i?Math.atan2(t*.68,e*.82):Math.atan2(e*.82,t*.68)}let g=((e,t,n)=>Math.max(t,Math.min(n,e)))((i===2?110:130)*t.pxmm(e.m)/e.R,.3,1.15)/2,_=Array.from({length:17},(t,n)=>y(e.p(h+(n/8-1)*g))),v=x5(_),b=S5(_[3],_[0])+S5(_[13],_[16]),x=y(e.m),S=_[8],C=Math.hypot(S[0]-x[0],S[1]-x[1])||1,w=(S[0]-x[0])/C;for(let e of[c,l,d])e.setAttribute(`d`,v);u.setAttribute(`d`,b),f.setAttribute(`d`,b),s.setAttribute(`d`,x5(Array.from({length:72},(t,n)=>y(e.p(n*Math.PI/36))),!0)),p=S,m.kay=Math.abs(w)<.3?[0,(S[1]-x[1])/C*26]:[w*20,(S[1]-x[1])/C*14,+(w<0)]})}function ae(){if(!r.childElementCount)return;for(let e of h)e();let e=r.clientWidth,t=r.clientHeight;for(let n of r.children){if(n===m||!n.p)continue;let[r,i,a]=typeof n.p==`function`?n.p():y(n.p);if(n.gor&&!n.gor()&&(a=2),n.itme){let[e,t]=y(n.disa),a=Math.hypot(r-e,i-t)||1;r+=(r-e)/a*n.itme,i+=(i-t)/a*n.itme}if(n.cubuk){let[e,t]=n.cubuk.map(y),r=t[0]-e[0],i=t[1]-e[1];n.firstChild.style.transform=`rotate(${Math.atan2(i,r).toFixed(3)}rad)`,Math.hypot(r,i)<56&&!p&&(a=2)}let o=n.kay?.[2]===1?`-100%`:n.kay?.[2]===0?`0`:`-50%`;n.kay&&(r+=n.kay[0],i+=n.kay[1]),n.style.transform=`translate(${r.toFixed(1)}px,${i.toFixed(1)}px) translate(${o},-50%)`,n.style.visibility=a<1&&r>-40&&i>-40&&r<e+40&&i<t+40?``:`hidden`}}function oe(e,t,n){let r=e.pointerId,i=[e.clientX,e.clientY],a=!1,o=e,s=0;l=!0,document.body.classList.add(`surukluyor`);let c=e=>{e.pointerId===r&&(!a&&Math.hypot(e.clientX-i[0],e.clientY-i[1])<3||(a=!0,o=e,s||=requestAnimationFrame(()=>{s=0,l&&t(o)})))},u=e=>{cancelAnimationFrame(s),s&&!e&&t(o),l=null,document.body.classList.remove(`surukluyor`),removeEventListener(`pointermove`,c),removeEventListener(`pointerup`,d),removeEventListener(`pointercancel`,f),removeEventListener(`keydown`,p,!0),n(a&&!e)},d=e=>e.pointerId===r&&u(!1),f=e=>e.pointerId===r&&u(!0),p=e=>{e.key===`Escape`&&(e.stopPropagation(),u(!0))};addEventListener(`pointermove`,c),addEventListener(`pointerup`,d),addEventListener(`pointercancel`,f),addEventListener(`keydown`,p,!0)}let se=(...e)=>{for(let t of r.children)t!==m&&!e.some(e=>t.classList.contains(e))&&t.classList.add(`gizli`);for(let e of m.children)e.classList.add(`gizli`)},ce=e=>{let t=i();return t?Math.round(e/t)*t:e};function le(r,o,s){let c=structuredClone(e.bul(o)),{s:l,w:u,eks:d}=re(o),f=l.yk.min,m=l.yk.max,h=[0,1,2].map(e=>m[e]-f[e]),g=u(...[0,1,2].map(e=>s[e]<0?f[e]:s[e]>0?m[e]:e===2?f[2]:(f[e]+m[e])/2)),_=[0,1,2].filter(e=>s[e]),v=e.anlik(),y=e=>{if(_.length===1){let n=t.eksendeki(e,g,d(_[0]));return n==null?null:[0,1,2].map(e=>e===_[0]?n:0)}let n=t.duzlem(e,d(2),g);return n?(n.sub(g),[0,1,2].map(e=>n.dot(d(e)))):null},b=y(r)||[0,0,0],x=null,S=_.filter(e=>e<2).map(e=>{let t=[0,1].map(()=>[0,0,f[2]]),n=s[e]<0?f[e]:m[e];return t[0][e]=t[1][e]=n,t[0][1-e]=f[1-e],t[1][1-e]=m[1-e],t.map(e=>u(...e))});oe(r,t=>{let r=y(t);if(!r)return;let l=t.altKey,u=[null,null,null];for(let e of _)u[e]=Math.max(i()||.1,ce(h[e]+(r[e]-b[e])*s[e]*(l?2:1)));if(t.shiftKey){let e=_.reduce((e,t)=>Math.abs(u[e]/h[e]-1)>Math.abs(u[t]/h[t]-1)?e:t),t=u[e]/h[e];for(let e of[0,1,2])l5(c,e)&&(u[e]=h[e]*t)}else if(_.length===2){let t=e.parca(c.tur)?.boy;if(t&&t[0]&&t[0]===t[1]){let e=Math.abs(u[0]-h[0])>Math.abs(u[1]-h[1])?0:1;u[1-e]=null}}let d=u.join();if(d!==x){x=d,p={yon:s,B0:h,eski:S};try{e.koy(u5(n,e.belge.deg,e.deg,c,u,[0,1,2].map(e=>l&&e<2?0:s[e]?-s[e]:e===2?-1:0))),e.hafif([o]),a(_.map(t=>`${`XYZ`[t]} ${p5(e.son.get(o).yk.max[t]-e.son.get(o).yk.min[t])} mm`).join(`  `)),A()}catch(e){a(e.message,1)}}},t=>{p=null,t?(k(s[2]?`yukseklik`:`boyut`),e.isle(v)):e.don(v)})}function ue(n,r,i,[o,s]){let c=X(o?i.min.x:i.max.x,s?i.min.y:i.max.y,i.min.z),l=X(o?i.max.x:i.min.x,s?i.max.y:i.min.y,i.min.z),u=l.distanceTo(c),d=e.anlik(),f=r.map(t=>structuredClone(e.bul(t))),p=l.clone().sub(c).normalize();oe(n,n=>{let i=t.duzlem(n,_5[2],l);if(!i)return;let o=Math.max(.05,Math.round(i.sub(c).dot(p)/u*100)/100),s=e.deg;try{for(let t of f){let n=structuredClone(t),r=t=>e.sayi(t??1,s);n.olcek=Array.isArray(n.olcek)?n.olcek.map(e=>f5(r(e)*o)):Math.round(r(n.olcek)*o*1e6)/1e6,n.kon=[0,1,2].map(n=>f5(c.getComponent(n)+(e.sayi(t.kon?.[n]??0,s)-c.getComponent(n))*o)),e.koy(n)}e.hafif(r),a(`Ölçek %${Math.round(o*100)}`),A()}catch(e){a(e.message,1)}},t=>t?e.isle(d):e.don(d))}let de=(t,n)=>{for(let r of t){let t=e.bul(r);t.kon=[0,1,2].map(e=>d5(t.kon?.[e]??0,n.getComponent(e)))}},pe=(e,n)=>{u.copy(n);let r=new fe().makeTranslation(n);e.forEach(e=>t.onizle(e,r))};function me(t,n,r){let i=g5.indexOf(n);for(let a of t){let t=e.bul(a),o=e.son.get(a),s=e5(Cx(o.deger.don),t.ayna,n);t.don=wx(s.q).map(f5),t.ayna=s.ayna,t.ayna||delete t.ayna,t.kon=[0,1,2].map(e=>d5(t.kon?.[e]??0,e===i?2*(r-o.deger.kon[i]):0))}}return t.sonra.push(ae),{kur:A,yerles:ae,govdeBasla:function(n,r){let i=w();if(!i.length)return;let o=null,s=e.anlik(),c=[...e.secili],l=r.nokta.clone();n.altKey&&(o=i);let d=S(i),f=X(),p=[...e.son].filter(([t,n])=>n.olcu&&!e.secili.has(t)&&!e.bul(t)?.gizli).map(([,e])=>e.olcu.kutu);se();let m=!0,h=null,g=()=>{se(),h=_(`tt etiket ana`,X((d.min.x+d.max.x)/2,(d.min.y+d.max.y)/2,d.max.z),``),h.kay=[0,-26]};oe(n,n=>{m&&(m=!1,o&&(e.cogaltYerinde(),i=w()),g());let r=t.duzlem(n,_5[2],l);if(!r||r.distanceTo(l)>3e3)return;f.copy(r.sub(l)),f.z=0,n.shiftKey&&(Math.abs(f.x)>Math.abs(f.y)?f.y=0:f.x=0),f.x=ce(f.x),f.y=ce(f.y),O();let s=t.pxmm(l)*7;if(!n.ctrlKey)for(let e of[0,1]){if(n.shiftKey&&!f.getComponent(e))continue;let t=[d.min.getComponent(e),(d.min.getComponent(e)+d.max.getComponent(e))/2,d.max.getComponent(e)].map(t=>t+f.getComponent(e)),r=null;for(let n of p){let i=[n.min[e],(n.min[e]+n.max[e])/2,n.max[e]];for(let[e,a]of[[1,1],[0,0],[2,2],[0,2],[2,0]]){let o=i[a]-t[e];Math.abs(o)<s&&(!r||Math.abs(o)<Math.abs(r.f)-.001)&&(r={f:o,v:i[a],k:n})}}if(r){f.setComponent(e,f.getComponent(e)+r.f),r.i=e;let t=1-e,n=[Math.min(r.k.min[t],d.min.getComponent(t)+f.getComponent(t))-6,Math.max(r.k.max[t],d.max.getComponent(t)+f.getComponent(t))+6];E(e?[X(n[0],r.v,.1),X(n[1],r.v,.1)]:[X(r.v,n[0],.1),X(r.v,n[1],.1)],`#e0368c`)}}pe(i,f),h.textContent=`X ${h5(f.x)}   Y ${h5(f.y)} mm`,a(h.textContent)},t=>{if(u.set(0,0,0),O(),o&&!m){if(t)de(i,f),e.isle(s);else{e.sonCogalt=null,e.don(s),e.secili=new Set(c),e.ciz();return}}else t&&f.length()>1e-6?e.degistir(()=>de(i,f)):e.ciz();e.birakildi(i)})},olcTikla:function(e){let n=t.vur(e),r=n?.nokta||t.duzlem(e,_5[2],X());if(r){if(n){let e=11,[i,a]=t.izdusum(r);for(let o of n.ucgen){let[n,s]=t.izdusum(o),c=Math.hypot(n-i,s-a);c<e&&(e=c,r=o)}}d.length===2&&(d=[]),d.push(r.clone()),a(d.length===1?`İkinci noktaya tıkla`:`Uzaklık ${p5(d[0].distanceTo(d[1]))} mm`),A()}},kutuTopla:S,tasi:de,aynala:me,get kip(){return s},set kip(e){s===`olc`&&e!==`olc`&&(d=[]),s=e,c=null,A()},capa(e){c=c===e?null:e,A()},get surer(){return!!l},set acik(e){f=e,A()}}}({S:$,G:bE,K:ET,kat:Q(`#tutamak`),adim:wE,durum:lE,tercih:SE});function tD(e){let t=eD.kutuTopla(e?.length?e:$.belge.dugum.filter(e=>!e.gizli).map(e=>e.id));return t.isEmpty()&&t.set(X(-55,-55,0),X(55,55,25)),t}var nD=(e,t)=>bE.bak(e,tD([...$.secili]),t);document.querySelectorAll(`#gorunum [data-c]`).forEach(e=>{e.innerHTML=vv(e.dataset.c,18),e.onclick=()=>({ev:()=>bE.bak(`iso`,tD()),sigdir:()=>nD(),arti:()=>bE.olcekle(.75),eksi:()=>bE.olcekle(1.33)})[e.dataset.c]()}),Q(`#kup`).onclick=e=>{let t=e.target.closest(`[data-g]`)?.dataset.g;t&&nD(t)};for(let[e,t,n,r]of[[`on`,[1,0,0],[0,0,1],[0,-1,0]],[`arka`,[-1,0,0],[0,0,1],[0,1,0]],[`sag`,[0,1,0],[0,0,1],[1,0,0]],[`sol`,[0,-1,0],[0,0,1],[-1,0,0]],[`ust`,[1,0,0],[0,1,0],[0,0,1]],[`alt`,[1,0,0],[0,-1,0],[0,0,-1]]])Q(`#kup [data-g=${e}]`).style.transform=`matrix3d(${[...t,0,...n.map(e=>-e),0,...r,0,...r.map(e=>e*25),1].join()})`;bE.sonra.push(()=>{let e=bE.kam.matrixWorldInverse.elements,t=e=>Math.abs(e)<1e-6?0:e;Q(`#kup .ic`).style.transform=`matrix3d(${[e[0],-e[1],e[2],0,e[4],-e[5],e[6],0,e[8],-e[9],e[10],0,0,0,0,1].map(t).join()})`});var rD=()=>[...$.secili].map($.bul).filter(Boolean),iD=()=>rD().filter(e=>!e.kilit);function aD(e,t){let n=t.olcu.kutu,r=[...$.son.values()].filter(e=>e.olcu).map(e=>e.olcu.kutu),[i,a]=$.tabla(),o=[];for(let e=-i/2+10;e<=i/2-10;e+=10)for(let t=-a/2+10;t<=a/2-10;t+=10)o.push([e,t]);let s=([e,t])=>Math.hypot(e,t)+t*.35-e*.1;o.sort((e,t)=>s(e)-s(t)),o.unshift([0,0]);let c=[(n.min[0]+n.max[0])/2,(n.min[1]+n.max[1])/2],l=(n.max[0]-n.min[0])/2+3,u=(n.max[1]-n.min[1])/2+3,d=o.find(([e,t])=>!r.some(n=>e-l<n.max[0]&&e+l>n.min[0]&&t-u<n.max[1]&&t+u>n.min[1]))||[0,0];e.kon=[CT(d[0]-c[0]),CT(d[1]-c[1]),CT(-n.min[2])]}function oD(e,t={}){let n=gv[e];return{id:aE(),tur:e,ad:sE(t.ad||n?.ad||`Eskiz`),p:{},kon:[0,0,0],don:[0,0,0],renk:wT[$.belge.dugum.filter(e=>e.islem!==`delik`).length%7],...n?.delik?{islem:`delik`}:{},...t,...t.ad?{ad:sE(t.ad)}:{}}}function sD(e,t={}){let n=oD(e,t);if(!t.kon)try{let e=ET.tek(n,$.belge.deg);aD(n,{olcu:ET.olcu(e.m)})}catch(t){if(lE(t.message,1),!$.belge.dugum.length&&!gv[e])return null}$.degistir(()=>{$.belge.dugum.push(n),$.secili=new Set([n.id])}),wO.kullanildi(e);let r=$.son.get(n.id)?.olcu?.kutu;return r&&function(e){let t=[[e.min[0],e.min[1],0],[e.max[0],e.max[1],e.max[2]]].map(e=>bE.izdusum(X(...e))),n=Q(`#tuval`).clientWidth,r=Q(`#tuval`).clientHeight,i=Q(`#ozellik`).hidden||n<700?20:296;t.some(([e,t])=>e<20||t<20||e>n-i||t>r-20)&&bE.bak(null,tD())}(r),n.id}function cD(){TO.aktif()&&TO.kapat(!1);let e=iD();e.length&&($.degistir(()=>{$.belge.dugum=$.belge.dugum.filter(t=>!e.includes(t)),$.secili.clear()}),lE(`${e.length===1?e[0].ad:e.length+` parça`} silindi. Ctrl+Z geri getirir`))}function lD(){$.degistir(()=>{for(let e of iD()){let t=$.son.get(e.id);t?.olcu&&(e.kon=[e.kon[0],e.kon[1],d5(e.kon[2],-t.olcu.kutu.min[2])])}})}function uD(){let e=rD();if(!e.length)return;let t=$.sonCogalt,n=t&&t.length===e.length&&e.every(e=>t.some(t=>t[1]===e.id&&$.bul(t[0])&&$.son.get(t[0])?.deger)),r=eD.kutuTopla(e.map(e=>e.id)),i=[],a=[];$.degistir(()=>{for(let o of e){let e=oE(ST(o));e.ad=sE(e.ad),e.kilit=void 0;let s=$.son.get(o.id);if(n&&s?.deger){let n=$.son.get(t.find(e=>e[1]===o.id)[0]).deger,r=new pt(...Cx(n.don)),i=new pt(...Cx(s.deger.don)),a=i.clone().multiply(r.clone().invert()),c=X(...n.kon),l=X(...s.deger.kon);if(Math.abs(a.w)>.999999)e.kon=[0,1,2].map(e=>d5(o.kon[e],s.deger.kon[e]-n.kon[e]));else{let t=l.clone().sub(c).applyQuaternion(a);e.don=wx(a.clone().multiply(i).toArray()).map(CT),e.kon=l.add(t).toArray().map(CT)}}else e.kon=[d5(o.kon[0],Math.round(r.max.x-r.min.x+5)),o.kon[1],o.kon[2]];$.belge.dugum.push(e),i.push(e.id),a.push([o.id,e.id])}$.secili=new Set(i)}),$.sonCogalt=a,lE(n?`Aynı aralıkla çoğaltıldı`:`Kopyayı yerine taşı, yine Ctrl+D: aynı hareketi tekrarlar`)}var dD=(e,t={})=>({id:aE(),tur:`grup`,ad:sE((e.find(e=>e.islem!==`delik`)||e[0]).ad),cocuk:e,kon:[0,0,0],don:[0,0,0],renk:e.find(e=>e.islem!==`delik`)?.renk||wT[0],...t});function fD(e){let t=$.belge.dugum.filter(e=>$.secili.has(e.id));if(t.length<2)return lE(`Önce en az iki parça seç (Shift ile ya da boşlukta sürükleyerek)`,1);if(!t.some(e=>e.islem!==`delik`))return lE(`Seçimde katı parça yok, hepsi kesici`,1);if(e===`kesisim`&&t.filter(e=>e.islem!==`delik`).length<2)return lE(`Kesişim için iki katı parça seç`,1);let n=dD(t,e===`kesisim`?{kip:e}:{});try{ET.tek(n,$.belge.deg)}catch(t){return lE(e===`kesisim`?`Bu parçaların ortak bölgesi yok`:`Birleştirilemedi: ${t.message}`,1)}$.degistir(()=>{$.belge.dugum=$.belge.dugum.filter(e=>!$.secili.has(e.id)),n.ad=sE(n.ad),$.belge.dugum.push(n),$.secili=new Set([n.id])}),fE()}function pD(e){let t=rD().filter(e=>e.tur===`grup`);if(!t.length)return lE(`Seçili birleşik parça yok`,1);let n=t.reduce((e,t)=>e+(t.isl?.filter(e=>!e.kapali).length||0),0);if(n&&e!==!0)return dE(`Birleşik parçada ${n} işlem var. Çözersen bu işlemler kalkar.`,`Yine de çöz`,()=>pD(!0));let r;try{r=t.map(e=>a5(e,$.deg))}catch(e){return lE(`Çözülemedi: `+e.message,1)}$.degistir(()=>{$.belge.dugum=$.belge.dugum.filter(e=>!t.includes(e)).concat(r.flat()),$.secili=new Set(r.flat().map(e=>e.id))}),fE()}function mD(e){let t=iD();if(!t.length)return;let n=typeof e==`boolean`?e:!t.every(e=>e.islem===`delik`);$.degistir(()=>t.forEach(e=>{n?e.islem=`delik`:delete e.islem})),gE($.secili)}var hD=()=>mD();function gD(){$.secili.size&&($.pano=ST(rD()),lE(`${$.pano.length} parça kopyalandı`),bO())}function _D(){$.pano&&$.degistir(()=>{let e=$.pano.map(e=>{let t=oE(ST(e));return t.ad=sE(t.ad),t.kon=[d5(t.kon[0],10),d5(t.kon[1],-10),t.kon[2]],$.belge.dugum.push(t),t});$.pano=ST(e),$.secili=new Set(e.map(e=>e.id))})}function vD(){let e=rD();if(!e.length)return;let t=!e.every(e=>e.kilit);$.degistir(()=>e.forEach(e=>{e.kilit=t||void 0})),lE(t?`Kilitlendi, yanlışlıkla taşınmaz`:`Kilit açıldı`)}function yD(){$.secili.size&&$.degistir(()=>{rD().forEach(e=>{e.gizli=!0}),$.secili.clear()})}var bD=()=>$.degistir(()=>$.belge.dugum.forEach(e=>{delete e.gizli}));function xD(e,t,n){let r=iD();r.length&&$.degistir(()=>eD.tasi(r.map(e=>e.id),X(e,t,n)))}var SD=e=>{if(TO.aktif()&&TO.kapat(!0),e===`normal`&&(vE=null),e!==`normal`&&e!==`olc`){if(!$.secili.size)return lE(`Önce bir parça seç`,1);if(e===`hizala`&&$.secili.size<2)return lE(`Hizalamak için en az iki parça seç`,1)}wO.birak(),eD.kip=eD.kip===e?`normal`:e,eD.kip===`olc`?lE(`Ölçmek için iki noktaya tıkla. Köşelere yapışır`):eD.kip===`normal`&&uE(),bO()},CD=(e,t)=>{bE.ayar[e]=t??!bE.ayar[e],Q(`#kesitCubuk`).hidden=!bE.ayar.kesit,wD(),$.ciz(),bO()},wD=()=>{let e=tD();bE.kesitD.constant=-(e.min.y+(e.max.y-e.min.y)*Q(`#kesit`).value/100),bE.boya()};Q(`#kesit`).oninput=wD;var TD=function(){let e=yv(`#eskizPencere`),t=yv(`#eSvg`),n=[],r=`cizgi`,i=null,a=[0,0],o=-1,s=null,c,l=130,u=90,d=[0,0],f=!1,p=``,m=[],h=[],g=[],_=[],v=[],y=null,b=(e,n,r=t)=>{let i=document.createElementNS(`http://www.w3.org/2000/svg`,e);for(let e in n)i.setAttribute(e,n[e]);return r.append(i),i},x=e=>e*l/1e3,S=()=>+yv(`#eAdim`).value,C=e=>S()?Math.round(e/S())*S():e,w=()=>{m.push(JSON.stringify(n)),m.length>80&&m.shift(),h=[]},T=e=>e.tur===`daire`||e.tur===`duzgun`?[e.m]:e.tur===`dortgen`?[e.a,[e.b[0],e.a[1]],e.b,[e.a[0],e.b[1]]]:e.tur===`kanal`?[e.a,e.b]:e.n;function E(e,t){v=[];let r=x(11),a=[...n.flatMap((e,n)=>n===t?[]:T(e)),..._,...i?.n||[],[0,0]],o=r,s=null;for(let t of a){let n=Math.hypot(t[0]-e[0],t[1]-e[1]);n<o&&(o=n,s=[t[0],t[1]])}if(s)return s;let c=[bv(C(e[0])),bv(C(e[1]))];for(let t of[0,1]){let n=r*.7,i=null;for(let r of a){let a=Math.abs(r[t]-e[t]);a<n&&(n=a,i=r)}i&&(c[t]=i[t],v.push([i,t]))}return c}let D=e=>{let n=new DOMPoint(e.clientX,e.clientY).matrixTransform(t.getScreenCTM().inverse());return[n.x,-n.y]},O=(e,t)=>`M`+e.map(e=>`${e[0]} ${-e[1]}`).join(`L`)+(t?``:`Z`),ee=e=>e.tur===`dortgen`?O(T(e)):e.tur===`duzgun`?O(wv(e)):e.tur===`kanal`?(()=>{let[t,n]=[e.a,e.b],r=Math.hypot(n[0]-t[0],n[1]-t[1])||1,i=-(n[1]-t[1])/r*e.r,a=(n[0]-t[0])/r*e.r;return O(Cv([[t[0]-i,t[1]-a],[n[0]-i,n[1]-a,1],[n[0]+i,n[1]+a],[t[0]+i,t[1]+a,1]]))})():O(Cv(e.n,e.acik),e.acik);function k(){let e=t.getBoundingClientRect();u=l*(e.height/e.width||.7),t.setAttribute(`viewBox`,`${d[0]-l/2} ${-d[1]-u/2} ${l} ${u}`),t.replaceChildren(),y&&b(`image`,{href:y.url,x:-y.w/2,y:-y.w*y.o/2,width:y.w,height:y.w*y.o,opacity:.45});let s=l>700?100:l>260?50:10,c=x(1);for(let e=Math.ceil((d[0]-l/2)/s)*s;e<=d[0]+l/2;e+=s)b(`line`,{x1:e,x2:e,y1:-d[1]-u/2,y2:-d[1]+u/2,stroke:e?`#e1e8ea`:`#8fa1a9`,"stroke-width":c});for(let e=Math.ceil((d[1]-u/2)/s)*s;e<=d[1]+u/2;e+=s)b(`line`,{y1:-e,y2:-e,x1:d[0]-l/2,x2:d[0]+l/2,stroke:e?`#e1e8ea`:`#8fa1a9`,"stroke-width":c});for(let e of g)b(`path`,{d:O(e),fill:`#1287c914`,stroke:`#1287c9`,"stroke-width":x(1.6),"stroke-dasharray":`${x(8)} ${x(5)}`});n.forEach((e,t)=>{let n={fill:e.acik?`none`:e.delik?`#fff`:`#e0834a47`,stroke:t===o?`#1287c9`:e.delik?`#5b6b74`:`#1d2a31`,"stroke-width":x(t===o?3.4:2),"stroke-dasharray":e.delik?`${x(9)} ${x(5)}`:``},r=e.tur===`daire`?b(`circle`,{cx:e.m[0],cy:-e.m[1],r:e.r,...n}):b(`path`,{d:ee(e),...n});r.dataset.i=t,e.acik&&(r.style.pointerEvents=`stroke`)});let _=(e,t,n,r=`#1d2a31`)=>{let i=b(`g`,{}),a=b(`text`,{x:e,y:-t,"font-size":x(15),fill:`#fff`,"text-anchor":`middle`,"dominant-baseline":`central`,"font-weight":600},i);a.textContent=n;let o=x(n.length*8.6+14);i.insertBefore(b(`rect`,{x:e-o/2,y:-t-x(12),width:o,height:x(24),rx:x(5),fill:r},i),a)},S={fill:`#e0834a22`,stroke:`#c9541b`,"stroke-width":x(2.4)};for(let[e,t]of v)b(`line`,t?{x1:e[0],x2:a[0],y1:-e[1],y2:-e[1],stroke:`#e0368c`,"stroke-width":x(1.4)}:{y1:-e[1],y2:-a[1],x1:e[0],x2:e[0],stroke:`#e0368c`,"stroke-width":x(1.4)});if(i){let e=i,t=e.onizle||a;if(e.tur===`cizgi`){let n=e.n.map(e=>[...e]);e.yay?(n.at(-1)[2]=Tv(n.at(-1),e.yay,a),n.push(e.yay)):n.push(t),b(`path`,{d:O(Cv(n,!0),!0),...S,fill:`none`});let r=e.n.at(-1),i=Math.hypot(t[0]-r[0],t[1]-r[1]);!e.yay&&i&&_((r[0]+t[0])/2,(r[1]+t[1])/2+x(20),p||xv(i))}if(e.tur===`dortgen`&&(b(`path`,{d:O([e.a,[t[0],e.a[1]],t,[e.a[0],t[1]]]),...S}),_((e.a[0]+t[0])/2,Math.max(e.a[1],t[1])+x(20),p||`${xv(Math.abs(t[0]-e.a[0]))} × ${xv(Math.abs(t[1]-e.a[1]))}`)),e.tur===`daire`||e.tur===`duzgun`){let n=e.r??Math.hypot(t[0]-e.m[0],t[1]-e.m[1]);e.tur===`daire`?b(`circle`,{cx:e.m[0],cy:-e.m[1],r:n,...S}):b(`path`,{d:O(wv({...e,r:n,aci:Math.atan2(t[1]-e.m[1],t[0]-e.m[0])*180/Math.PI})),...S}),_(e.m[0],e.m[1]+n+x(20),p||`Ø `+xv(2*n))}if(e.tur===`kanal`){if(!e.b)b(`line`,{x1:e.a[0],y1:-e.a[1],x2:t[0],y2:-t[1],stroke:S.stroke,"stroke-width":S[`stroke-width`]}),_((e.a[0]+t[0])/2,(e.a[1]+t[1])/2+x(20),p||xv(Math.hypot(t[0]-e.a[0],t[1]-e.a[1])));else{let n=te(e,t);n>0&&b(`path`,{d:ee({tur:`kanal`,a:e.a,b:e.b,r:n}),...S}),_((e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2,p||xv(2*n))}}}if(o>=0&&n[o]){let e=n[o],t=(e,t,n=6)=>{let r=b(`circle`,{cx:e[0],cy:-e[1],r:x(n),fill:`#fff`,stroke:`#1287c9`,"stroke-width":x(2.4)});r.dataset.t=t,r.style.cursor=`grab`};e.tur===`cokgen`?(e.n.forEach((e,n)=>t(e,n)),e.n.forEach((n,r)=>{if(e.acik&&r===e.n.length-1)return;let i=e.n[(r+1)%e.n.length],a=Sv(n,i,n[2],2)[0]||[(n[0]+i[0])/2,(n[1]+i[1])/2];t(a,`y`+r,4)})):e.tur===`dortgen`?T(e).forEach((e,n)=>t(e,n)):e.tur===`kanal`?(t(e.a,0),t(e.b,1)):t([e.m[0]+e.r,e.m[1]],0)}b(`circle`,{cx:a[0],cy:-a[1],r:x(3.5),fill:`#c9541b`,"pointer-events":`none`}),function(){yv(`#eTamam`).disabled=!n.some(e=>!e.delik),yv(`#eSil`).disabled=o<0,yv(`#eGeri`).disabled=!m.length,yv(`#eIleri`).disabled=!h.length,yv(`#eYay`).classList.toggle(`acik`,f),yv(`#eYay`).hidden=r!==`cizgi`;let e=i;yv(`#eBilgi`).textContent=`X ${xv(a[0])}  Y ${xv(a[1])}`,yv(`#eIpucu`).textContent=e?.tur===`cizgi`?e.yay?`Yayın geçeceği noktaya tıkla`:`Uzunluk yazıp Enter. İlk noktaya tıkla: kapat. Enter: açık bırak. A: yay`:e?.tur===`dortgen`?`Ölçü yaz: 40x25 Enter`:e?.tur===`daire`||e?.tur===`duzgun`?`Çap yaz, Enter`:e?.tur===`kanal`?e.b?`Genişliği yaz ya da tıkla`:`Boyu yaz ya da tıkla`:r===`sec`?`Şekle tıkla. Noktaları sürükle, kenar ortasını çekince yay olur`:`Başlangıç noktasına tıkla. Orta tuş: kaydır, tekerlek: yaklaş`;let t=yv(`#eOlcu`),s=n[o],c=s?o+s.tur+(s.n?.length||``):``;if(t.imza===c&&t.contains(document.activeElement))return;if(t.imza=c,t.replaceChildren(),!s){t.append(Object.assign(document.createElement(`p`),{className:`bosluk`,textContent:n.length?`Ölçüsünü yazmak için "Seç" ile bir şekle tıkla.`:`Çizdiğin şekillerin ölçüsü burada görünür.`}));return}let l=(e,n,r,i=-1e4)=>{let a=document.createElement(`label`),o=document.createElement(`input`);a.className=`alan`,o.value=xv(n),o.onkeydown=e=>{e.stopPropagation(),e.key===`Enter`&&o.blur()},o.onchange=()=>{let e=parseFloat(o.value.replace(`,`,`.`));!Number.isFinite(e)||e<i?o.value=xv(n):(w(),r(e),t.imza=null,k())},a.append(Object.assign(document.createElement(`span`),{textContent:e}),o),t.append(a)},u=(e,t)=>{for(let n of s.n?s.n:s.m?[s.m]:[s.a,s.b])n[0]=bv(n[0]+e),n[1]=bv(n[1]+t)};if(s.tur===`dortgen`){let e=Math.min(s.a[0],s.b[0]),t=Math.min(s.a[1],s.b[1]),n=Math.abs(s.a[0]-s.b[0]),r=Math.abs(s.a[1]-s.b[1]),i=(e,t,n,r)=>{s.a=[e,t],s.b=[bv(e+n),bv(t+r)]};l(`Genişlik`,n,n=>i(e,t,n,r),.1),l(`Yükseklik`,r,r=>i(e,t,n,r),.1),l(`Köşe`,s.yr||0,e=>{s.yr=e},0),l(`Sol X`,e,e=>i(e,t,n,r)),l(`Alt Y`,t,t=>i(e,t,n,r))}else if(s.tur===`daire`||s.tur===`duzgun`)l(`Çap`,s.r*2,e=>{s.r=e/2},.1),s.k&&(l(`Kenar`,s.k,e=>{s.k=Math.max(3,Math.min(60,Math.round(e)))},3),l(`Dönüş`,s.aci||0,e=>{s.aci=e})),l(`Merkez X`,s.m[0],e=>{s.m[0]=e}),l(`Merkez Y`,s.m[1],e=>{s.m[1]=e});else if(s.tur===`kanal`){let e=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1])||1;l(`Merkez arası`,e,t=>{s.b=[0,1].map(n=>bv(s.a[n]+(s.b[n]-s.a[n])*t/e))},.1),l(`Genişlik`,s.r*2,e=>{s.r=e/2},.1)}else{let e=s.n.map(e=>e[0]),t=s.n.map(e=>e[1]);l(`Sol X`,Math.min(...e),t=>u(t-Math.min(...e),0)),l(`Alt Y`,Math.min(...t),e=>u(0,e-Math.min(...t))),s.n.forEach((e,t)=>{if(t>11||s.acik&&t===s.n.length-1)return;let n=s.n[(t+1)%s.n.length],r=Math.hypot(n[0]-e[0],n[1]-e[1]);l(`Kenar ${t+1}`,r,i=>{if(!r)return;let a=[(n[0]-e[0])*(i/r-1),(n[1]-e[1])*(i/r-1)];for(let e of s.acik?s.n.map((e,t)=>t).filter(e=>e>t):[(t+1)%s.n.length])s.n[e][0]=bv(s.n[e][0]+a[0]),s.n[e][1]=bv(s.n[e][1]+a[1])},.1)})}if(!s.acik){let e=document.createElement(`label`);e.className=`alan`;let n=Object.assign(document.createElement(`input`),{type:`checkbox`,checked:!!s.delik});n.onchange=()=>{w(),n.checked?s.delik=!0:delete s.delik,k()},e.append(Object.assign(document.createElement(`span`),{textContent:`Boşluk`}),n),t.append(e)}let d=document.createElement(`div`);d.className=`sira`;for(let[e,r]of[[`Çoğalt`,()=>{let e=structuredClone(s);n.push(e),o=n.length-1;let t=n[o];for(let e of t.n?t.n:t.m?[t.m]:[t.a,t.b])e[0]=bv(e[0]+10)}],[`Yatay aynala`,()=>A(0)],[`Dikey aynala`,()=>A(1)]]){let n=document.createElement(`button`);n.className=`kucuk`,n.textContent=e,n.onclick=()=>{w(),r(),t.imza=null,k()},d.append(n)}t.append(d)}()}let te=(e,t)=>{let n=Math.hypot(e.b[0]-e.a[0],e.b[1]-e.a[1])||1;return e.r??bv(C(Math.abs((t[0]-e.a[0])*(e.b[1]-e.a[1])-(t[1]-e.a[1])*(e.b[0]-e.a[0]))/n))};function A(e){let t=structuredClone(n[o]),r=t=>{t[e]=bv(-t[e])||0};t.n?(t.n.forEach(r),t.n=t.n.map(e=>e[2]?[e[0],e[1],-e[2]]:e)):t.m?(r(t.m),t.k&&(t.aci=e?-(t.aci||0):180-(t.aci||0))):(r(t.a),r(t.b)),n.push(t),o=n.length-1}let j=e=>{w(),yv(`#eDelik`).checked&&!e.acik&&(e.delik=!0),n.push(e),i=null,p=``,o=n.length-1};function M(e){if(r===`cizgi`){if(!i)i={tur:`cizgi`,n:[e]};else if(i.yay){let e=Tv(i.n.at(-1),i.yay,a);e&&(i.n.at(-1)[2]=bv(e));let t=i.yay;delete i.yay,t[0]===i.n[0][0]&&t[1]===i.n[0][1]?i.n.length>1&&j({tur:`cokgen`,n:i.n}):i.n.push(t)}else{let t=i.n[0],n=i.n.at(-1);if(n[0]===e[0]&&n[1]===e[1])return;f?i.yay=e:e[0]===t[0]&&e[1]===t[1]?(i.n.length>2||i.n.some(e=>e[2]))&&j({tur:`cokgen`,n:i.n}):i.n.push(e)}}else if(!i)i=r===`daire`?{tur:`daire`,m:e}:r===`duzgun`?{tur:`duzgun`,m:e,k:Math.max(3,Math.min(60,+yv(`#eKenar`).value||6))}:{tur:r,a:e};else if(r===`daire`){let t=i.r??bv(Math.hypot(e[0]-i.m[0],e[1]-i.m[1]));t>0&&j({tur:`daire`,m:i.m,r:t})}else if(r===`duzgun`){let t=i.r??bv(Math.hypot(e[0]-i.m[0],e[1]-i.m[1]));t>0&&j({tur:`duzgun`,m:i.m,r:t,k:i.k,aci:bv(Math.atan2(e[1]-i.m[1],e[0]-i.m[0])*180/Math.PI)})}else if(r===`kanal`){if(!i.b)Math.hypot(e[0]-i.a[0],e[1]-i.a[1])>0&&(i.b=e);else{let t=te(i,e);t>0&&j({tur:`kanal`,a:i.a,b:i.b,r:t})}}else e[0]!==i.a[0]&&e[1]!==i.a[1]&&j({tur:`dortgen`,a:i.a,b:e})}t.addEventListener(`pointerdown`,e=>{if(t.focus(),e.button===1||e.button===2){s={kaydir:[e.clientX,e.clientY],m:[...d]},t.setPointerCapture(e.pointerId),e.preventDefault();return}let i=D(e);if(r===`sec`){let r=e.target.dataset?.t;if(r!==void 0){w(),s={t:r},t.setPointerCapture(e.pointerId);return}o=e.target.dataset?.i===void 0?-1:+e.target.dataset.i,yv(`#eOlcu`).imza=null,o>=0&&(s={p:i,o:structuredClone(n[o]),ilk:!0},t.setPointerCapture(e.pointerId)),k()}else a=E(i),o=-1,M(a),k()}),t.addEventListener(`pointermove`,e=>{if(s?.kaydir){let n=l/t.clientWidth;d=[s.m[0]-(e.clientX-s.kaydir[0])*n,s.m[1]+(e.clientY-s.kaydir[1])*n],k();return}let i=D(e);if(a=r===`sec`?i:E(i),s?.t!==void 0){let e=n[o],t=s.t;if(t.startsWith?.(`y`)){let n=+t.slice(1),r=Tv(e.n[n],e.n[(n+1)%e.n.length],i);e.n[n]=r?[e.n[n][0],e.n[n][1],bv(r)]:[e.n[n][0],e.n[n][1]]}else{let n=E(i,o);e.tur===`cokgen`?(e.n[t][0]=n[0],e.n[t][1]=n[1]):e.tur===`dortgen`?(t===`0`||t===`3`?e.a[0]=n[0]:e.b[0]=n[0],t===`0`||t===`1`?e.a[1]=n[1]:e.b[1]=n[1]):e.tur===`kanal`?e[t===`0`?`a`:`b`]=n:e.r=Math.max(.2,bv(C(Math.hypot(n[0]-e.m[0],n[1]-e.m[1]))))}}else if(s?.p){let e=[C(i[0]-s.p[0]),C(i[1]-s.p[1])];if(s.ilk&&!e[0]&&!e[1])return;s.ilk&&(w(),s.ilk=!1);let t=structuredClone(s.o);for(let n of t.n?t.n:t.m?[t.m]:[t.a,t.b])n[0]=bv(n[0]+e[0]),n[1]=bv(n[1]+e[1]);n[o]=t}k()}),t.addEventListener(`pointerup`,()=>{s&&(s=null,yv(`#eOlcu`).imza=null,k())}),t.addEventListener(`contextmenu`,e=>e.preventDefault()),t.addEventListener(`wheel`,e=>{e.preventDefault();let t=D(e),n=e.deltaY>0?1.14:1/1.14,r=Math.min(1500,Math.max(12,l*n));d=[t[0]+(d[0]-t[0])*r/l,t[1]+(d[1]-t[1])*r/l],l=r,k()},{passive:!1});let N=e=>{r=e,i=null,p=``,e!==`sec`&&(o=-1),f=!1,yv(`#eKenarL`).hidden=e!==`duzgun`,[...yv(`#eArac`).children].forEach(t=>t.classList.toggle(`acik`,t.dataset.a===e)),yv(`#eOlcu`).imza=null,k()};yv(`#eArac`).addEventListener(`click`,e=>{let t=e.target.closest(`[data-a]`)?.dataset.a;t&&N(t)});let P=()=>{o>=0&&(w(),n.splice(o,1),o=-1,k())},ne=()=>{i?.yay?delete i.yay:i?i.n?.length>1?i.n.pop():i=null:m.length&&(h.push(JSON.stringify(n)),n=JSON.parse(m.pop()),o=-1),yv(`#eOlcu`).imza=null,k()},re=()=>{h.length&&(m.push(JSON.stringify(n)),n=JSON.parse(h.pop()),o=-1,k())};return yv(`#eSil`).onclick=P,yv(`#eGeri`).innerHTML=vv(`geri`,18),yv(`#eIleri`).innerHTML=vv(`ileri`,18),yv(`#eGeri`).onclick=ne,yv(`#eIleri`).onclick=re,yv(`#eYay`).onclick=()=>{f=!f,k()},yv(`#eResim`).onclick=()=>{if(y)return y=null,yv(`#eResim`).textContent=`Resim altlığı`,k();let e=Object.assign(document.createElement(`input`),{type:`file`,accept:`image/*`});e.onchange=()=>{let t=e.files[0];if(!t)return;let n=new FileReader;n.onload=()=>{let e=new Image;e.onload=()=>{y={url:n.result,o:e.height/e.width,w:100},yv(`#eResim`).textContent=`Resmi kaldır`,k()},e.src=n.result},n.readAsDataURL(t)},e.click()},e.addEventListener(`keydown`,e=>{if(e.stopPropagation(),e.target.closest(`input,select`))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`z`)return e.preventDefault(),e.shiftKey?re():ne();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`y`)return e.preventDefault(),re();if(e.key===`Escape`&&(i||o>=0))return e.preventDefault(),i=null,p=``,o=-1,yv(`#eOlcu`).imza=null,k();if(e.key===`Enter`&&e.target===t)return p?function(){let e=p.split(/[x×*;\s]+/).map(e=>parseFloat(e.replace(`,`,`.`))),t=i;if(p=``,t&&e[0]>0){if(t.tur===`cizgi`||t.tur===`kanal`&&!t.b){let n=t.n?.at(-1)||t.a,r=Math.atan2(a[1]-n[1],a[0]-n[0]);M([bv(n[0]+Math.cos(r)*e[0]),bv(n[1]+Math.sin(r)*e[0])])}else if(t.tur===`dortgen`){let n=e[1]>0?e[1]:e[0];M([bv(t.a[0]+Math.sign(a[0]-t.a[0]||1)*e[0]),bv(t.a[1]+Math.sign(a[1]-t.a[1]||1)*n)])}else t.r=e[0]/2,M(a)}}():i?.tur===`cizgi`&&i.n.length>1&&j({tur:`cokgen`,n:i.n,acik:!0}),k();if(e.key===`Backspace`)return p?(p=p.slice(0,-1),k()):i?ne():P();if(e.key===`Delete`)return P();if(i&&/^[\d.,x*]$/i.test(e.key))return p+=e.key,k();let n={l:`cizgi`,r:`dortgen`,c:`daire`,k:`kanal`,p:`duzgun`,v:`sec`}[e.key.toLowerCase()];if(n&&!i)return N(n);e.key.toLowerCase()===`a`&&r===`cizgi`&&(f=!f,k())}),e.addEventListener(`cancel`,e=>{i||o>=0?e.preventDefault():c?.(null)}),yv(`#eAdim`).onchange=k,yv(`#eIptal`).onclick=()=>{e.close(),c(null)},yv(`#eTamam`).onclick=()=>{e.close(),c({sekiller:n})},new ResizeObserver(()=>e.open&&k()).observe(t),(r,i={})=>new Promise(a=>{c=a,n=structuredClone(r?.sekiller||[]),m=[],h=[],g=i.zemin||[],_=g.flatMap(Ev),y=null,yv(`#eResim`).textContent=`Resim altlığı`,yv(`#eBaslik`).textContent=i.baslik||`Eskiz`,yv(`#eTamam`).textContent=i.dugme||`Katı yap`,d=[0,0];let o=[...n.flatMap(T),...g.flat()];l=Math.max(110,...o.map(e=>Math.max(Math.abs(e[0])*2.6,Math.abs(e[1])*4))),yv(`#eDelik`).checked=!1,e.showModal(),N(n.length?`sec`:`cizgi`),t.focus()})}();async function ED(e){let t=await TD(e?.eskiz,e?{dugme:`Güncelle`}:{});t&&(e?$.degistir(()=>{$.bul(e.id).eskiz=t}):sD(`eskiz`,{eskiz:t,p:eO(t)?{mod:`boru`,cap:6}:{h:10}}))}var eO=e=>e.sekiller.every(e=>e.acik),tO=()=>$.belge.dugum.some(e=>!e.gizli)?TO.baslat(`yuzciz`):ED();async function nO(e){if(!e)return ED();let{x:t,y:n}=ly(e.y.n),r=e.y.n,i=e.y.halka,a=i.reduce((e,t)=>e.length>t.length?e:t),o=X(...[0,1,2].map(e=>{let t=a.map(t=>t[e]);return Math.round((Math.min(...t)+Math.max(...t))/2*100)/100}));o.addScaledVector(X(...r),X(...a[0]).sub(o).dot(X(...r)));let s=await TD(null,{zemin:i.map(e=>e.map(e=>{let r=X(...e).sub(o);return[r.dot(X(...t)),r.dot(X(...n))]})),baslik:`Yüze çizim`});if(!s)return;let c=wx(new pt().setFromRotationMatrix(new fe().makeBasis(X(...t),X(...n),X(...r))).toArray()).map(CT),l=sD(`eskiz`,{eskiz:s,p:eO(s)?{mod:`boru`,cap:4}:{h:5},don:c,kon:o.toArray().map(CT)});dE(`Çizim yüzün üstüne kondu.`,`İçeri oy`,()=>{$.degistir(()=>{let e=$.bul(l);e&&(e.islem=`delik`,e.kon=o.clone().addScaledVector(X(...r),-$.sayi(e.p.h??5)+.01).toArray().map(CT))}),gE([l])})}var rO=Q(`#diziP`),iO,aO=`sira`,oO={sira:[[`n`,`Adet`,4],[`x`,`X aralığı`,0],[`y`,`Y aralığı`,0],[`z`,`Z aralığı`,0]],izgara:[[`n`,`X adet`,3],[`m`,`Y adet`,3],[`x`,`X aralığı`,0],[`y`,`Y aralığı`,0]],daire:[[`n`,`Adet`,6],[`r`,`Yarıçap`,30],[`a`,`Toplam açı`,360],[`c`,`Parçalar da dönsün`,!0]]};function sO(){if(TO.aktif()&&TO.kapat(!0),$.onizleme)return;if(!$.secili.size)return lE(`Önce dizilecek parçayı seç`,1);iO={b:$.anlik(),s:[...$.secili]};let e=eD.kutuTopla(iO.s).getSize(X());oO.sira[1][2]=oO.izgara[2][2]=Math.ceil(e.x+3),oO.izgara[3][2]=Math.ceil(e.y+3),oO.daire[1][2]=Math.ceil(Math.max(e.x,e.y)*1.3+5),eD.acik=!1,cO(!0),lO(),rO.show()}var cO=e=>{$.onizleme=e;for(let t of[`header`,`#cubuk`,`#yan`,`#ozellik`,`#alt`])Q(t).inert=e};function lO(){rO.querySelectorAll(`[data-t]`).forEach(e=>e.classList.toggle(`acik`,e.dataset.t===aO)),Q(`#diziIc`).replaceChildren(...oO[aO].map(([e,t,n])=>{let r=document.createElement(`label`);r.className=`alan`;let i=Object.assign(document.createElement(`input`),typeof n==`boolean`?{type:`checkbox`,checked:n}:{value:n,inputMode:`decimal`});return i.name=e,i.oninput=uO,i.onkeydown=e=>{e.stopPropagation(),e.key===`Enter`&&Q(`#diziTamam`).click(),e.key===`Escape`&&Q(`#diziIptal`).click()},r.append(Object.assign(document.createElement(`span`),{textContent:t}),i),r})),uO()}function uO(){let e={};for(let t of Q(`#diziIc`).querySelectorAll(`input`))e[t.name]=t.type===`checkbox`?t.checked:parseFloat(t.value.replace(`,`,`.`));if($.belge=JSON.parse(iO.b),$.secili=new Set(iO.s),Object.values(e).some(e=>typeof e==`number`&&!Number.isFinite(e))){lE(`Sayı gir`,1),$.guncelle();return}$.hesap();let t=eD.kutuTopla(iO.s).getCenter(X()),n=iO.s.map($.bul),r=[],i=e=>n.forEach(t=>{let n=oE(ST(t));n.ad=sE(n.ad),e(n,$.son.get(t.id)),$.belge.dugum.push(n),r.push(n.id)}),a=(e,t,n)=>i(r=>{r.kon=[e,t,n].map((e,t)=>d5(r.kon[t],e))}),o=aO===`izgara`?e.n*e.m:e.n;if(!(o>=1&&o<=200))lE(`Adet 1 ile 200 arasında olmalı`,1),$.guncelle();else{if(aO===`sira`)for(let t=1;t<Math.round(e.n);t++)a(e.x*t,e.y*t,e.z*t);if(aO===`izgara`)for(let t=0;t<Math.round(e.n);t++)for(let n=0;n<Math.round(e.m);n++)(t||n)&&a(e.x*t,e.y*n,0);if(aO===`daire`){let n=X(t.x-e.r,t.y,0),r=Math.round(e.n),a=Math.abs(e.a)>=359.99;for(let o=1;o<r;o++){let s=e.a/(a?r:Math.max(1,r-1))*o,c=new pt().setFromAxisAngle(X(0,0,1),s*Math.PI/180);i((r,i)=>{let a=X(...i.deger.kon);if(e.c)a.sub(n).applyQuaternion(c).add(n),r.don=wx(c.clone().multiply(new pt(...Cx(i.deger.don))).toArray()).map(CT),r.kon=a.toArray().map(CT);else{let e=t.clone().sub(n),i=e.clone().applyQuaternion(c).sub(e);r.kon=[0,1,2].map(e=>d5(r.kon[e],i.getComponent(e)))}})}}$.secili=new Set([...iO.s,...r]),$.guncelle()}}rO.querySelectorAll(`[data-t]`).forEach(e=>{e.onclick=()=>{aO=e.dataset.t,lO()}});var dO=()=>{rO.close(),eD.acik=!0,cO(!1)};Q(`#diziIptal`).onclick=()=>{$.belge=JSON.parse(iO.b),$.secili=new Set(iO.s),dO(),$.guncelle()},Q(`#diziTamam`).onclick=()=>{$.gecmiseYaz(iO.b),dO(),$.guncelle()};var fO=()=>$.belge.dugum.length,pO=()=>rD().some(e=>e.tur===`grup`),mO=e=>()=>$.secili.size>=e,hO={kopya:[`Kopyala`,`Ctrl+C`,gD,mO(1),``],yapistir:[`Yapıştır`,`Ctrl+V`,_D,()=>!!$.pano,``],cogalt:[`Çoğalt`,`Ctrl+D`,uD,mO(1),`kopya`],sil:[`Sil`,`Delete`,cD,mO(1),`kaldır`],geri:[`Geri al`,`Ctrl+Z`,()=>$.geri(),()=>$.geriVar(),`undo`],ileri:[`Yinele`,`Ctrl+Y`,()=>$.ileri(),()=>$.ileriVar(),`redo`],cizim:[`Eskiz`,`E`,()=>tO(),()=>!0,`çiz çizim 2b sketch`],olc:[`Ölç`,`R`,()=>SD(`olc`),fO,`ölçü mesafe uzunluk`],yuvarla:[`Yuvarla`,`Y`,e=>TO.baslat(`yuvarla`,e),fO,`kenar köşe radius fillet kavis`,1],pah:[`Pah`,`P`,e=>TO.baslat(`pah`,e),fO,`kenar eğik chamfer`,1],cek:[`Çek`,`Q`,()=>TO.baslat(`cek`),fO,`yüz uzat kısalt extrude`],kabuk:[`İçini boşalt`,`K`,e=>TO.baslat(`kabuk`,e),fO,`kabuk oyuk et kalınlığı shell`,1],bol:[`Böl`,`B`,()=>TO.baslat(`bol`),mO(1),`kes ikiye pim`],delik:[`Delik aç`,`O`,_E,mO(1),`kes çıkar oy boşluk`],birlestir:[`Birleştir`,`Ctrl+G`,()=>fD(),mO(2),`grup topla`],kesisim:[`Kesiştir`,`Ctrl+I`,()=>fD(`kesisim`),mO(2),`ortak`],coz:[`Çöz`,`Ctrl+Shift+G`,()=>pD(),pO,`ayır grup`],kesici:[`Katı / kesici`,`H`,hD,mO(1),`delik yap`],hizala:[`Hizala`,`L`,()=>SD(`hizala`),mO(2),`ortala`],aynala:[`Aynala`,`M`,()=>SD(`aynala`),mO(1),`simetri ters`],dizi:[`Diz`,``,sO,mO(1),`ızgara sıra daire tekrar`],yuzey:[`Yüzeye koy`,`C`,()=>wO.yuzeyeKoy(),mO(1),`oturt`],indir:[`Tablaya`,`D`,lD,mO(1),`indir düşür`],cakisma:[`Çakışma`,``,()=>TO.cakisma(),()=>fO()>1,`iç içe kontrol`],kesit:[`Kesit`,``,()=>CD(`kesit`),fO,`içini gör`],cikinti:[`Çıkıntı`,``,()=>CD(`cikinti`),fO,`destek overhang`]},gO=[[`Düzen`,[`kopya`,`yapistir`,`cogalt`,`dizi`,`sil`]],[`Biçim`,[`cizim`,`yuvarla`,`pah`,`cek`,`kabuk`,`bol`]],[`Birleşim`,[`delik`,`birlestir`,`kesisim`,`coz`,`kesici`]],[`Yer`,[`hizala`,`aynala`,`yuzey`,`indir`]],[`Kontrol`,[`olc`,`kesit`,`cakisma`,`cikinti`]]];function _O(e,{sade:t,kimlik:n=!0}={}){let[r,i,a]=hO[e],o=document.createElement(`button`);return n&&(o.id=`a-`+e),t&&(o.className=`ik`,o.ariaLabel=r),o.dataset.arac=e,o.dataset.ad=`${r}|${i}`,o.innerHTML=vv(e)+(t?``:`<span>${r}</span>`),o.onclick=()=>{Q(`#tumP`).hidden=!0,a()},o}var vO=()=>document.createElement(`hr`);Q(`#sabitA`).append(...[`kopya`,`yapistir`,`cogalt`,`sil`].map(e=>_O(e,{sade:1})),vO(),...[`geri`,`ileri`].map(e=>_O(e,{sade:1})),vO(),_O(`cizim`),_O(`olc`),vO()),Q(`#tumP`).append(...gO.map(([e,t])=>{let n=document.createElement(`div`);return n.append(Object.assign(document.createElement(`h2`),{textContent:e}),...t.map(e=>_O(e,{kimlik:!1}))),n}));var yO=``;function bO(){let e=$.secili.size,t=fO()?e?e===1?[`yuvarla`,`pah`,`cek`,`kabuk`,`delik`,...pO()?[`coz`]:[],``,`aynala`,`dizi`,`indir`]:[`delik`,`birlestir`,`kesisim`,``,`hizala`,`aynala`,`cakisma`]:[`yuvarla`,`pah`,`cek`,`kabuk`]:[],n=t.join();n!==yO&&(yO=n,Q(`#baglamA`).replaceChildren(...t.map(e=>e?_O(e):vO())));let r={hizala:eD.kip===`hizala`,aynala:eD.kip===`aynala`,olc:eD.kip===`olc`,delik:eD.kip===`delik`,kesit:bE.ayar.kesit,cikinti:bE.ayar.cikinti,yuzey:wO.koyuyor(),[TO.aktif()]:!0};document.querySelectorAll(`[data-arac]`).forEach(t=>{let n=t.dataset.arac;t.disabled=!hO[n][3](),t.classList.toggle(`acik`,!!r[n]),n===`kesici`&&(t.lastChild.textContent=e&&rD().every(e=>e.islem===`delik`)?`Katıya çevir`:`Kesiciye çevir`)})}function xO(e){document.querySelectorAll(`.ysekme button`).forEach(t=>t.setAttribute(`aria-selected`,t.dataset.y===e)),Q(`#sol`).hidden=e!==`ekle`,Q(`#sag`).hidden=e!==`liste`}document.querySelectorAll(`[data-s]`).forEach(e=>{if(e.tagName===`I`){e.innerHTML=vv(e.dataset.s,22);return}let t=[...e.childNodes].find(e=>e.nodeType===3&&e.textContent.trim());if(t){let e=document.createElement(`span`);e.textContent=t.textContent,t.replaceWith(e)}e.insertAdjacentHTML(`afterbegin`,vv(e.dataset.s,18))}),document.querySelectorAll(`.ysekme button`).forEach(e=>{e.onclick=()=>xO(e.dataset.y)});var SO=(e,t)=>{Q(e).setAttribute(`aria-expanded`,`false`),Q(e).onclick=()=>{let n=Q(t).hidden;ok(),Q(t).hidden=!n,Q(e).setAttribute(`aria-expanded`,n)}};SO(`#tumAc`,`#tumP`),SO(`#baskiAc`,`#baskiP`);var CO=function({S:e,K:t,RENKLER:n,durum:r,komut:i,tercih:a}){let o=(e,t)=>{if(!t)return e;let n=Z(`span`,{className:`birim`},e);return n.dataset.b=t,n},s=a(`kart`)===`1`;function c(e,t,n={}){let{sayisal:r,...i}=n,a=Z(`input`,{value:r?T5(e):String(e),autocomplete:`off`,spellcheck:!1,...i}),o=a.value,s=()=>{let e=a.value.trim();e!==o&&(o=e,t(e))};return a.onchange=s,a.onfocus=()=>{o=a.value,a.select()},a.onkeydown=e=>{if(e.stopPropagation(),e.key===`Enter`&&(s(),a.blur()),e.key===`Escape`&&(a.value=o,a.blur()),r&&(e.key===`ArrowUp`||e.key===`ArrowDown`)){let t=E5(a.value.trim());if(typeof t!=`number`)return;e.preventDefault();let n=a.dataset.k;a.value=T5(t+(e.key===`ArrowUp`?1:-1)*(e.shiftKey?10:e.altKey?.1:1)),s(),n&&document.querySelector(`[data-k="${n}"]`)?.focus()}},a}function l(){let d=C5(`#ozellik`),f=[...e.secili].map(e.bul).filter(Boolean);if(d.replaceChildren(),d.hidden=!f.length,!f.length)return;let p=Z(`div`,{className:`renkler`},...n.map(t=>{let n=Z(`button`,{title:t,ariaLabel:`Renk `+t,className:f.every(e=>e.renk===t)?`acik`:``,onclick:()=>e.degistir(()=>f.forEach(e=>{e.renk=t}))});return n.style.background=t,n}),Z(`input`,{type:`color`,value:f[0].renk,title:`Başka renk`,onchange:t=>e.degistir(()=>f.forEach(e=>{e.renk=t.target.value}))})),m=f.every(e=>e.islem===`delik`),h=f.every(e=>e.islem!==`delik`),g=Z(`div`,{className:`katidelik`,role:`group`,ariaLabel:`Katı ya da kesici`},Z(`button`,{className:h?`acik`:``,textContent:`Katı`,onclick:()=>!h&&i.delikYap(!1)}),Z(`button`,{className:m?`acik`:``,textContent:`Kesici`,title:`Değdiği katıdan çıkarılır`,onclick:()=>!m&&i.delikYap(!0)}));d.classList.toggle(`kucultulmus`,s);let _=Z(`button`,{className:`ikon`,innerHTML:vv(s?`asagi`:`yukari`,18),title:s?`Aç`:`Küçült`,ariaLabel:s?`Kartı aç`:`Kartı küçült`,ariaExpanded:String(!s),onclick:()=>{s=!s,a(`kart`,s?`1`:`0`),l()}});if(f.length>1){d.append(Z(`div`,{className:`kbas`},Z(`h2`,{textContent:`${f.length} parça seçili`}),_),Z(`ul`,{className:`secimL`},...f.slice(0,8).map(e=>{let t=Z(`i`,{className:`renk`}),n=e.islem===`delik`;return t.style.background=n?t7:e.renk,Z(`li`,{},t,Z(`span`,{className:`ad`,textContent:e.ad}),Z(`button`,{className:n?`acik`:``,textContent:n?`Kesici`:`Katı`,title:`Katı ile kesici arasında değiştir`,onclick:()=>i.turDegis(e.id)}))})),p),f.length>8&&d.append(Z(`p`,{className:`icinde`,textContent:`ve ${f.length-8} parça daha`}));return}let v=f[0],y=e.son.get(v.id)?.hata,b=gv[v.tur];d.append(Z(`div`,{className:`kbas`},c(v.ad,t=>e.degistir(()=>{e.bul(v.id).ad=t||v.ad}),{ariaLabel:`Parça adı`}),Z(`button`,{className:`ikon`+(v.kilit?` acik`:``),innerHTML:vv(`kilit`,17),title:v.kilit?`Kilidi aç`:`Kilitle`,ariaLabel:v.kilit?`Kilidi aç`:`Kilitle`,onclick:i.kilitle}),_),g),m||d.append(p),y&&d.append(Z(`p`,{className:`hataY`,textContent:y}));let x=(e,t,n=Z(`span`,{textContent:e}))=>(d.append(Z(`label`,{className:`alan`},n,t)),n),S=(t,n)=>{let i=v.p?.[t]??n.v;if(n.eger&&String(v.p?.[n.eger[0]]??b.alan[n.eger[0]].v)!==n.eger[1])return;let a=(n,i)=>{let a=()=>{let r=e.bul(v.id);r.p={...r.p,[t]:n}};if(i){a();try{e.hafif([v.id])}catch(e){r(e.message,1)}}else e.degistir(a)};if(typeof n.v==`boolean`)return x(n.e,Z(`input`,{type:`checkbox`,checked:!!i,onchange:e=>a(e.target.checked)}));if(n.sec){let e=Z(`select`,{onchange:e=>a(e.target.value)},...n.sec.map(e=>Z(`option`,{value:Array.isArray(e)?e[0]:e,textContent:Array.isArray(e)?e[1]:`M`+e})));return e.value=String(i),x(n.e,e)}if(n.metin){let r=Z(`textarea`,{value:i,rows:Math.min(4,String(i).split(`
`).length),spellcheck:!1}),o;r.onkeydown=e=>e.stopPropagation(),r.oninput=()=>{clearTimeout(o),o=setTimeout(()=>r.value.trim()&&r.value!==(e.bul(v.id)?.p?.[t]??n.v)&&a(r.value),450)},d.append(Z(`label`,{className:`alan tam`},Z(`span`,{textContent:n.e}),r)),r.dataset.k=`p-`+t;return}let s=c(i,e=>a(E5(e)),{sayisal:1,className:y?.startsWith(n.e)?`kotu`:``});s.dataset.k=`p-`+t,s.dataset.p=t,function(t,n,r,i){typeof r==`number`&&(t.classList.add(`kaydir`),t.title=`Değiştirmek için sağa sola sürükle`,t.onpointerdown=t=>{t.preventDefault();let a=t.clientX,o=Math.abs(r)<3?.1:1,s=e.anlik(),c=r,l=e=>{let t=w5(r+Math.round((e.clientX-a)/6)*o*(e.shiftKey?10:1));t!==c&&(c=t,n.value=T5(t),i(t,!0))},u=()=>{removeEventListener(`pointermove`,l),removeEventListener(`pointerup`,u),c!==r&&e.isle(s)};addEventListener(`pointermove`,l),addEventListener(`pointerup`,u)})}(x(n.e,o(s,n.tam||e7.test(n.e)?``:/açı(sı)?$|burgu/i.test(n.e)?`°`:`mm`)),s,i,a)};if(b&&Object.entries(b.alan).forEach(([e,t])=>S(e,t)),!b&&v.tur!==`eskiz`&&v.tur!==`cizim`&&e.son.get(v.id)?.yk){let n=e.son.get(v.id).yk;[`En`,`Boy`,`Yükseklik`].forEach((i,a)=>{if(!l5(v,a))return;let s=c(n.max[a]-n.min[a],n=>{try{let r=e.sayi(E5(n)),i=u5(t,e.belge.deg,e.deg,e.bul(v.id),[0,1,2].map(e=>e===a?r:null));e.degistir(()=>e.koy(i))}catch(e){r(e.message,1),l()}},{sayisal:1});s.dataset.k=`dis`+a,x(i,o(s,`mm`))})}if(v.cocuk&&d.append(Z(`p`,{className:`icinde`,textContent:`İçinde: `+v.cocuk.slice(0,5).map(e=>e.ad).join(`, `)+(v.cocuk.length>5?` ve ${v.cocuk.length-5} parça daha`:``)}),Z(`button`,{className:`kucuk`,textContent:`Çöz ve düzenle`,onclick:()=>i.coz()})),v.tur===`eskiz`&&(S(`mod`,{e:`İşlem`,v:`uzat`,sec:[[`uzat`,`Yükselt`],[`dondur`,`Döndür`],[`boru`,`Boru, çubuk`]]}),v.p?.mod===`boru`?(S(`cap`,{e:`Çap`,v:6}),S(`ic`,{e:`İç çap (0: dolu)`,v:0})):(v.p?.mod===`dondur`?S(`aci`,{e:`Dönüş açısı`,v:360}):(S(`h`,{e:`Yükseklik`,v:10}),S(`burgu`,{e:`Burgu açısı`,v:0}),S(`incel`,{e:`Üst ölçek`,v:1})),S(`yuv`,{e:`Köşe yarıçapı`,v:0})),d.append(Z(`button`,{className:`kucuk`,textContent:`Eskizi düzenle`,onclick:()=>i.eskizle(e.bul(v.id))}))),v.tur===`cizim`&&S(`h`,{e:`Kalınlık`,v:3}),v.isl?.length){let t=Z(`div`,{className:`islemler`},Z(`h2`,{textContent:`İşlemler`}));v.isl.forEach((n,r)=>{let[i,a]=uy[n.t]||[n.t,`r`],o=t=>e.degistir(()=>{let n=e.bul(v.id);n.isl=n.isl.map((e,n)=>n===r?t(e):e).filter(Boolean),n.isl.length||delete n.isl}),s=c(n[a],e=>o(t=>({...t,[a]:E5(e)})),{sayisal:1,ariaLabel:`${i} ölçüsü`});s.dataset.k=`is`+r,t.append(Z(`div`,{className:`islem`+(n.kapali?` kapali`:``)},Z(`input`,{type:`checkbox`,checked:!n.kapali,title:`Aç, kapat`,onchange:e=>o(t=>({...t,kapali:!e.target.checked||void 0}))}),Z(`span`,{textContent:i}),s,Z(`button`,{className:`ikon`,innerHTML:vv(`sil`,15),title:`İşlemi sil`,onclick:()=>o(()=>null)})))}),d.append(t)}let C=(t,n,r)=>d.append(Z(`div`,{className:`uclu`},Z(`span`,{textContent:t}),...[0,1,2].map(i=>{let a=c(r(i),t=>e.degistir(()=>{let a=e.bul(v.id);a[n]=n===`olcek`?[0,1,2].map(r):[...a[n]||[0,0,0]],a[n][i]=E5(t||`0`),n===`olcek`&&a.olcek.every(e=>e===a.olcek[0])&&(a.olcek=a.olcek[0])}),{sayisal:1,ariaLabel:`${t} ${`XYZ`[i]}`});return a.dataset.k=n+i,a.dataset[n]=i,Z(`label`,{},`XYZ`[i],a)}))),w=Z(`details`,{open:u,ontoggle:e=>{u=e.target.open}},Z(`summary`,{textContent:`Konum, dönüş, ölçek`})),T=d.childElementCount;C(`Konum`,`kon`,e=>v.kon?.[e]??0),C(`Dönüş`,`don`,e=>v.don?.[e]??0),C(`Ölçek`,`olcek`,e=>Array.isArray(v.olcek)?v.olcek[e]:v.olcek??1),w.append(...[...d.children].slice(T)),d.append(w)}let u=!1;function d(){let t=C5(`#degisken`);t.replaceChildren(),e.belge.deg.length||t.append(Z(`p`,{className:`bosluk`,textContent:`Aynı ölçüyü birçok yerde kullan: genislik = 60, sonra bir ölçüye genislik/2 yaz.`})),e.belge.deg.forEach((n,i)=>t.append(Z(`div`,{className:`deg`},c(n.ad,t=>{if(!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(t))return d(),r(`Değişken adı harfle başlamalı, boşluk içermemeli`,1);if(e.belge.deg.some((e,n)=>n!==i&&e.ad===t))return d(),r(`${t} zaten var`,1);e.degistir(()=>{e.belge.deg[i].ad=t})},{ariaLabel:`Ad`}),c(n.ifade,t=>e.degistir(()=>{e.belge.deg[i].ifade=t}),{ariaLabel:`Değer`}),Z(`output`,{textContent:e.deg[n.ad]===void 0?`?`:`= `+T5(e.deg[n.ad])}),Z(`button`,{innerHTML:vv(`kapat`,14),ariaLabel:`Değişkeni sil`,onclick:()=>e.degistir(()=>e.belge.deg.splice(i,1))}))))}let f,p=()=>{clearTimeout(f),f=setTimeout(m,220)};function m(){let n=C5(`#baski`);n.replaceChildren();let r=C5(`#baskiAc`),i=e.belge.dugum.filter(t=>!t.gizli&&t.islem!==`delik`&&e.son.get(t.id)?.m);if(r.hidden=!i.length,!i.length){C5(`#baskiP`).hidden=!0,n.append(Z(`p`,{className:`bosluk`,textContent:`Basılacak katı yok.`}));return}let{m:a,sil:o}=t.birlesim(i.map(t=>e.son.get(t.id).m)),s=t.olcu(a),c=t.ag(a),l=0,u=0;for(let e=0;e<c.u.length;e+=3){let t=c.u[e]*3,n=c.u[e+1]*3,r=c.u[e+2]*3,i=c.v,a=i[n]-i[t],o=i[n+1]-i[t+1],d=i[n+2]-i[t+2],f=i[r]-i[t],p=i[r+1]-i[t+1],m=i[r+2]-i[t+2],h=o*m-d*p,g=d*f-a*m,_=a*p-o*f,v=Math.hypot(h,g,_);_/v<-.7072&&(Math.max(i[t+2],i[n+2],i[r+2])-s.kutu.min[2]<.02?u+=v/2:l+=v/2)}let d=a.decompose(),f=d.length;d.forEach(e=>e.delete()),o&&a.delete();let p=(e,t=1)=>e.toFixed(t).replace(`.`,`,`),m=e.tabla(),h=Math.min(s.hacim,s.alan*.8+s.hacim*.2)*1.24/1e3,g=(e,t)=>[Z(`dt`,{textContent:e}),Z(`dd`,{textContent:t})],_=(e,t,...r)=>n.append(Z(`p`,{className:t},e,...r));n.append(Z(`dl`,{},...g(`Boyut, mm`,s.boyut.map(e=>p(e)).join(` × `)),...g(`PLA, yaklaşık`,`${p(h)} g`),...g(`Ayrı gövde`,f)));let v=0,y=0,b=(e,t)=>{v++,t===`kotuY`&&y++,_(e,t)};s.boyut.some((e,t)=>e>m[t])?b(`Tablaya sığmıyor (${m.join(` × `)} mm).`,`kotuY`):(s.kutu.min[0]<-m[0]/2-.01||s.kutu.max[0]>m[0]/2+.01||s.kutu.min[1]<-m[1]/2-.01||s.kutu.max[1]>m[1]/2+.01)&&b(`Tablanın dışına taşıyor.`,`uyar`),i.filter(t=>e.son.get(t.id).olcu.kutu.min[2]<-.02).length&&b(`Tablanın altına giren parça var.`,`kotuY`),s.kutu.min[2]>.05&&b(`Parçalar havada duruyor.`,`kotuY`),u<20&&b(`Tablaya değen alan çok az, parça devrilebilir.`,`uyar`),l>15&&b(`Desteksiz çıkıntı: ${p(l/100)} cm². "Çıkıntı" düğmesi yerini gösterir.`,`uyar`),e.belge.dugum.some(e=>e.islem===`delik`&&!e.gizli)&&b(`Uygulanmamış kesici var. Katıyla birlikte seçip "Delik aç"a bas.`,`uyar`),v||_(`Basılmaya hazır.`,`iyi`);let x=e.belge.dugum.some(t=>!t.gizli&&e.son.get(t.id)?.hata);x&&_(`Hatalı parça var, çıktıya girmez.`,`kotuY`),r.className=`rozet`+(y||x?` kotuY`:v?` uyar`:``),r.textContent=y||x?`Bu hâliyle basılmaz`:v?`${v} uyarı, ${p(h,0)} g`:`Basılabilir, ${p(h,+(h<10))} g`}return{ciz(t){let n=document.activeElement?.dataset?.k;if(l(),n){let e=document.querySelector(`#ozellik [data-k="${n}"]`);if(e&&e!==document.activeElement){let t=e.value.length;e.focus(),e.tagName===`TEXTAREA`&&e.setSelectionRange(t,t)}}(function(){let t=C5(`#agac`);C5(`#parcaSay`).textContent=e.belge.dugum.length||``,t.replaceChildren(),e.belge.dugum.length||t.append(Z(`p`,{className:`bosluk`,textContent:`Henüz parça yok.`}));for(let n of e.belge.dugum){let r=Z(`li`,{className:[e.secili.has(n.id)&&`sec`,e.son.get(n.id)?.hata&&`hata`,n.gizli&&`giz`].filter(Boolean).join(` `)},Z(`span`,{className:`renk`}),Z(`span`,{className:`ad`,textContent:n.ad}),...n.cocuk?[Z(`small`,{textContent:`${n.cocuk.length} parça`})]:[],...n.kilit?[Z(`i`,{innerHTML:vv(`kilit`,13)})]:[],Z(`button`,{innerHTML:vv(n.gizli?`kapali`:`goz`,16),title:n.gizli?`Göster`:`Gizle`,onclick:t=>{t.stopPropagation(),e.degistir(()=>{e.bul(n.id).gizli=!n.gizli||void 0})}}));r.firstChild.style.background=n.islem===`delik`?t7:n.renk,r.onclick=t=>e.sec(n.id,t.shiftKey||t.ctrlKey),t.append(r)}})(),t||(d(),p())},sayilar:function(){let t=e.bul([...e.secili][0]);if(!t||e.secili.size!==1)return;let n=document.activeElement;document.querySelectorAll(`#ozellik [data-p]`).forEach(e=>{let r=t.p?.[e.dataset.p];r!==void 0&&e!==n&&(e.value=T5(r))}),document.querySelectorAll(`#ozellik [data-kon]`).forEach(e=>{e.value=T5(t.kon[e.dataset.kon])})}}}({S:$,K:ET,RENKLER:wT,durum:lE,tercih:SE,komut:{delikYap:mD,eskizle:ED,kilitle:vD,coz:pD,turDegis:yE}}),wO=function({S:e,G:t,K:n,T:r,durum:i,ekle:a,yeniDugum:o,adim:s,delikOner:c,eskizle:l,bitti:u,tercih:d}){let f=`Öne çıkanlar`,p=[[`Bağlantı`,[`civata`,`somun`,`dislidelik`,`civatadelik`,`gecme`,`kirlangic`]],[`Hareket`,[`disli`,`planet`,`gt2`,`rulmanyuva`,`kavrama`,`nema17`]],[`Gövde`,[`proje`,`kartkutu`,`braket`,`flans`,`lprofil`,`kose2020`]],[`Temel katılar`,[`kutu`,`silindir`,`boru`,`prizma`,`kama`,`yuvarlakdelik`]]],m=d(`tur`)||f,h=null,g=[];try{g=JSON.parse(d(`sonlar`)||`[]`).filter(e=>gv[e])}catch{}[f,...hv].includes(m)||(m=f);let _=r7(`#grupSec`);function v(e){let t=gv[e],n=document.createElement(`button`);return n.title=t.ad,n.dataset.t=e,n.append(a7(e),Object.assign(document.createElement(`span`),{textContent:t.ad})),n.onpointerdown=t=>{t.button||w(t,e)},n.onclick=t=>{n.surukledi?n.surukledi=!1:(a(e),t.detail&&n.blur())},n}function y(){let e=r7(`#palet`);e.replaceChildren(),_.value=m;let t=(t,n)=>{if(!n.length)return;let r=document.createElement(`div`);r.className=`kartlar`,r.append(...n.map(v)),t&&e.append(Object.assign(document.createElement(`h2`),{textContent:t})),e.append(r)};if(m===f){t(`Son kullanılanlar`,g.slice(0,3));for(let[e,n]of p)t(e,n)}else t(``,Object.keys(gv).filter(e=>gv[e].grup===m))}let b=e=>{m=e,d(`tur`,e),y(),r7(`#palet`).scrollTop=0};function x(a,o){let s;try{s=n.tek({...a,kon:[0,0,0],don:o.don||[0,0,0]},e.belge.deg)}catch(e){return i(e.message,1),!1}let c=t.agYap(t.geoAl(n,s.no,s.m),a,{delik:a.islem===`delik`,gecici:!0}),l=s.m.boundingBox();return c.visible=!1,t.ust.add(c),h={d:a,m:c,b:{min:[...l.min],max:[...l.max]},don:o.don||[0,0,0],...o},r.acik=!1,u(),!0}function S(e){if(!h)return;let{m:n,b:r,d:i}=h,a=t.vur(e,h.haric),o=a?a.normal.clone():X(0,0,1),c=a?.nokta||t.duzlem(e,X(0,0,1),X());if(!c||c.length()>2500){n.visible=!1,h.yer=null,t.boya();return}for(let e of[0,1,2])Math.abs(o.getComponent(e))<1e-4&&o.setComponent(e,0);o.normalize();let l=s(),u=i.islem===`delik`,d=gv[i.tur],f=u&&a&&!d?.ters,p=u&&a&&d?.ters?o.clone().negate():o,m=new pt().setFromUnitVectors(X(0,0,1),p),g=[0,1,2].map(e=>Math.abs(o.getComponent(e))>.999?e:-1).find(e=>e>=0);if(l&&(g!==void 0||!a))for(let e of[0,1,2])e!==(g??2)&&c.setComponent(e,Math.round(c.getComponent(e)/l)*l);let _=X((r.min[0]+r.max[0])/2,(r.min[1]+r.max[1])/2,f?r.max[2]-.01:r.min[2]+(u&&a?.01:0)),v=c.clone().sub(_.applyQuaternion(m));n.matrix.compose(v,m,X(1,1,1)),n.matrixWorldNeedsUpdate=!0,n.visible=!0,h.yer={k:v,q:m,v:a},t.boya()}function C(n){let i=h;if(!i)return;if(h=null,t.ust.remove(i.m),i.m.material.dispose(),r.acik=!0,t.boya(),!n||!i.yer){u();return}let a=wx(i.yer.q.clone().multiply(new pt(...Cx(i.don))).toArray()).map(i7),o=i.yer.k.toArray().map(i7);i.mevcut?e.degistir(()=>{let t=e.bul(i.d.id);t.kon=o,t.don=a}):(e.degistir(()=>{e.belge.dugum.push({...i.d,kon:o,don:a}),e.secili=new Set([i.d.id])}),T(i.d.tur)),u(),c([i.d.id])}function w(e,n,i,a){let s=e.clientX,c=e.clientY,l=e.currentTarget,u=!1,d=e.pointerType===`touch`,f=e=>{if(!u){let t=e.clientX-s,f=e.clientY-c;if(Math.hypot(t,f)<6||d&&Math.abs(f)>Math.abs(t))return;if(u=!0,l.surukledi=!0,a?.(),r.kip=`normal`,!x(o(n,i?{p:i}:{}),{})){p(e);return}document.body.classList.add(`surukluyor`)}let f=r7(`#tuval`).getBoundingClientRect();e.clientX>f.left&&e.clientX<f.right&&e.clientY>f.top&&e.clientY<f.bottom?S(e):h&&(h.m.visible=!1,h.yer=null,t.boya())},p=e=>{removeEventListener(`pointermove`,f),removeEventListener(`pointerup`,p),removeEventListener(`pointercancel`,m),document.body.classList.remove(`surukluyor`),u&&(C(e.type===`pointerup`),setTimeout(()=>{l.surukledi=!1},50))},m=()=>p({type:`iptal`});addEventListener(`pointermove`,f),addEventListener(`pointerup`,p),addEventListener(`pointercancel`,m)}function T(e){gv[e]&&(g=[e,...g.filter(t=>t!==e)].slice(0,6),d(`sonlar`,JSON.stringify(g)),m===f&&y())}return _.append(...[f,...hv].map(e=>new Option(e===f?e:`${e} (${Object.values(gv).filter(t=>t.grup===e).length})`,e))),_.onchange=()=>b(_.value),y(),{gez:S,birak:()=>C(!1),koyuyor:()=>!!h,tikla(e){return h?(S(e),C(!0),!0):!1},yuzeyeKoy:function(){if(h)return C(!1);let t=[...e.secili];if(t.length!==1)return i(`Yüzeye koymak için tek parça seç. Birden çoksa önce birleştir`,1);let n=e.bul(t[0]);if(n.kilit)return i(`Parça kilitli`,1);r.kip=`normal`,x(n,{mevcut:!0,haric:new Set(t),don:[0,0,0]})&&i(`Oturacağı yüzeye tıkla. Esc: vazgeç`)},kullanildi:T,ac:b,paletBasla:w}}({yuzeCiz:nO,S:$,G:bE,K:ET,T:eD,durum:lE,ekle:sD,yeniDugum:oD,adim:wE,delikOner:gE,eskizle:ED,bitti:()=>bO(),tercih:SE}),TO=function({yuzeCiz:e,S:t,G:n,K:r,T:i,durum:a,adim:o,bitti:s,yeniKimlik:c,adBul:l}){let u=null,d={yuvarla:2,pah:1,kabuk:2,cek:5},f=new Map,p=document.querySelector(`#alet`),m=new D;n.ust.add(m);function h(e){let n=t.son.get(e);if(!n?.m)return null;let r=u?.id===e&&u.taban?u.taban:n;if(!f.has(r.no)){if(f.size>12&&f.clear(),r.m.numTri()>15e4)return null;f.set(r.no,oy(my(r.m)))}return f.get(r.no)}let g=()=>{for(let e of[...m.children])e.geometry.dispose(),e.material.dispose(),m.remove(e)};function _(e,t,r=4){let i=new rS(new f9().setPositions(e.flat()),new p9({color:t,linewidth:r,depthTest:!1,transparent:!0}));i.material.resolution.set(n.rn.domElement.clientWidth,n.rn.domElement.clientHeight),i.renderOrder=12,m.add(i)}let v=(e,t)=>t.nokta.slice(1).flatMap((n,r)=>[e.P[t.nokta[r]],e.P[n]]),y=e=>e.halka.flatMap(e=>e.flatMap((t,n)=>[t,e[(n+1)%e.length]]));function b(e){if(g(),!u)return;let t=u.secim;for(let e of t)_(e.z?v(u.t,e.z):y(e.y),`#e4672b`,4);e&&_(e.z?v(e.t,e.z):y(e.y),_x,5),n.boya()}function x(e){let r=n.rn.domElement.getBoundingClientRect(),i=e.clientX-r.left,a=e.clientY-r.top,o=n.vur(e),s=u.id||o?.id||(t.secili.size===1?[...t.secili][0]:null);if(!s||t.bul(s)?.kilit)return null;let c=h(s);if(!c)return null;let l=null,d=new Map,f=e=>{let t=d.get(e);return t||(t=n.izdusum(X(...c.P[e])),d.set(e,t)),t};return c.zincir.forEach(e=>{for(let t=1;t<e.nokta.length;t++){let r=f(e.nokta[t-1]),o=f(e.nokta[t]),u=o[0]-r[0],d=o[1]-r[1],p=Math.max(0,Math.min(1,((i-r[0])*u+(a-r[1])*d)/(u*u+d*d||1))),m=Math.hypot(i-r[0]-u*p,a-r[1]-d*p);if(m>13)continue;let h=m+n.kam.position.distanceTo(X(...c.P[e.nokta[t-1]]).lerp(X(...c.P[e.nokta[t]]),p))*.25;(!l||h<l.puan)&&(l={puan:h,z:e,t:c,id:s,nokta:X(...c.P[e.nokta[t-1]]).lerp(X(...c.P[e.nokta[t]]),.5)})}}),l}function S(e){let r=n.vur(e);if(!r||u.id&&r.id!==u.id&&u.tip!==`cek`||t.bul(r.id)?.kilit)return null;let i=t.son.get(r.id);if(!i)return null;if(!f.has(i.no)){if(i.m.numTri()>15e4)return null;f.set(i.no,oy(my(i.m)))}let a=f.get(i.no),o=cy(a,r.nokta.toArray(),r.normal.toArray());return o&&o.ucgen.length?{y:o,t:a,id:r.id,nokta:r.nokta,normal:X(...o.n)}:null}function C(e,n,i){let a=t.son.get(e.id),o=[`x`,`y`,`z`].map(t=>e.ayna===t?-1:1),s=new fe().makeTranslation(...a.deger.kon).multiply(new fe().makeRotationFromQuaternion(new pt(...Cx(a.deger.don)))).multiply(new fe().makeScale(...o)),c=r.tek({...e,kon:[0,0,0],don:[0,0,0],ayna:void 0},t.belge.deg).yk,l={a:c.min,w:[0,1,2].map(e=>c.max[e]-c.min[e]||1)},u=n.clone().applyMatrix4(s.clone().invert()),d=i&&new O(...i).applyMatrix3(new j().setFromMatrix4(s).transpose()).normalize().toArray().map(e=>Math.round(e*1e6)/1e6);return{o:((e,t)=>t.map((t,n)=>Math.round((t-e.a[n])/e.w[n]*1e5)/1e5))(l,u.toArray()),n:d}}function w(e){u.id=e,u.d0=structuredClone(t.bul(e));let n=t.son.get(e);u.taban={m:n.m,no:n.no},u.t=h(e),(!t.secili.has(e)||t.secili.size>1)&&(t.secili=new Set([e]),t.ciz())}function T(){if(!u.id||u.tip===`bol`)return;let e=t.sayi(u.deger),n=u.tip===`cek`?{t:`cek`,m:u.deger,y:u.secim.map(e=>[e.yer.o,e.yer.n])}:u.tip===`kabuk`?{t:`kabuk`,et:u.deger,y:u.secim.map(e=>[e.yer.o,e.yer.n])}:{t:u.tip,r:u.deger,k:u.secim.map(e=>e.yer.o)};!u.secim.length&&u.tip!==`kabuk`||!Number.isFinite(e)?(t.koy(structuredClone(u.d0)),t.hafif([u.id]),u.is=null):u.is=function(e){try{return t.koy({...structuredClone(u.d0),isl:[...u.d0.isl||[],e]}),t.hafif([u.id]),u.hata=null,a(``),!0}catch(e){return u.hata=e.message,t.koy(structuredClone(u.d0)),t.hafif([u.id]),a(e.message,1),!1}}(n)?n:null,b(),E()}let E=()=>{let e=p.querySelector(`.say`);e&&(e.textContent=u.tip===`kabuk`?u.secim.length?`${u.secim.length} yüz açık`:`Kapalı boşluk`:u.secim.length?`${u.secim.length} ${u.tip===`cek`?`yüz`:`kenar`} seçili`:cS[u.tip]);let t=p.querySelector(`input`);t&&document.activeElement!==t&&u.deger!=null&&(t.value=aS(u.deger)),p.querySelectorAll(`.hizli button`).forEach(e=>e.classList.toggle(`acik`,+e.dataset.v===u.deger))};function ee(){if(u?.bos)return a(`Ölçü alanına bir sayı yaz`,1);k(!0)}function k(e){if(!u)return;u.temizle?.();let o=u,d=o.tip===`bol`&&e;u=null,g(),p.hidden=!0,i.acik=!0,n.boya(),d?(u=null,function(e){let n=t.bul(e.id),i=t.son.get(e.id)?.olcu.kutu;if(!n||!i)return a(`Bölünecek parça artık yok`,1);let o=0,s=[0,1,2].map(e=>(i.min[e]+i.max[e])/2);s[e.e]=i.min[e.e]+(i.max[e.e]-i.min[e.e])*e.o/100;let u=[0,0,0];u[e.e]=1;let d=C(n,X(...s),u),f=[0,1,2].find(e=>Math.abs(d.n[e])>.9999);if(f===void 0)return a(`Döndürülmüş parça bu yönde bölünemiyor. Önce başka bir parçayla birleştir ya da dönüşü 90°'nin katı yap`,1);let p=d.n[f]>0,m=t=>({t:`kes`,e:f,o:Math.round(d.o[f]*1e5)/1e3,...e.pim?{pim:e.pim}:{},...t?{ust:!0}:{}}),h={...structuredClone(n),isl:[...n.isl||[],m(!p)]},g=c({...structuredClone(n),isl:[...n.isl||[],m(p)]});try{let n=r.tek(h,t.belge.deg).m;if(r.tek(g,t.belge.deg),e.pim){let i=r.olcu(n).hacim,a=structuredClone(h);delete a.isl.at(-1).pim,o=Math.max(1,Math.min(2,Math.round((r.olcu(r.tek(a,t.belge.deg).m).hacim-i)/(Math.PI*(e.pim/2+.15)**2*8))))}}catch(e){return a(e.message,1)}g.ad=l(n.ad),g.kon[e.e]=d5(g.kon[e.e],6),t.degistir(()=>{t.koy(h),t.belge.dugum.push(g),t.secili=new Set([h.id,g.id]);for(let n=0;n<o;n++)t.belge.dugum.push(c({tur:`silindir`,ad:l(`Pim`),p:{d:e.pim,z:15,pah:.5},kon:[i.min[0]+8+n*(e.pim+6),i.min[1]-10,0],don:[0,0,0],renk:`#8d97a0`}))}),a(e.pim?`Bölündü. Pim yuvaları açıldı, `+(o>1?`iki pim`:`bir pim`)+` eklendi`:`İki parçaya bölündü`)}(o)):e&&o.is?t.isle(o.once):o.id?(t.don(o.once),e&&o.hata&&a(o.hata,1)):t.ciz(),s()}function te(){g();let e=t.son.get(u.id);if(!e)return k(!1);let{min:r,max:i}=e.olcu.kutu,a=u.e,o=r[a]+(i[a]-r[a])*u.o/100,s=(a+1)%3,c=(a+2)%3,l=[[r[s]-5,r[c]-5],[i[s]+5,r[c]-5],[i[s]+5,i[c]+5],[r[s]-5,i[c]+5]].map(([e,t])=>{let n=[0,0,0];return n[a]=o,n[s]=e,n[c]=t,n});_(l.flatMap((e,t)=>[e,l[(t+1)%4]]),_x,3);let d=new Ct().setFromPoints([l[0],l[1],l[2],l[0],l[2],l[3]].map(e=>X(...e))),f=new we(d,new Et({color:_x,transparent:!0,opacity:.22,side:2,depthWrite:!1}));f.renderOrder=11,m.add(f),n.boya()}let A=null,M=()=>{A&&(n.ust.remove(A),n.birak(A),A=null,n.boya())};return{baslat:function(n,r){if(u?.tip===n&&r==null)return k(!1);if(u&&k(!!u.is),i.kip=`normal`,n===`bol`&&t.secili.size!==1)return a(`Bölmek için tek parça seç`,1);u={tip:n,secim:[],once:t.anlik(),deger:r>0?r:d[n],id:null,is:null},i.acik=!1,function(){p.hidden=!1,p.replaceChildren();let t=(e,t,...n)=>{let r=Object.assign(document.createElement(e),t);return r.append(...n),r};if(p.append(t(`div`,{className:`kbas`},t(`h2`,{textContent:sS[u.tip]}))),u.tip===`yuzciz`)p.append(t(`p`,{className:`say`,textContent:`Çizeceğin yüze tıkla.`}),t(`button`,{className:`ana`,textContent:`Tablaya çiz`,onclick:()=>{k(!1),e(null)}}),t(`button`,{textContent:`Vazgeç`,onclick:()=>k(!1)}));else{if(u.tip===`bol`){let e=t(`div`,{className:`grup`},...`XYZ`.split(``).map((n,r)=>t(`button`,{textContent:n,className:r===0?`acik`:``,onclick:t=>{u.e=r,[...e.children].forEach(e=>e.classList.toggle(`acik`,e===t.target)),te()}})));p.append(t(`p`,{className:`say`,textContent:`Kesme yönünü ve yerini seç.`}),e,t(`label`,{},`Yer`,t(`input`,{type:`range`,min:2,max:98,value:50,oninput:e=>{u.o=+e.target.value,te()}})),t(`label`,{className:`alan`},t(`span`,{textContent:`Geçme pimi`}),t(`select`,{onchange:e=>{u.pim=+e.target.value}},...[[0,`Yok`],[3,`3 mm`],[4,`4 mm`],[5,`5 mm`],[6,`6 mm`]].map(([e,t])=>new Option(t,e)))))}else{let e=t(`input`,{value:aS(u.deger),inputMode:`decimal`,ariaLabel:sS[u.tip]+` ölçüsü`});e.oninput=()=>{let t=e.value.trim().replace(`,`,`.`);t&&Number.isFinite(+t)?(u.bos=!1,u.deger=+t,u.tip!==`cek`&&(d[u.tip]=u.deger),T()):u.bos=!0},e.onkeydown=t=>{t.stopPropagation(),t.key===`Enter`&&ee(),t.key===`Escape`&&k(!1),(t.key===`ArrowUp`||t.key===`ArrowDown`)&&(t.preventDefault(),u.bos=!1,u.deger=iS(u.deger+(t.key===`ArrowUp`?1:-1)*(t.shiftKey?5:.5)),u.tip!==`cek`&&(u.deger=Math.max(.1,u.deger)),e.value=aS(u.deger),T())};let n=t(`span`,{className:`birim`},e);n.dataset.b=`mm`,p.append(t(`p`,{className:`say`}),t(`label`,{className:`alan`},t(`span`,{textContent:{yuvarla:`Yarıçap`,pah:`Pah`,cek:`Uzaklık`,kabuk:`Et kalınlığı`}[u.tip]}),n)),oS[u.tip]&&p.append(t(`div`,{className:`hizli`},...oS[u.tip].map(n=>{let r=t(`button`,{textContent:aS(n),title:`${aS(n)} mm`,onclick:()=>{u.bos=!1,u.deger=d[u.tip]=n,e.value=aS(n),T(),E()}});return r.dataset.v=n,r}))),E()}p.append(t(`button`,{className:`ana`,textContent:u.tip===`bol`?`Böl`:`Uygula`,onclick:ee}),t(`button`,{textContent:`Vazgeç`,onclick:()=>k(!1)}))}}(),n===`bol`?(w([...t.secili][0]),u.e=0,u.o=50,u.pim=0,te()):n===`kabuk`&&t.secili.size===1&&(w([...t.secili][0]),T()),a(n===`bol`?`Kesme yönünü ve yerini seç`:cS[n]),s()},kapat:k,gez:function(e){if(!u||u.tip===`bol`||u.surer)return;let t=u.tip===`yuvarla`||u.tip===`pah`?x(e):S(e);n.rn.domElement.style.cursor=t?`pointer`:`crosshair`,b(t)},bas:function(r){if(!u||u.tip===`bol`)return!1;if(u.tip===`yuzciz`){let t=S(r);return k(!1),e(t),!0}let i=u.tip===`yuvarla`||u.tip===`pah`,s=i?x(r):S(r);if(!s)return!1;if(u.tip===`cek`)return function(e,r){if(u.is){let n=u.once;t.isle(n),u.once=t.anlik(),u.secim=[],u.is=null,u.id=null;let i=S(e);if(!i)return!0;r=i}u.id=null,w(r.id),r.yer=C(u.d0,r.nokta,r.y.n),u.secim=[r],u.deger=0;let i=X(...r.y.n),s=n.eksendeki(e,r.nokta,i)||0,c=e.pointerId;u.surer=!0,b();let l=0,f=e,m=u,h=e=>{e.pointerId===c&&(f=e,l||=requestAnimationFrame(()=>{if(l=0,u!==m||!m.surer)return;let e=n.eksendeki(f,r.nokta,i);if(e==null)return;let t=o()||.1,c=iS(Math.round((e-s)/t)*t);c!==u.deger&&(u.deger=c,T(),a(`${c>0?`Uzat`:`Kısalt`} ${aS(Math.abs(c))} mm`))}))},g=()=>{cancelAnimationFrame(l),removeEventListener(`pointermove`,h),removeEventListener(`pointerup`,v),removeEventListener(`pointercancel`,_),m.surer=!1,m.temizle=null},_=e=>{e.pointerId===c&&(g(),u===m&&k(!1))},v=e=>{if(e.pointerId!==c||(g(),u!==m))return;u.deger||(u.deger=d.cek,T());let t=p.querySelector(`input`);t.value=aS(u.deger),t.focus(),t.select()};return u.temizle=g,addEventListener(`pointermove`,h),addEventListener(`pointerup`,v),addEventListener(`pointercancel`,_),!0}(r,s);u.id||w(s.id);let c=u.d0;if(i){let e=u.secim.findIndex(e=>e.z===s.z);e>=0?u.secim.splice(e,1):(s.yer=C(c,s.nokta),u.secim.push(s))}else{let e=u.secim.findIndex(e=>e.y.n.every((e,t)=>Math.abs(e-s.y.n[t])<.001)&&Math.abs(X(...e.y.halka[0][0]).sub(X(...s.y.halka[0][0])).dot(X(...s.y.n)))<2*Math.abs(t.sayi(u.deger))+.1);e>=0?u.secim.splice(e,1):(s.yer=C(c,s.nokta,s.y.n),u.secim.push(s))}return T(),!0},cakisma:function(){M();let e=t.belge.dugum.filter(e=>!e.gizli&&e.islem!==`delik`&&t.son.get(e.id)?.m&&(t.secili.size<2||t.secili.has(e.id))),i=[];if(e.length<2)return a(`Çakışma için en az iki katı parça gerekir`,1);A=new D;for(let n=0;n<e.length;n++)for(let a=n+1;a<e.length;a++){let o=t.son.get(e[n].id),s=t.son.get(e[a].id),c=o.olcu.kutu,l=s.olcu.kutu;if([0,1,2].some(e=>c.min[e]>=l.max[e]||c.max[e]<=l.min[e]))continue;let u=o.m.intersect(s.m),d=u.isEmpty()?0:u.volume();if(d>.01){i.push(`${e[n].ad} ve ${e[a].ad}: ${aS(Math.round(d*100)/100)} mm³`);let{v:t,u:o}=r.ag(u),s=new Ct;s.setAttribute(`position`,new gt(t,3)),s.setIndex(new gt(o,1));let c=new we(s,new Et({color:`#e01e1e`,depthTest:!1,transparent:!0,opacity:.75}));c.renderOrder=10,A.add(c)}u.delete()}if(n.ust.add(A),n.boya(),!i.length)return M(),a(`Çakışan parça yok`);a(`${i.length} çakışma, kırmızıyla işaretli. ${i.slice(0,2).join(` · `)}`,1)},cakSil:M,aktif:()=>u?.tip}}({yuzeCiz:nO,S:$,G:bE,K:ET,T:eD,durum:lE,adim:wE,bitti:()=>bO(),yeniKimlik:oE,adBul:sE}),EO=function({durum:e,degisti:t,cikmadan:n,silindi:r,girildi:i=()=>{}}){let a={acik:!1,kullanici:null},o=``,s,c=o9(`#hesapAc`),l=o9(`#hesapP`),u=o9(`#hesapIc`),d=o9(`#hesapMenu`);async function f(e,t,n,r){let i=await fetch(`./api/${t}`,{method:e,credentials:`same-origin`,headers:{Accept:`application/json`,"X-XSRF-TOKEN":(e=>decodeURIComponent(document.cookie.split(`; `).find(t=>t.startsWith(e+`=`))?.slice(11)||``))(`XSRF-TOKEN`),...n?{"Content-Type":`application/json`}:{}},body:n&&JSON.stringify(n)});if(i.status===419&&!r){let r=a.kullanici;return await m(),r&&!a.kullanici?(p(),{durum:401,veri:{message:`Oturumun kapandı`}}):f(e,t,n,!0)}i.status===401&&a.kullanici&&(a.kullanici=null,await m().catch(()=>{}),p());let o=null;try{o=await i.json()}catch{}return{durum:i.status,veri:o}}let p=()=>{g(`Oturumun kapandı. Yeniden girince kaldığın yerden devam edersin.`),t(null)};async function m(){let e=await fetch(`./api/oturum`,{credentials:`same-origin`,headers:{Accept:`application/json`}});if(!e.ok||!e.headers.get(`content-type`)?.includes(`json`))throw Error(`Sunucuya ulaşılamadı`);return a=await e.json()}let h=()=>a.acik&&!a.kullanici;function g(e=``){let t=h();l.classList.toggle(`kapi`,t),t&&function(e){o9(`#hesapAd`).textContent=`Örs CAD`,u.replaceChildren(s9(`h2`,{textContent:`3B yazıcın için parça tasarla`}),s9(`p`,{textContent:`Tarayıcıda çalışır, kurulum gerekmez. Tasarımların hesabında saklanır, başka bilgisayardan da açılır.`}),...e?[s9(`p`,{className:`knot`,role:`status`,textContent:e})]:[],s9(`div`,{className:`ksec`},s9(`button`,{className:`ana`,textContent:`Hesap aç`,onclick:()=>y(`kayit`)}),s9(`button`,{textContent:`Giriş yap`,onclick:()=>y(`giris`)})),function(){let e=s9(`div`,{className:`hnot`});return e.innerHTML=`<p>Hesapsız kullanmak istersen programı <a href="https://github.com/fatihkutuk/ors-cad#çalıştırma" target="_blank" rel="noopener">GitHub'dan indirip</a> kendi bilgisayarında çalıştırabilirsin.</p><p><a href="./kvkk" target="_blank">KVKK aydınlatma metni</a> · <a href="./gizlilik" target="_blank">Gizlilik</a></p>`,e}()),l.open||l.showModal()}(e),c.hidden=!a.acik||t,d.hidden=!0,c.innerHTML=``,a.kullanici&&(c.className=`yuz`,c.textContent=[...a.kullanici.ad][0].toLocaleUpperCase(`tr`),c.title=a.kullanici.eposta,c.setAttribute(`aria-label`,`Hesabım: `+a.kullanici.ad))}function _(n){a.kullanici=n,a.nonce=null,l.close(),g(),e(`Merhaba ${n.ad}. Tasarımların artık hesabına da kaydedilir`),t(n),i()}async function v(e,t){if(!a.istemci)return e.remove();try{await(s??=new Promise((e,t)=>{let n=s9(`script`,{src:`https://accounts.google.com/gsi/client`,async:!0,onload:e,onerror:()=>{s=null,n.remove(),t()}});document.head.append(n)}))}catch{e.textContent=`Google düğmesi yüklenemedi`;return}if(!e.isConnected)return;let n=window.google.accounts.id;n.initialize({client_id:a.istemci,nonce:a.nonce,ux_mode:`popup`,callback:async n=>{try{let r=await f(`POST`,`google`,{belge:n.credential});if(r.durum===200)return _(r.veri.kullanici);t(r.veri?.message||`Google ile girilemedi`),await m(),e.isConnected&&v(e,t)}catch{t(`Sunucuya ulaşılamadı`)}}}),e.replaceChildren(),n.renderButton(e,{theme:document.documentElement.dataset.tema===`koyu`?`filled_black`:`outline`,size:`large`,text:`continue_with`,shape:`rectangular`,width:Math.min(340,u.clientWidth-40),locale:`tr`})}l.addEventListener(`cancel`,e=>{h()&&e.preventDefault()}),l.addEventListener(`close`,()=>{h()&&l.showModal()});function y(e,t=``){let n=c9[e],r=s9(`p`,{className:`hhata`}),i=e=>{r.textContent=e};if(r.setAttribute(`role`,`alert`),o9(`#hesapAd`).textContent=n.ad,u.replaceChildren(),e===`giris`||e===`kayit`){if(a.istemci){let e=s9(`div`,{className:`ggl`,textContent:`Yükleniyor`});u.append(e),v(e,i)}a.istemci&&a.eposta&&u.append(s9(`div`,{className:`ya`,textContent:`ya da`}))}if(a.eposta){n.not&&u.append(s9(`p`,{textContent:n.not}));let a={},s=s9(`button`,{className:`ana`,textContent:n.dugme,type:`submit`}),c=s9(`form`,{onsubmit:async t=>{t.preventDefault(),i(``),s.disabled=!0;try{let t={gizli:o};for(let[e,n]of Object.entries(a))t[e===`yeni`?`sifre`:e]=n.value;o||delete t.gizli;let r=await f(`POST`,n.yol,t);if(r.durum!==200)return i(r.durum===429&&!r.veri?.message?.startsWith(`Çok`)?`Çok fazla deneme yapıldı, bir dakika sonra yeniden dene`:r.veri?.message||`Olmadı, yeniden dene`);if(r.veri.kullanici)return o=``,_(r.veri.kullanici);u.replaceChildren(s9(`p`,{textContent:e===`kayit`?`${t.eposta} adresine bir bağlantı gönderdik. Hesabını açmak için ona bas. Birkaç dakikada gelmezse istenmeyen klasörüne bak.`:`Bu adresle bir hesap varsa ${t.eposta} kutusuna şifre yenileme bağlantısı gelir. İstenmeyen klasörüne de bak.`}),s9(`div`,{className:`hlink`},b(`Girişe dön`,`giris`,t.eposta)))}catch{i(`Sunucuya ulaşılamadı, bağlantını denetle`)}finally{s.disabled=!1}}});for(let e of n.alan){let[n,r,i]=l9[e],o=a[e]=s9(`input`,{type:r,autocomplete:i,required:!0,maxLength:e===`yeni`?72:e===`ad`?80:190,value:e===`eposta`?t:``});e===`yeni`&&(o.minLength=10),c.append(s9(`label`,{},n,o))}c.append(r,s),u.append(c);let l=s9(`div`,{className:`hlink`});e===`giris`?l.append(b(`Hesap aç`,`kayit`),b(`Şifremi unuttum`,`unuttum`)):l.append(b(`Girişe dön`,`giris`)),u.append(l)}else u.append(r);if(e===`giris`||e===`kayit`){let e=s9(`p`,{className:`hnot`});e.innerHTML=`<span>Tasarımların hesabına kaydedilir ve yalnız sana görünür.</span><span><a href="./kvkk" target="_blank">KVKK aydınlatma metni</a> · <a href="./gizlilik" target="_blank">Gizlilik</a></span>`,u.append(e)}l.open||l.showModal(),u.querySelector(`input`)?.focus()}let b=(e,t,n)=>s9(`button`,{type:`button`,className:`kucuk`,textContent:e,onclick:()=>{t!==`sifre`&&t!==`dogrula`&&(o=``),y(t,n??u.querySelector(`input[type=email]`)?.value??``)}});function x(){o9(`#hesapAd`).textContent=`Hesabını sil`;let e=s9(`p`,{className:`hhata`}),n=s9(`input`,{type:`text`,autocomplete:`off`}),i=s9(`button`,{className:`tehlike`,textContent:`Hesabımı sil`,type:`submit`,disabled:!0});n.oninput=()=>{i.disabled=n.value.trim()!==`hesabımı sil`},u.replaceChildren(s9(`p`,{textContent:`Hesap bilgilerin ve buluttaki bütün tasarımların kalıcı olarak silinir, geri alınamaz. Bu bilgisayarda kayıtlı tasarımlar kalır.`}),s9(`form`,{onsubmit:async n=>{n.preventDefault(),i.disabled=!0;let o=a.kullanici.id;try{let n=await f(`DELETE`,`hesap`,{onay:`hesabımı sil`});if(n.durum!==200){e.textContent=n.veri?.message||`Silinemedi`;return}await r(o),await m(),l.close(),g(`Hesabın silindi.`),t(null)}catch{e.textContent=`Sunucuya ulaşılamadı`}finally{i.disabled=!1}}},s9(`label`,{},`Onaylamak için "hesabımı sil" yaz`,n),e,i)),l.open||l.showModal(),n.focus()}return c.onclick=()=>{d.hidden?function(){let r=(e,t,n)=>{let r=s9(`button`,{onclick:()=>{d.hidden=!0,n()}});return r.innerHTML=vv(e,17),r.append(t),r};d.replaceChildren(s9(`div`,{className:`hkim`},s9(`b`,{textContent:a.kullanici.ad}),s9(`small`,{textContent:a.kullanici.eposta})),r(`klasor`,`Tasarımlarım`,()=>o9(`#tasarimlar`).click()),r(`indir`,`Verilerimi indir`,()=>{location.href=`./api/verilerim`}),r(`disa`,`Çıkış yap`,async()=>{try{await n(),await f(`POST`,`cikis`),await m(),g(`Çıkış yapıldı.`),t(null)}catch(t){e(`Çıkış yapılamadı: ${t.message}`,1)}}),r(`sil`,`Hesabımı sil`,x)),d.hidden=!1}():d.hidden=!0},addEventListener(`pointerdown`,e=>{!d.hidden&&!e.target.closest(`#hesapMenu,#hesapAc`)&&(d.hidden=!0)}),{api:f,kim:()=>a.kullanici?.id??null,async baslat(){if(!/^https?:$/.test(location.protocol))return!1;let e=location.hash.match(/^#(dogrula|sifre)=([A-Za-z0-9]{64})$/);e&&history.replaceState(null,``,location.pathname+location.search);try{await m()}catch{return!1}return g(),a.acik?(a.kullanici&&t(a.kullanici),e?(o=e[2],y(e[1]),!0):h()):!1}}}({durum:lE,async cikmadan(){await tk.simdi();try{await ek.hemen()}catch{throw Error(`son değişiklik hesabına kaydedilemedi, bağlantını denetle`)}ek.dur()},silindi:e=>ek.unut(e),girildi:()=>yk.ilk(),degisti(e){e?ek.gecikenler().catch(()=>{}):ek.dur(),tk.tazele()}}),ek=function({depo:e,api:t,hesap:n,haber:r=()=>{},tasindi:i=()=>{},bekle:a=4e3}){let o=Promise.resolve(),s=new Map,c=new Map,l=new Map,u=e=>{let t=o.then(e);return o=t.catch(()=>{}),t},d=e=>Error(e.veri?.message||`Sunucu yanıtı ${e.durum}`),f=e=>e&&e.hesap===n();async function p(e){let r=await t(`GET`,`tasarimlar/${e}`);if(r.durum!==200)throw d(r);let i=r.veri;return[{id:e,ad:i.ad,zaman:i.zaman,belge:i.icerik.belge,ag:i.icerik.ag||{},resim:i.resim},{id:e,hesap:n(),surum:i.surum,zaman:i.zaman}]}async function m(t){let n=await e.oku(t),[r,i]=await p(t);if(!await e.yazEger(r,n?.zaman))throw Error(`Tasarım bu sırada değişti, yeniden aç`);await e.bagYaz(i)}async function h(a,o,c=0){let l=n(),u=await e.oku(a);if(!l||!u)return`yok`;let f=await e.bag(a);if(f&&f.hesap!==l)return`baska`;if(f?.surum===-1){if(!o)return`silinmis`;f=null}if(f&&f.zaman===u.zaman)return`ayni`;let m=f?.surum||0;await e.bagYaz({id:a,hesap:l,surum:m,zaman:f?.zaman||0,giden:u.zaman});let g=await t(`PUT`,`tasarimlar/${a}`,{ad:u.ad||`Adsız tasarım`,zaman:u.zaman,surum:m,resim:u.resim||null,icerik:{belge:u.belge,ag:u.ag||{}}});if(g.durum===200)return await e.bagYaz({id:a,hesap:l,surum:g.veri.surum,zaman:u.zaman}),s.set(a,{kimlik:a,ad:u.ad,zaman:u.zaman,surum:g.veri.surum,resim:u.resim}),`gitti`;if(g.durum!==409||c>2)throw d(g);if(!g.veri.surum)return await e.bagYaz({id:a,hesap:l,surum:-1,zaman:0}),s.delete(a),r(`silinmis`,u.ad,a),`silinmis`;let[_,v]=await p(a);if(f?.giden&&v.zaman===f.giden&&v.surum===m+1)return await e.bagYaz(v),h(a,o,c+1);let y=x7(),b=await e.ayir(y,` (bu bilgisayar)`,_,v);return b?(i(a,y,b.ad,b.zaman),r(`cakisma`,u.ad,a),h(y,!1,c+1)):`yok`}let g=(e,t)=>u(()=>h(e,t));return{gonder:g,sonra(t){n()&&(clearTimeout(c.get(t)),c.set(t,setTimeout(()=>{c.delete(t),g(t).then(async n=>{(n===`gitti`||n===`ayni`)&&r(`gitti`,``,t,(await e.bag(t))?.zaman)}).catch(e=>r(`hata`,e.message,t))},a)))},async gecikenler(){let t=n();if(t){for(let r of await e.baglar())if(r.hesap===t&&r.surum!==-1&&n()===t){let t=await e.oku(r.id);t&&t.zaman!==r.zaman&&await g(r.id).catch(()=>{})}}},async hemen(){for(let[e,t]of[...c])clearTimeout(t),c.delete(e),await g(e)},async liste(){if(!n())return s=new Map,[];let e=await t(`GET`,`tasarimlar`);if(e.durum!==200)throw d(e);return s=new Map(e.veri.tasarimlar.map(e=>[e.kimlik,e])),e.veri.tasarimlar},acmadan:t=>u(async()=>{if(!n())return;let r=s.get(t),i=await e.oku(t),a=await e.bag(t);if(r){if(!i)return m(t);f(a)&&r.surum>a.surum&&i.zaman===a.zaman&&await m(t)}}),sil:r=>(clearTimeout(c.get(r)),c.delete(r),u(async()=>{let i=await e.bag(r);if(n()&&i?.surum!==-1&&(f(i)||!i&&s.has(r))){let e=await t(`DELETE`,`tasarimlar/${r}`,{surum:l.get(r)??i?.surum??s.get(r).surum});if(e.durum===409)throw l.set(r,e.veri.surum),Error(`bu tasarım başka bir cihazda değişmiş. Yine de silmek istiyorsan yeniden sil`);if(e.durum!==200)throw d(e);s.delete(r),l.delete(r)}i&&await e.bagSil(r),await e.sil(r)})),async unut(t){for(let n of await e.baglar())n.hesap===t&&await e.bagSil(n.id);s=new Map},dur(){for(let e of c.values())clearTimeout(e);c.clear(),s=new Map}}}({depo:o7,api:EO.api,hesap:EO.kim,tasindi:(...e)=>tk.tasindi(...e),haber(e,t,n,r){e===`gitti`?tk.bulutKayit(n,r,`Hesabına kaydedildi`):e===`silinmis`?lE(`${t} hesabından silinmiş. Bu bilgisayardaki hali duruyor, istersen Tasarımlarım'dan yeniden ekle`,1):e===`cakisma`?lE(`${t} başka bir cihazda da değişmiş. İki hali de duruyor: buradaki "(bu bilgisayar)" adıyla ayrıldı`,1):e===`hata`&&(tk.bulutKayit(n,null,`Yalnız burada kayıtlı`),lE(`Hesabına kaydedilemedi: ${t}. Bu bilgisayarda kayıtlı`,1))}});addEventListener(`online`,()=>{ek.gecikenler().catch(()=>{})});var tk=function({geciciKapat:e,denetle:t,S:n,G:r,durum:i,yukle:a,tercih:o,bulut:s,girisli:c}){let l=i9(`#galeri`),u={id:null,taban:null},d,f=`benim`,p=!1,m=!0,h=0,g=0,_=Promise.resolve(!0),v=!1,y=e=>{i9(`#kayit`).textContent=e};function b(){let e=document.createElement(`canvas`),t=r.rn.domElement;e.width=320,e.height=220;let n=Math.max(320/t.width,220/t.height),i=320/n,a=220/n;return r.rn.render(r.sahne,r.kam),e.getContext(`2d`).drawImage(t,(t.width-i)/2,(t.height-a)/2,i,a,0,0,320,220),e.toDataURL(`image/webp`,.8)}let x=()=>h!==g,S=e=>{n.belge.ad=e,i9(`#belgeAd`).value=e};addEventListener(`depo-bekliyor`,()=>i(`Örs eski haliyle başka bir sekmede açık. O sekmeyi kapatınca burada açılır`,1));function C(){if(clearTimeout(d),n.onizleme||!x())return _;let e=u,t=h;if(!m)return Promise.resolve(!1);let r;try{r={ad:n.belge.ad,belge:JSON.parse(n.anlik()),ag:n.kullanilanAg(n.belge.dugum),resim:b()}}catch(e){return i(`Kaydedilemedi: ${e.message}`,1),Promise.resolve(!1)}return _=_.then(async()=>{try{return(r.belge.dugum.length||await f7(e.id))&&(r.id=e.id,r.zaman=Math.max(Date.now(),(e.taban||0)+1),await y7(r,e.taban,c())||(r.id=e.id=x7(),r.ad=r.belge.ad=`${r.ad.slice(0,68)} (bu sekme)`,e===u&&S(r.ad),await y7(r,null,c()),i(`Bu tasarım başka bir sekmede de değişmiş. Buradaki hali "(bu sekme)" adıyla ayrıldı`,1)),e.taban=r.zaman,s.sonra(e.id)),e===u&&(g=Math.max(g,t),o(`son`,e.id),x()||y(`Kaydedildi`)),!0}catch(e){return y(`Kaydedilemedi`),i(`Otomatik kayıt olmadı: ${e.message}. Dışa aktar, Örs dosyası ile sakla`,1),!1}})}function w(){p&&!n.onizleme&&(h++,v=!1,y(m?`Kaydediliyor`:`Kaydedilmiyor`),clearTimeout(d),d=setTimeout(C,700))}async function T(){return e(),!x()||!n.belge.dugum.length||await C()&&!x()||v?!0:(v=!0,i(`Bu tasarım kaydedilemedi. Önce "Dışa aktar › Örs dosyası" ile indir. Yine de geçmek için bir daha tıkla`,1),l.close(),!1)}let E=(e,t,n=null)=>{p=!1;try{a(e),u={id:t,taban:n},h=g=0}finally{p=!0}};async function D(e){if(!await T())return;try{await s.acmadan(e)}catch(t){if(!await f7(e))return i(`Buluttan açılamadı: ${t.message}`,1)}let t=await f7(e);if(!t)return i(`Tasarım bulunamadı`,1);try{E({...t.belge,ag:t.ag},e,t.zaman)}catch(e){return i(`Açılamadı: ${e.message}`,1)}o(`son`,e),y(`Kaydedildi`),l.close()}async function O(e){e&&t(e),await T()&&(E(e||{dugum:[]},x7()),e?w():y(``),l.close())}let ee=e=>{let t=(Date.now()-e)/6e4;return t<1?`az önce`:t<60?`${Math.floor(t)} dk önce`:t<1440?`${Math.floor(t/60)} saat önce`:new Date(e).toLocaleDateString(`tr`)};async function k(){l.querySelectorAll(`[data-t]`).forEach(e=>e.classList.toggle(`acik`,e.dataset.t===f));let e=i9(`#galeriIc`);if(e.replaceChildren(),f===`hazir`){e.append(...r9.map((e,t)=>{let n=a9(`button`,{className:`tkart`,onclick:()=>O({ad:e.ad,dugum:e.kur()}).catch(e=>i(e.message,1))},a9(`i`,{className:`resim`}),a9(`b`,{textContent:e.ad}),a9(`small`,{textContent:e.not}));return n.firstChild.style.cssText=`background-image:url(./sablon.webp);background-size:${r9.length*100}% 100%;background-position:${t/(r9.length-1)*100}% 0`,n}));return}let t=m?await d7():[],n=[],r=new Map,a=``;if(m&&c()){try{n=await s.liste()}catch(e){a=e.message}r=new Map((await g7()).map(e=>[e.id,e]));let i=new Set(t.map(e=>e.id));if(t=[...t,...n.filter(e=>!i.has(e.kimlik)).map(e=>({id:e.kimlik,ad:e.ad,zaman:e.zaman,resim:e.resim,uzakta:!0}))].sort((e,t)=>t.zaman-e.zaman),f!==`benim`)return;e.replaceChildren()}let o=c()?t.filter(e=>!e.uzakta&&(!r.has(e.id)||r.get(e.id).hesap===c()&&r.get(e.id).surum===-1)):[];if(a?e.append(a9(`p`,{className:`gnot`,textContent:`Buluta ulaşılamadı, yalnız bu bilgisayardaki tasarımlar görünüyor.`})):o.length&&e.append(a9(`p`,{className:`gnot`},`${o.length} tasarım yalnız bu bilgisayarda. `,a9(`button`,{className:`kucuk`,textContent:`Hepsini hesabıma ekle`,onclick:async e=>{e.target.disabled=!0;let t=0;try{for(let e of o)await s.gonder(e.id,!0)===`gitti`&&t++;i(`${t} tasarım hesabına eklendi`)}catch(e){i(`Eklenemedi: ${e.message}`,1)}k()}}))),!t.length){e.append(a9(`p`,{className:`bosluk`,textContent:m?`Kayıtlı tasarım yok. Hazır projelerden biriyle başlayabilirsin.`:`Bu tarayıcı kayda izin vermiyor. Tasarımını Örs dosyası olarak indir.`}));return}let p=e=>{let t=r.get(e.id);return!t||t.surum===-1?` · yalnız burada`:t.hesap===c()?t.zaman===e.zaman?` · hesabında`:` · gönderilecek`:` · başka hesapta`};e.append(...t.map(e=>{let t=!1,n=a9(`button`,{className:`ikon`,title:`Sil`,innerHTML:vv(`sil`,16),onclick:async()=>{if(!t)t=!0,n.textContent=`Silinsin mi?`,n.classList.add(`onay`),setTimeout(()=>{n.isConnected&&(t=!1,n.innerHTML=vv(`sil`,16),n.classList.remove(`onay`))},3500);else{clearTimeout(d),await _;try{await s.sil(e.id)}catch(e){return i(`Silinemedi: ${e.message}`,1),k()}e.id===u.id&&(E({dugum:[]},x7()),y(``)),k()}}}),r=a9(`button`,{className:`ikon`,title:`Kopyasını oluştur`,innerHTML:vv(`kopya`,16),onclick:async()=>{if(e.uzakta)try{await s.acmadan(e.id),e=await f7(e.id)}catch(e){return i(`Kopyalanamadı: ${e.message}`,1)}let t=x7(),n=`${e.ad.slice(0,74)} kopya`;await y7({id:t,ad:n,belge:{...e.belge,ad:n},ag:e.ag,resim:e.resim,zaman:Date.now()},null,c()),s.sonra(t),k()}});return a9(`div`,{className:`tkart`+(e.id===u.id?` su`:``)},a9(`button`,{className:`resimB`,ariaLabel:e.ad+` aç`,onclick:()=>D(e.id)},a9(`img`,{src:e.resim||`./ors.svg`,alt:``})),a9(`b`,{textContent:e.ad}),a9(`small`,{textContent:ee(e.zaman)+(!c()||a?``:e.uzakta?` · bulutta`:p(e))}),a9(`span`,{className:`tis`},r,n))}))}return l.querySelectorAll(`[data-t]`).forEach(e=>{e.onclick=()=>{f=e.dataset.t,k()}}),i9(`#yeniTas`).onclick=()=>O(),addEventListener(`pagehide`,C),document.addEventListener(`visibilitychange`,()=>{document.hidden&&C()}),{tasindi(e,t,n,r){u.id===e&&(u.id=t,u.taban=r,o(`son`,t),S(n))},tazele(){l.open&&k()},simdi:()=>x()?C():_,bulutKayit(e,t,n){u.id!==e||x()||t!=null&&t!==u.taban||y(n)},sakla:w,yeni:O,async ac(t){e(),f=t,await C(),await k(),l.open||l.showModal()},async baslat(){u={id:x7(),taban:null};let e=[];try{e=await d7()}catch{m=!1}let t=e.find(e=>e.id===o(`son`)),n=!1;if(t)try{a({...t.belge,ag:t.ag}),u={id:t.id,taban:t.zaman},n=!0,y(`Kaydedildi`)}catch(e){console.error(e)}if(!n){let e;try{e=JSON.parse(localStorage.getItem(`ors-belge`))}catch{e=null}try{a(e?.dugum?.length?e:{dugum:[]}),e?.dugum?.length&&(p=!0,w(),await C()&&!x()&&localStorage.removeItem(`ors-belge`))}catch{a({dugum:[]})}}p=!0}}}({geciciKapat:hk,denetle:mk,S:$,K:ET,G:bE,durum:lE,yukle:gk,kutuHepsi:tD,tercih:SE,bulut:ek,girisli:EO.kim});$.dinle(e=>{bO(),CO.ciz(e),e||tk.sakla(),bE.ayar.kesit&&wD()});var nk=Q(`#tuval`),rk=Q(`#secKutu`),ik=null,ak=null;nk.addEventListener(`pointerdown`,e=>{if(nk.focus({preventScroll:!0}),ok(),e.button===2){ik=[e.clientX,e.clientY];return}if(e.button||$.onizleme)return;if(wO.tikla(e)){bE.orb.enabled=!1;return}if(TO.aktif()){TO.bas(e)&&(bE.orb.enabled=!1);return}if(eD.kip===`olc`){eD.olcTikla(e);return}let t=bE.vur(e);if(eD.kip===`delik`){bE.orb.enabled=!1,function(e){let t=$.bul(vE),n=e&&$.bul(e.id);if(!t||!n||n===t)return lE(`Kesecek öteki parçaya tıkla. Esc: vazgeç`);if(!mE($.son.get(t.id).m,$.son.get(n.id).m))return lE(`${n.ad}, ${t.ad} parçasına değmiyor. Önce içine taşı`,1);hE([t],[n])}(t);return}if(e.pointerType===`touch`&&!t)return;if(eD.kip===`hizala`&&t&&$.secili.has(t.id))return eD.capa(t.id);if(eD.kip!==`normal`&&(eD.kip=`normal`,bO(),!t))return;if(t){if(bE.orb.enabled=!1,e.shiftKey||e.ctrlKey||e.metaKey)return $.sec(t.id,!0);$.secili.has(t.id)||$.sec(t.id),eD.govdeBasla(e,t);return}let n=nk.getBoundingClientRect(),r=[e.clientX-n.left,e.clientY-n.top],i=e.shiftKey?[...$.secili]:[],a=!1,o=e=>{let t=[e.clientX-n.left,e.clientY-n.top];!a&&Math.hypot(t[0]-r[0],t[1]-r[1])<5||(a=!0,rk.hidden=!1,Object.assign(rk.style,{left:Math.min(r[0],t[0])+`px`,top:Math.min(r[1],t[1])+`px`,width:Math.abs(r[0]-t[0])+`px`,height:Math.abs(r[1]-t[1])+`px`}),rk.b=t)},s=()=>{if(removeEventListener(`pointermove`,o),removeEventListener(`pointerup`,s),removeEventListener(`pointercancel`,s),rk.hidden=!0,!a){$.secili.size&&!e.shiftKey&&$.sec(null);return}let t=rk.b,n=Math.min(r[0],t[0]),c=Math.max(r[0],t[0]),l=Math.min(r[1],t[1]),u=Math.max(r[1],t[1]),d=$.belge.dugum.filter(e=>{let t=$.son.get(e.id);if(e.gizli||!t?.olcu)return!1;let{min:r,max:i}=t.olcu.kutu,a=[];for(let e=0;e<8;e++)a.push(bE.izdusum(X(e&1?i[0]:r[0],e&2?i[1]:r[1],e&4?i[2]:r[2])));let o=a.map(e=>e[0]),s=a.map(e=>e[1]);return Math.min(...o)<c&&Math.max(...o)>n&&Math.min(...s)<u&&Math.max(...s)>l});$.secili=new Set([...i,...d.map(e=>e.id)]),$.ciz(),uE();for(let e of rE)e(!0)};addEventListener(`pointermove`,o),addEventListener(`pointerup`,s),addEventListener(`pointercancel`,s)},!0),bE.orb.touches={ONE:dn.ROTATE,TWO:dn.DOLLY_PAN},addEventListener(`pointerup`,()=>{bE.orb.enabled=!0}),addEventListener(`pointercancel`,()=>{bE.orb.enabled=!0}),nk.addEventListener(`pointermove`,e=>{if(wO.gez(e),TO.aktif()){e.buttons||TO.gez(e);return}if(e.buttons||eD.surer)return;let t=bE.vur(e)?.id||null;t!==ak&&(ak=t,nk.style.cursor=eD.kip===`olc`||eD.kip===`delik`||wO.koyuyor()?`crosshair`:t?`move`:``)}),nk.addEventListener(`dblclick`,e=>{let t=bE.vur(e);t&&eD.kip===`normal`&&($.sec(t.id),nD())}),nk.addEventListener(`contextmenu`,e=>{if(e.preventDefault(),$.onizleme||ik&&Math.hypot(e.clientX-ik[0],e.clientY-ik[1])>5)return;let t=bE.vur(e);t&&!$.secili.has(t.id)&&$.sec(t.id),function(e,t,n){let r=Q(`#sagtik`),i=rD();sk(r,n?[[`Çoğalt`,uD,`Ctrl+D`],[`Kopyala`,gD,`Ctrl+C`],[i.every(e=>e.islem===`delik`)?`Katıya çevir`:`Kesiciye çevir`,()=>mD(),`H`],[`Delik aç`,_E,`O`],null,[`Birleştir`,()=>fD(),`Ctrl+G`,i.length>1],[`Çöz`,pD,`Ctrl+Shift+G`,i.some(e=>e.tur===`grup`)],[`Hizala`,()=>SD(`hizala`),`L`,i.length>1],null,[`Tablaya indir`,lD,`D`],[`Yüzeye koy`,()=>wO.yuzeyeKoy(),`C`],[`Diz`,sO],null,[i.every(e=>e.kilit)?`Kilidi aç`:`Kilitle`,vD,`Ctrl+L`],[`Gizle`,yD,`Ctrl+H`],[`Sil`,cD,`Delete`]]:[[`Yapıştır`,_D,`Ctrl+V`,!!$.pano],[`Tümünü seç`,ck,`Ctrl+A`],[`Gizlenenleri göster`,bD,`Ctrl+Shift+H`,$.belge.dugum.some(e=>e.gizli)],null,[`Sığdır`,()=>bE.bak(null,tD()),`F`]]),r.style.left=Math.min(e,innerWidth-230)+`px`,r.style.top=Math.min(t,innerHeight-r.offsetHeight-8)+`px`}(e.clientX,e.clientY,!!t)});var ok=()=>{document.querySelectorAll(`.menu,.acilirP`).forEach(e=>{e.hidden=!0}),document.querySelectorAll(`[aria-haspopup][aria-expanded=true]`).forEach(e=>e.setAttribute(`aria-expanded`,`false`))};addEventListener(`pointerdown`,e=>{e.target.closest(`.menu,.acilirP,[aria-haspopup]`)||ok()});function sk(e,t){e.replaceChildren(...t.map(t=>{if(!t)return document.createElement(`hr`);let n=document.createElement(`button`);return n.innerHTML=`<span>${t[0]}</span>${t[2]?`<small>${t[2]}</small>`:``}`,n.disabled=t[3]===!1,n.onclick=()=>{e.hidden=!0,t[1]()},n})),e.hidden=!1}var ck=()=>{$.secili=new Set($.belge.dugum.filter(e=>!e.gizli).map(e=>e.id)),$.ciz(),uE();for(let e of rE)e(!0)};addEventListener(`keydown`,e=>{let t=e.ctrlKey||e.metaKey,n=e.key.toLowerCase();if(t&&n===`k`&&!$.onizleme&&!document.querySelector(`dialog[open]:not(#araP)`))return e.preventDefault(),xk.ac();if($.onizleme||e.target.closest?.(`input,select,textarea,dialog[open]`))return;let r=(wE()||.1)*(e.shiftKey?10:1);if(n.startsWith(`arrow`)){if(!$.secili.size)return;if(e.preventDefault(),t)return n===`arrowup`?xD(0,0,r):n===`arrowdown`?xD(0,0,-r):0;let i=function(e){let t=Math.atan2(bE.kam.position.y-bE.orb.target.y,bE.kam.position.x-bE.orb.target.x),n=Math.round((t+Math.PI/2)/(Math.PI/2));return[[1,0],[0,1],[-1,0],[0,-1]][(({arrowright:0,arrowup:1,arrowleft:2,arrowdown:3}[e]+n)%4+4)%4]}(n);return xD(i[0]*r,i[1]*r,0)}let i=t?{z:()=>e.shiftKey?$.ileri():$.geri(),y:$.ileri,g:()=>e.shiftKey?pD():fD(),i:()=>fD(`kesisim`),d:uD,c:gD,v:_D,x:()=>{gD(),cD()},s:()=>fk(`ors`),a:ck,l:vD,h:()=>e.shiftKey?bD():yD()}[n]:{delete:cD,backspace:cD,h:()=>mD(),o:_E,s:()=>mD(!1),d:lD,l:()=>SD(`hizala`),m:()=>SD(`aynala`),c:()=>wO.yuzeyeKoy(),r:()=>SD(`olc`),e:()=>tO(),f:()=>nD(),"+":()=>bE.olcekle(.8),"-":()=>bE.olcekle(1.25),"?":bk,y:()=>TO.baslat(`yuvarla`),p:()=>TO.baslat(`pah`),q:()=>TO.baslat(`cek`),k:()=>TO.baslat(`kabuk`),b:()=>TO.baslat(`bol`),enter:()=>TO.aktif()&&TO.kapat(!0),escape:()=>{TO.cakSil(),TO.aktif()?TO.kapat(!1):wO.koyuyor()?wO.birak():eD.kip===`normal`?$.sec(null):SD(`normal`)}}[n];i&&(e.preventDefault(),i())});var lk=()=>$.belge.ad.trim().replace(/[ıİşŞğĞüÜöÖçÇ]/g,e=>`iIsSgGuUoOcC`[`ıİşŞğĞüÜöÖçÇ`.indexOf(e)]).replace(/[^\w. -]/g,``).replace(/\s+/g,`-`)||`tasarim`;function uk(e,t){let n=Object.assign(document.createElement(`a`),{href:URL.createObjectURL(new Blob([e])),download:t});n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),5e3)}function dk(e,t={}){for(let n of e){if(n.tur===`ag`&&ET.aglar.has(n.ag)){let e=ET.aglar.get(n.ag);t[n.ag]={v:Array.from(e.v),u:Array.from(e.u)}}n.cocuk&&dk(n.cocuk,t)}return t}function fk(e,t){if(e===`ors`)return uk(JSON.stringify({surum:2,...$.belge,ag:dk($.belge.dugum)}),lk()+`.ors`),lE(`${lk()}.ors indirildi`);if(e===`png`){let e=$.secili;$.secili=new Set,$.ciz(),bE.rn.render(bE.sahne,bE.kam),bE.rn.domElement.toBlob(t=>{uk(t,lk()+`.png`),$.secili=e,$.ciz()});return}if($.hata)return lE(`İndirilmedi. Önce değişken hatasını düzelt: `+$.hata,1);let n=$.belge.dugum.filter(e=>!e.gizli&&(!t||$.secili.has(e.id))),r=n.find(e=>$.son.get(e.id)?.hata);if(r)return lE(`İndirilmedi. Önce düzelt: ${r.ad}, ${$.son.get(r.id).hata}`,1);let i=n.filter(e=>e.islem!==`delik`);if(!i.length)return lE(`İndirilecek katı parça yok`,1);let a=n.length-i.length;if(e===`3mf`)uk(function(e){let t=`<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="tr" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Application">Örs CAD</metadata><resources><basematerials id="1">${e.map(e=>/^#[0-9a-f]{6}$/i.test(e.renk||``)?e.renk.toUpperCase()+`FF`:`#E0834AFF`).map((e,t)=>`<base name="Renk ${t+1}" displaycolor="${e}"/>`).join(``)}</basematerials>${e.map(({ad:e,v:t,u:n},r)=>{let i=`<object id="${r+2}" name="${ww(e)}" type="model" pid="1" pindex="${r}"><mesh><vertices>`;for(let e=0;e<t.length;e+=3)i+=`<vertex x="${t[e].toFixed(5)}" y="${t[e+1].toFixed(5)}" z="${t[e+2].toFixed(5)}"/>`;i+=`</vertices><triangles>`;for(let e=0;e<n.length;e+=3)i+=`<triangle v1="${n[e]}" v2="${n[e+1]}" v3="${n[e+2]}"/>`;return i+`</triangles></mesh></object>`}).join(``)}</resources><build>${e.map((e,t)=>`<item objectid="${t+2}"/>`).join(``)}</build></model>`;return function(e,t){t||={};var n=Object.create(null),r=[];cw(e,``,n,t);var i=0,a=0;for(var o in n){var s=n[o],c=s[0],l=s[1],u=l.level==0?0:8,d=fw(o),f=d.length,p=l.comment,m=p&&fw(p),h=m?m.length:0,g=_w(l.extra);f>65535&&dC(11),h>65535&&dC(15);var _=u?ow(c,l):c,v=_.length,y=TC();y.p(c),r.push(ew(l,{size:c.length,crc:y.d(),c:_,f:d,m,u:f!=o.length||m&&p.length!=h,o:i,compression:u}));var b=30+f+g+vw(c.length,v,-1)+v;a+=b+46+f+g+vw(c.length,v,i)+h,i+=b}for(var x=new lS(a+bw(r.length,i)),S=i,C=a-i,w=0;w<r.length;++w){var d=r[w];x.set(d.c,yw(x,d.o,d,d.f,d.u,d.c.length,-1)),i=yw(x,i,d,d.f,d.u,d.c.length,d.o,d.m)}return xw(x,i,0,r.length,C,S),x}({"[Content_Types].xml":fw(`<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>`),"_rels/.rels":fw(`<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`),"3D/3dmodel.model":fw(t)})}(i.map(e=>({ad:e.ad,renk:e.renk,...ET.ag($.son.get(e.id).m)}))),lk()+`.3mf`);else{let{m:t,sil:n}=ET.birlesim(i.map(e=>$.son.get(e.id).m));uk((e===`stl`?Sw:Cw)(ET.ag(t)),`${lk()}.${e}`),n&&t.delete()}lE(`${lk()}.${e} indirildi`+(a?`. ${a} açılmamış delik çıktıya girmedi`:``),!!a)}async function pk(e){if($.onizleme)return lE(`Önce açık olan dizme penceresini bitir`,1);TO.aktif()&&TO.kapat(!0);let t=e.name.split(`.`).pop().toLowerCase(),n=e.name.replace(/\.[^.]+$/,``).slice(0,40);if(e.size>8e7)return lE(`Dosya 80 MB sınırını aşıyor`,1);lE(`${e.name} açılıyor`);try{if(t===`ors`||t===`json`){await tk.yeni(JSON.parse(await e.text()));return}if(t===`svg`){let t=ET.dolgu(await sT(await e.text()));if(!t.length)throw Error(`SVG içinde dolu alan yok`);return sD(`cizim`,{cizim:t,p:{h:3},ad:n}),lE(`${e.name} 50 mm genişlikte eklendi`)}let r=t===`stl`?[Ew(await e.arrayBuffer())]:t===`obj`?[eT(await e.text())]:t===`3mf`?iT(await e.arrayBuffer()):null;if(!r)throw Error(`Bu dosya türü desteklenmiyor. STL, OBJ, 3MF, SVG ya da .ors seç`);let i=aT(r),a=[];for(let e of i){let t=`ag`+aE();ET.aglar.set(t,e);try{ET.tek({tur:`ag`,ag:t})}catch(e){throw ET.aglar.delete(t),e}a.push(oD(`ag`,{ag:t,ad:e.ad||n,kon:e.kon}))}i.length===1?sD(`ag`,{ag:a[0].ag,ad:r[0].ad||n}):($.degistir(()=>{$.belge.dugum.push(...a),$.secili=new Set(a.map(e=>e.id))}),bE.bak(null,tD())),lE(`${e.name} eklendi`)}catch(t){lE(`${e.name} açılamadı: ${t.message}`,1)}}$.kullanilanAg=dk,Q(`#disaAc`).onclick=()=>{let e=Q(`#disaMenu`);e.hidden?sk(e,[[`STL <em>her dilimleyicide açılır</em>`,()=>fk(`stl`)],[`3MF <em>parçalar ayrı ve renkli</em>`,()=>fk(`3mf`)],[`OBJ`,()=>fk(`obj`)],[`Yalnız seçiliyi STL olarak`,()=>fk(`stl`,!0),``,$.secili.size>0],null,[`Örs dosyası <em>sonra düzenlemek için</em>`,()=>fk(`ors`),`Ctrl+S`],[`Resim (PNG)`,()=>fk(`png`)]]):e.hidden=!0},Q(`#iceAl`).onclick=()=>Q(`#dosya`).click(),Q(`#dosya`).onchange=async e=>{let t=[...e.target.files];e.target.value=``;for(let e of t)await pk(e)},addEventListener(`dragover`,e=>{e.dataTransfer?.types.includes(`Files`)&&e.preventDefault()}),addEventListener(`drop`,async e=>{if(e.dataTransfer?.files.length){e.preventDefault();for(let t of e.dataTransfer.files)await pk(t)}});function mk(e){if(!e||typeof e!=`object`||!Array.isArray(e.dugum))throw Error(`Örs dosyası değil`);let t=new Map,n={},r=(e,t)=>Array.isArray(e)&&e.length===3&&e.every(e=>typeof e==`number`&&Number.isFinite(e)||typeof e==`string`&&e.length<200)?e:t;for(let[r,i]of Object.entries(e.ag||{})){if(!i?.v||!i?.u)continue;let e=Float32Array.from(i.v),a=Uint32Array.from(i.u);if(e.length%3||a.length%3||e.some(e=>!Number.isFinite(e))||a.some(t=>t>=e.length/3))throw Error(`Dosyadaki model bozuk`);n[r]=`ag`+aE(),t.set(n[r],{v:e,u:a})}let i=0,a=(e,t)=>{if(!e||typeof e!=`object`||typeof e.tur!=`string`||t>40||++i>2e4)throw Error(`Örs dosyası bozuk`);let o={...e,id:aE(),ad:String(e.ad||gv[e.tur]?.ad||`Parça`).slice(0,80),kon:r(e.kon,[0,0,0]),don:r(e.don,[0,0,0]),renk:/^#[0-9a-f]{6}$/i.test(e.renk)?e.renk:wT[0],p:e.p&&typeof e.p==`object`?e.p:{}};if(e.olcek!==void 0&&![`number`,`string`].includes(typeof e.olcek)&&(o.olcek=r(e.olcek,1)),e.mat&&!(Array.isArray(e.mat)&&e.mat.length===9&&e.mat.every(Number.isFinite))&&delete o.mat,e.isl&&(o.isl=Array.isArray(e.isl)?e.isl.filter(e=>e&&typeof e.t==`string`):void 0),e.tur===`grup`){if(!Array.isArray(e.cocuk))throw Error(`Örs dosyası bozuk`);o.cocuk=e.cocuk.map(e=>a(e,t+1))}else delete o.cocuk;return e.tur===`ag`&&(o.ag=n[e.ag]||e.ag),o},o=e.dugum.map(e=>a(e,0)),s=new Set,c=(Array.isArray(e.deg)?e.deg:[]).map(e=>({ad:String(e?.ad),ifade:String(e?.ifade)})).filter(e=>e.ad&&!s.has(e.ad)&&s.add(e.ad));return{belge:{ad:String(e.ad||`Adsız tasarım`).slice(0,80),dugum:o,deg:c},ag:t}}function hk(){TO.aktif()&&TO.kapat(!1),TO.cakSil(),wO.birak(),$.onizleme&&Q(`#diziIptal`).click(),eD.kip!==`normal`&&(eD.kip=`normal`)}function gk(e){let{belge:t,ag:n}=mk(e);hk();for(let[e,t]of n)ET.aglar.set(e,t);$.belge=t,$.secili=new Set,$.sonCogalt=null,$.gecmisSil();let r=new Set([...Object.keys(dk(t.dugum)),...Object.keys(dk($.pano||[]))]);for(let e of[...ET.aglar.keys()])r.has(e)||ET.aglar.delete(e);Q(`#belgeAd`).value=t.ad,$.guncelle(),bE.bak(`iso`,tD(),0)}var _k=Q(`#belgeAd`);_k.onkeydown=e=>{e.stopPropagation(),e.key===`Enter`&&_k.blur()},_k.onchange=()=>$.degistir(()=>{$.belge.ad=_k.value.trim()||`Adsız tasarım`,_k.value=$.belge.ad}),Q(`#tasarimlar`).onclick=Q(`#ana`).onclick=e=>{e.preventDefault(),tk.ac(`benim`)},Q(`#projeAc`).onclick=()=>tk.ac(`hazir`),Q(`#degEkle`).onclick=()=>{let e=1;for(;$.belge.deg.some(t=>t.ad===`olcu`+e);)e++;$.degistir(()=>$.belge.deg.push({ad:`olcu`+e,ifade:`20`}))},document.querySelectorAll(`[data-kapat]`).forEach(e=>{e.onclick=()=>e.closest(`dialog`).close()});var vk={fare:[[`Shift + tık`,`Seçime ekle, çıkar`],[`Boşlukta sürükle`,`Kutu içindekileri seç`],[`Sağ tuşla sürükle`,`Görünümü çevir`],[`Orta tuşla sürükle`,`Görünümü kaydır`],[`Tekerlek`,`Yaklaş, uzaklaş`],[`Ok tuşları`,`Adım kadar taşı. Shift: 10 kat. Ctrl: yukarı, aşağı`]],tus:[[`Ctrl+K`,`Ara`],[`Ctrl+L`,`Kilitle`],[`Ctrl+H`,`Gizle`],[`Ctrl+A`,`Tümünü seç`],[`Ctrl+S`,`Örs dosyası olarak indir`],[`F`,`Seçime yaklaş`],[`Esc`,`Vazgeç, seçimi bırak`]]},yk=function({kisayollar:e,tercih:t}){let n=cT(`#yardimP`),r=cT(`#yardimIc`),i=cT(`#yardimListe`),a=cT(`#yardimAra`),o=`baslangic`,s=null;function c(e){o=e,r.innerHTML=(e=>`<h2>${dT(e.ad)}</h2>`+e.g.map(e=>typeof e==`string`?`<p>${fT(e)}</p>`:Array.isArray(e)?`<ol>${e.map(e=>`<li>${fT(e)}</li>`).join(``)}</ol>`:`<dl>${e.l.map(([e,t])=>`<dt>${dT(e)}</dt><dd>${fT(t)}</dd>`).join(``)}</dl>`).join(``))(uT.find(t=>t.id===e)),r.scrollTop=0,i.querySelectorAll(`button`).forEach(t=>{t.dataset.id===e?t.setAttribute(`aria-current`,`true`):t.removeAttribute(`aria-current`)})}function l(){let e=a.value.trim().toLocaleLowerCase(`tr`).split(/\s+/).filter(Boolean),t=uT.filter(t=>e.every(e=>(e=>(e.ad+` `+(e.ara||``)+` `+JSON.stringify(e.g)).toLocaleLowerCase(`tr`))(t).includes(e)));i.replaceChildren();let n=``;for(let e of t){e.grup!==n&&(n=e.grup,i.append(Object.assign(document.createElement(`h3`),{textContent:n})));let t=Object.assign(document.createElement(`button`),{textContent:e.ad,onclick:()=>c(e.id)});t.dataset.id=e.id,i.append(t)}t.length?c(t.some(e=>e.id===o)?o:t[0].id):i.append(Object.assign(document.createElement(`p`),{className:`bosluk`,textContent:`Böyle bir konu yok.`}))}uT.find(e=>e.id===`kisayol`).g=[{l:e}],a.oninput=l,a.onkeydown=e=>{e.stopPropagation(),e.key===`Escape`&&a.value&&(e.preventDefault(),a.value=``,l())};let u=cT(`#aciklama`),d=()=>{clearTimeout(s),u.hidden=!0};function f(e){let[t,n]=(e.dataset.ad||``).split(`|`);u.innerHTML=`<b>${dT(t)}</b>${n?`<kbd>${dT(n)}</kbd>`:``}<span>${dT(lT[e.dataset.arac]||``)}</span>`,u.hidden=!1;let r=e.getBoundingClientRect(),i=u.offsetWidth;u.style.left=Math.max(8,Math.min(innerWidth-i-8,r.left+r.width/2-i/2))+`px`,u.style.top=r.bottom+8+`px`}addEventListener(`pointerover`,e=>{if(e.pointerType===`touch`||e.buttons)return;let t=e.target.closest?.(`[data-arac]`);if(!t)return d();t.contains(e.relatedTarget)||(clearTimeout(s),s=setTimeout(()=>t.isConnected&&f(t),u.hidden?420:60))}),addEventListener(`pointerdown`,d,!0),addEventListener(`keydown`,d,!0),addEventListener(`focusin`,e=>{let t=e.target.closest?.(`[data-arac]`);t?.matches(`:focus-visible`)?f(t):d()});let p=cT(`#tanitim`),m=0;function h(e){document.querySelector(`.isaretli`)?.classList.remove(`isaretli`),m=e;let n=pT[e];if(!n){p.hidden=!0,t(`tanitim`,`1`);return}let r=cT(n[0]);if(!r)return h(e+1);r.classList.add(`isaretli`),p.innerHTML=`<b>${n[1]}</b><p>${n[2]}</p><div><span>${e+1} / ${pT.length}</span><button data-t="gec">Kapat</button><button data-t="ileri" class="ana">${e<pT.length-1?`Sonraki`:`Başla`}</button></div>`,p.hidden=!1;let i=r.getBoundingClientRect(),a=p.offsetWidth,o=n[3]===`sol`?i.top+60:i.bottom+12,s=n[3]===`sol`?i.left-a-14:n[3]===`altsag`?i.right-a:i.left+i.width/2-a/2;p.style.left=Math.max(10,Math.min(innerWidth-a-10,s))+`px`,p.style.top=Math.max(10,o)+`px`}return p.onclick=e=>{let t=e.target.closest(`[data-t]`);t&&h(t.dataset.t===`ileri`?m+1:pT.length)},p.onkeydown=e=>{e.stopPropagation(),e.key===`Escape`&&h(pT.length)},cT(`#tanitimAc`).onclick=()=>{n.close(),h(0)},{ac:function(e){a.value=``,typeof e==`string`&&(o=e),l(),n.open||n.showModal()},tanit:()=>h(0),ilk:()=>{!t(`tanitim`)&&innerWidth>760&&h(0)}}}({kisayollar:[...vk.fare,...vk.tus,...Object.values(hO).filter(e=>e[1]).map(e=>[e[1],e[0]])],tercih:SE}),bk=()=>yk.ac();Q(`#yardimAc`).onclick=bk;var xk=function({araclar:e,parcalar:t,konular:n,acik:r,calistir:i,ekle:a,konuAc:o,surukle:s}){let c=bT(`#araP`),l=bT(`#ara`),u=bT(`#araL`),d=[],f=0,p=[`cizim`,`yuvarla`,`delik`,`olc`].map(t=>({tip:`arac`,id:t,ad:e().find(e=>e.id===t).ad})).concat([{tip:`konu`,id:`baslangic`,ad:`İlk parçan`},{tip:`konu`,id:`delik`,ad:`Delik açma`}]),m=e=>{c.close(),e.tip===`arac`?i(e.id,e.deger):e.tip===`parca`?a(e.id,e.p):o(e.id)};function h(e,t){f=e,[...u.children].forEach((t,n)=>t.setAttribute(`aria-selected`,n===e)),l.setAttribute(`aria-activedescendant`,d[e]?`ara-`+e:``),t&&u.children[e]?.scrollIntoView({block:`nearest`})}function g(){let i=l.value.trim();d=i?yT(i,{araclar:e(),parcalar:t,konular:n}):p,u.replaceChildren(...d.map((e,t)=>{let n=document.createElement(`li`),i=document.createElement(`span`),a=document.createElement(`span`),o=document.createElement(`small`),l=e.tip===`arac`&&!r(e.id);return n.id=`ara-`+t,n.setAttribute(`role`,`option`),i.className=`res`,e.tip===`parca`?i.append(a7(e.id)):i.innerHTML=vv(e.tip===`konu`?`yardim`:e.id,22),a.textContent=e.ad,o.textContent=l?`Önce parça seç`:xT[e.tip],n.append(i,a,o),n.onpointermove=()=>{f!==t&&h(t)},n.onclick=()=>{n.surukledi?n.surukledi=!1:m(e)},e.tip===`parca`&&(n.onpointerdown=t=>{t.button||s(t,e.id,e.p,()=>c.close())}),n})),d.length||u.append(Object.assign(document.createElement(`li`),{className:`bosluk`,textContent:`Sonuç yok. Başka bir sözcük dene ya da eskizle kendin çiz.`})),h(0)}return l.oninput=g,l.onkeydown=e=>{e.stopPropagation(),(e.key===`ArrowDown`||e.key===`ArrowUp`)&&(e.preventDefault(),d.length&&h((f+(e.key===`ArrowDown`?1:-1)+d.length)%d.length,!0)),e.key===`Enter`&&d[f]&&(e.preventDefault(),m(d[f]))},c.addEventListener(`pointerdown`,e=>{e.target===c&&c.close()}),{ac(e=``){if(c.open)return c.close();l.value=e,g(),c.showModal(),l.focus()}}}({araclar:()=>Object.entries(hO).map(([e,t])=>({id:e,ad:t[0],ara:`${t[4]} ${lT[e]||``}`,olcu:t[5]})),parcalar:gv,konular:uT,acik:e=>!!hO[e][3](),calistir:(e,t)=>hO[e][3]()?hO[e][2](t):lE(`Önce bir parça seç`,1),ekle:(e,t)=>sD(e,t&&Object.keys(t).length?{p:t}:{}),konuAc:yk.ac,surukle:(e,t,n,r)=>wO.paletBasla(e,t,n,r)});Q(`#araAc`).onclick=()=>xk.ac(),Q(`#basEskiz`).onclick=()=>tO(),Q(`#basDosya`).onclick=()=>Q(`#dosya`).click(),await tk.baslat(),await EO.baslat()||yk.ilk(),window.ors={alet:TO,kilavuz:yk,komut:xk,temaKoy:EE,delikAc:_E,S:$,G:bE,T:eD,K:ET,orb:bE.orb,kam:bE.kam,ekle:sD,birlestir:fD,coz:pD,yukle:gk,bak:nD,disa:fk,sec:$.sec,degistir:$.degistir,guncelle:$.guncelle,dosyaAl:pk,get belge(){return $.belge},son:$.son,secili:()=>$.secili};