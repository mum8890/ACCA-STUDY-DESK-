import {createUniver,LocaleType,mergeLocales} from '@univerjs/presets';
import {UniverSheetsCorePreset} from '@univerjs/preset-sheets-core';
import en from '@univerjs/preset-sheets-core/locales/en-US';
import '@univerjs/preset-sheets-core/lib/index.css';
const {univerAPI}=createUniver({locale:LocaleType.EN_US,locales:{[LocaleType.EN_US]:mergeLocales(en)},presets:[UniverSheetsCorePreset({container:'sheet'})]});
let saved,old={};
try{saved=JSON.parse(localStorage.getItem('workbook'))}catch{}
try{old=JSON.parse(localStorage.getItem('desk')).cells||{}}catch{}
univerAPI.createWorkbook(saved||{});
if(!saved)for(const [id,v] of Object.entries(old))if(v)univerAPI.getActiveWorkbook().getActiveSheet().getRange(id).setValue(v);
const save=()=>{try{localStorage.setItem('workbook',JSON.stringify(univerAPI.getActiveWorkbook().save()))}catch{document.title='Not saved'}};
setInterval(save,2000);addEventListener('pagehide',save);
