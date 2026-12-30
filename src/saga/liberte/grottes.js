import { V, CLIFF, LIGHT, WOOD, GOLD, METAL, CLOTH, tint } from '../../geo.js'

// On either side of the training meadow. An open mouth, a high vault with
// a walkable cap, and a different seam of crystals by each underground lock.
export function caves({b,hit}, solids) {
  for (const side of [-1,1]) {
    const x = side*27, z = 2, stone = side<0?0x555868:0x614d42
    const gem = side<0?0x63efd0:0xffac62
    const rock = (dx,y,dz,w,h,d,k) => b.ball(x+dx,y,z+dz,w,h,d,tint(stone,k),CLIFF,10,
      (p,a,j)=>{ p.x+=.12*Math.cos(j*2.7+a*3); p.z+=.11*Math.sin(j+a*4.2) })
    for(let i=0;i<6;i++) {
      const dz = -4+i*1.76
      for(const s of [-1,1]) {
        rock(4.5*s,1.66,dz,2.1,3.8,1.72,.87+.08*(i%3))
        rock(6*s,.4,dz,2.31,2.21,1.45,1.21)
        rock(3.82*s,4.36,dz,2.3,1.78,1.55,1.12)
        for(let j=0;j<3;j++) b.ball(x+s*(2.45+j*.34),.1,z+dz+.4*Math.sin(i+j),.39,.31,.32,0x617050,CLIFF,6)
      }
      rock(0,5.64,dz,4.34,1.35+.18*(i%2),1.69,1.2-.058*i)
      for(let j=0;j<4;j++) {
        const a = i*5.7+j*2.1
        b.pipe([V(x+Math.sin(a)*2.1,4.92,z+dz),V(x+Math.sin(a)*2.05,3.79+.33*Math.cos(a),z+dz+.1)],[.32,.014],stone,CLIFF,5)
      }
    }
    for (const s of [-1,1]) {
      hit(x+s*4.45,z+.3,1.97,5.72,5.52)
      hit(x+s*6.92,z+.3,1.16,5.1,2.29)
    }
    solids.push({x,z:z+.35,w:3.85,d:5.72,h:6.83,column(u,v,head,range) {
      if (range) range.under = 4.13
      return head < 4.13 ? -Infinity : 6.83
    }})
    for(let i=-1;i<=1;i++)rock(i*2.15,2,-4.65,2.48,4.56,1.73,1+.11*i)
    hit(x,z-4.65,3.42,1.5,6.12)
    for (const s of [-1,1]) for (const dz of [-2,1.9,5.25]) {
      for(let i=-1;i<=1;i++){
        const at = x+s*(2.14+.26*i)
        b.pipe([V(at,.01,z+dz),V(at+i*.16,.69+.13*i,z+dz),V(at+i*.21,1.13+.14*i,z+dz)],[.16,.22,.006],i===0?gem:tint(gem,.72),i===0?LIGHT:METAL,5)
      }
    }
    // The pair of seals can be read from outside the arch.
    const lintel=z+5.73
    for(const s of [-1,1]) {
      b.pipe([V(x+s*.86,3.8,lintel),V(x+s*.86,5.31,lintel)],.048,0xc5a264,CLOTH)
      for (let j=0;j<4;j++) b.box(x+s*.86,4.27+j*.08,lintel,.15,.035,.15,0x52241a,.01,WOOD)
    }
    b.box(x,3.77,lintel,2.52,.88,.17,0x382415,.055,WOOD)
    b.box(x,3.77,lintel+.093,2.36,.74,.018,0x163337,.01,METAL)
    for (const s of [-1,1]) {
      b.box(x,3.77+.379*s,lintel+.11,2.42,.042,.04,0xc59244,.012,GOLD)
      b.box(x+1.176*s,3.77,lintel+.11,.042,.76,.04,0xc59244,.012,GOLD)
      for(const d of [-1,1])b.ball(x+1.054*s,3.77+.24*d,lintel+.13,.048,.048,.018,0xf2bc59,GOLD,8)
    }
    for(let i=0;i<(side<0?2:3);i++) b.ring(x+(i-(side<0?.5:1))*.58,3.77,lintel+.137,.196,.196,.043,gem,LIGHT,24)
    const at = z-1.6
    b.box(x,.45,at,1.7,.86,1.1,0x4c271d,.075,WOOD)
    for(let i=0;i<4;i++) b.box(x,.16+i*.18,at+.55,1.63,.163,.04,0x965130,.01,WOOD)
    b.box(x,.95,at,1.78,.24,1.15,0x81381e,.061,WOOD)
    for(const s of [-1,1]) {
      b.box(x+s*.61,.56,at,.14,1.08,1.2,0x333031,.022,METAL)
      for(const y of [.22,.66,.97]) b.ball(x+s*.61,y,at+.604,.042,.042,.015,0xecc270,GOLD,8)
    }
    b.box(x,.8,at+.6,.27,.39,.061,0xf2bc59,.03,GOLD)
    b.box(x,.79,at+.64,.055,.14,.012,0x26202b,0,METAL)
    hit(x,at,.85,.58,1.07)
  }
}
