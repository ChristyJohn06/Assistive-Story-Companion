import {plots,category} from './library-source.js'
import {extra} from './extra-stories.js'
export const categories = {
  bird:{en:'Little birds',ml:'കുഞ്ഞിക്കിളികൾ'},
  forest:{en:'Nature & forests',ml:'പ്രകൃതിയും കാടും'},
  friend:{en:'Friendship',ml:'സൗഹൃദം'},
  space:{en:'Space & discovery',ml:'ബഹിരാകാശം'},
  water:{en:'Water & rain',ml:'മഴയും വെള്ളവും'},
  animal:{en:'Animal tales',ml:'മൃഗകഥകൾ'}
}
const prompts={
 bird:['What did the bird learn or discover?','കിളി എന്താണ് പഠിച്ചത് അല്ലെങ്കിൽ കണ്ടെത്തിയത്?'],
 forest:['How can we take care of nature?','നമുക്ക് എങ്ങനെ പ്രകൃതിയെ സംരക്ഷിക്കാം?'],
 friend:['How did the characters help one another?','കഥാപാത്രങ്ങൾ എങ്ങനെ പരസ്പരം സഹായിച്ചു?'],
 space:['What would you like to discover about space?','ബഹിരാകാശത്തെക്കുറിച്ച് നിനക്ക് എന്താണ് അറിയേണ്ടത്?'],
 water:['What did this story teach you about water or nature?','വെള്ളത്തെക്കുറിച്ചോ പ്രകൃതിയെക്കുറിച്ചോ ഈ കഥ എന്താണ് പഠിപ്പിച്ചത്?'],
 animal:['What did you learn about being kind to animals?','മൃഗങ്ങളോട് കരുതലോടെ പെരുമാറുന്നതിനെക്കുറിച്ച് എന്താണ് പഠിച്ചത്?']
}
export const books=Object.keys(categories).flatMap(cat=>[...plots[cat],...extra[cat]].map((row,i)=>({
 id:cat+'-'+(i+1),category:cat,age:'4–10',type:'library',
 en:{title:row[0],paragraphs:row.slice(1,4),discussion:prompts[cat][0]},
 ml:{title:row[4],paragraphs:row.slice(5,8),discussion:prompts[cat][1]}
})))
export function related(theme){const c=category(theme);return books.filter(b=>b.category===c)}
export function bookView(book,lang){return book.type==='generated'&&book[lang]?{...book,...book[lang],lang}:book.type==='library'?{...book[lang],id:book.id,category:book.category,age:book.age,type:'library',lang}:book}
