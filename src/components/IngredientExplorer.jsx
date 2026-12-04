import {ingredientExplanation} from '../utils/productHealth.js';
import './ProductHealth.css';
export default function IngredientExplorer({ingredients=[]}){
  return <ol className="ingredient-explorer">{ingredients.map((ingredient,index)=>{const info=ingredientExplanation(ingredient);return <li key={index}><details><summary><span className="ingredient-order" aria-hidden="true">{index+1}</span><span>{ingredient}</span><span className="ingredient-action">Tanı</span></summary><div><h3>{info.title}</h3><p>{info.text}</p>{info.source&&<a href={info.source.url} target="_blank" rel="noreferrer">Kaynak: {info.source.authority}</a>}</div></details></li>;})}</ol>;
}
