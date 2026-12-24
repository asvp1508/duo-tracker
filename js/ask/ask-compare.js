/* Ask Duo: answers that compare days, weeks, weekdays, subjects or two periods, plus days in a row. */
const askWkName=(k,u)=>u==="week"?"the week of "+askDate(k):ASK_MON[+k.slice(5,7)-1].replace(/^./,c=>c.toUpperCase())+" "+k.slice(0,4);
Object.assign(ASK_OP,{
  best(T,P,lim,op){const u=op.u||(T.days?"week":""),ds=askDays(T,P,lim),dir=op.low?1:-1;if(!ds.length)return askNone;
    if(!u){ds.sort((a,b)=>dir*(T.by[a]-T.by[b])||(a<b?1:-1));return {big:T.fmt(T.by[ds[0]]),sub:askDate(ds[0])+(op.low?". Only days with something logged count.":"."),rows:ds.length>1?askList(T,ds.slice(1,5)):null}}
    const g={};ds.forEach(d=>{const k=u==="week"?wkOf(d):d.slice(0,7);(g[k]=g[k]||[]).push(d)});
    const v=k=>askTot(T,g[k])/(T.lvl?g[k].length:1),L=Object.keys(g).sort((a,b)=>dir*(v(a)-v(b))||(a<b?1:-1));
    return {big:T.fmt(v(L[0]))+(T.lvl?" on average":""),sub:"In "+askWkName(L[0],u)+".",rows:L.length>1?L.slice(1,5).map(k=>[askWkName(k,u).replace("the week","Week"),T.fmt(v(k))]):null}},
  weekday(T,P,lim,op){const ds=askDays(T,P,lim);if(!ds.length)return askNone;const all=askDays(T,null),span=winDays({a:P&&P.a>all[0]?P.a:all[0],b:P&&P.b<today()?P.b:today()});
    const R=ASK_DAY.map((n,i)=>{const L=ds.filter(d=>parseD(d).getDay()===i),c=T.lvl?L.length:span.filter(d=>parseD(d).getDay()===i).length;return {n:n[0].toUpperCase()+n.slice(1)+"s",v:c?askTot(T,L)/c:0,c}}).filter(r=>r.c);
    const f=v=>T.days?Math.round(v*100)+"% of the time":T.fmt(v);R.sort((a,b)=>(op.low?1:-1)*(a.v-b.v));
    return {big:R[0].n,sub:(T.days?"":"Average of ")+f(R[0].v)+", from "+askPl(span.length,"day")+" of logs.",rows:R.slice(1).map(r=>[r.n,f(r.v)])}},
  group(T,P,lim,op){const R=T.rows?T.rows(d=>d<=today()&&askIn(P,d)):[];if(!R.length)return askNone;if(op.low)R.reverse();const f=r=>r[2]||T.fmt(r[1]);
    return {big:R[0][0],sub:f(R[0])+(op.low?". Ones with nothing logged aren't counted.":"."),rows:R.length>1?R.slice(1,6).map(r=>[r[0],f(r)]):null}},
  streak(T,P,lim,op){const L=askDays(T,P,lim);if(!L.length)return askNone;let run=0,best=0,end="",prev="";
    L.forEach(d=>{run=prev&&addDays(prev,1)===d?run+1:1;if(run>best){best=run;end=d}prev=d});
    const last=L[L.length-1],now=last>=addDays(today(),-1)?run:0,bt="Longest: "+askPl(best,askNight(T))+", ending "+askDate(end)+".";
    if(T.skill&&!op.best)return {big:askPl(streak(T.skill),"day"),sub:"Same streak as on your Skills tab. "+bt};
    return op.best?{big:askPl(best,askNight(T)),sub:askDate(addDays(end,-best+1))+" to "+askDate(end)+". Right now you're on "+now+"."}:{big:askPl(now,askNight(T)),sub:bt}},
  /* two periods, or one against the same stretch just before it */
  compare(T,P,lim,op,Q,P2){const A=P||{...win(S,"wk"),l:"this week"},n=winDays(A).length;
    const B=P2||(A.l==="this week"?{...win(S,"lwk"),l:"last week"}:A.day?{a:addDays(A.a,-1),b:addDays(A.a,-1),l:"the day before"}:A.l==="this month"?(b=>({a:b.slice(0,8)+"01",b,l:"last month"}))(addDays(A.a,-1)):{a:addDays(A.a,-n),b:addDays(A.a,-1),l:"the "+askPl(n,"day")+" before"});
    const val=X=>{const ds=askDays(T,X,lim);return ds.length?askTot(T,ds)/(T.lvl?ds.length:1):T.lvl?null:0},a=val(A),b=val(B);if(!a&&!b||a==null||b==null)return {...askNone,sub:"Both sides need something logged to compare."};
    const d=a-b,w=T.clock?(d>0?" later":" earlier"):T.lvl&&!A.day?(d>0?" more on average":" less on average"):d>0?" more":" less",amt=T.clock?askDur(Math.abs(d)):T.k==="mood"?Math.abs(d).toFixed(1)+" points":T.fmt(Math.abs(d));
    const R=[[A.l[0].toUpperCase()+A.l.slice(1),T.fmt(a)],[B.l[0].toUpperCase()+B.l.slice(1),T.fmt(b)]],open=!T.lvl&&/^this /.test(A.l)&&/^last /.test(B.l);
    if(open)R.push(["By this point "+B.l,T.fmt(val({a:B.a,b:[addDays(B.a,n-1),B.b].sort()[0]}))]);
    return {big:Math.abs(d)<.5&&T.k!=="mood"?"About the same":amt+w,sub:R[0][0]+" next to "+B.l+(open?". "+R[0][0]+" isn't over yet.":"."),rows:R}}});
