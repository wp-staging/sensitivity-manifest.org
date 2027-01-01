from pathlib import Path
import hashlib, json, re, shutil, sys
from html import escape as e
from urllib.parse import urlsplit
sys.path.insert(0,'vendor')
from jsonschema import Draft7Validator
from markdown_it import MarkdownIt

base='https://sensitivity-manifest.org'
out=Path('public')
schema_file=Path('schema/v1.json')
if hashlib.sha256(schema_file.read_bytes()).hexdigest()!='00771f65c9cffc32ddf2d95b62cdf94a92798443ee51879ef54f0d98be8aa02a':
    raise ValueError('Schema differs from the reviewed v1 source')
schema=json.loads(schema_file.read_text())
Draft7Validator.check_schema(schema)
validator=Draft7Validator(schema)
starter=json.loads(Path('starter.json').read_text())
validator.validate(starter)
if validator.is_valid(dict(starter, manifestVerison=1)):
    raise ValueError('Unexpected property accepted')
if out.is_symlink(): raise ValueError('Unexpected output link')
out.mkdir(exist_ok=True)
def write(path,content):
    target=out/path.lstrip('/')
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(content,encoding='utf-8')
def code(s,label='sensitivity-manifest.json'):
    colored=re.sub(r'(&quot;.*?&quot;)(\s*:)?',lambda m:'<span class="key">'+m[1]+'</span>:' if m[2] else '<span>'+m[1]+'</span>',e(s.strip()))
    return f'<figure><figcaption>{e(label)}<button type="button" hidden>Copy</button></figcaption><pre tabindex="0"><code>{colored}</code></pre></figure>'
def snippet(section,data):
    manifest={k:starter[k] for k in ('manifestVersion','platform','name')}
    manifest.update(data)
    validator.validate(manifest)
    return code(json.dumps(data,indent=2),section+' · root fragment')
def slug(t):return re.sub('[^a-z0-9]+','-',t.lower()).strip('-')
nav={'/spec/v1/':'Specification','/frameworks/':'Frameworks','/plugin-authors/':'Plugin authors','/site-owners/':'Site owners','/examples/':'Examples','/faq/':'FAQ','/validator/':'Validator'}
pages={}
marketplace='https://github.com/marketplace/actions/validate-sensitivity-manifest'
release='https://github.com/wp-staging/sensitivity-manifest.org/releases/tag/v1.0.0'
def page(path,title,description,body,active=''):
    links=''.join(f'<a href="{u}"'+(' aria-current="page"' if u==(active or path) else '')+'>'+n+'</a>' for u,n in nav.items())
    heads=re.findall('<h2>(.*?)</h2>',body)
    if heads:
        for h in heads:body=body.replace('<h2>'+h+'</h2>',f'<h2 id="{slug(h)}">{h}</h2>')
        toc=''.join(f'<a href="#{slug(h)}">{h}</a>' for h in heads)
        body=f'<div class="doc"><article>{body}</article><aside><small>On this page</small>{toc}</aside></div>'
    validator_assets = ''
    if path == '/validator/':
        validator_assets = """<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'"><link rel="stylesheet" href="/validator.css"><script defer src="/check.js"></script>"""
    pages[path]=f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)} | Sensitivity Manifest</title><link rel="canonical" href="{base}{path}"><meta name="description" content="{e(description)}">
{validator_assets}<link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/reference.css"><script defer src="/copy.js"></script></head>
<body><a class="skip" href="#main">Skip to content</a><header><div class="wrap"><a class="brand" href="/"><img src="/mark.svg" width="36" height="36" alt="">Sensitivity Manifest</a><nav aria-label="Reference">{links}</nav></div></header>
<main id="main" class="wrap">{body}</main>
<footer><div class="wrap"><span>Maintained by <a href="https://wp-staging.com/">WP STAGING</a></span><a href="/tools/">CLI &amp; GitHub Action</a><a href="/ai-agents/">Claude Code &amp; Codex</a><a href="https://github.com/wp-staging/sensitivity-manifest.org">GitHub ↗</a><a href="/schema/v1.json">JSON Schema v1 ↗</a></div></footer></body></html>'''
write('/schema/v1.json',schema_file.read_text())
write('/starter/sensitivity-manifest.json',Path('starter.json').read_text())
for asset in ('mark.svg','reference.css','copy.js','validator.css'):shutil.copyfile(asset,out/asset)
page('/validator/','Validate a Sensitivity Manifest','Validate a JSON manifest against the v1 schema in your browser. Open a file or paste JSON without uploading it.',Path('validator.html').read_text())
page('/','A data map for staging and development','Describe sensitive data in WordPress plugins, frameworks and custom applications. Validate JSON locally before preparing staging copies or AI sandboxes.',f'''
<section class="hero"><div><small>Open format &nbsp; / &nbsp; Version 1</small>
<h1>Where does your software store sensitive data?</h1>
<p>Map personal data and secrets before copying a site for development or an AI sandbox. We recommend a Sensitivity Manifest for WordPress plugins, <a href="/frameworks/">other frameworks and custom code</a>.</p>
<div class="actions"><a href="/validator/">Validate a manifest →</a><a class="marketplace" href="{marketplace}">GitHub Marketplace ↗</a></div>
<figure class="snippet install">
<figcaption>GitHub Actions · YAML<button type="button" aria-label="Copy workflow step" hidden>Copy</button></figcaption>
<pre tabindex="0"><code>- name: Validate Sensitivity Manifest
  uses: <span>wp-staging/sensitivity-manifest.org@v1.0.0</span></code></pre>
