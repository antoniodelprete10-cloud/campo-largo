(function(){var R=Radar,sc=document.getElementById("pr"),ls=document.getElementById("pr-l");
R.loadCSV(DATA+"primarie.csv").then(function(q){
  var D=q.map(function(r){return{d:r.Data,i:r.Istituto,s:r.Scenario,v:[R.num(r.Schlein),R.num(r.Conte),R.num(r.Altri)]};});
  var pc=function(v){return R.fmt(v,v%1?1:0)+"%";},cur=0,stato=D[0].v.slice(),W=0,H=0,anim=null,giro=null,CO=["#c4181d","#f0b000","#5b6067"];
  var svg=d3.select(sc).append("svg").attr("role","img"),df=svg.append("defs");
  var gr=df.append("linearGradient").attr("id","pr-g").attr("x1",0).attr("x2",0).attr("y1",0).attr("y2",1);[[0,0],[.56,0],[.74,.62],[.82,.97],[1,1]].forEach(function(s){gr.append("stop").attr("offset",s[0]).attr("stop-color","#05070c").attr("stop-opacity",s[1]);});
  var P=["Schlein","Altri candidati","Conte"].map(function(n,i){var k=[0,2,1][i],cp=df.append("clipPath").attr("id","pr-c"+i).append("path"),g=svg.append("g").attr("clip-path","url(#pr-c"+i+")");
    var bg=g.append("path").attr("fill",CO[k]),im=k<2?g.append("image").attr("href",VOLTI[k?"m5s":"pd"]).attr("preserveAspectRatio","xMidYMax meet"):null,om=g.append("rect").attr("fill","url(#pr-g)"),
    t=g.append("text").attr("text-anchor","middle").attr("fill","#fff"),b=t.append("tspan").style("font-weight",700).style("letter-spacing","-.03em"),s=t.append("tspan").style("font-weight",600).text(n);return{k:k,cp:cp,bg:bg,im:im,om:om,b:b,s:s,n:n};});
  var tg=svg.append("g").attr("text-anchor","start");
  var rg=svg.append("line").attr("stroke","#fff").attr("stroke-width",1).attr("stroke-dasharray","3 4").attr("opacity",.8);
  function disegna(){var nar=W<520,sk=nar?22:48,x=[0,stato[0],stato[0]+stato[2],100].map(function(v){return v/100*W;});
    P.forEach(function(p,i){var l=x[i],r=x[i+1],a=i?sk/2:0,b=i<2?sk/2:0,d="M"+(l+a)+",0H"+(r+b)+"L"+(r-b)+","+H+"H"+(l-a)+"Z";p.cp.attr("d",d);p.bg.attr("d",d);var w=r-l,cx=(l+r)/2-(i===0?sk*.12:i===2?-sk*.12:0);
      if(p.im){var h=Math.min(H*(nar?.8:.665),H*(nar?.24:.27)+w*(nar?.72:.68)),iw=h*760/640;p.im.attr("x",cx-iw/2+(p.k?0:-iw*.02)).attr("y",H*.835-h).attr("width",iw).attr("height",h);}
      p.om.attr("x",l-sk).attr("y",0).attr("width",w+2*sk).attr("height",H).attr("opacity",1);
      var f=p.k<2?(nar?28:46):(nar?18:28),y=H-(nar?27:36);if(p.k===2&&!nar)cx-=sk*.35;
      p.b.attr("x",cx-(p.k===2&&nar?sk*.35:0)).attr("y",y).style("font-size",f+"px").text(R.fmt(stato[p.k],1).replace(/,0$/,"")+"%");p.s.attr("x",cx-(p.k===2&&nar?sk*.35:0)).attr("y",H-(nar?9:13)).style("font-size",nar?"12px":"16px").text(p.k===2?"Altri":p.n);});}
  function mostra(i,sub){cur=i;var d=D[i];ls.querySelectorAll("button").forEach(function(b,j){b.classList.toggle("on",j===i);b.setAttribute("aria-pressed",j===i);});
    document.getElementById("pr-d").innerHTML="<b>"+d.i+"</b><span>"+d.d+(d.s?", "+d.s:"")+"</span>";svg.attr("aria-label",d.i+", "+d.d+": Schlein "+pc(d.v[0])+", Conte "+pc(d.v[1])+", altri "+pc(d.v[2]));
    var a=stato.slice();if(anim)anim.stop();if(sub||R.reduced){stato=d.v.slice();disegna();return;}anim=d3.timer(function(t){var k=d3.easeCubicInOut(Math.min(1,t/1100));stato=d.v.map(function(v,j){return a[j]+(v-a[j])*k;});disegna();if(t>=1100){stato=d.v.slice();disegna();anim.stop();}});}
  D.forEach(function(d,i){var b=document.createElement("button");b.type="button";b.innerHTML='<span class="et"><b>'+d.d+"</b> "+d.i+(d.s?", "+d.s:"")+'</span><span class="ba">'+[[0,"r"],[2,"g"],[1,"y"]].map(function(z){return'<i class="'+z[1]+'" style="flex:'+d.v[z[0]]+'">'+pc(d.v[z[0]])+"</i>";}).join("")+"</span>";b.onclick=function(){clearInterval(giro);mostra(i);};ls.appendChild(b);});
  function size(){var w=sc.clientWidth;if(w===W)return;W=w;H=W<520?330:Math.round(W*.59);svg.attr("width",W).attr("height",H);disegna();}
  size();new ResizeObserver(size).observe(sc);mostra(0,1);
  if(R.reduced)mostra(D.length-1,1);else R.onFirstView(sc,function(){giro=setInterval(function(){if(cur>=D.length-1)return clearInterval(giro);mostra(cur+1);},3000);});
}).catch(function(e){R.fail("#pr",e);});})();
