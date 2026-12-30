const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const context = vm.createContext({});
for (const file of ['vendor/libphonenumber-max-1.13.19.js','phone-validation.js']) {
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'), context);
}
const phone = context.EmpowerfitPhone;
const cases = [
  ['FR','06 12 34 56 78','+33612345678'],
  ['FR','+33 6 12 34 56 78','+33612345678'],
  ['FR','0033 6 12 34 56 78','+33612345678'],
  ['FR','+33 (0)6 12 34 56 78','+33612345678'],
  ['GB','07911 123456','+447911123456'],
  ['BE','0470 12 34 56','+32470123456'],
  ['CH','079 123 45 67','+41791234567'],
  ['ES','612 34 56 78','+34612345678'],
  ['DE','01512 3456789','+4915123456789'],
  ['IT','02 12345678','+390212345678'],
  ['MA','0612 345678','+212612345678'],
  ['US','202 555 0123','+12025550123'],
  ['CA','416 555 0123','+14165550123'],
  ['AE','050 123 4567','+971501234567'],
  ['RE','0692 12 34 56','+262692123456'],
  ['GP','0690 12 34 56','+590690123456'],
  ['MQ','0696 12 34 56','+596696123456'],
  ['GF','0694 12 34 56','+594694123456'],
  ['FR','+1 (202) 555-0123','+12025550123'],
  ['FR','0032 470 12 34 56','+32470123456'],
];
for (const [country,input,expected] of cases) test(country+' '+input,()=>assert.equal(phone.normalise(input,country)?.number,expected));
for (const input of ['', '123', '+999123456789', '+33000000000', '06 12 34', '06 12 34 56 78 poste 3', 'contact +33612345678', '++33612345678', '+33612345678 +33687654321']) {
  test('invalid '+JSON.stringify(input),()=>assert.equal(phone.normalise(input,'FR'),null));
}
test('all supported countries, France first, unique country codes',()=>{
  const countries=phone.countries();
  assert.equal(countries[0].code,'FR');
  assert.ok(countries.length>200);
  assert.equal(new Set(countries.map(c=>c.code)).size,countries.length);
  assert.ok(countries.some(c=>c.code==='RE'&&c.label.includes('+262')));
});
test('checkout uses country-aware validator, no French-only HTML pattern, normalises saved phone',()=>{
  const html=fs.readFileSync(path.join(root,'reservation.html'),'utf8');
  assert.match(html,/<select id="phoneCountry"/);
  assert.doesNotMatch(html,/<input id="phone"[^>]+pattern=/);
  assert.match(html,/phoneValid=Boolean\(parsedPhone\(\)\)/);
  assert.match(html,/phone:parsed\.number/);
  assert.match(html,/p_phone:payload.phone/);
  assert.match(html,/src="vendor\/libphonenumber-max-1.13.19.js"/);
});
