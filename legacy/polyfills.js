/* Small stand-ins for things Safari 12 (iPhone 6) does not have. Loaded only by legacy.html. */
(function(){
  var P=String.prototype, A=Array.prototype;
  if(!P.replaceAll) P.replaceAll=function(a,b){ return a instanceof RegExp? this.replace(a,b) : this.split(a).join(b); };
  if(!P.at) P.at=function(i){ i=Math.trunc(i)||0; if(i<0) i+=this.length; return i<0||i>=this.length?undefined:this.charAt(i); };
  if(!A.at) A.at=function(i){ i=Math.trunc(i)||0; if(i<0) i+=this.length; return this[i]; };
  if(!A.findLast) A.findLast=function(f,t){ for(var i=this.length-1;i>=0;i--) if(f.call(t,this[i],i,this)) return this[i]; };
  if(!A.findLastIndex) A.findLastIndex=function(f,t){ for(var i=this.length-1;i>=0;i--) if(f.call(t,this[i],i,this)) return i; return -1; };
  if(!P.matchAll) P.matchAll=function(re){ var r=new RegExp(re.source,re.flags.indexOf("g")<0?re.flags+"g":re.flags), s=String(this), out=[], m; while((m=r.exec(s))){ out.push(m); if(m[0]==="") r.lastIndex++; } return out; };
  if(!Object.fromEntries) Object.fromEntries=function(it){ var o={}; Array.from(it).forEach(function(e){ o[e[0]]=e[1]; }); return o; };
  if(!Object.hasOwn) Object.hasOwn=function(o,k){ return Object.prototype.hasOwnProperty.call(o,k); };
  if(!Promise.allSettled) Promise.allSettled=function(ps){ return Promise.all(Array.from(ps).map(function(p){ return Promise.resolve(p).then(function(v){return{status:"fulfilled",value:v}},function(r){return{status:"rejected",reason:r}}); })); };
  if(!Promise.any) Promise.any=function(ps){ return new Promise(function(res,rej){ var n=0,errs=[],a=Array.from(ps); if(!a.length) rej(new Error("No promises")); a.forEach(function(p,i){ Promise.resolve(p).then(res,function(e){ errs[i]=e; if(++n===a.length) rej(new Error("All promises were rejected")); }); }); }); };
  if(typeof structuredClone==="undefined") window.structuredClone=function(v){ return JSON.parse(JSON.stringify(v)); };
  if(typeof ResizeObserver==="undefined") window.ResizeObserver=function(){ this.observe=this.unobserve=this.disconnect=function(){}; };
  if(!window.AbortSignal||!AbortSignal.timeout){ try{ AbortSignal.timeout=function(ms){ var c=new AbortController(); setTimeout(function(){ c.abort(); },ms); return c.signal; }; }catch(e){} }
  if(window.crypto&&!crypto.randomUUID) crypto.randomUUID=function(){ var b=crypto.getRandomValues(new Uint8Array(16)); b[6]=b[6]&15|64; b[8]=b[8]&63|128; var h=Array.prototype.map.call(b,function(x){return("0"+x.toString(16)).slice(-2)}).join(""); return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20); };
  if(window.Element&&!Element.prototype.replaceChildren) Element.prototype.replaceChildren=function(){ while(this.firstChild) this.removeChild(this.firstChild); for(var i=0;i<arguments.length;i++) this.appendChild(typeof arguments[i]==="string"?document.createTextNode(arguments[i]):arguments[i]); };
  if(window.Element&&!Element.prototype.append) Element.prototype.append=function(){ for(var i=0;i<arguments.length;i++) this.appendChild(typeof arguments[i]==="string"?document.createTextNode(arguments[i]):arguments[i]); };
  /* reading a file: Safari before 14 has no blob.arrayBuffer() or blob.text(); PDFs in other alphabets need them */
  if(window.Blob&&!Blob.prototype.arrayBuffer) Blob.prototype.arrayBuffer=function(){ var b=this; return new Promise(function(res,rej){ var f=new FileReader(); f.onload=function(){ res(f.result); }; f.onerror=function(){ rej(f.error); }; f.readAsArrayBuffer(b); }); };
  if(window.Blob&&!Blob.prototype.text) Blob.prototype.text=function(){ var b=this; return new Promise(function(res,rej){ var f=new FileReader(); f.onload=function(){ res(f.result); }; f.onerror=function(){ rej(f.error); }; f.readAsText(b); }); };
  if(!window.CSS) window.CSS={}; if(!CSS.supports) CSS.supports=function(){ return false; };
  document.documentElement.className+=" kc-legacy";
})();
