const { contextBridge, ipcRenderer } = require('electron');
const call = (n, ...a) => ipcRenderer.invoke(n, ...a).then(r => { if (!r.ok) throw new Error(r.error); return r.value; });
const names = ['settings:get', 'settings:set', 'wow:detect', 'wow:flavors', 'wow:pickFolder', 'wow:connect', 'wow:status', 'wow:atlas', 'wow:npcs', 'wow:readText', 'wow:bundle', 'wow:uiFiles', 'wow:cacheGet', 'wow:cachePut', 'wow:searchTextures', 'wow:addonsDir', 'project:pickFolder', 'project:pickParent', 'project:tree', 'project:read', 'project:write', 'project:create', 'project:newFile', 'project:newFolder', 'project:rename', 'project:delete', 'project:install', 'project:reveal', 'project:exists', 'app:version', 'app:openExternal'];
const api = {};
for (const n of names) {
  const [g, m] = n.split(':');
  api[g] = api[g] || {};
  api[g][m] = (...a) => call(n, ...a);
}
contextBridge.exposeInMainWorld('wowdev', api);
