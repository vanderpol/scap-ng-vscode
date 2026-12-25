import { readFile, stat } from 'node:fs/promises';
import { basename, join } from 'node:path';

export interface PolicySourceRef {
  benchmark: string;
  ruleId: string;
  title: string;
}

export interface PolicyElement {
  id: string;
  title: string;
  proposedText: string;
  reviewStatus: string;
  sourceRefs: PolicySourceRef[];
  rationale?: string;
}

export interface NormalizedRule {
  id: string;
  title: string;
  policyElementId: string;
  sourceRuleIds: string[];
  reviewStatus: string;
  assessmentIds: string[];
  publicationIds: string[];
  parameter?: { name: string; values: string[] };
}

export interface NormalizedAssessment {
  id: string;
  title: string;
  platform: string;
  capability: string;
  sourceAssessmentId: string;
  reviewStatus: string;
  parameters?: Record<string, string>;
}

export interface NormalizedPublication {
  id: string;
  title: string;
  platform: string;
  version: string;
  ruleIds: string[];
  exception?: string;
}

export interface PolicyRepository {
  format: string;
  status: string;
  provenance: { researchCommit: string; sourceCommit: string; sourceDescription: string };
  metrics: Record<string, number>;
  policyElements: PolicyElement[];
  rules: NormalizedRule[];
  assessments: NormalizedAssessment[];
  publications: NormalizedPublication[];
}

export interface PolicyPreview {
  policyElement: PolicyElement;
  proposedText: string;
  affectedRules: NormalizedRule[];
  affectedAssessments: NormalizedAssessment[];
  affectedPublications: NormalizedPublication[];
  unchangedPublications: NormalizedPublication[];
}

const MAX_REPOSITORY_BYTES = 8 * 1024 * 1024;
const MAX_REPOSITORY_RECORDS = 100_000;

function stringValue(value: unknown, label: string): string {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`${label} must be a non-empty string.`);
  return value;
}

function stringArray(value: unknown, label: string): string[] {
  if (!Array.isArray(value) || value.some(item => typeof item !== 'string' || item.trim() === '')) throw new Error(`${label} must be an array of non-empty strings.`);
  return [...value];
}

