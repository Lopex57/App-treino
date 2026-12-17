// Esquemas de movimento originais. Coordenadas do ombro, quadril,
// joelho, tornozelo, cotovelo e mão num plano de 120 × 110 unidades.
const standing=[52,32,52,61,52,80,52,99,52,49,55,65]
const seat=[39,32,39,61,63,61,63,83,39,49,52,61]
const floor=[29,87,58,87,77,68,95,92,39,83,50,81]
const poses={
  squat:[[51,28,51,57,55,78,55,99,43,42,51,27],[49,47,33,73,62,72,55,99,36,57,49,46]],
  lunge:[[52,32,52,61,66,77,80,99,52,49,56,66],[52,45,52,74,79,74,80,99,52,62,56,79]],
  legpress:[[22,55,38,79,60,62,80,43,20,71,38,78],[22,55,38,79,39,51,61,62,20,71,38,78]],
  legcalf:[[22,55,38,79,60,62,80,43,20,71,38,78],[22,55,38,79,60,62,80,43,20,71,38,78]],
  extension:[seat,[39,32,39,61,63,61,87,62,39,49,52,61]],
  calf:[[39,42,39,71,63,71,63,94,39,59,55,68],[39,39,39,68,63,68,63,91,39,56,55,65]],
  legcurl:[[84,62,56,62,32,62,9,62,91,75,100,61],[84,62,56,62,32,62,29,39,91,75,100,61]],
  crunch:[[56,41,51,70,57,93,33,93,70,50,66,34],[72,62,45,72,57,93,33,93,73,78,81,66]],
  floor:[floor,[34,70,58,87,77,68,95,92,46,68,59,69]],
  bridge:[floor,[29,87,57,75,82,65,95,92,44,89,60,90]],
  thrust:[[28,65,51,83,77,76,80,96,35,79,51,83],[28,65,54,65,80,65,80,90,41,76,54,65]],
  bench:[[29,63,59,63,83,63,92,91,39,76,38,56],[29,63,59,63,83,63,92,91,31,46,33,28]],
  incline:[[35,42,54,66,78,66,89,91,47,56,48,36],[35,42,54,66,78,66,89,91,37,25,39,9]],
  fly:[[60,60,60,77,72,84,73,99,42,56,23,52],[60,60,60,77,72,84,73,99,52,43,56,25]],
  push:[seat.slice(0,8).concat([34,47,48,34]),seat.slice(0,8).concat([57,33,75,33])],
  pushup:[[79,60,50,75,31,85,12,95,79,78,79,96],[79,85,48,89,30,92,12,95,62,91,79,96]],
  pull:[[39,45,39,74,63,74,63,96,49,29,56,12],[39,45,39,74,63,74,63,96,44,61,56,44]],
  pullup:[[48,43,48,70,49,89,31,101,52,26,59,9],[48,22,48,49,49,68,31,80,65,26,59,9]],
  row:[[29,43,29,73,55,70,80,73,47,48,65,52],[29,43,29,73,55,70,80,73,18,57,37,58]],
  bent:[[66,41,44,60,56,79,45,98,66,59,66,77],[66,41,44,60,56,79,45,98,48,40,55,56]],
  press:[[52,44,52,72,52,86,52,100,70,47,70,29],[52,44,52,72,52,86,52,100,57,26,54,9]],
  lateral:[standing,[52,32,52,61,52,80,52,99,70,32,88,32]],
  rear:[[52,32,52,61,52,80,52,99,61,33,64,34],[52,32,52,61,52,80,52,99,70,32,88,32]],
  front:[standing,[52,32,52,61,52,80,52,99,70,32,88,32]],
  curl:[standing,[52,32,52,61,52,80,52,99,55,49,65,34]],
  triceps:[[52,32,52,61,52,80,52,99,56,49,74,47],[52,32,52,61,52,80,52,99,56,49,59,66]],
  french:[[52,43,52,71,52,85,52,99,49,25,35,36],[52,43,52,71,52,85,52,99,49,25,49,8]]
}
export function figure(x,t=.73) {
  const k=x.pose, pair=poses[k]
  if(!pair || x.id.startsWith('custom-')) return '<svg viewBox="0 0 100 100"><path d="M12 50h76M21 29v42M32 22v56M68 22v56M79 29v42" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>'
  const [a,b,c,d,e,f,g,h,i,j,l,m]=pair[0].map((v,n)=>v+(pair[1][n]-v)*t)
  const line=(points,w,color)=>'<polyline points="'+points.join(' ')+'" stroke-width="'+w+'" stroke="'+color+'"/>'
  const ink='#20342f',metal='#7e908c',skin='#e9b88a',green='#18966b'
  const dot=(u,v,r,color)=>'<circle cx="'+u+'" cy="'+v+'" r="'+r+'" fill="'+color+'"/>'
  const rack=(...p)=>line(p,5,ink)
  const weight=(u,v)=>dot(u,v,7,ink)+dot(u,v,3,metal)
  const cable=(...p)=>line(p,1.8,metal)
  const has=(...keys)=>keys.includes(k)
  let art=line([6,103,114,103],2,'#d6dedb')
  if(has('extension','calf','push','pull','row','bench','incline','thrust','legcurl')){
    const y=k==='thrust'?72:d+7
    art+=rack(26,y,26,100)+rack(15,y,k==='thrust'?31:k==='legcurl'?94:k==='row'?42:67,y)
    if(has('extension','calf','push','incline')) art+=rack(c-8,d,a-8,b-5)
    if(has('extension','legcurl')) art+=line([e,f,g,h],3,metal)+weight(g,h)
    if(k==='calf') art+=rack(90,101,90,f-9,e,f-9)
  }
  if(has('legpress','legcalf')){
    const z=k==='legcalf'?t*4:0
    art+=rack(12,54,33,86,50,86)+line([44,98,108,34],4,metal)+rack(g-4+z,h-19-z,g+19+z,h+4-z)
  }
  if(has('crunch','triceps','row','pull')||x.id==='cablecurl'){
    const y=k==='row'?51:x.id==='cablecurl'?98:9
    art+=rack(103,100,103,9,96,9)+cable(l,m,k==='pull'?l:96,y,103,y)
    if(k==='pull') art+=rack(55,7,100,7)
  }
  if(k==='pullup') art+=rack(30,8,88,8)
  if(k==='lunge') art+=line([c,d,35,78+17*t,13,98],9,metal)
  const toe=k==='legcalf'?[g+2+4*t,h-12-4*t]:has('legpress')?[g-3,h-11]:has('crunch','pushup')?[g-5,99]:[g+10,Math.min(h+3,100)]
  art+=line([c,d,e,f,g,h],9,ink)+line([g,h,...toe],7,ink)
  const direction=Math.atan2(b-d,a-c)
  const hx=a+Math.cos(direction)*13,hy=b+Math.sin(direction)*13
  art+=line([a,b,hx,hy],7,skin)+dot(hx,hy,8,skin)+dot(hx-2,hy-3,6.6,ink)
  art+=line([c,d,a,b],15,green)+line([c,d,e,f],11,ink)
  const arm=(u,v,w,y)=>line([a,b,u,v,w,y],7,skin)+line([a,b,a+(u-a)*.42,b+(v-b)*.42],9,green)
  art+=arm(i,j,l,m)
  if(has('lateral','rear','fly','press')){
    art+=arm(2*a-i,j,2*a-l,m)
    if(x.equipment==='Halteres') art+=weight(2*a-l,m)
  }
  if(x.id==='goblet') art+=weight(a+10,b+6)
  if(x.equipment==='Halteres'||x.equipment==='Barra') art+=weight(l,m)
  return '<svg aria-hidden="true" viewBox="0 0 120 110" fill="none" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>'
}
