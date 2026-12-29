import {timedJson} from './timedJson.js';

export async function recoveryRequest(path,data,accountId) {
 let response, result;
 try{({response, result} = await timedJson('/api/v1/auth/'+path,{method:data===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:{...(data===undefined?{}:{'Content-Type':'application/json'}),...(accountId?{'X-FitizBaby-Account':accountId}:{})},body:data===undefined?undefined:JSON.stringify(data)}, 15000));}
 catch(error){throw new Error('Hesap sunucusuna ulaşılamadı. Yeniden dene.',{cause:error});}
 if(!response.ok)throw new Error(result.error?.message||'İşlem tamamlanamadı.');
 return result;
}
