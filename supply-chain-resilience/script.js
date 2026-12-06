const CONFIG={weeks:52,demand:100,lead:2,capacity:130,hold:1,lost:5,supplierCost:150,startInv:300};

function rng(seed){return function(){seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}}

function simulate(p){
  const r=rng(42), c=CONFIG;
  let inv=c.startInv, pipe=Array(c.lead).fill(c.demand);
  const out={inv:[],dem:[],lostW:0,lost:0,sold:0,cost:0,invSum:0};
  for(let t=0;t<c.weeks;t++){
    inv+=pipe.shift();
    const d=Math.max(0,Math.round(c.demand*(1+(r()*2-1)*p.V/100)));
    const sold=Math.min(inv,d), lost=d-sold;
    inv-=sold;
    const down=t>=p.T&&t<p.T+p.D;
    const cap=down?c.capacity*(p.N-1)/p.N:c.capacity;
    const position=inv+pipe.reduce((a,b)=>a+b,0);
    const target=c.demand*(c.lead+1)+p.S;
    pipe.push(Math.min(Math.max(0,target-position),cap));
    out.inv.push(inv);out.dem.push(d);
    out.sold+=sold;out.lost+=lost;out.invSum+=inv;
    if(lost>0)out.lostW++;
    out.cost+=inv*c.hold+lost*c.lost+(p.N-1)*c.supplierCost;
  }
  out.fill=out.sold/(out.sold+out.lost)*100;
  out.avgInv=out.invSum/c.weeks;
  return out;
}
function rating(f){return f>=98?["High","var(--ac)"]:f>=90?["Medium","#ba7517"]:["Low","var(--bad)"]}

const $=id=>document.getElementById(id);
function params(){return{N:+$('N').value,S:+$('S').value,T:+$('T').value,D:+$('D').value,V:+$('V').value}}
function draw(res,p){
  const cv=$('ch'),dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;
  cv.width=w*dpr;cv.height=h*dpr;
  const g=cv.getContext('2d');g.scale(dpr,dpr);g.clearRect(0,0,w,h);
  const st=getComputedStyle(document.documentElement);
  const col=n=>st.getPropertyValue(n).trim();
  const L=40,B=22,T=8,R=8,pw=w-L-R,ph=h-B-T,n=res.inv.length;
  const max=Math.max(...res.inv,...res.dem,100)*1.1;
  const X=i=>L+i/(n-1)*pw,Y=v=>T+ph-v/max*ph;
  g.fillStyle=col('--band');g.fillRect(X(p.T),T,Math.max(0,X(Math.min(p.T+p.D,n-1))-X(p.T)),ph);
  g.strokeStyle=col('--bd');g.fillStyle=col('--mut');g.font='11px system-ui';g.lineWidth=1;
  for(let k=0;k<=4;k++){const v=max*k/4,y=Y(v);g.beginPath();g.moveTo(L,y);g.lineTo(w-R,y);g.stroke();g.fillText(Math.round(v),4,y+4)}
  for(let i=0;i<n;i+=10)g.fillText('W'+i,X(i)-8,h-6);
  const line=(a,c,dash)=>{g.beginPath();g.setLineDash(dash||[]);g.strokeStyle=c;g.lineWidth=2;a.forEach((v,i)=>i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v)));g.stroke();g.setLineDash([])};
  line(res.dem,col('--mut'),[4,4]);line(res.inv,col('--ln'));
}
function run(){
  const p=params();
  [['N','vN'],['S','vS'],['T','vT'],['D','vD'],['V','vV']].forEach(([a,b])=>$(b).textContent=$(a).value);
  const r=simulate(p),rt=rating(r.fill);
  $('kF').textContent=r.fill.toFixed(1)+'%';
  $('kW').textContent=r.lostW;
  $('kI').textContent=Math.round(r.avgInv);
  $('kC').textContent=Math.round(r.cost).toLocaleString();
  $('kR').textContent=rt[0];$('kR').style.color=rt[1];
  draw(r,p);
}
function compare(){
  const p=params();
  const rows=[["Single supplier, low buffer",{N:1,S:50}],["Single supplier, high buffer",{N:1,S:500}],
              ["Dual sourcing, low buffer",{N:2,S:50}],["Dual sourcing, medium buffer",{N:2,S:200}],["Four suppliers, low buffer",{N:4,S:50}]];
  let h="<tr><th>Strategy</th><th>Fill rate</th><th>Stock-out weeks</th><th>Total cost</th><th>Resilience</th></tr>";
  rows.forEach(([name,o])=>{const r=simulate({...p,...o});h+=`<tr><td>${name}</td><td>${r.fill.toFixed(1)}%</td><td>${r.lostW}</td><td>${Math.round(r.cost).toLocaleString()}</td><td>${rating(r.fill)[0]}</td></tr>`});
  $('tb').innerHTML=h;
}
['N','S','T','D','V'].forEach(id=>$(id).addEventListener('input',run));
$('cmp').addEventListener('click',compare);
window.addEventListener('resize',run);
run();compare();
