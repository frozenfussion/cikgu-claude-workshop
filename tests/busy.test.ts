import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createBusyState} from '../web/src/busy.js';
test('busy jobs keep the latest operation visible and clear independently on completion',()=>{
 const messages:(string|null)[]=[];const busy=createBusyState(key=>messages.push(key));
 const scan=busy.begin('busy_scan');scan.update('busy_research');const chat=busy.begin('busy_chat');scan.end();assert.equal(messages.at(-1),'busy_chat');chat.end();assert.equal(messages.at(-1),null);
 chat.end();scan.update('busy_scan');assert.equal(messages.at(-1),null);
});
