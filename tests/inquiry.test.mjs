import assert from 'node:assert/strict';
import test from 'node:test';
import { buildDraft, serviceOptions, isCompleteInquiry } from '../src/lib/inquiry.ts';

const input = { service: 'erp-hrms', name: 'Alex & Co.', details: 'Roles + approvals?\nReview ERP/HRMS.', email: 'a@example.com' };

test('service list has independently selectable services', () => {
  assert.equal(new Set(serviceOptions.map(x => x.id)).size, serviceOptions.length);
  assert.equal(serviceOptions.length, 5);
});
test('email inquiry opens a correctly encoded draft, not a network submit', () => {
  const { email, whatsapp } = buildDraft(input);
  const u = new URL(email);
  assert.equal(u.protocol, 'mailto:');
  assert.equal(u.pathname, 'azizshaban73@gmail.com');
  assert.match(u.searchParams.get('subject'), /ERP & HRMS/);
  assert.match(u.searchParams.get('body'), /Alex & Co\./);
  assert.match(u.searchParams.get('body'), /Roles \+ approvals\?\nReview ERP\/HRMS\./);
  assert.match(u.searchParams.get('body'), /a@example.com/);
  const w = new URL(whatsapp);
  assert.equal(w.origin, 'https://wa.me');
  assert.equal(w.pathname, '/966504600202');
  assert.match(w.searchParams.get('text'), /ERP & HRMS/);
  assert.match(w.searchParams.get('text'), /Roles \+ approvals\?/);
});
test('unknown service and whitespace are safely handled', () => {
  assert.equal(isCompleteInquiry({...input, name:'  '}), false);
  assert.equal(isCompleteInquiry({...input, details:''}), false);
  assert.equal(isCompleteInquiry({...input, service:'invalid'}), false);
  assert.equal(isCompleteInquiry({...input,email:''}), true);
  assert.match(new URL(buildDraft({...input,service:'invalid'}).email).searchParams.get('subject'), /General inquiry/i);
});

test('AI agent service prepares exact drafts with no automatic submission', () => {
  const request = {...input, service: 'automation', details: 'Define agent roles and approval steps.'};
  assert.equal(isCompleteInquiry(request), true);
  assert.equal(serviceOptions.find(s=>s.id==='automation').label, 'AI Agent & Workflow Automation');
  const draft = buildDraft(request);
  assert.equal(new URL(draft.email).searchParams.get('subject'), 'Portfolio inquiry: AI Agent & Workflow Automation');
  assert.match(new URL(draft.whatsapp).searchParams.get('text'), /AI Agent & Workflow Automation/);
});
