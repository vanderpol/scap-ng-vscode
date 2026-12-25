#!/usr/bin/env node
import { join, resolve } from 'node:path';
import { mkdir, readFile } from 'node:fs/promises';
import { materializePolicyWorkspace } from '../dist/policy-repository.js';
import { validatePolicyRepository } from '../dist/policy-studio.js';

const parent = resolve(process.argv[2] || '.');
const root = join(parent, 'DISA-STIG-Repository');
const source = JSON.parse(await readFile(new URL('../docs/research/policy-0.5.0-demo/policy-repository.json', import.meta.url), 'utf8'));
await mkdir(root, { recursive: true });
const result = await materializePolicyWorkspace(validatePolicyRepository(source), root);
console.log(JSON.stringify({ root, files: result.files, warning: 'Research-only; not normative 0.4.1 content.' }, null, 2));
