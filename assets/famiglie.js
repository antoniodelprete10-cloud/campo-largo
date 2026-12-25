(function(){var R=Radar,host=document.getElementById("alb");
Promise.all([R.loadCSV(DATA+"famiglie.csv"),R.loadCSV(DATA+"leader.csv"),R.loadCSV(DATA+"storie.csv"),R.loadCSV(DATA+"rotte.csv"),R.loadCSV(DATA+"svolte.csv")]).then(function(q){
  var sp=function(s){return s?s.split(","):[];};
  var N=q[0].map(function(r){return{id:r.id,n:r.Nome,b:r.Breve,a:+r.Anno,t:R.num(r.Quando),v:r.Rotta,c:r.Colore,da:sp(r.Da)};});
  var L=q[1].map(function(r,i){return{id:r.id,n:r.Partito,b:r.Partito,a:+r.Anno,t:R.num(r.Quando),v:r.Rotta,x:i,c:r.Colore,da:sp(r.Da),lead:1};});
  var by={};N.concat(L).forEach(function(d){by[d.id]=d;});
  // le svolte: tappe del racconto che stanno sulla rotta di un partito
  var S=q[4].map(function(r){return{id:r.id,n:r.Nome,b:r.Breve,t:R.num(r.Quando),v:r.Rotta,di:r.Di,c:by[r.Di].c,sv:1};});S.forEach(function(d){by[d.id]=d;});
  // rotte: posizione sinistra-destra nel tempo, interpolata senza inventare picchi (cubica monotona)
  var K={};q[3].forEach(function(r){(K[r.rotta]=K[r.rotta]||[]).push([R.num(r.anno),R.num(r.posizione)]);});
  for(var kk in K)(function(p){var n=p.length,h=[],d=[],m=[];for(var i=0;i<n-1;i++){h[i]=p[i+1][0]-p[i][0];d[i]=(p[i+1][1]-p[i][1])/h[i];}
    for(i=0;i<n;i++)m[i]=i===0||i===n-1?0:d[i-1]*d[i]<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i]);p.m=m;})(K[kk]);
  function val(v,t){var p=K[v],n=p.length;if(t<=p[0][0])return p[0][1];if(t>=p[n-1][0])return p[n-1][1];var i=0;while(p[i+1][0]<t)i++;var h=p[i+1][0]-p[i][0],u=(t-p[i][0])/h,u2=u*u,u3=u2*u;
    return(2*u3-3*u2+1)*p[i][1]+(u3-2*u2+u)*h*p.m[i]+(-2*u3+3*u2)*p[i+1][1]+(u3-u2)*h*p.m[i+1];}
  var FINE=2026.98,E=[];
  function ed(s,t,v,a,b){E.push({s:by[s],t:by[t],v:v,a:a==null?by[s].t:a,b:b==null?by[t].t:b});}
  ed("pci","prc","prc",1990.3);ed("pci","pds","sin");ed("pds","ds","sin");ed("ds","pdn","sin");ed("dc","ppi","dc");ed("ppi","marg","dc");ed("marg","pdn","dc");
  ed("prc","sel","prc");ed("sel","si","prc");ed("si","avs","prc");ed("verdi","ev","verdi");ed("ev","avs","verdi");ed("rad","ri","rad");ed("ri","europa","rad");
  ed("europa","europa","rad",null,FINE);ed("pdn","iv","iv",2019.7,FINE);ed("pdn","pd","pd",null,FINE);
  ["avs","m5s","civico","piuuno"].forEach(function(k){ed(k,k,k,null,FINE);});ed("ulivo","piuuno","ulivo");E[E.length-1].dash=1;
  ed("pdn","iv","pd",null,2019.7);E[E.length-1].tinta=1; // il tratto comune Pd-Italia Viva
  function avi(d,o){o=o||{};if(o[d.id])return o;o[d.id]=1;d.da.forEach(function(s){avi(by[s],o);});return o;}
  var ST={};q[2].forEach(function(r){ST[r.id]=r;});
  var figli={};N.concat(L).forEach(function(t){t.da.forEach(function(k){(figli[k]=figli[k]||[]).push(t);});});
  function disc(d,o){if(o[d.id])return o;o[d.id]=1;(figli[d.id]||[]).forEach(function(t){disc(t,o);});return o;}
  function famiglia(d){if(d.sv){var f=famiglia(by[d.di]);f[d.id]=1;return f;}var o=avi(d,{}),z=disc(d,{});for(var k in z)o[k]=1;S.forEach(function(v){if(o[v.di])o[v.id]=1;});return o;}
  // il racconto: antenati e partiti di oggi in ordine di nascita, il Pd di oggi in chiusura
  var GIRO=N.concat(L.filter(function(d){return d.id!=="pd";})).concat(S).sort(function(a,b){return a.t-b.t;}).concat([by.pd]);
  var sel=null,FT={},passo=-1,on=false,tm=null,G={};
  var pop=document.createElement("div");pop.className="sto";pop.setAttribute("role","dialog");host.appendChild(pop);
  pop.addEventListener("click",function(e){e.stopPropagation();if(e.target.closest("button"))chiudi();});
  function apri(d){var s=ST[d.id];if(!s)return;pop.innerHTML='<button type="button" aria-label="Chiudi">×</button><small>'+s.Quando+"</small><h2>"+s.Titolo+"</h2><p>"+s.Testo+'</p><div class="cf"><b>'+s.Cifra+"</b><span>"+s.Nota+"</span></div>";
    pop.style.setProperty("--c",d.c);var W=host.clientWidth,nar=R.isNarrow(W),w=nar?Math.min(276,W-20):292;pop.style.width=w+"px";var h=pop.offsetHeight,p=G.pos(d),x,y,m=nar?14:28;
    if(d.lead&&!on&&passo<0){x=p[0]-w/2;y=G.yb-h-(nar?14:20);}else if(nar){x=p[0]-w/2;y=p[1]+22;if(y+h>G.yb-4)y=p[1]-h-20;}else{x=p[0]<W*.5?p[0]+m+66:p[0]-w-m-66;y=p[1]-h*.35;}
    pop.style.left=Math.max(0,Math.min(W-w,x))+"px";pop.style.top=Math.max(4,Math.min(G.yb-h+20,y))+"px";pop.classList.remove("on");void pop.offsetWidth;pop.classList.add("on");}
  function chiudi(){ferma();sel=null;pop.classList.remove("on");if(passo>=0){passo=-1;G.svela(null,800);}G.luce();tasti();}
  function scegli(d){ferma();if(passo>=0){passo=-1;G.svela(null,500);}if(sel===d){sel=null;pop.classList.remove("on");}else{sel=d;apri(d);}G.luce();tasti();}
  function vai(i){passo=i;sel=GIRO[i];pop.classList.remove("on");G.svela(i,900);G.luce();clearTimeout(tm);
    tm=setTimeout(function(){apri(GIRO[i]);if(on)tm=setTimeout(function(){if(i<GIRO.length-1)vai(i+1);else{ferma();tasti();}},1800+ST[GIRO[i].id].Testo.length*42);},R.reduced?0:650);tasti();}
  function ferma(){on=false;clearTimeout(tm);}
  var B={av:document.getElementById("rav"),ind:document.getElementById("rin"),suc:document.getElementById("rsu"),n:document.getElementById("rn")};
  function tasti(){B.av.innerHTML=on?"❚❚&ensp;Pausa":passo>=0?"►&ensp;Riprendi":"►&ensp;Avvia il racconto";B.n.textContent=passo>=0?(passo+1)+" di "+GIRO.length:"";}
  B.av.onclick=function(){if(on){ferma();tasti();}else{on=true;vai(passo<0||passo>=GIRO.length-1?0:passo+1);}};
  B.suc.onclick=function(){ferma();vai(Math.min(GIRO.length-1,passo+1));};B.ind.onclick=function(){ferma();vai(Math.max(0,passo-1));};
  // dove sta il simbolo rispetto alla rotta [dx,dy] e da che lato va il nome (l, r, t, b): prima computer, poi telefono
  var PO={pci:[0,0,"r",0,0,"r"],dc:[0,0,"r",0,0,"r"],rad:[0,0,"r",0,0,"r"],verdi:[122,-14,"r",78,-12,"r"],prc:[0,0,"l",0,0,"b"],pds:[0,0,"l",0,4,"b"],ppi:[0,0,"l",0,0,"r"],ulivo:[0,6,"r",14,13,"r"],ds:[0,0,"l",0,0,"l"],
    ri:[72,-26,"r",38,-18,"r"],marg:[72,26,"r",35,16,"r"],pdn:[0,0,"l",0,0,"l"],sel:[0,0,"l",0,0,"l"],si:[0,0,"l",0,0,"l"],ev:[-128,-6,"l",-66,-18,"b"],
    m5s:[0,0,"r",0,0,"r"],europa:[-56,-6,"b",0,0,"l"],iv:[-62,14,"b",-34,3,"l"],avs:[0,0,"l",0,0,"r"],
    rad94:[40,-22,"r",18,-18,"r"],pd14:[-26,0,"l",-14,0,"l"],m5s18:[34,0,"r",18,0,"r"],m5s24:[186,-14,"r",94,-12,"r"]};
  function draw(W,phase){
    var nar=R.isNarrow(W),cw=W/7,tw=cw-(nar?5:12),th=tw*1.28,rw=nar?5:9,top=nar?66:70,y84=nar?205:215,y27=nar?830:930,yb=y27+(nar?48:66),H=yb+th+(nar?50:52),rl=nar?12:18;
    var X=function(v){return cw*(v+.5);},P=d3.scaleLinear([0,6],nar?[30,W-34]:[62,W-52]),Y=d3.scaleLinear([1921,1984,2027],[top,y84,y27]);
    d3.select(host).select("svg").remove();
    var svg=d3.select(host).insert("svg",".sto").attr("width",W).attr("height",H).attr("role","img").attr("aria-label","Le rotte dei partiti del campo largo tra sinistra e destra dal 1921 a oggi. Il M5S tocca il punto più a destra con la Lega, 4,8 su 10 nel 2019, e nel 2024 scende a 3,3. Il Pd passa da 3,6 con Renzi a 2,9 con Schlein");
    var df=svg.append("defs");
    // asse politico
    svg.append("rect").attr("x",P(5)).attr("y",26).attr("width",W-P(5)).attr("height",y27-26).style("fill","var(--ink)").attr("opacity",.045);
    svg.append("line").attr("x1",P(5)).attr("x2",P(5)).attr("y1",26).attr("y2",y27).style("stroke","var(--grey-3)").attr("stroke-dasharray","2 4");
    [["\u2190 Sinistra",0,"start"],["Centro",P(5),"middle"],[nar?"\u2192":"Destra \u2192",W,"end"]].forEach(function(z){svg.append("text").attr("x",z[1]).attr("y",16).attr("text-anchor",z[2]).style("font-size",nar?"12px":"14px").style("font-weight",700).style("fill","var(--ink)").text(z[0]);});
    [1930,1950,1970,1984,1990,1995,2000,2005,2010,2015,2020,2025].forEach(function(a){svg.append("line").attr("x1",0).attr("x2",W).attr("y1",Y(a)).attr("y2",Y(a)).style("stroke","var(--rule)");
      if(a!==1984)svg.append("text").attr("class","tick-label").attr("x",0).attr("y",Y(a)-4).style("font-size",nar?"10px":"12px").text(a);});
    // duotono: ombre nel colore scuro del partito, luci quasi bianche
    L.forEach(function(d){var k=d3.rgb(d.c).darker(1.7),m=d3.rgb(d.c),h=d3.rgb(d3.interpolateRgb(d.c,"#fff")(.86)),f=df.append("filter").attr("id","duo-"+d.id).attr("color-interpolation-filters","sRGB");
      f.append("feColorMatrix").attr("type","matrix").attr("values",".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0");
      var t=f.append("feComponentTransfer");["R","G","B"].forEach(function(c){var j=c.toLowerCase();t.append("feFunc"+c).attr("type","table").attr("tableValues",[k,m,h].map(function(z){return(z[j]/255).toFixed(3);}).join(" "));});
      df.append("clipPath").attr("id","cl-"+d.id).append("rect").attr("x",X(d.x)-tw/2).attr("y",yb).attr("width",tw).attr("height",th).attr("rx",nar?5:8);});
    df.append("clipPath").attr("id","sipario").append("rect").attr("x",-20).attr("y",0).attr("width",W+40).attr("height",phase==="static"?H:0);
    var al=svg.append("g").attr("clip-path","url(#sipario)");
    var seg=function(v,a,b){var o=[],n=Math.max(2,Math.ceil((b-a)/(a<1984?4:.12)));for(var i=0;i<=n;i++){var t=a+(b-a)*i/n;o.push((i?"L":"M")+P(val(v,t)).toFixed(1)+","+Y(t).toFixed(1));}return o.join("");};
    E.forEach(function(e,i){e.g="gr"+i;var g=df.append("linearGradient").attr("id",e.g).attr("gradientUnits","userSpaceOnUse").attr("x1",0).attr("x2",0).attr("y1",Y(Math.max(1984,e.a))).attr("y2",Y(e.b));
      g.append("stop").attr("offset",0).attr("stop-color",e.t.id==="iv"&&!e.tinta?e.t.c:e.s.c);g.append("stop").attr("offset",1).attr("stop-color",e.tinta?e.s.c:e.t.c);
      var m=Math.max(1984,e.a);e.vecchio=e.a<1984?seg(e.v,e.a,1984):null;e.d=e.dash?"M"+P(val(e.v,e.a))+","+Y(e.a)+"L"+P(val(e.v,e.b))+","+Y(e.b):seg(e.v,m,e.b);
      if(e.b===FINE){var x0=P(val(e.v,FINE)),x1=X(e.t.x),y0=Y(FINE);e.d+="C"+x0+","+(y0+(yb-y0)*.6)+" "+x1+","+(yb-(yb-y0)*.6)+" "+x1+","+(yb+4);}});
    var ram=al.selectAll("g.r").data(E.slice().sort(function(a,b){return(b.dash||0)-(a.dash||0);})).join("g").attr("class","r mark").style("fill","none").attr("stroke-linejoin","round");
    ram.filter(function(e){return!e.dash;}).append("path").attr("d",function(e){return e.d;}).style("stroke","var(--bg)").attr("stroke-width",rw+(nar?2.5:4));
    ram.filter(function(e){return e.vecchio;}).append("path").attr("d",function(e){return e.vecchio;}).attr("stroke",function(e){return e.s.c;}).attr("stroke-width",rw).attr("opacity",.38);
    ram.append("path").attr("d",function(e){return e.d;}).attr("stroke",function(e){return"url(#"+e.g+")";}).attr("stroke-width",function(e){return e.dash?(nar?1.5:2):rw;}).attr("stroke-linecap",function(e){return e.dash?"butt":"round";}).attr("stroke-dasharray",function(e){return e.dash?"3 5":null;});
    ram.filter(function(e){return!e.dash;}).append("path").attr("class","corr").attr("d",function(e){return e.d;}).attr("stroke","#fff").attr("stroke-opacity",.7).attr("stroke-width",nar?1.3:2.2).attr("stroke-linecap","round").attr("stroke-dasharray","1 27");
    // simboli e svolte
    function qui(d){var o=PO[d.id]||[0,0,"r",0,0,"r"],k=nar?3:0;return{x:P(val(d.v,d.t)),y:Y(d.t),dx:o[k],dy:o[k+1],l:o[k+2]};}
    var ND=N.concat(S,L.filter(function(d){return PO[d.id];}));
    var nod=al.selectAll("g.n").data(ND).join("g").attr("class",function(d){return"n mark"+(d.sv?" sv":"");}).style("cursor","pointer").attr("tabindex",0).attr("role","button").attr("aria-label",function(d){return d.n+", "+Math.floor(d.t)+", apri la storia";});
    nod.each(function(d){var g=d3.select(this),q=qui(d),cx=q.x+q.dx,cy=q.y+q.dy,r=d.sv?0:rl;
      if(q.dx||q.dy)g.append("line").attr("x1",q.x).attr("y1",q.y).attr("x2",cx).attr("y2",cy).style("stroke","var(--ink)").attr("stroke-width",nar?.8:1);
      if(d.sv||q.dx||q.dy)g.append("circle").attr("class",d.sv?"bol":null).attr("cx",q.x).attr("cy",q.y).attr("r",nar?3.6:5.5).style("fill","var(--bg)").style("stroke",d.sv?"var(--ink)":d.c).attr("stroke-width",nar?1.8:2.6);
      if(!d.sv){var k=g.append("g").attr("transform","translate("+cx+","+cy+")").append("g").attr("class","bol lo");k.append("circle").attr("r",r+(nar?1.6:2.4)).attr("fill",d.c);k.append("image").attr("href",LOGHI[d.id]).attr("x",-r).attr("y",-r).attr("width",2*r).attr("height",2*r);}
      var s=q.l,dd=r+(d.sv?(q.dx?4:9):7),tx=s==="r"?cx+dd:s==="l"?cx-dd:cx,ty=s==="b"?cy+r+(nar?13:17):s==="t"?cy-r-18:cy-1,t=g.append("text").attr("text-anchor",s==="r"?"start":s==="l"?"end":"middle").style("paint-order","stroke").style("stroke","var(--bg)").style("stroke-width",nar?"3px":"5px").style("stroke-linejoin","round");
      t.append("tspan").attr("x",tx).attr("y",ty).style("font-size",nar?"10.5px":"13px").style("font-weight",700).style("font-style",d.sv?"italic":null).style("fill","var(--ink)").text(nar?d.b:d.n);
      t.append("tspan").attr("x",tx).attr("dy",nar?10.5:14).style("font-size",nar?"9.5px":"12px").style("fill","var(--ink-2)").text(Math.floor(d.t));
      var bb=t.node().getBBox();var fuori=bb.x+bb.width-W;if(fuori>0)t.attr("transform","translate("+(-fuori)+",0)");g.insert("rect",":first-child").attr("x",Math.min(bb.x,cx-r)-3).attr("y",Math.min(bb.y,cy-r)-3).attr("width",Math.max(bb.x+bb.width,cx+r)-Math.min(bb.x,cx-r)+6).attr("height",Math.max(bb.y+bb.height,cy+r)-Math.min(bb.y,cy-r)+6).attr("fill","transparent");});
    // ritratti
    var rit=svg.selectAll("g.p").data(L).join("g").attr("class","p mark").style("cursor","pointer").attr("tabindex",0).attr("role","button").attr("aria-label",function(d){return d.n+", apri la storia";});
    rit.each(function(d){var g=d3.select(this),x0=X(d.x)-tw/2,b=g.append("g").attr("clip-path","url(#cl-"+d.id+")").append("g").attr("filter","url(#duo-"+d.id+")");
      if(FT[d.id])b.append("image").attr("href",FT[d.id]).attr("x",x0).attr("y",yb).attr("width",tw).attr("height",th).attr("preserveAspectRatio","xMidYMin slice");
      else b.append("rect").attr("x",x0).attr("y",yb).attr("width",tw).attr("height",th).attr("fill","#a4a4a4");
      var r=nar?11:18;g.append("circle").attr("cx",X(d.x)).attr("cy",yb+th).attr("r",r+1.8).style("fill","#fff").style("stroke",d.c);g.append("image").attr("href",LOGHI[d.id]).attr("x",X(d.x)-r).attr("y",yb+th-r).attr("width",2*r).attr("height",2*r);
      var w=d.n==="Più Uno"?[d.n]:d.n.split(" "),t=g.append("text").attr("text-anchor","middle").style("font-size",nar?"10.5px":"13px").style("font-weight",700).style("fill","var(--ink)");
      w.forEach(function(s,i){t.append("tspan").attr("x",X(d.x)).attr("y",yb+th+r+(nar?14:18)+i*(nar?11:14)).text(s);});
      g.append("rect").attr("x",x0).attr("y",yb).attr("width",tw).attr("height",H-yb).attr("fill","transparent");});
    G={yb:yb,pos:function(d){if(d.lead&&!on&&passo<0)return[X(d.x),yb];var q=qui(d);return[q.x+q.dx,q.y+q.dy];},
      luce:function(){var o=sel?famiglia(sel):null;ram.classed("is-dimmed",function(e){return o&&!(o[e.t.id]&&o[e.s.id]);});nod.classed("is-dimmed",function(d){return o&&!o[d.id];}).classed("scelto",function(d){return d===sel;});rit.classed("is-dimmed",function(d){return o&&!o[d.id];}).classed("scelto",function(d){return d===sel;});},
      // quanto si vede: tutto, oppure fino alla tappa i del racconto
      svela:function(i,ms){if(R.reduced)ms=0;var tut=i==null||i===GIRO.length-1,vis={},yy=0;(tut?GIRO:GIRO.slice(0,i+1)).forEach(function(d){vis[d.id]=1;var z=qui(d);yy=Math.max(yy,z.y+Math.max(0,z.dy)+rl+(z.l==="b"?(nar?30:38):nar?14:8));});
        svg.select("#sipario rect").interrupt().transition().duration(ms).attr("height",tut?H:Math.min(yy,y27));
        nod.style("display",function(d){return tut||vis[d.id]?null:"none";});
        rit.interrupt().transition().duration(ms).style("opacity",function(d){return tut||(vis[d.id]&&d.id!=="pd")||(d.id==="pd"&&vis.pdn)?null:.1;});}};
    rit.on("click",function(ev,d){ev.stopPropagation();scegli(d);});nod.on("click",function(ev,d){ev.stopPropagation();scegli(d);});
    [rit,nod].forEach(function(z){z.on("keydown",function(ev,d){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();scegli(d);}});});
    svg.on("click",function(){if(sel)chiudi();});G.luce();tasti();if(passo>=0)G.svela(passo,0);if(sel)apri(sel);
    if(phase!=="static"){rit.style("opacity",0);svg.select("#sipario rect").attr("height",0);
      if(phase==="play"){svg.select("#sipario rect").transition().duration(3600).ease(d3.easeSinInOut).attr("height",H);rit.transition().delay(function(d,i){return 3000+i*110;}).duration(500).style("opacity",1).on("end",function(){d3.select(this).style("opacity",null);});}}
  }
  var go=function(){R.responsive(host,draw);};
  // se nella cartella foto c'è pd.jpg, m5s.jpg… il ritratto prende il posto della sagoma
  Promise.all(L.map(function(d){return new Promise(function(ok){if(typeof FOTO==="undefined"||!FOTO)return ok();var im=new Image(),u=typeof FOTO==="string"?FOTO+d.id+".jpg":FOTO[d.id];if(!u)return ok();im.onload=function(){FT[d.id]=u;ok();};im.onerror=ok;im.src=u;});})).then(go);
}).catch(function(e){R.fail("#alb",e);});})();
