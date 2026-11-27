import {randomUUID} from 'node:crypto';
import {savedTargets} from '../../src/utils/todaySummary.js';
import {targetHistoryPrefix} from '../../src/utils/historicalTargets.js';
export function targetHistoryDay(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(item=>[item.type,item.value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
// Called only inside the existing user-row lock and nutrition transaction.
// A client cannot choose the day or write this reserved document itself.
export async function captureDailyTargets(client,userId,{day,force=false,source,now=new Date()}){
 if(day!==targetHistoryDay(now))return;
 const key=targetHistoryPrefix+day,existing=await client.query('SELECT data FROM user_nutrition WHERE user_id=$1 AND key=$2 FOR UPDATE',[userId,key]),old=existing.rows[0]?.data;
 if(old&&!force)return;
 const current=await client.query("SELECT data FROM user_nutrition WHERE user_id=$1 AND key='targets'",[userId]),targets=savedTargets(current.rows[0]?.data);
 if(old&&Object.keys(targets).every(metric=>old.targets?.[metric]===targets[metric]))return;
 if(!old){
  const count=await client.query("SELECT COUNT(*)::int AS count FROM user_nutrition WHERE user_id=$1 AND key LIKE 'target-day:%'",[userId]);
  if(count.rows[0].count>=3660)throw new Error('TARGET_HISTORY_LIMIT');
 }
 const timestamp=now.toISOString(),data=JSON.stringify({version:1,day,targets,capturedAt:old?.capturedAt??timestamp,updatedAt:timestamp,source});
 if(old)await client.query('UPDATE user_nutrition SET data=$3,revision=$4,updated_at=NOW() WHERE user_id=$1 AND key=$2',[userId,key,data,randomUUID()]);
 else await client.query('INSERT INTO user_nutrition (user_id,key,data) VALUES ($1,$2,$3)',[userId,key,data]);
}
export function hasRecordedFood(data){return Object.values(data||{}).flat().some(entry=>{const amount=entry.mode==='package'?Number(entry.packageSize)*Number(entry.packageCount):Number(entry.amount);return Number.isFinite(amount)&&amount>0;});}
