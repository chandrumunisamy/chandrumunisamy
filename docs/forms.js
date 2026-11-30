// Closed strips and open sheets share the same camera and directional light.
const tau = 2 * Math.PI;
const palette = [[255,127,61],[170,152,255],[90,215,235],[192,230,92],[249,139,188],[249,211,100]];
function mesh(uCount,vCount,sample,faces) {
  const grid = Array.from({length:uCount+1},(_,i)=>Array.from({length:vCount+1},(_,j)=>sample(i/uCount,j/vCount)));
  for(let i=0;i<uCount;i++) for(let j=0;j<vCount;j++) faces.push([grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]]);
}
function shape(id) {
  const f=[], sin=Math.sin, cos=Math.cos;
  if(id===0) mesh(84,12,(u,v)=>{const a=tau*u,b=tau*v, r=.62+.21*cos(3*a), tube=.109;return [(r+tube*cos(b))*cos(2*a),(r+tube*cos(b))*sin(2*a),.31*sin(3*a)+tube*sin(b)]},f);
  if(id===1) for(let k=0;k<8;k++) mesh(52,6,(u,v)=>{const a=tau*u,r=(.26+.072*k+.044*cos(tau*v))*(1+.17*cos(3*a));return [r*cos(a),r*sin(a),.57-.14*k+.032*sin(tau*v)+.14*cos(3*a+.16*k)]},f);
  if(id===2) for(let k=0;k<6;k++) mesh(14,8,(u,v)=>{const x=(u-.5)*1.53,y=(v-.5)*1.2;const t=(k-2.5)*.11;return [x*cos(t)-y*sin(t),y*cos(t)+x*sin(t),(k-2.5)*.17+.21*sin(4*u+v)+.15*x*x]},f);
  if(id===3) for(let k=0;k<3;k++) mesh(80,8,(u,v)=>{const a=tau*u,b=tau*v;const r=.56+.12*cos(b)+.075*cos(10*a+k*.3);return [r*cos(a),r*sin(a),.19*(k-1)+.105*sin(b)]},f);
  if(id===4) for(let k=0;k<6;k++) mesh(42,7,(u,v)=>{const a=2.8*u+k*tau/6,b=tau*v,r=.22+.42*sin(Math.PI*u)+.051*cos(b);return [r*cos(a),r*sin(a),(u-.5)*1.6+.06*sin(b)]},f);
  if(id===5) for(let k=0;k<2;k++) mesh(62,12,(u,v)=>{const a=tau*u,b=tau*v;const r=.49+.108*cos(b);const x=r*cos(a),y=r*sin(a),z=.12*sin(b);return k?[x*.9+.21,z+.15,y]:[x-.21,y,z]},f);
  return f;
}
const models=palette.map((_,id)=>shape(id));
export function draw(canvas,id,angle=0,tilt=0) {
  const ctx=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  const a=.52+angle, b=.77+tilt, ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const scale=Math.min(w*.47,h*.50);
  const project=([x,y,z])=>{const X=ca*x-sa*y,Y=sa*x+ca*y;return [w/2+scale*X,h*.51+scale*(Y*sb-z*cb),Y*cb+z*sb]};
  const faces=models[id].map(face=>{const points=face.map(project);return {points,z:points.reduce((s,p)=>s+p[2],0)}}).sort((p,q)=>p.z-q.z);
  const rgb=palette[id];
  for(const {points:p} of faces){
    const u=[(p[1][0]-p[0][0])/scale,(p[1][1]-p[0][1])/scale,p[1][2]-p[0][2]],v=[(p[3][0]-p[0][0])/scale,(p[3][1]-p[0][1])/scale,p[3][2]-p[0][2]];
    let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
    const n=Math.hypot(nx,ny,nz)||1, sign=nz<0?-1:1; nx*=sign/n;ny*=sign/n;nz*=sign/n;
    const diffuse=Math.max(0,-.46*nx-.62*ny+.62*nz);
    const spec=Math.pow(Math.max(0,-.31*nx-.43*ny+.85*nz),15);
    const color=rgb.map(c=>Math.min(255,Math.round(c*(.30+.66*diffuse)+105*spec)));
    ctx.fillStyle='rgb('+color.join(',')+')';ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<4;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba('+color.join(',')+',.85)';ctx.lineWidth=.65;ctx.stroke();
  }
}