</figure>
<div class="install-links"><a href="/tools/#add-a-github-action">Full workflow</a><a href="{release}">Release v1.0.0</a><a href="/spec/v1/">Specification</a></div></div>
{code(Path('starter.json').read_text())}</section>
<div class="paths"><a href="/site-owners/"><small>01 &nbsp; Site owners</small><strong>Check a copy ↗</strong>Find out what a developer or AI agent could see before you share a site.</a>
<a href="/examples/"><small>02 &nbsp; Plugin authors</small><strong>Study real examples ↗</strong>Explore 14 manifests, from WordPress core to WooCommerce order metadata.</a>
<a href="/schema/v1.json"><small>03 &nbsp; Tool builders</small><strong>Get the schema ↗</strong>Check version 1 files in your editor or build pipeline with JSON Schema Draft 7.</a></div>
<div class="paths"><a href="/tools/"><small>Developer tools</small><strong>Run checks in CI →</strong>Copy a GitHub Actions workflow or download the offline CLI.</a>
<a href="/ai-agents/"><small>AI assistants</small><strong>Claude Code &amp; Codex →</strong>Trace storage writes and review a draft manifest using synthetic data.</a>
<a href="/projects/"><small>Community</small><strong>Explore projects →</strong>Find readers and validators or submit your own integration.</a></div>
<p class="note">The manifest describes the data. The tool decides how to handle it. <a href="https://wp-staging.com/clean-room/">Clean Room in WP Staging Pro</a> is the reference implementation.</p>''')
tokens={'starter':code(Path('starter.json').read_text()),
'tables':snippet('Tables',{'tables':{'parcel_logs*':{'contains':'disposableData'},**starter['tables']}}),
'groups':snippet('Shared metadata',{'tableGroups':{'@parcels':['parcel_meta','parcel_archive_meta']},'tables':{'@parcels':{'metaKeyColumn':'field_name','metaValueColumn':'field_value','metaKeys':{'delivery_phone':'phone','parcel_note_*':'personal'}}}}),
'rows':snippet('Row selection',{'tables':{'parcel_events':{'rows':[{'where':{'kind':['pickup','return']},'contains':'customerData','columns':{'contact':'email'}}]}}}),
'settings':snippet('Options',{'settings':{'parcel_activation':'licenseKey','parcel_service':{'api_key':'secret','test_mode':{'testModeValue':True}}}}),
'paths':snippet('Files',{'paths':{'{uploads}/parcel-labels':'customerData','{content}/parcel-log-*.txt':'disposableData'}})}
meanings={'email':'An email address, such as a billing contact.','username':'An account login or handle.','firstName':'A given name.','lastName':'A family name.','fullName':'A complete name stored as one value.','company':'A customer’s business or organization.','phone':'A telephone number, including any dialing prefix.','address':'A street or delivery address.','city':'The locality in a contact address.','postcode':'A postal or ZIP code.','ipAddress':'A network address recorded for a visitor or device.','userAgent':'A client identifier such as a browser user-agent string.'}
for key,word in [('categories','contains'),('types','type')]:
    tokens[key]='<dl>'+''.join('<dt><code>'+v['const']+'</code></dt><dd>'+e(v.get('description') or meanings[v['const']])+'</dd>' for v in schema['definitions'][word]['oneOf'])+'</dl>'
def render_example(renderer,tokens,index,options,env):
    token=tokens[index]
    label={'sh':'Shell','yaml':'YAML','text':'Instructions','sql':'SQL'}.get(token.info.strip(),'Example')
    return f'<figure class="snippet"><figcaption>{label}<button type="button" hidden>Copy</button></figcaption><pre tabindex="0"><code>{e(token.content.rstrip(chr(10)))}</code></pre></figure>\n'

md=MarkdownIt()
md.add_render_rule('fence',render_example)
for source,route,title,description in [
    ('projects','/projects/','Projects using Sensitivity Manifest','Explore readers, validators and tools for Sensitivity Manifest v1. Submit an integration with public evidence.'),
    ('tools','/tools/','CLI and GitHub Action','Validate Sensitivity Manifest v1 offline with Node.js or check multiple manifests in GitHub Actions.'),
    ('agents','/ai-agents/','Claude Code and Codex guide','Trace storage writes, draft a Sensitivity Manifest and review coverage with Claude Code or Codex.')
]:
    page(route,title,description,md.render(Path('content/'+source+'.md').read_text()))
frameworks=md.render(Path('content/frameworks.md').read_text())
for source in sorted(Path('platforms').glob('*.json')):
    raw=source.read_text()
    example=json.loads(raw)
    validator.validate(example)
    assert example['platform']==source.stem
    url='/frameworks/'+source.stem+'/sensitivity-manifest.json'
    write(url,raw)
    frameworks=frameworks.replace('<p>{{'+source.stem+'}}</p>',code(raw,source.stem+' · sensitivity-manifest.json')+f'<p><a download href="{url}">Download JSON ↓</a></p>')
assert '{{' not in frameworks
page('/frameworks/','Sensitivity Manifests for frameworks and custom code','Map data stored by Laravel, Django, Next.js and custom Go applications before preparing staging copies or AI sandboxes.',frameworks)
for name,path,desc in [('spec','/spec/v1/','Sensitivity Manifest v1 property reference, data categories, value types, version rules and WordPress reader behavior.'),('authors','/plugin-authors/','Write a sensitivity-manifest.json file for a WordPress plugin, validate it locally and verify your coverage.'),('owners','/site-owners/','Add a WordPress site manifest and test a staging copy before giving a developer or AI agent access.'),('faq','/faq/','Answers about validation, platform support, sharing development copies and reporting missing fields.')]:
    src=Path('content/'+name+'.md').read_text()
    body=md.render(src)
    for k,v in tokens.items():body=body.replace('<p>{{'+k+'}}</p>',v)
    page(path,src.splitlines()[0][2:],desc,'<small>Reference &nbsp; / &nbsp; v1</small>'+body)
names=['WordPress core','WooCommerce','WooCommerce Stripe','WooCommerce PayPal Payments','Easy Digital Downloads','EDD EU VAT','EDD Jilt','EDD Recurring','EDD Software Licensing','FluentCRM','Fluent Forms','Fluent Forms Pro','WP STAGING','Renewal billing update']
files='core woocommerce woocommerce-gateway-stripe woocommerce-paypal-payments easy-digital-downloads edd-eu-vat edd-jilt edd-recurring edd-software-licensing fluent-crm fluentform fluentformpro wp-staging wpstg-renewal-billing-update'.split()
assert set(files)=={p.stem for p in Path('examples').glob('*.json')}
cards=''
for file,name in zip(files,names):
    raw=Path('examples/'+file+'.json').read_text()
    x=json.loads(raw)
    validator.validate(x)
    path='/examples/'+file+'/'
    link=path+'sensitivity-manifest.json'
    write(link,raw)
    cards+=f'<a href="{path}"><strong>{name} ↗</strong><code>{x["name"]}</code></a>'
    page(path,name+' manifest',name+' example for Sensitivity Manifest v1. Inspect storage locations and download the JSON file.',f'''<a href="/examples/">← All examples</a><h1>{name}</h1>