/** Validate the deliberately small research exchange model before rendering it. */
export function validatePolicyRepository(value: unknown): PolicyRepository {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('The selected file is not a normalized SCAP-NG policy repository object.');
  const source = value as Record<string, unknown>;
  const format = stringValue(source.format, 'format');
  if (!format.startsWith('scap-ng.policy-authoring/0.5.0')) throw new Error('The selected repository is not the SCAP-NG 0.5.0 policy-authoring prototype format.');
  const status = stringValue(source.status, 'status');
  const provenance = source.provenance as Record<string, unknown> | undefined;
  if (!provenance) throw new Error('The normalized repository is missing provenance.');
  const metrics = source.metrics;
  if (!metrics || typeof metrics !== 'object' || Array.isArray(metrics)) throw new Error('The normalized repository is missing metrics.');
  const mapById = <T extends { id: string }>(items: unknown, label: string, map: (item: Record<string, unknown>, index: number) => T): T[] => {
    if (!Array.isArray(items)) throw new Error(`${label} must be an array.`);
    if (items.length > MAX_REPOSITORY_RECORDS) throw new Error(`${label} exceeds the ${MAX_REPOSITORY_RECORDS} record safety limit.`);
    const result = items.map((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error(`${label}[${index}] must be an object.`);
      return map(item as Record<string, unknown>, index);
    });
    const ids = new Set<string>();
    for (const item of result) { if (ids.has(item.id)) throw new Error(`${label} contains duplicate id ${item.id}.`); ids.add(item.id); }
    return result;
  };
  const policyElements = mapById(source.policyElements, 'policyElements', (item, index) => ({
    id: stringValue(item.id, `policyElements[${index}].id`),
    title: stringValue(item.title, `policyElements[${index}].title`),
    proposedText: stringValue(item.proposedText, `policyElements[${index}].proposedText`),
    reviewStatus: stringValue(item.reviewStatus, `policyElements[${index}].reviewStatus`),
    rationale: typeof item.rationale === 'string' ? item.rationale : undefined,
    sourceRefs: Array.isArray(item.sourceRefs) ? item.sourceRefs.map((raw, refIndex) => {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error(`policyElements[${index}].sourceRefs[${refIndex}] must be an object.`);
      const ref = raw as Record<string, unknown>;
      return { benchmark: stringValue(ref.benchmark, 'source benchmark'), ruleId: stringValue(ref.ruleId, 'source rule id'), title: stringValue(ref.title, 'source rule title') };
    }) : (() => { throw new Error(`policyElements[${index}].sourceRefs must be an array.`); })()
  }));
  const rules = mapById(source.rules, 'rules', (item, index) => ({
    id: stringValue(item.id, `rules[${index}].id`), title: stringValue(item.title, `rules[${index}].title`),
    policyElementId: stringValue(item.policyElementId, `rules[${index}].policyElementId`),
    sourceRuleIds: stringArray(item.sourceRuleIds, `rules[${index}].sourceRuleIds`), reviewStatus: stringValue(item.reviewStatus, `rules[${index}].reviewStatus`),
    assessmentIds: stringArray(item.assessmentIds, `rules[${index}].assessmentIds`), publicationIds: stringArray(item.publicationIds, `rules[${index}].publicationIds`),
    parameter: item.parameter && typeof item.parameter === 'object' && !Array.isArray(item.parameter) ? { name: stringValue((item.parameter as Record<string, unknown>).name, 'parameter name'), values: stringArray((item.parameter as Record<string, unknown>).values, 'parameter values') } : undefined
  }));
  const assessments = mapById(source.assessments, 'assessments', (item, index) => ({
    id: stringValue(item.id, `assessments[${index}].id`), title: stringValue(item.title, `assessments[${index}].title`), platform: stringValue(item.platform, `assessments[${index}].platform`), capability: stringValue(item.capability, `assessments[${index}].capability`), sourceAssessmentId: stringValue(item.sourceAssessmentId, `assessments[${index}].sourceAssessmentId`), reviewStatus: stringValue(item.reviewStatus, `assessments[${index}].reviewStatus`), parameters: item.parameters && typeof item.parameters === 'object' && !Array.isArray(item.parameters) ? Object.fromEntries(Object.entries(item.parameters).map(([key, value]) => [key, stringValue(value, `assessment parameter ${key}`)])) : undefined
  }));
  const publications = mapById(source.publications, 'publications', (item, index) => ({
    id: stringValue(item.id, `publications[${index}].id`), title: stringValue(item.title, `publications[${index}].title`), platform: stringValue(item.platform, `publications[${index}].platform`), version: stringValue(item.version, `publications[${index}].version`), ruleIds: stringArray(item.ruleIds, `publications[${index}].ruleIds`), exception: typeof item.exception === 'string' ? item.exception : undefined
  }));
  const policyIds = new Set(policyElements.map(item => item.id)); const ruleIds = new Set(rules.map(item => item.id)); const assessmentIds = new Set(assessments.map(item => item.id)); const publicationIds = new Set(publications.map(item => item.id));
  for (const rule of rules) {
    if (!policyIds.has(rule.policyElementId)) throw new Error(`Rule ${rule.id} references missing Policy Element ${rule.policyElementId}.`);
    for (const id of rule.assessmentIds) if (!assessmentIds.has(id)) throw new Error(`Rule ${rule.id} references missing Assessment ${id}.`);
    for (const id of rule.publicationIds) if (!publicationIds.has(id)) throw new Error(`Rule ${rule.id} references missing publication ${id}.`);
  }
  for (const publication of publications) for (const id of publication.ruleIds) if (!ruleIds.has(id)) throw new Error(`Publication ${publication.id} references missing Rule ${id}.`);
  return {
    format, status,
    provenance: { researchCommit: stringValue(provenance.researchCommit, 'provenance.researchCommit'), sourceCommit: stringValue(provenance.sourceCommit, 'provenance.sourceCommit'), sourceDescription: stringValue(provenance.sourceDescription, 'provenance.sourceDescription') },
    metrics: Object.fromEntries(Object.entries(metrics as Record<string, unknown>).map(([key, value]) => { const number = Number(value); if (!Number.isFinite(number) || number < 0) throw new Error(`Metric ${key} must be a finite non-negative number.`); return [key, number]; })), policyElements, rules, assessments, publications
  };
}

