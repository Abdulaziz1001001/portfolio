import assert from 'node:assert/strict';
import test from 'node:test';
import {dictionary, t, alternateLanguageHref} from '../src/locale.ts';
test('English copy remains default',()=>{assert.equal(t("Practical software."),"Practical software.");assert.equal(alternateLanguageHref("#contact"),"/ar#contact");});
test('Arabic locale contains core navigational and hero translations',()=>{for(const text of ["Projects","Request a service","Practical software.","Better business.","Software Engineer","Project details","View illustration"])assert.match(dictionary[text],/[\u0600-\u06ff]/);});
test('Arabic support retains explicit diagram provenance labels',()=>{assert.match(dictionary["Illustrative concept · Not a production screenshot"],/ليس لقطة/);assert.match(dictionary["Source-reconstructed n8n workflow"],/n8n/);});
