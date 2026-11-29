import test from "node:test";
import assert from "node:assert/strict";
import {validateCloudConfig,readCloudConfig,readCloudSession} from "../.test-build/cloudSync.js";
test("cloud project requires HTTPS and a public key",()=>{assert.throws(()=>validateCloudConfig({url:"http://example.com",anonKey:"public"}),/HTTPS/);assert.throws(()=>validateCloudConfig({url:"https://example.supabase.co",anonKey:""}),/key/);});
test("cloud project URL is normalized without trailing slash",()=>{assert.deepEqual(validateCloudConfig({url:"https://example.supabase.co/",anonKey:"public"}),{url:"https://example.supabase.co",anonKey:"public"});});
test("cloud account state is safely empty outside a browser",()=>{assert.deepEqual(readCloudConfig(),{url:"",anonKey:""});assert.equal(readCloudSession(),null);});
