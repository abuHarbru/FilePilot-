// embeds the icon into the exe without needing wine
const fs=require('fs'),R=require('resedit'),exe='release/win-unpacked/FilePilot AI.exe';
const bin=R.NtExecutable.from(fs.readFileSync(exe),{ignoreCert:true}),res=R.NtExecutableResource.from(bin);
const ico=R.Data.IconFile.from(fs.readFileSync('build/icon.ico')),g=R.Resource.IconGroupEntry.fromEntries(res.entries)[0];
R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,g.id,g.lang,ico.icons.map(i=>i.data));
const header=require('@electron/asar').getRawHeader('release/win-unpacked/resources/app.asar').headerString;
const json=JSON.stringify([{file:'resources\\app.asar',alg:'SHA256',value:require('crypto').createHash('sha256').update(header).digest('hex')}]);
res.entries=res.entries.filter(e=>e.type!=='INTEGRITY');
res.entries.push({type:'INTEGRITY',id:'ELECTRONASAR',lang:1033,codepage:1200,bin:Uint8Array.from(Buffer.from(json)).buffer});
res.outputResource(bin);fs.writeFileSync(exe,Buffer.from(bin.generate()));
const {flipFuses,FuseVersion,FuseV1Options:F}=require('@electron/fuses');
flipFuses(exe,{version:FuseVersion.V1,[F.RunAsNode]:false,[F.EnableNodeOptionsEnvironmentVariable]:false,[F.EnableNodeCliInspectArguments]:false,
  [F.EnableEmbeddedAsarIntegrityValidation]:true,[F.OnlyLoadAppFromAsar]:true,[F.EnableCookieEncryption]:true}).then(n=>console.log('fuses',n));
