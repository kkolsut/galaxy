class MilkyWay extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot || this.attachShadow({mode:'open'})
    root.innerHTML = `<style>
      :host{display:block;position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse,#10162c,#040611 70%,#02040b)}
      canvas{position:absolute;width:100%;height:100%}
      :host([interactive]){touch-action:none;cursor:grab}
      :host([interactive]:active){cursor:grabbing}
      div{position:absolute;color:white;font:13px system-ui;white-space:nowrap;pointer-events:none;text-shadow:0 1px 5px black}
      div:before{content:'';position:absolute;width:76px;height:1px;background:#bafaff;left:-81px;top:15px;transform-origin:right;transform:rotate(-24.5deg)}
      div:after{content:'';position:absolute;left:-90px;top:42px;width:14px;height:14px;border:1px solid #9fffff;border-radius:50%;background:radial-gradient(white 15%,#58faff 21%,transparent 40%);box-shadow:0 0 14px cyan}
    </style><canvas></canvas><canvas></canvas><div><span style="display:block">Solar System</span></div>`
    const [sky,view]=Array.from(root.querySelectorAll('canvas'),c=>c.getContext('2d'))
    const label=root.querySelector('div')
    label.hidden=!this.hasAttribute('marker')
    let seed=315
    const random=()=> (seed=seed*16807%2147483647)/2147483647
    const tau=Math.PI*2, normal=()=>Math.sqrt(-2*Math.log(random()))*Math.cos(tau*random())
    const sprites=new Map()
    function glow(c,x,y,r,color,a){
      if(!sprites.has(color)){
        const sprite=document.createElement('canvas')
        sprite.width=sprite.height=96
        const ctx=sprite.getContext('2d')
        const g=ctx.createRadialGradient(48,48,0,48,48,48)
        g.addColorStop(0,color)
        g.addColorStop(.28,color+'66')
        g.addColorStop(1,color+'00')
        ctx.fillStyle=g
        ctx.fillRect(0,0,96,96)
        sprites.set(color,sprite)
      }
      c.globalAlpha=a
      c.drawImage(sprites.get(color),x-r,y-r,2*r,2*r)
    }
    // Cache the thin disc in its own plane. The thicker populations
    // are projected separately with their individual heights.
    const disc=document.createElement('canvas')
    disc.width=disc.height=1800
    const d=disc.getContext('2d')
    d.translate(900,900)
    d.globalCompositeOperation='lighter'
    const stars=[]
    const palette=['#87acff','#b4ceff','#ffe2c8','#ffffff','#b8a5ff']
    for(let i=0;i<62000;i++){
      const r=random()**.74*850, t=random()*tau
      const x=r*Math.cos(t),y=r*Math.sin(t)
      const fade=Math.min(1,(850-r)/300)
      if(i<2200) glow(d,x,y,40+random()*85,r<325?'#ffac72':'#778aff',.024*fade)
      else if(i<5500) stars.push([x,y,normal()*32,random()*1.7+.6,palette[i%5]])
      else {
        d.fillStyle=palette[i%5]
        d.globalAlpha=random()*.68*fade
        d.fillRect(x,y,1.6,1.6)
      }
    }
    // Broken logarithmic arms with stellar associations and dust lanes
    for(let pass=0;pass<2;pass++){
      if(pass) d.globalCompositeOperation='source-over'
      for(let i=0;i<2600;i++){
        const arm=i%4,r=150+random()*630
        const t=arm*1.57+3.85*Math.log(r/195)+.13*Math.sin(r/55+arm)+normal()*.085+pass*.16
        const x=r*Math.cos(t),y=r*Math.sin(t)
        const a=Math.min(1,(r-150)/95,(780-r)/190)*(.68+.32*Math.sin(r/30+arm*4))
        if(pass){
          glow(d,x,y,10+random()*52,'#100d21',a*.36)
          continue
        }
        const color=i%11===0?'#ff659e':i%3?'#669eff':'#aba2ff'
        glow(d,x,y,18+random()*74,color,a*.135)
        for(let j=0;j<20;j++){
          const u=x+normal()*21,v=y+normal()*21
          const size=.6+random()**4*2.7
          d.globalAlpha=a*random()
          d.fillStyle=palette[j%5]
          d.fillRect(u,v,size,size)
          if(j===0) glow(d,u,v,random()*15,color,a*.67)
        }
      }
    }
    d.globalCompositeOperation='lighter'
    d.rotate(.43)
    d.scale(1,.48)
    for(let i=0;i<9000;i++){
      const x=normal()*138,y=normal()*85
      if(i<440)glow(d,x,y,96,'#ffb16e',.032)
      else {
        d.globalAlpha=random()*.48
        d.fillStyle='#ffdeae'
        d.fillRect(x,y,2,3)
      }
    }
    for(let i=0;i<1700;i++) stars.push([normal()*91,normal()*74,normal()*42,random()*2,'#ffdaa5'])
    let w,h,angle,tilt,zoom,last=0,drag,frame
    this.reset=()=>{angle=0;tilt=.53;zoom=1}
    this.reset()
    this.zoomBy=f=>zoom=Math.max(.5,Math.min(4,zoom*f))
    const events=new AbortController()
    const on=(type,fn)=>this.addEventListener(type,fn,{signal:events.signal})
    if(this.hasAttribute('interactive')){
      on('pointerdown',e=>{this.setPointerCapture(e.pointerId);drag=e})
      on('lostpointercapture',()=>drag=null)
      on('pointermove',e=>{
        if(drag?.pointerId!==e.pointerId)return
        angle+=(e.clientX-drag.clientX)*.006
        tilt=Math.max(.09,Math.min(Math.PI/2,tilt+(e.clientY-drag.clientY)*.006))
        drag=e
      })
      on('wheel',e=>{e.preventDefault();this.zoomBy(Math.exp(-e.deltaY*.001))})
    }
    const resize=new ResizeObserver(()=>{
      w=this.clientWidth;h=this.clientHeight
      const ratio=Math.min(devicePixelRatio,1.6)
      for(const c of [sky,view]){
        c.canvas.width=w*ratio;c.canvas.height=h*ratio
        c.scale(ratio,ratio)
      }
      for(let i=0;i<w*h/380;i++){
        const x=random()*w,y=random()*h,s=random()**6
        if(s>.94) glow(sky,x,y,7,'#75aaff',.4)
        sky.fillStyle=palette[i%5]
        sky.globalAlpha=.15+s*.8
        sky.fillRect(x,y,.8+s,.8+s)
      }
    })
    resize.observe(this)
    let previous=''
    const draw=time=>{
      frame=requestAnimationFrame(draw)
      if(!w||!h||time-last<32)return
      if(!drag&&!this.hasAttribute('paused'))angle+=Math.min(80,time-last)*.000038
      last=time
      const state=[angle,tilt,zoom,w,h].join()
      if(previous===state)return
      previous=state
      const scale=Math.min(w*1.12,h*1.55)/1700*zoom
      const c=view,cs=Math.cos(angle),sn=Math.sin(angle),k=Math.sin(tilt)
      c.clearRect(0,0,w,h)
      c.save()
      c.translate(w/2,h*.48)
      c.rotate(-.27)
      c.scale(scale,scale)
      c.save()
      c.scale(1,k)
      c.rotate(angle)
      c.drawImage(disc,-900,-900)
      c.restore()
      c.globalCompositeOperation='lighter'
      glow(c,0,0,208,'#ff9848',.52)
      glow(c,0,0,99,'#ffe2ae',.94)
      glow(c,0,0,42,'#fff6d8',1)
      const depth=Math.cos(tilt)
      for(const [x,y,z,s,color] of stars){
        const u=x*cs-y*sn,v=(x*sn+y*cs)*k+z*depth
        if(s>2.21)glow(c,u,v,9,color,.36)
        c.fillStyle=color;c.globalAlpha=s*.33
        c.fillRect(u,v,s,s)
      }
      c.restore()
      const x=423*cs,y=423*sn*k
      const px=w/2+scale*(x*.964+y*.267)
      const flip=px+178>w
      label.style.transform=flip?'translateX(-100%) scaleX(-1)':''
      label.firstElementChild.style.transform=flip?'scaleX(-1)':''
      label.style.left=px+(flip?-82:82)+'px'
      label.style.top=h*.48+scale*(y*.964-x*.267)-50+'px'
    }
    frame=requestAnimationFrame(draw)
    this.cleanup=()=>{events.abort();resize.disconnect();cancelAnimationFrame(frame)}
  }
  disconnectedCallback(){this.cleanup()}
}
customElements.define('milky-way',MilkyWay)
