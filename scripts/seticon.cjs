const fs = require('fs');
const path = require('path');
const ResEdit = require('resedit');
function setIcon(exe, ico, product) {
  const data = fs.readFileSync(exe);
  const pe = ResEdit.NtExecutable.from(data, { ignoreCert: true });
  const res = ResEdit.NtExecutableResource.from(pe);
  const icon = ResEdit.Data.IconFile.from(fs.readFileSync(ico));
  const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  const id = groups.length ? groups[0].id : 1;
  const lang = groups.length ? groups[0].lang : 1033;
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, id, lang, icon.icons.map(i => i.data));
  const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
  if (vi && product) {
    for (const l of vi.getAllLanguagesForStringValues()) vi.setStringValues(l, { ProductName: product, FileDescription: product, CompanyName: 'Nolvus', LegalCopyright: '© 2026 Nolvus', InternalName: product, OriginalFilename: path.basename(exe) });
    vi.outputToResourceEntries(res.entries);
  }
  res.outputResource(pe);
  fs.writeFileSync(exe, Buffer.from(pe.generate()));
}
module.exports = async ctx => {
  if (ctx.electronPlatformName !== 'win32') return;
  const name = ctx.packager.appInfo.productFilename;
  setIcon(path.join(ctx.appOutDir, name + '.exe'), path.join(__dirname, '..', 'assets', 'icon.ico'), ctx.packager.appInfo.productName);
};
module.exports.setIcon = setIcon;
if (require.main === module) setIcon(process.argv[2], process.argv[3], process.argv[4]);
