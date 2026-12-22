// Offline checks use no credentials. --release adds account/linkage checks before EAS runs.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const file = name => new URL(name, import.meta.url);
const read = name => readFileSync(file(name),"utf8");
const json = name => JSON.parse(read(name));
const app = json("app.json").expo, eas = json("eas.json");
export function submission(platform, project, config, appleId) {
  const failures=[];
  if (!["android","ios","all"].includes(platform)) failures.push("Unknown platform");
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(project.extra.eas.projectId) ||
      /^0{8}-0{4}-0{4}-0{4}-0{12}$/.test(project.extra.eas.projectId)) failures.push("Link this project to Expo with eas init in mobile");
  const result=structuredClone(config), target=result.submit.production;
  if (target.android.track!=="internal" || target.android.releaseStatus!=="draft") failures.push("Only internal Android drafts are supported");
  if (platform!=="android") {
    if (!/^[1-9][0-9]{4,14}$/.test(appleId || "")) failures.push("Set KC_ASC_APP_ID to the numeric App Store Connect ID");
    else target.ios.ascAppId=appleId;
  }
  if (failures.length) throw Error(failures.join(" • "));
  return result;
}
function assets() {
  const L=json("src/legal.json"), listing=json("store/listing.json");
  const apple=listing.appStore, google=listing.googlePlay;
  assert.ok(L.operator.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(L.contact),"Operator and contact required");
  for (const name of ["privacy.html","terms.html","support.html"]) {
    const html=read("../"+name);
    assert.ok(html.includes(L.contact)&&html.includes(L.operator),name+" needs a fresh legal build");
  }
  assert.ok(read("../support.html").includes('id="delete"'));
  assert.equal(apple.privacyPolicyUrl,app.extra.kcUrl+"privacy.html");
  assert.equal(google.privacyPolicyUrl,apple.privacyPolicyUrl);
  assert.equal(apple.supportUrl,app.extra.kcUrl+"support.html");
  assert.equal(google.accountDeletionUrl,apple.supportUrl+"#delete");
  for(const [content,max] of [[apple.name,30],[apple.subtitle,30],[apple.promotionalText,170],[google.title,30],[google.shortDescription,80],[listing.description,4000]]) {
    assert.ok(content.trim() && Array.from(content).length<=max,"Listing field exceeds "+max+" characters");
  }
  assert.ok(apple.keywords && Buffer.byteLength(apple.keywords)<=100,"Keywords exceed 100 bytes");
  assert.equal(app.ios.bundleIdentifier,"app.kc.chat");
  assert.equal(app.android.package,app.ios.bundleIdentifier);
  assert.equal(eas.build.production.autoIncrement,true);
  const png=(name,w,h,noAlpha=false)=>{
    const buf=readFileSync(file(name));
    assert.equal(buf.subarray(0,8).toString("hex"),"89504e470d0a1a0a",name);
    assert.equal(buf.readUInt32BE(16),w,name);
    assert.equal(buf.readUInt32BE(20),h,name);
    if(noAlpha) assert.equal(buf[25],2,"Expected RGB store icon");
  };
  png(app.icon,1024,1024,true);
  png("store/feature-graphic.png",1024,500);
  for(const [folder,w,h] of [["iphone",1320,2868],["ipad",2064,2752],["android",1080,1920]]) {
    for(const name of listing.screenshotFiles) png("store/screenshots/"+folder+"/"+name,w,h);
  }
  console.log("PASS listing lengths, support, deletion, identifiers, icon, feature graphic and "+listing.screenshotFiles.length*3+" selected screenshot dimensions");
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  assets();
  if(process.argv[2]==="--release") {
    try {
      const ready=submission(process.argv[3],app,eas,process.env.KC_ASC_APP_ID);
      if(process.argv[4]==="--ci-write") {
        assert.equal(process.env.GITHUB_ACTIONS,"true");
        assert.equal(process.env.GITHUB_REF,"refs/heads/main");
        writeFileSync(file("eas.json"),JSON.stringify(ready,null,2)+"\n");
      }
      console.log("PASS local submission configuration. EAS must verify signing and service credentials.");
    } catch(e) { console.error("BLOCKED",e.message); process.exitCode=1; }
  }
}