export function previewPolicyChange(repository: PolicyRepository, policyElementId: string, proposedText: string): PolicyPreview {
  const policyElement = repository.policyElements.find(item => item.id === policyElementId);
  if (!policyElement) throw new Error(`Unknown Policy Element ${policyElementId}.`);
  const affectedRules = repository.rules.filter(rule => rule.policyElementId === policyElementId);
  const affectedRuleIds = new Set(affectedRules.map(rule => rule.id));
  const affectedAssessments = repository.assessments.filter(assessment => affectedRules.some(rule => rule.assessmentIds.includes(assessment.id)));
  const affectedPublications = repository.publications.filter(publication => publication.ruleIds.some(id => affectedRuleIds.has(id)));
  return { policyElement, proposedText, affectedRules, affectedAssessments, affectedPublications, unchangedPublications: repository.publications.filter(publication => !affectedPublications.includes(publication)) };
}

async function loadRepository(path: string): Promise<PolicyRepository> {
  const details = await stat(path);
  if (!details.isFile()) throw new Error('The selected normalized repository is not a regular file.');
  if (details.size > MAX_REPOSITORY_BYTES) throw new Error(`The normalized repository exceeds the ${MAX_REPOSITORY_BYTES} byte safety limit.`);
  return validatePolicyRepository(JSON.parse(await readFile(path, 'utf8')));
}

export class PolicyStudioPanel {
  private static panel: any;
  private static repository?: PolicyRepository;
  private static sourcePath = '';
  private static context: any;
  private static api: any;

  static async open(context: any, api: any): Promise<void> {
    this.context = context; this.api = api;
    if (!this.repository) {
      const demoPath = join(context.extensionPath, 'docs', 'research', 'policy-0.5.0-demo', 'policy-repository.json');
      this.repository = await loadRepository(demoPath); this.sourcePath = demoPath;
    }
    if (!this.panel) {
      this.panel = api.window.createWebviewPanel('scapNg.policyStudio', 'SCAP-NG Policy Studio (0.5.0 research)', api.ViewColumn?.One ?? 1, { enableScripts: true, retainContextWhenHidden: true });
      this.panel.webview.onDidReceiveMessage(async (message: any) => {
        try {
          if (message.type === 'openRepository') await this.openRepository();
          else if (message.type === 'openSource') await api.commands.executeCommand('vscode.open', api.Uri.file(this.sourcePath));
          else if (message.type === 'previewChange') this.postPreview(String(message.policyElementId || ''), String(message.proposedText || ''));
          else if (message.type === 'reset') this.postPreview(String(message.policyElementId || ''), this.repository?.policyElements.find(item => item.id === message.policyElementId)?.proposedText ?? '');
        } catch (error) { this.post({ type: 'error', message: error instanceof Error ? error.message : String(error) }); }
      });
      this.panel.onDidDispose(() => { this.panel = undefined; });
    }
    this.render();
    this.panel.reveal?.(api.ViewColumn?.One ?? 1);
  }

  private static async openRepository(): Promise<void> {
    const picked = await this.api.window.showOpenDialog({ canSelectFiles: true, canSelectFolders: false, canSelectMany: false, openLabel: 'Open normalized repository', filters: { 'SCAP-NG policy repository': ['json'] } });
    const uri = picked?.[0]; if (!uri) return;
    this.repository = await loadRepository(uri.fsPath); this.sourcePath = uri.fsPath; this.render();
  }

  private static post(message: any) { try { void this.panel?.webview.postMessage(message); } catch { /* panel closed */ } }
  private static postPreview(policyElementId: string, proposedText: string) {
    if (!this.repository) return;
    const preview = previewPolicyChange(this.repository, policyElementId, proposedText);
    this.post({ type: 'preview', preview });
  }
  private static render() { if (this.panel && this.repository) this.panel.webview.html = this.html(this.repository, this.sourcePath); }

