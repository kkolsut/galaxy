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
    // Store all populations in the same 3D coordinates. The stellar
    // image uses screen pixels, independent of the size of the orbit.
    const points=[], clouds=[]
    const palette=['#87acff','#b4ceff','#ffe2c8','#ffffff','#b8a5ff']
    function star(x,y,z,color,light){
      const rgb=parseInt(color.slice(1),16)
      points.push(x,y,z,(rgb>>16)*light,((rgb>>8)&255)*light,(rgb&255)*light)
    }
    for(let i=0;i<58000;i++){
      const r=random()**.74*850, t=random()*tau
      const x=r*Math.cos(t),y=r*Math.sin(t)
      const fade=Math.min(1,(850-r)/300)
      const z=normal()*(i%9?16:47)
      if(i<1100) clouds.push([x,y,z,52+random()*84,r<325?'#ffac72':'#778aff',.026*fade])
      else star(x,y,z,palette[i%5],(.08+random()**4*1.35)*fade)
    }
    const armAngle=(arm,r)=>arm*tau/4+3.85*Math.log(r/195)+.13*Math.sin(r/55+arm)
    // Young stars cluster in thinner, irregular spiral arms.
    for(let i=0;i<2400;i++){
      const arm=i%4,r=150+random()*630
      const t=armAngle(arm,r)+normal()*.085
      const x=r*Math.cos(t),y=r*Math.sin(t),z=normal()*10
      const a=Math.min(1,(r-150)/95,(780-r)/190)*(.68+.32*Math.sin(r/30+arm*4))
      const color=i%11===0?'#ff659e':i%3?'#669eff':'#aba2ff'
      clouds.push([x,y,z,18+random()*74,color,a*.108])
      for(let j=0;j<20;j++){
        star(x+normal()*21,y+normal()*21,z+normal()*7,palette[j%5],a*(.17+random()**4*2))
      }
    }
    for(let i=0;i<11000;i++){
      const x=normal()*143,y=normal()*44,z=normal()*23
      const u=x*Math.cos(.43)-y*Math.sin(.43),v=x*Math.sin(.43)+y*Math.cos(.43)
      if(i<320) clouds.push([u,v,z,69,'#ffb16e',.034])
      else star(u,v,z,'#ffce98',random()*.55)
    }
    for(let i=0;i<3400;i++) star(normal()*89,normal()*74,normal()*51,'#ffdaa5',random()*.81)
    // Offset dark dust slightly from the luminous arms.
    const dust=[]
    for(let i=0;i<1100;i++){
      const r=164+random()*570
      const t=armAngle(i%4,r)+.15+normal()*.056
      dust.push([r*Math.cos(t),r*Math.sin(t),normal()*5,10+random()*42,.23])
    }
    // Place knots of ionized gas and ragged dust rims along the arms.
    // The local tangent stretches each complex in the direction of the arm.
    for(let i=0;i<52;i++){
      const r=215+random()*470,t=armAngle(i%4,r)+normal()*.14
      const x=r*Math.cos(t),y=r*Math.sin(t),z=normal()*13
      const size=.5+random()**2*1.1
      const tx=Math.cos(t+1.32),ty=Math.sin(t+1.32)
      clouds.push([x,y,z,65*size,'#685aff',.38])
      for(let j=0;j<12;j++){
        const along=normal()*16*size
        const across=(normal()*6+4*Math.sin(along/8))*size
        const u=x+tx*along-ty*across,v=y+ty*along+tx*across
        const height=z+normal()*4
        clouds.push([u,v,height,(10+random()*18)*size,j%3?'#ff235e':'#ff699f',.43])
        dust.push([u-ty*14*size,v+tx*14*size,height,8*size+random()*9,.27])
        star(u,v,height,'#ceeaff',1.8)
      }
    }

    // Sample spherical globular clusters with a dense core and sparse halo
    // using the inverse cumulative mass of a truncated Plummer sphere.
    const haloStart=points.length
    const clusters=[]
    for(let i=0;i<18;i++){
      const t=i*2.4,r=170+random()*490
      const x=r*Math.cos(t),y=r*Math.sin(t)
      const z=(i%2?1:-1)*(110+random()*315)
      const radius=4+random()*6
      clusters.push([x,y,z,radius])
      for(let j=0;j<radius*42;j++){
        const d=radius/Math.sqrt((random()*.97)**(-2/3)-1)
        const h=2*random()-1,az=random()*tau,flat=d*Math.sqrt(1-h*h)
        const color=j%8===0?'#adcfff':j%3?'#ffe1ae':'#fff7e6'
        star(x+flat*Math.cos(az),y+flat*Math.sin(az),z+d*h,color,.22+random()**3*1.6)
      }
    }
    const stars=new Float32Array(points)
    points.length=0
    const layer=document.createElement('canvas').getContext('2d')
    const haze=document.createElement('canvas').getContext('2d')
    let pixels,ratio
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
        tilt+=(e.clientY-drag.clientY)*.006
        drag=e
      })
      on('wheel',e=>{e.preventDefault();this.zoomBy(Math.exp(-e.deltaY*.001))})
    }
    let previous=''
    const resize=new ResizeObserver(()=>{
      w=this.clientWidth;h=this.clientHeight
      ratio=Math.min(devicePixelRatio,1.6,Math.sqrt(3000000/(w*h)))
      for(const c of [sky,view]){
        c.canvas.width=w*ratio;c.canvas.height=h*ratio
        c.scale(ratio,ratio)
      }
      if(!view.canvas.width||!view.canvas.height)return
      layer.canvas.width=view.canvas.width
      layer.canvas.height=view.canvas.height
      pixels=layer.createImageData(layer.canvas.width,layer.canvas.height)
      haze.canvas.width=Math.ceil(w/3)
      haze.canvas.height=Math.ceil(h/3)
      haze.scale(1/3,1/3)
      previous=''
      for(let i=0;i<w*h/380;i++){
        const x=random()*w,y=random()*h,s=random()**6
        if(s>.94) glow(sky,x,y,7,'#75aaff',.4)
        sky.fillStyle=palette[i%5]
        sky.globalAlpha=.15+s*.8
        sky.beginPath();sky.arc(x,y,.5+s*.48,0,tau);sky.fill()
      }
    })
    resize.observe(this)
    const draw=time=>{
      frame=requestAnimationFrame(draw)
      if(!w||!h||time-last<32)return
      if(!drag&&!this.hasAttribute('paused'))angle+=Math.min(80,time-last)*.000038
      last=time
      const state=[angle,tilt,zoom,w,h].join()
      if(previous===state)return
      previous=state
      // Orbit a pinhole camera. Project the same basis for the glow,
      // stellar positions and Solar System marker, including below the disc.
      const scale=Math.min(w*1.08,h*1.48)/1700*zoom
      const cs=Math.cos(angle),sn=Math.sin(angle)
      const k=Math.sin(tilt),depth=Math.cos(tilt)
      const cr=Math.cos(.27),sr=Math.sin(.27)
      const ax=cr*cs+sr*k*sn,ay=-cr*sn+sr*k*cs,az=sr*depth
      const bx=-sr*cs+cr*k*sn,by=sr*sn+cr*k*cs,bz=cr*depth
      const dx=sn*depth/3200,dy=cs*depth/3200,dz=-k/3200
      const cx=w/2,cy=h*.48
      // Reduce overlap as the line of sight approaches the midplane.
      const inclination=Math.min(1,Math.abs(k)*2)
      const exposure=(.105+.895*inclination)/Math.max(1,zoom**.55)
      view.clearRect(0,0,w,h)
      haze.clearRect(0,0,w,h)
      haze.globalCompositeOperation='lighter'
      for(const [x,y,z,r,color,a] of clouds){
        const f=scale/(1-dx*x-dy*y-dz*z)
        glow(haze,cx+f*(ax*x+ay*y+az*z),cy+f*(bx*x+by*y+bz*z),r*f,color,a*exposure*.55)
      }
      glow(haze,cx,cy,187*scale,'#ff9848',.28)
      glow(haze,cx,cy,94*scale,'#ffe2ae',.63)
      glow(haze,cx,cy,40*scale,'#fff6d8',.85)
      view.drawImage(haze.canvas,0,0,w,h)

      // Distribute each point's light over neighbouring pixels for smooth
      // subpixel motion. Only brightness varies with distance and zoom.
      const {width,height,data}=pixels
      data.fill(0)
      const gain=(.045+.61*inclination)*Math.min(1.8,scale/.65)**1.35*ratio**1.5
      // Halo stars do not crowd together when the disk turns edge-on.
      const haloGain=.65*Math.min(1.7,scale/.65)**1.35*ratio**1.5
      for(let i=0;i<stars.length;i+=6){
        const x=stars[i],y=stars[i+1],z=stars[i+2]
        const perspective=1/(1-dx*x-dy*y-dz*z)
        const f=scale*perspective
        const u=(cx+f*(ax*x+ay*y+az*z))*ratio
        const v=(cy+f*(bx*x+by*y+bz*z))*ratio
        if(u<0||v<0||u>=width-1||v>=height-1)continue
        const ix=u|0,iy=v|0,fx=u-ix,fy=v-iy
        const light=(i<haloStart?gain:haloGain)*perspective
        for(let j=0;j<4;j++){
          const a=light*(j&1?fx:1-fx)*(j&2?fy:1-fy)
          const p=((iy+(j>>1))*width+ix+(j&1))*4
          data[p]+=stars[i+3]*a
          data[p+1]+=stars[i+4]*a
          data[p+2]+=stars[i+5]*a
          data[p+3]=255
        }
      }
      layer.putImageData(pixels,0,0)
      view.save()
      view.globalCompositeOperation='lighter'
      view.drawImage(layer.canvas,0,0,w,h)
      for(const [x,y,z,r] of clusters){
        const f=scale/(1-dx*x-dy*y-dz*z)
        const u=cx+f*(ax*x+ay*y+az*z),v=cy+f*(bx*x+by*y+bz*z)
        glow(view,u,v,r*f*4,'#ffb466',.25)
        glow(view,u,v,r*f*1.5,'#fff3cd',.51)
      }
      view.restore()

      // Reuse the low-resolution buffer for extinction so dust also
      // attenuates the pinpoints of light behind the clouds.
      haze.clearRect(0,0,w,h)
      haze.globalCompositeOperation='source-over'
      for(const [x,y,z,r,alpha] of dust){
        const distance=dx*x+dy*y+dz*z
        const f=scale/(1-distance)
        const opacity=alpha*(.2+.8*inclination)*Math.min(1,Math.max(0,.72+distance*6))
        glow(haze,cx+f*(ax*x+ay*y+az*z),cy+f*(bx*x+by*y+bz*z),r*f,'#080619',opacity)
      }
      view.drawImage(haze.canvas,0,0,w,h)
      const sun=423*scale/(1-dx*423)
      const px=cx+ax*sun,py=cy+bx*sun
      label.hidden=!this.hasAttribute('marker')||px<0||px>w||py<0||py>h
      const flip=px+178>w
      label.style.transform=flip?'translateX(-100%) scaleX(-1)':''
      label.firstElementChild.style.transform=flip?'scaleX(-1)':''
      label.style.left=px+(flip?-82:82)+'px'
      label.style.top=py-50+'px'
    }
    frame=requestAnimationFrame(draw)
    this.cleanup=()=>{events.abort();resize.disconnect();cancelAnimationFrame(frame)}
  }
  disconnectedCallback(){this.cleanup()}
}
customElements.define('milky-way',MilkyWay)
