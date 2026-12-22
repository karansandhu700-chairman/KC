// Local fixtures only. No checkout, live AI requests, or real user sessions.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = "http://127.0.0.1:8765/";
(async () => {
  const browser = await chromium.launch();
  try {
    for (const [width,height,native,legacy] of [
      [320,640,false,false],[390,844,true,false],[412,915,true,false],
      [768,1024,false,true],[1440,900,false,false]
    ]) {
      const page = await browser.newPage({viewport:{width,height}, locale:"en-IN"});
      page.setDefaultTimeout(9000);
      const errors=[], calls=[];
      page.on("pageerror",e=>errors.push(e.message));
      page.on("console",m=>{if(m.type()==="error"&&!m.text().includes("Failed to load resource"))errors.push(m.text());});
      await page.route("https://**/*",route=>{
        let body={};
        try {body=JSON.parse(route.request().postData()||"{}");} catch {}
        if(body.action) calls.push(body);
        return route.fulfill({status:200,headers:{"Access-Control-Allow-Origin":"*"},json:{ok:true,card:true,proAI:false}});
      });
      await page.addInitScript(({native,width})=>{
        if (window.top !== window) return;
        localStorage.setItem("kc_cookies","1");
        localStorage.setItem("kc-welcomed","1");
        localStorage.setItem("kc-account-v1",JSON.stringify({session:"fixture",email:"test@example.com",name:"Test",owner:false,ping:Date.now()}));
        localStorage.setItem("kc-plan-v1",JSON.stringify({trialStart:"2025-01-01",used:{d:new Date().toISOString().slice(0,10),file:3},cur:"INR",curSet:true}));
        if(native && width===390) window.KCNative={platform:"ios",call:async()=>({})};
        if(native && width===412) window.ReactNativeWebView={postMessage(){}};
      },{native,width});
      await page.goto(url+(legacy?"legacy.html":""),{waitUntil:"domcontentloaded"});
      await page.waitForFunction(()=>window.__keychat?.ready && window.kcPlan);
      assert.equal(await page.evaluate(()=>kcPlan.pro()),false);
      const draft="Make a PDF about our pricing";
      await page.fill("#input",draft);
      await page.click("#sendBtn");
      await page.waitForSelector("#plans.show");
      assert.equal(await page.inputValue("#input"),draft);
      assert.deepEqual(await page.evaluate(()=>[kcPlan.usedToday("file"),kcPlan.usedToday("chat")]),[3,0]);
      await page.screenshot({path:"test-shots/usage-"+width+".png"});
      assert.equal(await page.locator("#plansBody progress").count(),3);
      assert.match(await page.innerText("#plansBody"),/draft is still/);
      if(native){
        assert.equal(await page.locator("#plans [data-act], #plans [data-cur], #plans a, #plCode").count(),0);
        assert.doesNotMatch(await page.innerText("#plansBody"),/Revolut|Stripe|Pay again/);
      } else {
        assert.match(await page.innerText("#plansBody"),/589/);
        assert.doesNotMatch(await page.innerText("#plansBody"),/Earn desk|Unlimited|2 months free/i);
        await page.locator('[data-pick="proyear"]').click();
        await page.locator('#plans [data-act="pay"]').click();
        assert.match(await page.innerText('#plans [data-act="revolut"]'),/2,999/);
      }
      await page.screenshot({path:"test-shots/plans-"+width+".png"});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2 && document.querySelector('#plansBody').scrollWidth<=document.querySelector('#plansBody').clientWidth+2),"horizontal overflow at "+width);
      await page.locator("#plans [data-close]").click();
      await page.evaluate(()=>{
        // Exercise the actual send path while substituting only the answer generator.
        window.answer=async c=>{c.msgs.push({role:"assistant",content:"Private fixture text"}); renderAll();};
        document.querySelector("#imageBtn").click();
      });
      await page.fill("#input","A hillside");
      await page.click("#sendBtn");
      const flag=page.locator(".msg.ai [data-kc-report]").last();
      await flag.waitFor({state:"visible"});
      assert.deepEqual(await page.evaluate(()=>[kcPlan.usedToday("image"),kcPlan.usedToday("chat")]),[1,0]);
      await flag.click();
      await page.locator("[data-close-report]").click();
      assert.equal(calls.filter(c=>c.action==="reportContent").length,0);
      await flag.click();
      await page.locator(".kc-report textarea").fill("Check this answer");
      await page.screenshot({path:"test-shots/report-"+width+".png"});
      await page.locator(".kc-report [type=submit]").click();
      await page.getByText("Report received. Thank you.").waitFor();
      const reports=calls.filter(c=>c.action==="reportContent");
      assert.equal(reports.length,1);
      assert.equal(reports[0].details,"Check this answer");
      assert.doesNotMatch(JSON.stringify(reports),/Private fixture|hillside/);
      assert.ok(!calls.some(c=>["claimPayment","checkout","billingPortal"].includes(c.action)));
      assert.deepEqual(errors,[]);
      console.log("PASS",width,native?"native web UI":"browser",legacy?"legacy":"modern","quota, draft, billing, report and layout");
      await page.close();
    }
    // Fresh install, guest re-entry, then an owner fixture with mixed outstanding and paid work.
    const page=await browser.newPage({viewport:{width:375,height:740},reducedMotion:"reduce"});
    page.setDefaultTimeout(10000);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("https://**/*",route=>route.fulfill({status:200,headers:{"Access-Control-Allow-Origin":"*"},json:{ok:true,rows:[],claims:[]}}));
    await page.addInitScript(()=>{if(top===window) localStorage.setItem("kc_cookies","1");});
    await page.goto(url,{waitUntil:"domcontentloaded"});
    await page.locator("#gIntro").click();
    await page.locator("#gIntro").waitFor({state:"detached"});
    await page.screenshot({path:"test-shots/welcome.png"});
    await page.locator("#gSkip").click();
    assert.equal(await page.locator("#kcGate").count(),0);
    await page.screenshot({path:"test-shots/chat.png"});
    for(const id of ["#segChat","#agentBtn"]){
      assert.ok(await page.locator(id).evaluate(el=>el.clientWidth>=el.scrollWidth-1),id+" is clipped");
    }
    assert.equal(await page.evaluate(()=>kcEarn.data()),null);
    await page.locator("#menu").click();
    await page.locator("#accountNav").click();
    await page.locator("#gEmail").waitFor();
    assert.equal(await page.locator("#gIntro").count(),0);
    assert.equal(await page.locator("#gPw").getAttribute("autocomplete"),"current-password");
    await page.locator("#gSkip").click();
    await page.evaluate(()=>{
      localStorage.setItem("kc-account-v1",JSON.stringify({session:"fixture",email:"owner@example.com",owner:true,ping:Date.now()}));
      localStorage.setItem("kc-plan-v1",JSON.stringify({trialStart:"2025-01-01"}));
      localStorage.setItem("kc-earn-v1",JSON.stringify({leads:[{id:"lead1",name:"Client fixture",stage:"won"}],invoices:[
        {id:"open",no:"INV-001",leadId:"lead1",amount:2500,cur:"INR",date:"2025-02-10",due:"2025-02-17",paid:""},
        {id:"paid",no:"INV-002",leadId:"lead1",amount:100,cur:"USD",date:"2025-02-10",due:"2025-02-17",paid:"2025-02-16"}
      ]}));
    });
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#menu").click();
    await page.locator("#accountNav").click();
    await page.locator("#kcOpenEarn").click();
    await page.locator("#earnTabs [data-tab=totals]").click();
    await page.getByText("Overdue invoices · 1").waitFor();
    await page.locator("#earnBody summary").click();
    const reminder=await page.locator("#earnBody details textarea").inputValue();
    await page.screenshot({path:"test-shots/owner.png"});
    assert.match(reminder,/INV-001/);
    assert.match(reminder,/2,500/);
    assert.doesNotMatch(reminder,/INV-002/);
    await page.locator("#earnTabs [data-tab=offers]").click();
    await page.locator("#eaPack summary").click();
    const action = name=>page.locator('#earnBody [data-act="'+name+'"]').first();
    await action("quotePack").click();
    assert.equal(await page.inputValue("#eaOCur"),"INR");
    assert.equal(await page.inputValue("#eaOPrice"),"");
    await action("addOffer").click();
    assert.equal(await page.evaluate(()=>kcEarn.data().offers.length),0);
    await page.fill("#eaOPrice","7500");
    await action("addOffer").click();
    await page.locator("#eaPack summary").click();
    await page.fill("#eaTitle","Example & Co");
    await page.fill("#eaPlace","Mohali");
    await page.fill("#eaAgent","Example agent");
    await page.fill("#eaFacts","Ground floor\nTerrace & parking");
    await page.fill("#eaPhone","12");
    await page.selectOption("#eaLang","pa");
    await action("buildPack").click();
    assert.equal(await page.locator("#eaResult iframe").count(),0);
    await page.fill("#eaPhone","+1 202 555 0145");
    await action("buildPack").click();
    assert.match(await page.inputValue("#eaFollow"),/ਸਤ ਸ੍ਰੀ ਅਕਾਲ/);
    const preview=page.frameLocator("#eaResult iframe");
    await preview.getByText("Terrace & parking").waitFor();
    assert.equal(await preview.locator("li").count(),2);
    assert.match(await preview.locator("a").getAttribute("href"),/^https:\/\/wa.me\/12025550145\?text=/);
    assert.ok(await preview.locator("body").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.locator("#eaResult iframe").scrollIntoViewIfNeeded();
    assert.ok(await page.evaluate(()=>document.querySelector("#earnTabs button").getBoundingClientRect().bottom<=document.querySelector("#earnBody").getBoundingClientRect().top+1));
    await page.screenshot({path:"test-shots/listing.png"});
    const saved=page.waitForEvent("download");
    await action("downloadPack").click();
    const file=await saved;
    assert.equal(file.suggestedFilename(),"property-listing.html");
    const markup=require("node:fs").readFileSync(await file.path(),"utf8");
    assert.match(markup,/Example &amp; Co/);
    assert.doesNotMatch(markup,/Client fixture|INV-001|owner@example|7500|<script/);
    await page.fill("#eaAsk","Price on request");
    assert.equal(await page.locator("#eaResult iframe").count(),0);
    await page.selectOption("#eaLang","hi");
    await action("buildPack").click();
    assert.match(await page.inputValue("#eaFollow"),/नमस्ते/);
    await page.locator("#earnTabs [data-tab=leads]").click();
    await page.fill("#eaLName","Listing buyer");
    await page.selectOption("#eaLOffer",{label:"Property listing package"});
    await action("addLead").click();
    await action("toInvoice").click();
    assert.equal(await page.inputValue("#eaIAmt"),"7500");
    assert.equal(await page.inputValue("#eaICur"),"INR");
    await page.selectOption("#eaILead",{label:"Client fixture"});
    assert.equal(await page.inputValue("#eaIAmt"),"");
    await page.selectOption("#eaILead",{label:"Listing buyer"});
    await page.fill("#eaIDue","-1");
    await action("makeInvoice").click();
    assert.equal(await page.evaluate(()=>kcEarn.data().invoices.length),2);
    await page.fill("#eaIDue","7");
    await action("makeInvoice").click();
    await page.frameLocator("#earnInvFrame").getByText("Listing buyer").waitFor();
    await page.locator("#earnInv [data-close]").click();
    assert.equal(await page.evaluate(()=>kcEarn.data().invoices[2].paid),"");
    await action("paid").click();
    assert.ok(await page.evaluate(()=>kcEarn.data().invoices[2].paid));
    await page.locator("#earnTabs [data-tab=totals]").click();
    assert.match(await page.locator("#earnBody .ea-tot").innerText(),/7,500/);
    await page.screenshot({path:"test-shots/earned.png"});
    console.log("PASS property listing export, two follow-up languages, quote, lead, invoice, payment tracking");
    assert.deepEqual(errors,[]);
    console.log("PASS guest sign-in, owner access after trial, overdue invoice and editable reminder");
    await page.close();
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
