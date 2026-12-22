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
      const page = await browser.newPage({viewport:{width,height}, locale:"en-IN",serviceWorkers:"block"});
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
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
