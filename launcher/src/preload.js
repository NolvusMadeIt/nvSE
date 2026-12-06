const { contextBridge, ipcRenderer } = require('electron');
const names = ['status', 'check', 'installApp', 'uninstallApp', 'launch', 'installExt', 'removeExt', 'toggleExt', 'selfUpdate', 'checkItem', 'updateAll', 'submit', 'repair', 'pickDir', 'openDir', 'openExtDir', 'openUrl', 'setCloseOnLaunch', 'winCtl', 'modify', 'downloadUpdate', 'rollback', 'exportConfig', 'importConfig', 'setUpdate', 'rpSearch', 'rpVote', 'rpFiles', 'rpShot', 'rpLogs', 'rpSubmit', 'releaseNotes', 'repair', 'signIn', 'signInWait', 'signInCancel', 'signOut', 'openData'];
const api = {};
for (const n of names) api[n] = async (...a) => { const r = await ipcRenderer.invoke('l:' + n, ...a); if (!r.ok) throw new Error(r.e); return r.v; };
api.onState = cb => ipcRenderer.on('state', (e, s) => cb(s));
api.onCmd = cb => ipcRenderer.on('cmd', (e, c) => cb(c));
api.onProgress = cb => ipcRenderer.on('progress', (e, p) => cb(p));
contextBridge.exposeInMainWorld('L', api);
