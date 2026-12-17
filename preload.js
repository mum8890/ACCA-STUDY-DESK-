const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('desk',{
  choose:()=>ipcRenderer.invoke('choose'),
  add:d=>ipcRenderer.invoke('add',d),
  list:()=>ipcRenderer.invoke('list'),
  url:f=>ipcRenderer.invoke('url',f),
  open:f=>ipcRenderer.invoke('open',f)
});
