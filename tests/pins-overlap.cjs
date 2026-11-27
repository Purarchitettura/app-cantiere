// Verifica che nei rapporti i segnaposto (con il nome dentro) non si sovrappongano mai.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const src=html.slice(html.indexOf('function layoutPins('),html.indexOf('function roundRect('));
const ops=[];const ctx2d={set font(v){this._f=v},get font(){return this._f},measureText:t=>({width:t.length*parseFloat(this?._f||'13')*0.6}),beginPath(){},moveTo(){},lineTo(){},stroke(){},fill(){},arc(x,y,r){ops.push({x,y,r})},fillText(){},};
ctx2d.measureText=function(t){return{width:t.length*parseFloat(/(\d+(\.\d+)?)px/.exec(this._f)[1])*0.62}};
const c={Math};vm.createContext(c);vm.runInContext(src+';this.layoutPins=layoutPins;this.drawPinsCanvas=drawPinsCanvas;',c);
const W=1600,H=1000,unit=Math.max(W,H)/760;
const scen={
 'stesso punto x6':Array.from({length:6},()=>[.5,.5]),
 'grappolo vicino':[[.30,.40],[.305,.402],[.31,.41],[.298,.395],[.32,.40],[.315,.39],[.302,.415]],
 'angolo':[[0,0],[.005,0],[0,.008],[.01,.01]],
 'bordo destro':[[1,.5],[.995,.505],[.998,.49]],
 'fitti 30':Array.from({length:30},(_,i)=>[.4+(i%6)*.012,.4+Math.floor(i/6)*.012]),
 'sparsi':[[.1,.1],[.9,.9],[.5,.2]]
};
for(const [nome,pts] of Object.entries(scen)){
 ops.length=0;
 const points=pts.map(([x,y],i)=>({x,y,pointLabel:'P'+(i+1)}));
 c.drawPinsCanvas(ctx2d,W,H,points,unit);
 const big=ops.slice(-points.length); // gli ultimi archi sono i cerchi dei segnaposto
 for(let i=0;i<big.length;i++){
  const a=big[i];assert.ok(a.x-a.r>=-0.5&&a.y-a.r>=-0.5&&a.x+a.r<=W+0.5&&a.y+a.r<=H+0.5,nome+': cerchio fuori dalla planimetria');
  for(let j=i+1;j<big.length;j++){const b=big[j];assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=a.r+b.r-0.5,`${nome}: ${i+1} e ${j+1} sovrapposti`);}
 }
 const sparsi=nome==='sparsi';if(sparsi)assert.equal(ops.length,points.length,'punti distanti: nessuno spostamento');
}
console.log('PASS: segnaposto e nomi senza sovrapposizioni (stesso punto, grappoli, angoli, bordi, 30 punti fitti, punti distanti fermi).');