<p>{e(x["description"])}</p><p>From the built-in WP Staging Pro manifest set. Built-in rules can differ from <a href="/site-owners/#check-the-limits">external manifest rules</a>.</p>
<p><a href="{link}" download>Download JSON ↓</a> · <a href="/spec/v1/">Format reference</a></p>{code(raw,file+".json")}''','/examples/')
page('/examples/','WordPress manifest examples','Browse 14 JSON examples from WordPress core, WooCommerce, Easy Digital Downloads, Fluent Forms and other plugins.','<small>Reference &nbsp; / &nbsp; v1</small><h1>Example manifests</h1><p>Inspect a built-in definition or download its source. These examples capture specific software versions. Review your own installation for additional fields.</p><div class="cards">'+cards+'</div>')
for path,body in pages.items():write(path+'index.html',body)
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{base}{p}</loc></url>\n' for p in pages)+'</urlset>\n')
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
for path,body in pages.items():
    for href in re.findall(r'(?:href|src)="([^"]+)"',body):
        url=urlsplit(href)
        if url.netloc:continue
        target=url.path or path
        assert target in pages or (out/target.lstrip('/')).is_file(),href
        if url.fragment:assert f'id="{url.fragment}"' in pages[target],href
print(f'{len(pages)} pages, {len(files)} examples, starter, fragments and internal links checked')
