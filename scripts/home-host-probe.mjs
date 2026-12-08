import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';

const code = process.env.VSCODE_BIN ?? 'code';
const extensionPath = resolve(process.env.SCAP_NG_EXTENSION_PATH ?? process.cwd());
const installedPath = process.env.SCAP_NG_INSTALLED_EXTENSION_PATH ? resolve(process.env.SCAP_NG_INSTALLED_EXTENSION_PATH) : undefined;
const target = process.env.SCAP_NG_HOME_PROBE_INSTALLED === '1' ? installedPath : extensionPath;
if (!target) throw new Error('SCAP_NG_INSTALLED_EXTENSION_PATH is required for installed Home probing');

const workspace = mkdtempSync(join(tmpdir(), 'scap-ng-home-host-'));
const helper = join(workspace, 'probe-extension');
mkdirSync(helper);
const output = join(workspace, 'receipt.json');
writeFileSync(join(helper, 'package.json'), JSON.stringify({
  name: 'scap-ng-home-host-probe', version: '0.0.1', publisher: 'probe',
  engines: { vscode: '^1.90.0' }, main: './extension.js', activationEvents: ['*']
}));
writeFileSync(join(helper, 'extension.js'), `const vscode=require('vscode');const fs=require('fs');exports.activate=()=>setTimeout(async()=>{const receipt={};try{receipt.extension=vscode.extensions.getExtension('vanderpol.scap-ng-vscode-metadata')?.extensionPath;receipt.commands=(await vscode.commands.getCommands(true)).includes('scapNg.openWelcome');await vscode.commands.executeCommand('scapNg.openWelcome');await new Promise(resolve=>setTimeout(resolve,1500));receipt.activeTab=vscode.window.tabGroups.activeTabGroup.activeTab?.label||'';receipt.homeTab=vscode.window.tabGroups.all.flatMap(group=>group.tabs).some(tab=>tab.label==='SCAP-NG Home');}catch(error){receipt.error=String(error);receipt.stack=error?.stack;}fs.writeFileSync(${JSON.stringify(output)},JSON.stringify(receipt,null,2));await vscode.commands.executeCommand('workbench.action.closeWindow');},2500);`);

const args = [
  '--no-sandbox', '--disable-gpu', '--disable-updates', '--disable-telemetry',
  '--skip-welcome', '--skip-release-notes', '--new-window',
  '--user-data-dir', join(workspace, 'user-data'),
  '--extensionDevelopmentPath', target,
  '--extensionDevelopmentPath', helper,
  workspace
];
const child = spawn(code, args, {
  detached: true,
  stdio: 'ignore',
  env: { ...process.env, ELECTRON_RUN_AS_NODE: undefined, VSCODE_IPC_HOOK: undefined, VSCODE_IPC_HOOK_CLI: undefined, VSCODE_PID: undefined, SCAP_NG_HOME_PROBE_INSTALLED: undefined }
});
const deadline = Date.now() + Number(process.env.SCAP_NG_HOST_TIMEOUT ?? 60000);
let receipt;
while (Date.now() < deadline && !receipt) {
  try { receipt = JSON.parse(readFileSync(output, 'utf8')); } catch { await new Promise(resolve => setTimeout(resolve, 500)); }
}
try { process.kill(-child.pid, 'SIGTERM'); } catch { try { child.kill('SIGTERM'); } catch {} }
if (!receipt) throw new Error('VS Code host timed out without a Home receipt');
console.log(JSON.stringify(receipt, null, 2));
if (receipt.error || receipt.commands !== true || receipt.activeTab !== 'SCAP-NG Home' || receipt.homeTab !== true) process.exit(1);
