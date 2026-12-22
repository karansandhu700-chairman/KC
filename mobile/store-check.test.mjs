import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {submission} from "./store-check.mjs";
const config=JSON.parse(readFileSync(new URL("eas.json",import.meta.url)));
const mock={extra:{eas:{projectId:"01234567-89ab-4cde-a123-0123456789ab"}}};
test("unlinked Expo project blocks both platforms",()=>{
  assert.throws(()=>submission("all",{extra:{eas:{projectId:""}}},config,"123456789"),/Expo/);
});
test("iOS requires an App Store Connect ID",()=>{
  for(const id of ["",null,"app.kc.chat"]) assert.throws(()=>submission("ios",mock,config,id),/KC_ASC_APP_ID/);
});
test("Android can be staged independently",()=>{
  assert.equal(submission("android",mock,config).submit.production.android.releaseStatus,"draft");
});
test("test staging cannot publish a production rollout",()=>{
  const c=structuredClone(config);
  c.submit.production.android.track="production";
  assert.throws(()=>submission("all",mock,c,"123456789"),/internal/);
  assert.throws(()=>submission("unrecognised",mock,config),/platform/);
});
test("dual platform configuration leaves tracked configuration intact",()=>{
  const before=JSON.stringify(config);
  const ready=submission("all",mock,config,"123456789");
  assert.equal(ready.submit.production.ios.ascAppId,"123456789");
  assert.equal(JSON.stringify(config),before);
});
