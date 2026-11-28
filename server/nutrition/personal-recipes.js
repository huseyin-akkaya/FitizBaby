import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {products} from '../../src/data/products.js';
import {captureNutrition} from '../../src/utils/mealSnapshots.js';
import {emptyDay} from '../../src/utils/todaySummary.js';
import {scaledRecipeEntries} from '../../src/utils/personalRecipes.js';
import {dateSchema,snapshotSchema,getSchema} from './schema.js';
import {sessionTokenHash} from '../routes/auth.js';
import {captureDailyTargets,hasRecordedFood} from './target-history.js';
const body=z.object({recipeId:z.uuid(),recipeRevision:z.uuid(),day:dateSchema,revision:z.uuid().nullable(),meal:z.enum(['breakfast','lunch','dinner','snacks']),portions:z.number().finite().min(.1).max(50),preview:z.array(snapshotSchema).min(1).max(20)}).strict();
const fail=(res,status,code,message)=>res.status(status).json({error:{code,message}});
const fields=['id','name','brand','serving','calories','protein','carbs','fat'];
async function currentCatalog(client,userId,ingredients){
 const ids=ingredients.map(item=>String(item.productId)).filter(id=>id.startsWith('custom-'));
 const owned=ids.length?(await client.query('SELECT id,data FROM user_products WHERE user_id=$1 AND id=ANY($2::text[]) AND deleted_at IS NULL ORDER BY id FOR SHARE',[userId,ids])).rows.map(row=>({...row.data,id:row.id})):[];
 return new Map([...products,...owned].map(product=>[String(product.id),product]));
}
function matchesDefinition(a,b){return a&&a.name===b.name&&Number(a.servings)===Number(b.servings)&&a.ingredients.length===b.ingredients.length&&a.ingredients.every((item,i)=>['id','productId','amount','serving'].every(key=>String(item[key])===String(b.ingredients[i][key])));}
export async function freezePersonalRecipes(client,userId,data,previous){
 const oldById=new Map((previous?.items||[]).map(item=>[item.id,item]));
 for(const recipe of data.items){
  const old=oldById.get(recipe.id);
  if(matchesDefinition(old,recipe)){recipe.ingredients=structuredClone(old.ingredients);continue;}
  const catalog=await currentCatalog(client,userId,recipe.ingredients);
  for(const ingredient of recipe.ingredients){const product=catalog.get(String(ingredient.productId));if(!product)throw new Error('PRODUCT_MISSING');if(product.serving!==ingredient.serving)throw new Error('UNIT_CHANGED');ingredient.snapshot=captureNutrition(product);}
 }
 return data;
}
export async function applyPersonalRecipe(database,req,res){
 const parsed=body.safeParse(req.body);if(!parsed.success)return fail(res,400,'INVALID_RECIPE','Tarif, porsiyon, tarih ve öğün seçimini kontrol et.');
 const input=parsed.data,userId=res.locals.userId,key='day:'+input.day,client=await database.connect();
 try{
  await client.query('BEGIN');await client.query('SELECT id FROM users WHERE id=$1 FOR UPDATE',[userId]);
  const active=await client.query("SELECT id FROM user_sessions WHERE user_id=$1 AND token_hash=$2 AND expires_at>NOW() AND last_seen_at>NOW()-INTERVAL '30 minutes' FOR SHARE",[userId,sessionTokenHash(req)]);
  if(!active.rowCount){await client.query('ROLLBACK');return fail(res,401,'UNAUTHORIZED','Oturumun kapandı. Yeniden giriş yap.');}
  const rows=(await client.query('SELECT key,data,revision FROM user_nutrition WHERE user_id=$1 AND key=ANY($2::text[]) ORDER BY key FOR UPDATE',[userId,['recipes',key]])).rows,book=rows.find(row=>row.key==='recipes'),day=rows.find(row=>row.key===key);
  if(book?.revision!==input.recipeRevision||(day?.revision??null)!==input.revision){await client.query('ROLLBACK');return fail(res,409,'EDIT_CONFLICT','Tarif veya günlük kayıt başka bir sekmede değişti. Seçimlerin korundu; kayıtları yenileyip önizlemeyi kontrol et.');}
  const recipe=getSchema('recipes').safeParse(book.data).data?.items.find(item=>item.id===input.recipeId);
  if(!recipe){await client.query('ROLLBACK');return fail(res,404,'RECIPE_MISSING','Tarif bulunamadı.');}
  const next=getSchema(key).safeParse(day?.data??emptyDay());if(!next.success){await client.query('ROLLBACK');return fail(res,409,'INVALID_DAY','Günlük kaydını önce günlük takipte kontrol et.');}
  const entries=scaledRecipeEntries(recipe,input.portions),catalog=await currentCatalog(client,userId,recipe.ingredients),preview=new Map(input.preview.map(item=>[String(item.id),item]));
  if(input.preview.length!==recipe.ingredients.length||preview.size!==recipe.ingredients.length)throw new Error('LABEL_CHANGED');
  for(let index=0;index<entries.length;index++){
   const entry=entries[index],product=catalog.get(String(entry.productId));if(!product)throw new Error('PRODUCT_MISSING');if(product.serving!==recipe.ingredients[index].serving)throw new Error('UNIT_CHANGED');
   if(!preview.has(String(entry.productId))||fields.some(field=>String(product[field]??null)!==String(preview.get(String(entry.productId))[field]??null)))throw new Error('LABEL_CHANGED');
   if(next.data[input.meal].some(item=>String(item.productId)===String(entry.productId))){await client.query('ROLLBACK');return fail(res,409,'DUPLICATE_INGREDIENT','Bu tarifin bazı malzemeleri bu öğünde zaten var. Başka öğün seç veya mevcut miktarları günlük takipte düzenle. Hiçbir malzeme eklenmedi.');}
   entry.id=randomUUID();entry.snapshot=captureNutrition(product);
  }
  next.data[input.meal].push(...entries);
  if(!getSchema(key).safeParse(next.data).success||Buffer.byteLength(JSON.stringify(next.data))>140000){await client.query('ROLLBACK');return fail(res,400,'DAY_LIMIT','Günlük 100 ürün veya kayıt boyutu sınırı aşılıyor; hiçbir malzeme eklenmedi.');}
  if(!day){const count=await client.query("SELECT COUNT(*)::int AS count FROM user_nutrition WHERE user_id=$1 AND key LIKE 'day:%'",[userId]);if(count.rows[0].count>=3660){await client.query('ROLLBACK');return fail(res,409,'DAY_LIMIT','Günlük kayıt sınırına ulaşıldı.');}}
  const result=day?await client.query('UPDATE user_nutrition SET data=$3,revision=$4,updated_at=NOW() WHERE user_id=$1 AND key=$2 RETURNING data,revision',[userId,key,JSON.stringify(next.data),randomUUID()]):await client.query('INSERT INTO user_nutrition(user_id,key,data) VALUES($1,$2,$3) RETURNING data,revision',[userId,key,JSON.stringify(next.data)]);
  if(hasRecordedFood(next.data))await captureDailyTargets(client,userId,{day:input.day,source:'recipe-apply'});
  await client.query('COMMIT');res.json({userId,document:{key,...result.rows[0]}});
 }catch(error){await client.query('ROLLBACK').catch(()=>{});const messages={PRODUCT_MISSING:'Tarifteki bir ürün artık kullanılamıyor. Önce tarifi düzenle.',UNIT_CHANGED:'Bir malzemenin ölçü birimi değişmiş. Önce tarifi düzenleyip miktarı yeni birime göre gir.',LABEL_CHANGED:'Ürün etiketi önizlemeden sonra değişmiş. Kayıtları yenileyip yeni önizlemeyi kontrol et.',TARGET_HISTORY_LIMIT:'Hedef geçmişi gün sınırına ulaşıldı; hiçbir kayıt eklenmedi.'};if(messages[error.message])return fail(res,409,error.message,messages[error.message]);if(error.message.startsWith('Tarif 1–50')||error.message.startsWith('Porsiyona düşen'))return fail(res,400,'INVALID_PORTION',error.message);throw error;}finally{client.release();}
}
