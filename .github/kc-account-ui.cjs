// Exercise the real forms with local fake responses. Never create/delete a remote account.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const url = "http://127.0.0.1:8765/";
async function exercise(engine, width, theme) {
  const browser = await engine.launch();
  const label = engine.name()+"-"+width;
  try {
    const page = await browser.newPage({viewport:{width,height:740},isMobile:true,hasTouch:true,
      reducedMotion:"reduce", locale:"en-IN"});
    const errors=[], actions=[];
    page.setDefaultTimeout(18000);
    page.setDefaultNavigationTimeout(55000);
    page.on("requestfailed",req=>{if(req.url().startsWith(url)) console.log(label,"resource failed",new URL(req.url()).pathname,req.failure()?.errorText);});
    page.on("pageerror", e=>errors.push(e.message));
    await page.route("https://**/*",route=>{
      const req = route.request();
      let body={};
      try { body=JSON.parse(req.postData()||"{}"); } catch {}
      if(body.action) actions.push(body.action);
      let json={ok:true};
      if(["login","signup"].includes(body.action)){
        json={ok:true,email:"example@example.com",session:"test-only",name:"Example",owner:false};
        if(body.action==="signup") json.recovery="synthetic recovery text";
      }
      return route.fulfill({json,headers:{"Access-Control-Allow-Origin":"*"}});
    });
    await page.addInitScript(theme=>{
      if (window.top !== window) return;
      localStorage.setItem("kc_cookies","1"); localStorage.setItem("kc-bg",theme);
      localStorage.setItem("kc-welcomed","1");
    },theme);
    await page.goto(url,{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__keychat?.ready && !!window.kcAccount,null,{timeout:55000});
    const tap=selector=>page.locator(selector).tap();
    const openAccount=async()=>{
      if(!await page.locator("#app.open").count()) await tap("#menu");
      await page.locator("#app.open").waitFor();
      await tap("#accountNav");
      await page.locator("#kcAccount.show").waitFor();
      assert.equal(await page.locator("#kcOpenEarn, #kcReviewReports").count(),0);
    };
    const intro=async()=>{
      if(await page.locator("#gIntro").count()) await tap("#gIntro");
      await page.locator("#gIntro").waitFor({state:"detached"});
    };
    await page.locator("#kcGate").waitFor();
    await intro();
    await page.fill("#gEmail","example@example.com");
    await page.fill("#gPw","short");
    await tap("#gGo");
    assert.match(await page.innerText("#gErr"),/8/);
    assert.ok(!actions.includes("signup"));
    await page.fill("#gPw","Automated-test-only");
    await tap("#gGo");
    await page.locator("#gRecOk").waitFor();
    assert.equal(await page.innerText("#gRecCode"),"synthetic recovery text");
    assert.equal(await page.inputValue("#gPw"),"");
    await tap("#gRecOk");
    await page.locator("#kcGate").waitFor({state:"detached"});
    assert.equal(await page.evaluate(()=>document.documentElement.hasAttribute("data-light")),theme==="platinum");
    await openAccount();
    await page.screenshot({path:"test-shots/account-"+label+".png"});
    await tap('#kcAccount [data-a="out"]');
    await page.locator("#kcGate").waitFor();
    await intro();
    if(await page.locator("#gPw").getAttribute("autocomplete")==="new-password") await tap("#gSwap");
    await page.fill("#gEmail","example@example.com");
    await page.fill("#gPw","Automated-test-only");
    await tap("#gGo");
    await page.locator("#kcGate").waitFor({state:"detached"});
    await openAccount();
    page.once("dialog", d=>d.dismiss());
    await tap('#kcAccount [data-a="del"]');
    assert.ok(!actions.includes("deleteAccount"));
    page.once("dialog", d=>d.accept());
    await tap('#kcAccount [data-a="del"]');
    await page.locator("#kcGate").waitFor();
    assert.equal(await page.evaluate(()=>localStorage.getItem("kc-account-v1")),null);
    assert.deepEqual(actions.filter(a=>["signup","login","deleteAccount"].includes(a)),["signup","login","deleteAccount"]);
    await page.goto(url+"support.html#delete");
    await page.locator("#delete").waitFor();
    assert.equal(await page.locator('a[href^="mailto:"][href*="subject=Delete"]').count(),1);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    assert.deepEqual(errors,[]);
    console.log("PASS",label,theme,"touch signup, recovery screen, sign-out, login, cancellation, deletion and public support route");
  } catch(e){
    for(const context of browser.contexts()) for(const page of context.pages()){
      await page.screenshot({path:"test-shots/failure-"+label+".png"}).catch(()=>{});
    }
    throw e;
  } finally { await browser.close(); }
}
(async()=>{
  await exercise(chromium,360,"black");
  await exercise(webkit,390,"platinum");
})().catch(e=>{console.error(e);process.exitCode=1;});
