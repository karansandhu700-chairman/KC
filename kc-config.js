/* KC settings that are not secret. Filled in when the account server goes live. */
window.KC_CONFIG={
  accountsUrl:"https://kc-accounts.kc-84c38e03.workers.dev",    /* KC accounts server (Cloudflare Worker), e.g. https://kc-accounts.<name>.workers.dev */
  /* Sign-in buttons. Each one shows by itself once its ID is here (they are public, not secret; steps in docs/SIGN-IN-BUTTONS.md).
     The same ID must be in server/cloudflare/wrangler.toml: GOOGLE_CLIENT_ID and APPLE_AUDIENCES. */
  googleClientId:"",   /* Google Cloud web client ID, ends in .apps.googleusercontent.com (free) */
  appleServicesId:""   /* Apple Services ID (needs the paid Apple Developer account) */
};
/* Idempotency key for a request that changes something. The same action with the same details within 30 seconds
   (a double tap, a retry) gets the same key, so the server runs it only once and never charges or claims twice. */
window.kcIdem=(function(){
  var seen={};
  function rnd(){ try{ return crypto.randomUUID().replace(/-/g,""); }catch(_){ return (Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)).slice(0,32); } }
  return function(action,data){
    var sig=action+":"+JSON.stringify(data||{}), now=Date.now(), s=seen[sig];
    for(var k in seen){ if(now-seen[k].at>30000) delete seen[k]; }
    if(s&&now-s.at<30000) return s.key;
    seen[sig]={key:rnd(),at:now}; return seen[sig].key;
  };
})();
