import React from 'react';
import { renderToString } from 'react-dom/server';
import { setState } from './ctx.js';
import { TechHomePage } from '../../src/pages/TechHomePage';
import { TechAssetsPage } from '../../src/pages/TechAssetsPage';
import { ReporterHomePage } from '../../src/pages/ReporterHomePage';
import { canAccessPage, roleHomePage } from '../../src/lib/roles';

const assets = [
 {id:'1',name:'مضخة الطرد #1',code:'AST-PUMP-101',siteId:'s1',siteName:'محطة التحلية',status:'operational'},
 {id:'2',name:'مضخة #2',code:'AST-PUMP-102',siteId:'s1',siteName:'محطة التحلية',status:'maintenance'},
 {id:'3',name:'مولد',code:'AST-GEN-204',siteId:'s2',siteName:'مجمع',status:'stopped'},
];
const wos = [
 {id:'1042',code:'WO-1042',status:'in_progress',assetName:'مضخة #2',siteName:'محطة التحلية'},
 {id:'1043',code:'WO-1043',status:'open',assetName:'مضخات الحريق',siteName:'مجمع'},
 {id:'1039',code:'WO-1039',status:'completed',assetName:'مضخة #2',siteName:'محطة التحلية'},
];
const team=[{id:'9',name:'طارق النابلسي',role:'admin',roleArabic:'مدير المنظمة',phone:'+970 59 812 4410',status:'active'}];
const issues=[
 {id:'a',number:29,assetName:'ضاغط',reportedBy:'هبة يعيش',reportedAt:'2026-10-27T22:10:00',status:'reported'},
 {id:'b',number:27,assetName:'مولد',reportedBy:'هبة يعيش',reportedAt:'2026-10-27T14:05:00',status:'under_review'},
 {id:'c',number:19,assetName:'تكييف',reportedBy:'هبة يعيش',reportedAt:'2026-10-22T07:40:00',status:'resolved'},
 {id:'d',number:31,assetName:'x',reportedBy:'شخص آخر',reportedAt:'2026-10-28T09:40:00',status:'reported'},
];
const base={assets,workOrders:wos,teamMembers:team,issues,setCurrentPage:()=>{}};
const check=(name,html0,must,mustNot=[])=>{ const html=html0.replace(/<!-- -->/g,'');
  const bad=[...must.filter(m=>!html.includes(m)).map(m=>'MISSING '+m),...mustNot.filter(m=>html.includes(m)).map(m=>'UNEXPECTED '+m)];
  console.log((bad.length?'FAIL ':'ok   ')+name+(bad.length?' → '+bad.join(' | '):''));
  if(bad.length) process.exitCode=1;
};
setState({...base,language:'ar',currentUser:{name:'سامر عودة',role:'technician',siteName:'محطة التحلية'}});
let h=renderToString(<TechHomePage/>);
check('TechHome ar',h,['سامر','WO-1042','WO-1043','مهامي الحالية','قيد التنفيذ','مديرك المباشر','tel:+970598124410','أصول موقعي'],['WO-1039']);
h=renderToString(<TechAssetsPage/>);
check('TechAssets mine',h,['AST-PUMP-101','AST-PUMP-102','موقعي','كل المواقع'],['AST-GEN-204']);
setState({...base,language:'ar',currentUser:{name:'سامر',role:'technician'}});
h=renderToString(<TechAssetsPage/>);
check('TechAssets no-site shows all, no toggle',h,['AST-GEN-204'],['كل المواقع']);
setState({...base,language:'en',currentUser:{name:'Samer',nameEn:'Samer A.',role:'technician'},workOrders:[]});
h=renderToString(<TechHomePage/>);
check('TechHome en empty',h,['Samer','No tasks assigned to you right now.']);
setState({...base,language:'ar',currentUser:{name:'هبة يعيش',role:'reporter'}});
h=renderToString(<ReporterHomePage/>);
check('ReporterHome',h,['مرحبًا هبة','تم إصلاح العطل في بلاغك #19','#29','#27','تسجيل بلاغ','كيف تكتب بلاغًا مفيدًا؟'],['#31']);
setState({...base,language:'ar',currentUser:{name:'مبلّغ جديد',role:'reporter'}});
h=renderToString(<ReporterHomePage/>);
check('ReporterHome empty',h,['لم تسجّل أي بلاغ بعد.'],['تم إصلاح العطل']);
// guard matrix
const m=[['technician','dashboard',false],['technician','tech-home',true],['technician','profile',true],['technician','issues',false],['technician','asset-detail',false],
 ['reporter','issues-new',true],['reporter','my-issues',true],['reporter','work-orders',false],['reporter','tech-portal',false],
 ['admin','dashboard',true],['admin','tech-portal',true],['admin','tech-home',false],['admin','reporter-home',false],['admin','issues-new',true]];
for(const [r,p,e] of m){ const got=canAccessPage(r,p); if(got!==e){console.log('FAIL guard',r,p,got);process.exitCode=1;} }
console.log('guard matrix checked:',m.length, '| homes:',roleHomePage('technician'),roleHomePage('reporter'),roleHomePage('admin'));
