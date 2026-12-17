const {app,BrowserWindow,ipcMain,dialog,shell}=require('electron');
const fs=require('fs'),path=require('path');
const cfg=()=>path.join(app.getPath('userData'),'folder.txt');
const root=()=>{try{const r=fs.readFileSync(cfg(),'utf8');return fs.existsSync(r)?r:null}catch{return null}};
const safe=/\.(mp4|mkv|webm|mov|pdf|docx?|xlsx?|pptx?|txt|md|vtt|srt|png|jpe?g)$/i;
ipcMain.handle('choose',async()=>{
  const r=await dialog.showOpenDialog({properties:['openDirectory']});
  if(r.canceled)return;
  for(const n of ['Lectures','Resources','Notes'])fs.mkdirSync(path.join(r.filePaths[0],n),{recursive:true});
  fs.writeFileSync(cfg(),r.filePaths[0]);
});
ipcMain.handle('list',()=>{
  const r=root();if(!r)return null;
  return {root:r,files:fs.readdirSync(r,{recursive:true}).filter(f=>safe.test(f))};
});
ipcMain.handle('open',(e,f)=>{
  const r=root();if(!r)return;
  const p=path.resolve(r,f);
  if(p.startsWith(path.resolve(r)+path.sep)&&safe.test(p))return shell.openPath(p);
});
app.whenReady().then(()=>{
  const w=new BrowserWindow({width:1100,height:750,webPreferences:{preload:path.join(__dirname,'preload.js')}});
  w.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return{action:'deny'}});
  w.loadFile('index.html');
});
app.on('window-all-closed',()=>app.quit());
