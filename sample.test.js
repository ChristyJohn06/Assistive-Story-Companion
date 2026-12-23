import test from 'node:test'
import assert from 'node:assert/strict'
import {sample} from './sample.js'
test('English includes theme',()=>assert.match(sample('cloud','en'),/cloud/))
test('Malayalam includes theme',()=>assert.match(sample('മരം','ml'),/മരം.*മീനു/s))
