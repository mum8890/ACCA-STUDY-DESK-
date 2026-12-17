const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('desk',{
  choose:()=>ipcRenderer.invoke('choose'),
  list:()=>ipcRenderer.invoke('list'),
  open:f=>ipcRenderer.invoke('open',f)
});
