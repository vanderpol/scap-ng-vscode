#!/usr/bin/env node
import { join, resolve } from 'node:path';
import { rm, readFile } from 'node:fs/promises';
import { materializePolicyWorkspace } from '../dist/policy-repository.js';
import { validatePolicyRepository } from '../dist/policy-studio.js';

const root = resolve(process.argv[2] || 'DISA-STIG-Repository');
if (root.split('/').pop() !== 'DISA-STIG-Repository') throw new Error('Refusing reset: target must be named DISA-STIG-Repository.');
const source = JSON.parse(await readFile(new URL('../docs/research/policy-0.5.0-demo/policy-repository.json', import.meta.url), 'utf8'));
await rm(join(root, 'Publications', 'Generated'), { recursive: true, force: true });
await materializePolicyWorkspace(validatePolicyRepository(source), root);
console.log(`Reset research workspace: ${root}`);
