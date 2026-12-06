const { contextBridge, ipcRenderer } = require('electron');
const call = (n, ...a) => ipcRenderer.invoke(n, ...a).then(r => { if (!r.ok) throw new Error(r.error); return r.value; });
const names = ['bnet:account', 'bnet:configured', 'bnet:signIn', 'bnet:cancel', 'bnet:refresh', 'bnet:character', 'bnet:signOut', 'settings:get', 'settings:set', 'wow:detect', 'wow:flavors', 'wow:pickFolder', 'wow:connect', 'wow:status', 'wow:atlas', 'wow:npcs', 'wow:spells', 'wow:worldShot', 'wow:readText', 'wow:bundle', 'wow:uiFiles', 'wow:cacheGet', 'wow:cachePut', 'wow:searchTextures', 'wow:textureDir', 'wow:addonsDir', 'project:pickFolder', 'project:pickParent', 'project:tree', 'project:read', 'project:write', 'project:create', 'project:newFile', 'project:newFolder', 'project:rename', 'project:delete', 'project:install', 'project:reveal', 'project:exists', 'project:pickFile', 'win:minimize', 'win:maximize', 'win:close', 'win:isMaximized', 'app:version', 'app:openExternal', 'update:check', 'update:restart', 'git:status','git:init','git:stage','git:stageAll','git:unstage','git:unstageAll','git:discard','git:commit','git:fetch','git:pull','git:push','git:sync','git:checkout','git:deleteBranch','git:log','git:incoming','git:outgoing','git:headText','git:clone','git:pickCloneFolder','git:publish','github:account','github:startSignIn','github:finishSignIn','github:cancelSignIn','github:signOut','github:repos','github:api','github:raw','github:count','github:graphql','github:checkSubmission','github:submitExtension','ext:list','ext:dir','ext:storeGet','ext:storeSet','ext:openDir','ext:listDir','project:copyIn','project:move','project:copyPath','project:openTerminal','app:openLauncher'];
const api = {};
for (const n of names) {
  const [g, m] = n.split(':');
  api[g] = api[g] || {};
  api[g][m] = (...a) => call(n, ...a);
}
api.win.onState = cb => ipcRenderer.on('win:state', (e, m) => cb(m));
api.app.onFlush = cb => ipcRenderer.on('app:flush', () => cb());
api.app.flushed = () => ipcRenderer.send('app:flushed');
api.app.onOpenLink = cb => ipcRenderer.on('app:openLink', (e, u) => cb(u));
api.app.onSubmitExt = cb => ipcRenderer.on('app:submitExt', () => cb());
api.update.onState = cb => ipcRenderer.on('update:state', (e, st) => cb(st));
contextBridge.exposeInMainWorld('wowdev', api);
