import {timedJson} from './timedJson.js';

export async function accountDataRequest(accountId,path,method,data) {
 let response, result;
 try{({response, result} = await timedJson('/api/v1/account'+path,{method,credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-FitizBaby-Account':accountId},body:JSON.stringify(data)}, 20000));}
 catch(error){throw new Error(method==='DELETE'?'Silme işleminin sonucu alınamadı. Oturumunu yenileyerek sonucu kontrol et; tekrar giriş yapılamıyorsa hesap silinmiş olabilir.':'İndirme hazırlanamadı. Yeniden dene.',{cause:error});}
 if(!response.ok)throw new Error(result.error?.message||'Hesap işlemi tamamlanamadı.');
 return result;
}