  private static html(repository: PolicyRepository, sourcePath: string): string {
    const safe = (value: unknown) => JSON.stringify(value ?? null).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
    const state = safe(repository); const source = safe(basename(sourcePath));
    return `<!doctype html><html><head><meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-policy-studio';"><style>
:root{color-scheme:light dark}*{box-sizing:border-box}body{margin:0;padding:24px;color:var(--vscode-foreground);background:var(--vscode-editor-background);font:var(--vscode-font-size)/1.45 var(--vscode-font-family)}h1{margin:0;font-size:26px}.lede{max-width:920px;color:var(--vscode-descriptionForeground)}.banner{border-left:4px solid var(--vscode-editorWarning-foreground);background:var(--vscode-textBlockQuote-background);padding:12px 14px;margin:16px 0}.actions{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}.button,button{padding:7px 11px;border:1px solid var(--vscode-button-background);background:var(--vscode-button-background);color:var(--vscode-button-foreground);cursor:pointer;font:inherit}.secondary{background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);border-color:var(--vscode-button-secondaryBackground)}.metrics,.columns{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.columns{grid-template-columns:1fr 1fr}.card{border:1px solid var(--vscode-panel-border);background:var(--vscode-textCodeBlock-background);padding:14px;margin:12px 0;border-radius:5px}.metric strong{display:block;font-size:23px}.metric span,.muted{color:var(--vscode-descriptionForeground)}label{font-weight:600;display:block;margin-bottom:5px}select,textarea{width:100%;padding:7px;color:var(--vscode-input-foreground);background:var(--vscode-input-background);border:1px solid var(--vscode-input-border);font:inherit}textarea{min-height:74px;resize:vertical}.list{display:grid;gap:8px}.row{padding:9px;border:1px solid var(--vscode-panel-border);background:var(--vscode-editor-background)}.row strong{display:block}.pill{display:inline-block;padding:2px 7px;margin:2px 4px 2px 0;border-radius:10px;background:var(--vscode-textLink-foreground);color:var(--vscode-editor-background);font-size:11px}.candidate{color:var(--vscode-editorWarning-foreground)}.source{font-size:12px;color:var(--vscode-descriptionForeground);overflow-wrap:anywhere}pre{white-space:pre-wrap;overflow:auto;font-size:12px}.status{margin-top:8px;color:var(--vscode-testing-iconPassed)}@media(max-width:800px){.metrics,.columns{grid-template-columns:1fr 1fr}}@media(max-width:520px){.metrics,.columns{grid-template-columns:1fr}}
</style></head><body><h1>SCAP-NG Policy Studio</h1><p class="lede">A proposed optional SCAP-NG 0.5.0 authoring layer for maintaining reusable policy requirements while publishing independent, self-contained STIG Benchmarks.</p><div class="banner"><strong>Research prototype — not normative and not a compliance result.</strong><br>This view does not change 0.4.1 content, invoke Compass, resolve Policy at runtime, or publish/sign output. Candidate mappings require human adjudication.</div><div class="actions"><button id="openRepository">Open normalized repository…</button><button class="secondary" id="openSource">Open source JSON</button><span class="muted" id="sourcePath"></span></div><section class="metrics" id="metrics"></section><section class="card"><h2>Policy change preview</h2><p class="muted">Change one shared requirement and inspect the publication fan-out. The preview is in memory only.</p><label for="policyElement">Policy Element</label><select id="policyElement"></select><label for="proposedText">Proposed requirement text</label><textarea id="proposedText"></textarea><div class="actions"><button id="previewChange">Preview affected publications</button><button class="secondary" id="reset">Reset</button></div><div id="preview" class="status"></div></section><section class="columns"><section class="card"><h2>Normalized relationship graph</h2><div id="graph" class="list"></div></section><section class="card"><h2>Source provenance</h2><div id="provenance"></div><h3>Research metrics</h3><pre id="metricDetail"></pre></section></section><section class="card"><h2>Publication impact</h2><div class="columns"><div><h3>Affected</h3><div id="affected" class="list"></div></div><div><h3>Unchanged</h3><div id="unchanged" class="list"></div></div></div></section><script nonce="policy-studio">const vscode=acquireVsCodeApi();const repository=${state};let preview;const sourcePath=${source};const $=id=>document.getElementById(id);function text(value){return String(value??'');}function escape(value){const node=document.createElement('span');node.textContent=text(value);return node.innerHTML;}function post(type,extra={}){vscode.postMessage({type,...extra});}function renderMetrics(){const names=[['Policy Elements','policyElementCount'],['Candidate Rules','ruleCount'],['Assessments','assessmentCount'],['Publications','publicationCount']];$('metrics').innerHTML=names.map(([label,key])=>'<div class="card metric"><strong>'+escape(repository.metrics[key]??0)+'</strong><span>'+label+'</span></div>').join('');}function renderSelectors(){const select=$('policyElement');select.innerHTML=repository.policyElements.map(item=>'<option value="'+escape(item.id)+'">'+escape(item.title)+' · '+escape(item.reviewStatus)+'</option>').join('');select.onchange=()=>{$('proposedText').value=repository.policyElements.find(item=>item.id===select.value)?.proposedText||'';clearPreview();};$('proposedText').value=repository.policyElements[0]?.proposedText||'';}function clearPreview(){preview=undefined;$('preview').textContent='';$('affected').innerHTML='';$('unchanged').innerHTML='';}function renderGraph(){const byId=new Map(repository.assessments.map(item=>[item.id,item]));$('graph').innerHTML=repository.rules.map(rule=>'<div class="row"><strong>'+escape(rule.title)+'</strong><span class="pill">Rule</span><span class="pill">'+escape(rule.reviewStatus)+'</span><div class="source">'+escape(rule.sourceRuleIds.join(', '))+'</div><div>Assessments: '+rule.assessmentIds.map(id=>{const item=byId.get(id);return '<span class="pill">'+escape(item?.platform||id)+'</span>';}).join('')+'</div></div>').join('');}function renderProvenance(){const p=repository.provenance;$('sourcePath').textContent=sourcePath;$('provenance').innerHTML='<p><strong>Status:</strong> '+escape(repository.status)+'</p><p><strong>Research commit:</strong> <code>'+escape(p.researchCommit)+'</code></p><p><strong>Source commit:</strong> <code>'+escape(p.sourceCommit)+'</code></p><p class="muted">'+escape(p.sourceDescription)+'</p>';$('metricDetail').textContent=JSON.stringify(repository.metrics,null,2);}function renderPublication(list,target){$(target).innerHTML=list.map(item=>'<div class="row"><strong>'+escape(item.title)+'</strong><span class="pill">'+escape(item.platform)+' '+escape(item.version)+'</span>'+(item.exception?'<p class="candidate">Exception: '+escape(item.exception)+'</p>':'')+'</div>').join('')||'<p class="muted">None</p>';}function renderPreview(value){preview=value;renderPublication(value.affectedPublications,'affected');renderPublication(value.unchangedPublications,'unchanged');$('preview').textContent='Affected '+value.affectedPublications.length+' of '+repository.publications.length+' publications; '+value.affectedRules.length+' Rules and '+value.affectedAssessments.length+' Assessments are in the fan-out. No files were changed.';}$('previewChange').onclick=()=>{const id=$('policyElement').value;const proposed=$('proposedText').value.trim();if(!proposed){$('preview').textContent='Requirement text cannot be empty.';return;}post('previewChange',{policyElementId:id,proposedText:proposed});renderPreview(localPreview(id,proposed));};$('reset').onclick=()=>{const item=repository.policyElements.find(item=>item.id===$('policyElement').value);if(item){$('proposedText').value=item.proposedText;post('reset',{policyElementId:item.id});}clearPreview();};$('openRepository').onclick=()=>post('openRepository');$('openSource').onclick=()=>post('openSource');window.addEventListener('message',event=>{if(event.data.type==='preview')renderPreview(event.data.preview);if(event.data.type==='error')$('preview').textContent=event.data.message||'Could not load repository.';});function localPreview(id,proposed){const element=repository.policyElements.find(item=>item.id===id);const rules=repository.rules.filter(item=>item.policyElementId===id);const ids=new Set(rules.map(item=>item.id));const affected=repository.publications.filter(item=>item.ruleIds.some(ruleId=>ids.has(ruleId)));return {policyElement:element,proposedText:proposed,affectedRules:rules,affectedAssessments:repository.assessments.filter(item=>rules.some(rule=>rule.assessmentIds.includes(item.id))),affectedPublications:affected,unchangedPublications:repository.publications.filter(item=>!affected.includes(item))};}renderMetrics();renderSelectors();renderGraph();renderProvenance();</script></body></html>`;
  }
}
