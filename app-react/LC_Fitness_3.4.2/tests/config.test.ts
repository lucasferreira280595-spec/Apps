import {test} from 'node:test';
import assert from 'node:assert/strict';
import {modules,resolveRoute} from '../src/config/modules.ts';
import {plans,features} from '../src/config/plans.ts';
test('rotas únicas e válidas',()=>{assert.equal(new Set(modules.map(x=>x.id)).size,modules.length);for(const m of modules)assert.equal(resolveRoute('#/'+m.id),m.id);assert.equal(resolveRoute('#/inexistente'),'inicio');assert.equal(resolveRoute('#/mais'),'mais')});
test('preços em centavos e funções futuras desligadas',()=>{assert.equal(plans.PRO.annual,11990);assert.equal(plans.FAMILY.monthly,2990);assert.ok(Object.values(features).every(v=>v===false))});
