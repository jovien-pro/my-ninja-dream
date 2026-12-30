// Both workshops paint in display colours. Shape their large planes in this
// space, then take the result back through the inverse film curve just once.
export const portrait = `
uniform vec3 portraitKey;

// Project a metre at the figure's depth into the current view. At 4 m
// vertically we see a full body. At 10 m, details have merged into a
// few pixels. Use broad gradients in both cases, even with no shadow map.
float bodyView(float d){
 return smoothstep(1.38,4.25,spanPerMetre*d);
}
vec3 tailorLight(vec3 c,vec3 base,vec3 n,vec3 v,float key,float cover,float ao,float wide,bool hide,bool metal){
 // Raking light from the left shapes each sleeve and leg. Keep it
 // separate from the sun, which can be directly behind the player.
 float nl=dot(n,portraitKey);
 float upper=clamp(.47+.53*n.y,0.,1.);
 float turn=.53*clamp(nl+.06,0.,1.)+.47*smoothstep(.08,.255,nl);
 float direct=key*max(0.,dot(n,sun));
 float diffuse=clamp(.79*turn+.28*upper+.14*direct,0.,1.);
 float light=diffuse*(.56+.44*cover);
 vec3 slope=mix(vec3(.44,.49,.63),vec3(1.40,1.31,1.19),light);
 float contrast=(.59+.41*wide)*(metal?.45:1.);
 c*=mix(vec3(1.),slope,contrast);
 // A broad textile highlight is still several pixels across on dark
 // cuffs. Bias it towards the dye so the shadows keep their colour.
 float facing=clamp(dot(n,v),0.,1.);
 float fibre=max(0.,dot(n,normalize(portraitKey+v*.49)));
 float ridge=fibre*fibre; ridge*=ridge; ridge*=ridge;
 float side=smoothstep(.10,.84,-nl+.48*n.y)*(1.-smoothstep(.05,.46,facing));
 float value=dot(base,vec3(.30,.56,.14));
 vec3 dye=.42*base+.58*vec3(.65,.78,1.);
 vec3 sky=mix(vec3(1.),vec3(.43,.58,.82),night)*mix(vec3(1.),vec3(1.,.79,.65),dusk);
 float rim=side*(.14+.50*value);
 float gloss=ridge*(hide?.123:.081)*(1.-.58*value);
 c+=sky*dye*(gloss+rim)*contrast*cover*ao;
 return c;
}

// Preserve the contrast of dark clothes across a street. Restore
// the full atmospheric perspective at long range.
float actorHaze(float d,float y){
 float amount=haze(d,y);
 return amount*mix(.36,1.,smoothstep(19.,58.,d));
}

// Wrapped light with a second, narrower step: a readable shadow boundary
// on the lower cheek without reducing the whole face to two colours.
float rollLight(float x){
 float diffuse=clamp(.24+.76*x,0.,1.);
 return .72*diffuse+.28*smoothstep(-.09,.28,x);
}
vec3 skinLight(vec3 base,vec3 n,vec3 v,float key,float sky,float ao,float talk,bool portraitFace){
 if(portraitFace)sky=mix(.28,1.,sky);
 float front=clamp(dot(n,v),0.,1.);
 float slope=dot(n,portraitKey);
 float nl=dot(n,sun);
 float pool=rollLight(slope)*(.55+.45*sky);
 float sunlit=rollLight(nl)*key;
 float direct=(.23-.15*talk)*sunlit;
 float lit=clamp(.855*pool+direct*(1.-.41*pool)+.085*n.y+.05*front,0.,1.);
 // The cel boundary is anchored to the broad turn of a cheek or arm.
 // The narrower light plane separates a brow from the shadow below it.
 float plane=slope+.18*n.y+.14*front+.09*direct;
 // A softer transition on the facial mesh keeps a narrow bridge from
 // splitting into two flat planes during a turn. Limbs retain the hard edge.
 float faceLight=portraitFace?smoothstep(-.04,.36,plane):smoothstep(.115,.227,plane);
 lit=mix(lit,faceLight*(.72+.28*sky),portraitFace?.27:.41);
 if(portraitFace)lit=.092+.908*lit;
 float flesh=smoothstep(.018,.21,base.r-base.b);
 vec3 shadow=mix(vec3(.69,.73,.83),vec3(.793,.629,.643),flesh);
 vec3 light=mix(vec3(1.055,1.034,1.012),vec3(1.07,1.025,.992),flesh);
 // Warmth at the turn of the cheek, reflected light at the jaw.
 vec3 tint=mix(shadow,light,lit);
 tint+=flesh*vec3(.045,-.012,-.024)*(4.*lit*(1.-lit));
 tint+=vec3(.074,.042,.034)*max(-n.y,0.);
 tint*=mix(.78,1.,ao)*mix(.91,1.,sky);
 // At full-body scale the same light also shapes bare arms, hands
 // and legs. The close portrait keeps the original skin palette.
 float wide=bodyView(distance(eye,p));
 tint*=mix(vec3(1.),mix(vec3(.90,.84,.86),vec3(1.051,1.038,1.03),lit),wide);
 vec3 tone=base*tint;
 // A broad, soft reflection follows the actual bridge and cheekbone.
 float h=max(0.,dot(n,normalize(portraitKey+v)));
 float gloss=.016*pow(h,10.)+.018*smoothstep(.938,.988,h);
 tone+=vec3(1.,.895,.794)*gloss*sky*ao*(.34+.66*base.g);
 float edge=pow(1.-front,3.)*smoothstep(.0,.68,-slope+.66*n.y);
 tone+=vec3(.185,.204,.248)*edge*ao*(portraitFace?.32:1.);
 tone*=mix(vec3(1.),vec3(1.,.898,.81),dusk*(1.-.52*talk));
 tone*=mix(vec3(1.),vec3(.58,.68,.87),night*(1.-.52*talk));
 return sceneColor(tone);
}

vec3 skinLight(vec3 base,vec3 n,vec3 v,float key,float sky,float ao,float talk){
 return skinLight(base,n,v,key,sky,ao,talk,false);
}

// Directional grazing light picks up a single shoulder, the silhouette of
// the hair and the top of a collar. Avoid a uniform halo around the model.
vec3 separation(vec3 base,vec3 n,vec3 v,float ndv){
 float facing=dot(n,portraitKey);
 float rim=pow(1.-ndv,2.4)*smoothstep(.0,.8,-facing+.85*n.y);
 vec3 colour=mix(vec3(.19,.254,.32),vec3(.345,.172,.088),dusk);
 return rim*mix(colour,vec3(.081,.152,.27),night)*(.42+.58*base);
}
`
