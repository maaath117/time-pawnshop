// 原创纸雕剪影。星空、钟盘、街景和人物分层绘制。
function portrait(id){
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  let seed=621+id
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const [base,sky,glow]=[
    ['#143f50','#599b9f','#f7df9c'],['#3f2c3c','#aa6553','#ffe7ab'],
    ['#243267','#718ac2','#b5eeee'],['#533149','#bb8283','#ffdfa0'],
    ['#3c3640','#bd8c59','#ffcf75'],['#292f48','#807598','#eee2b9'],
    ['#19444e','#639293','#ffedaa']
  ][id-1]
  const woman=[1,3,4].includes(id)
  const wind=many(16,i=>`<path d="M218 ${147+i*4} C123 ${96+i*9} 162 ${325+i*3} 39 ${260+i*5} Q-24 ${207+i*7} -50 325" fill="none" stroke="${i%4?'#081520':glow}" opacity="${i%4?1:.45}" stroke-width="${i%4?7:.8}"/>`)
  const stars=many(175,i=>{
    const x=rnd()*460,y=rnd()*520,r=i%10?.4+rnd()*1.5:3
    return i%10?`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffedb1" opacity="${rnd()}"/>`:`<path d="M${x} ${y-7}l1 6 4 1-4 1-1 6-1-6-4-1 4-1Z" fill="#ffeab9"/>`
  })
  function city(y,color,scale){
    let x=-5,str=''
    while(x<460){
      const w=(16+rnd()*40)*scale,h=(20+rnd()*70)*scale,top=y-h
      str+=`<g transform="translate(${x} ${top})"><path fill="${color}" d="M0 0L${w*.48} ${-w*.58} ${w} 0V${h+55}H0Z M4 0V-18h4V0Z"/>`
      for(let a=5;a<w-4;a+=8)for(let b=5;b<h-3;b+=11)if(rnd()>.63)
        str+=`<rect x="${a}" y="${b}" width="2.7" height="5" fill="#ffcf71" opacity="${.2+rnd()*.8}"/>`
      str+='</g>';x+=w-1
    }
    return str
  }
  const dial=many(60,i=>`<path transform="rotate(${6*i} 230 222)" d="M230 39v${i%5?6:14}" stroke-width="${i%5?1:2}"/>`)
  const icons=many(12,i=>`<text transform="rotate(${30*i} 230 222)" x="230" y="72" text-anchor="middle" font-family="Georgia,serif" font-size="19" fill="${glow}">${['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i]}</text>`)
  const hair=woman?`<path fill="#081520" d="M266 135C248 83 159 94 143 152Q124 232 85 243C168 242 135 177 187 175L200 257L247 235Q201 176 241 153Q241 182 280 188Q259 162 266 135"/>${id===1?'<circle cx="155" cy="145" r="39" fill="#081520"/><path d="M120 121Q120 88 156 96T186 135M138 122L99 84M133 116L85 113" fill="none" stroke="#edc681"/><circle cx="100" cy="85" r="4" fill="#facf79"/>':''}
    <g fill="none" stroke="${glow}"><path d="M129 153Q174 177 218 138M149 157Q187 184 229 139M169 162v54m31-56v32"/><path d="M169 210l4 9-4 10-4-10zM200 183l3 8-3 7-3-7z" fill="${glow}"/></g>
    ${many(8,i=>`<circle cx="${138+i*8}" cy="${159+5*Math.sin(i/2)}" r="2" fill="#f8d280"/>`)}`:
    `<path fill="#07131d" d="M164 205Q132 149 158 119Q215 65 263 118L300 103L280 125L300 130L248 142L203 195Z"/>
     ${id===2?'<path fill="#091620" stroke="#e1b974" d="M240 224Q271 226 283 206Q286 250 245 270Z"/><circle cx="267" cy="170" r="12" fill="none" stroke="#eed092"/>':''}
     ${id===6?'<path d="M97 155L137 134L148 69L260 60L286 121L347 124Q303 148 97 155" fill="#081420" stroke="#c59756"/>':''}`
  return `<svg viewBox="0 0 460 560" class="portrait" aria-hidden="true">
  <defs>
    <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#081527"/><stop offset=".35" stop-color="${base}"/><stop offset=".69" stop-color="${sky}"/><stop offset="1" stop-color="#07151f"/></linearGradient>
    <linearGradient id="coat" x1="0" y1="0" x2=".65" y2="1"><stop stop-color="${base}"/><stop offset=".64" stop-color="#06131d"/><stop offset="1" stop-color="${sky}"/></linearGradient>
    <radialGradient id="moon"><stop stop-color="#fff8cf"/><stop offset=".8" stop-color="${glow}"/><stop offset="1" stop-color="${sky}"/></radialGradient>
    <linearGradient id="fade" x2="0" y2="1"><stop stop-color="#081521" stop-opacity="0"/><stop offset="1" stop-color="#050e17"/></linearGradient>
    <clipPath id="arch"><path d="M14 546V227a216 216 0 0 1 432 0V546Z"/></clipPath>
    <filter id="noise"><feTurbulence baseFrequency=".46" numOctaves="3" stitchTiles="stitch"/></filter>
  </defs>
  <g clip-path="url(#arch)">
  <rect width="460" height="560" fill="url(#dusk)"/>
  <circle cx="230" cy="222" r="142" fill="url(#moon)"/>
  <g fill="none" stroke="${glow}" opacity=".82">
  ${[138,146,176,188,192,207].map(r=>`<circle cx="230" cy="222" r="${r}"/>`).join('')}
  ${dial}<g class="orbit"><circle cx="230" cy="222" r="201" stroke-dasharray="1 5" stroke-width="3"/><path d="M230 17V244M221 38l9-19 9 19-9 17Z" fill="${glow}"/></g></g>
  ${icons}
  ${many(10,i=>`<path d="M-30 ${260+12*i} Q120 ${180+rnd()*180} 220 ${310+8*i}T500 ${207+21*i}V420H-30Z" fill="${sky}" opacity=".21"/>`)}
  ${city(384,base,.8)}
  ${id===7?'':`<g transform="${[3,5].includes(id)?'translate(460 0) scale(-1 1)':''}">
  ${woman?wind:''}
  <path d="M59 456Q70 341 140 303L190 263L187 211Q107 111 210 108Q259 103 267 147L270 161L267 171L282 191L271 195L273 201L267 205L271 208L268 213Q274 231 257 230L237 228Q235 252 264 268Q326 304 346 455" fill="#07141e" stroke="${glow}" stroke-width="1.8"/>
  ${hair}
  <path d="M269 174l-14 -3 11 6M259 185l-5 17 5 4 4-4Z" fill="${glow}"/>
  <path d="M60 442Q80 326 144 302L175 249Q202 273 244 277Q315 293 330 420Z" fill="url(#coat)"/>
  <g fill="none" stroke="${glow}" opacity=".8"><path d="M175 245Q201 270 253 274L267 318Q203 316 150 283M158 271Q201 306 265 308M129 319Q171 390 261 314M118 331Q180 420 256 320"/><circle cx="202" cy="358" r="10"/><path d="M202 340l5 18-5 19-5-19Z" fill="${glow}"/></g>
  </g>`}
  <path fill="url(#fade)" d="M0 303H460V495H0Z"/>
  ${city(462,'#081622',1)}
  <path fill="#071421" d="M345 450V337h-5l20-55 20 55h-5v113ZM359 299v-40h2v40Z"/>
  <circle fill="${glow}" cx="360" cy="349" r="10"/><path d="M360 340v9l5 5" stroke="#081522" fill="none" stroke-width="2"/>
  <rect y="461" width="460" height="103" fill="url(#dusk)"/>
  ${many(98,i=>`<path d="M${rnd()*450} ${461+rnd()*71}h${rnd()*45}" stroke="${i%4?sky:glow}" opacity=".6"/>`)}
  <rect y="390" width="460" height="170" fill="url(#fade)"/>
  ${stars}
  <rect width="460" height="560" filter="url(#noise)" opacity=".13" style="mix-blend-mode:screen"/>
  </g>
  <g fill="none" stroke="#dab777"><path d="M7 553V227a223 223 0 0 1 446 0V553Z"/><path d="M14 546V227a216 216 0 0 1 432 0V546Z" stroke-width="2"/>
  <path d="M4 226h16m420 0h16M3 231h18m418 0h18M14 486l60 60m312 0 60-60M14 500l46 46m340 0 46-46"/>
  <path d="M230 0l9 14-9 14-9-14Z M42 512l5 10-5 10-5-10ZM418 512l5 10-5 10-5-10Z" fill="#fbdb92"/></g>
  </svg>`
}
