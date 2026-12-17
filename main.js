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
ipcMain.handle('add',async(e,dir)=>{
  const r=root();if(!r||!['Lectures','Resources','Notes'].includes(dir))return;
  const s=await dialog.showOpenDialog({properties:['openFile','multiSelections']});
  if(s.canceled)return;
  const failed=[];
  fs.mkdirSync(path.join(r,dir),{recursive:true});
  for(const f of s.filePaths){
    try{if(!safe.test(f))throw 0;await fs.promises.copyFile(f,path.join(r,dir,path.basename(f)),fs.constants.COPYFILE_EXCL)}
    catch{failed.push(path.basename(f))}
  }
  if(failed.length)await dialog.showMessageBox({message:'Not added (already there, unsupported type or no space): '+failed.join(', ')});
});
ipcMain.handle('list',()=>{
  const r=root();if(!r)return null;
  return {root:r,files:fs.readdirSync(r,{recursive:true}).filter(f=>safe.test(f))};
});
ipcMain.handle('url',(e,f)=>{
  const r=root();if(!r)return;
  const p=path.resolve(r,f);
  if(p.startsWith(path.resolve(r)+path.sep)&&safe.test(p))return require('url').pathToFileURL(p).href;
});
ipcMain.handle('open',(e,f)=>{
  const r=root();if(!r)return;
  const p=path.resolve(r,f);
  if(p.startsWith(path.resolve(r)+path.sep)&&safe.test(p))return shell.openPath(p);
});
const newer=(a,b)=>a.localeCompare(b,undefined,{numeric:true})>0;
async function checkUpdate(w){
  try{
    const dir=app.isPackaged?path.dirname(process.execPath):__dirname;
    const {repo}=JSON.parse(fs.readFileSync(path.join(dir,'update-settings.json'),'utf8'));
    if(!/^[\w.-]+\/[\w.-]+$/.test(repo))return;
    const res=await fetch(`https://api.github.com/repos/${repo}/releases/latest`,{signal:AbortSignal.timeout(8000)});
    if(!res.ok)return;
    const v=(await res.json()).tag_name.replace(/^v/,'');
    if(!newer(v,app.getVersion()))return;
    const c=await dialog.showMessageBox(w,{message:`New update available: version ${v}`,buttons:['Download','Later']});
    if(c.response===0)shell.openExternal(`https://github.com/${repo}/releases/latest`);
  }catch{}
}
app.whenReady().then(()=>{
  const w=new BrowserWindow({width:1100,height:750,webPreferences:{preload:path.join(__dirname,'preload.js')}});
  w.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return{action:'deny'}});
  w.removeMenu();
  w.loadFile('index.html');
  checkUpdate(w);
});
app.on('window-all-closed',()=>app.quit());
