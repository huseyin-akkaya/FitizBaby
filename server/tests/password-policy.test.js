import test from 'node:test';
import assert from 'node:assert/strict';
import {passwordSchema} from '../auth/password-policy.js';

test('Registration, change and recovery share the 8–128 character policy',()=>{
  for (const text of ['','1234567','abcde🙂🙂','a'.repeat(129)]) {
    assert.equal(passwordSchema.safeParse(text).success,false);
  }
  for (const text of ['Örnek123','a'.repeat(8),'x'.repeat(15),'a'.repeat(128)]) {
    assert.equal(passwordSchema.parse(text),text);
  }
});
