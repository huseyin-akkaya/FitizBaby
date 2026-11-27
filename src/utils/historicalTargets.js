import {dailyNutrients} from './todaySummary.js';
export const targetHistoryPrefix='target-day:';
export function readHistoricalTargets(value,day){
 if(value?.version!==1||value.day!==day||!value.targets||dailyNutrients.some(({key,max})=>!Object.hasOwn(value.targets,key)||(value.targets[key]!==null&&(!Number.isFinite(value.targets[key])||value.targets[key]<0||value.targets[key]>max))))return null;
 return value;
}
export function compareHistoricalTarget(total,goal,snapshotKnown,recorded){
 const base={goal:snapshotKnown?goal:null,delta:null,percentage:null};
 if(!snapshotKnown)return{...base,state:'unknown'};
 if(!recorded)return{...base,state:'no-record'};
 if(goal===null)return{...base,state:'unset'};
 if(goal===0)return{...base,state:'zero'};
 if(total.missing>0)return{...base,state:'partial'};
 const raw=total.value-goal,delta=Math.abs(raw)<1e-7?0:raw;
 return{...base,delta,percentage:total.value/goal*100,state:delta===0?'equal':delta>0?'above':'below'};
}
