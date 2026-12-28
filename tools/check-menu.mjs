// node tools/check-menu.mjs — offline integration checks for the three menu panels
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../whale-house/',import.meta.url);
const read=file=>readFileSync(new URL(file,root));
const html=read('index.html').toString();
assert(html.includes('href="menu.css"'));
assert(html.includes('src/menu.js') && html.indexOf('src/menu.js')<html.indexOf('src/content.js'));
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.className='';this.textContent='';this.value='';}
  append(...items){this.children.push(...items);}
  replaceChildren(...items){this.children=items;}
  get firstElementChild(){return this.children[0];}
  setAttribute(key,value){this[key]=value;}
  all(){return [this,...this.children.flatMap(n=>n.all())];}
  find(key){return this.all().filter(n=>n.className==='wm-'+key);}
  button(name){const b=this.all().find(n=>n.tag==='button'&&n.textContent===name);assert(b&&!b.disabled,name);b.onclick();}
  select(title,value){
    const select=this.find('field').find(n=>n.textContent===title)?.firstElementChild;
    assert(select?.children.some(n=>n.value===value),title+' '+value);
    select.value=value;select.onchange();
  }
}
const storage=new Map();
function page(){
  const env={document:{createElement:t=>new Element(t),getElementById:()=>null,addEventListener(){}},
    HouseArticles:{list:()=>[]},HouseI18n:{pick:a=>a,label:(room,id)=>id,room:r=>r},addEventListener(){},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}};
  env.window=env;
  for(const name of ['house-state','menu','content','living-ui','house-dialogue']){
    const file='src/'+name+'.js';
    runInNewContext(read(file).toString(),env,{filename:file});
  }
  env.open=(room,id,projectId)=>{
    const item=env.HOUSE.rooms[room].shelves.find(s=>s.id===id).items[0], body=new Element('div');
    assert(env.HouseLivingUI.render(body,item,{form:'child-happy',projectId}));
    return body;
  };
  return env;
}
const env=page(), m=env.HouseMenu, empty={hidden:[],saved:{}};
assert.equal(new Set(m.pool.map(m.label)).size,m.pool.length);
assert.equal(m.provinces.length,34);
for(const meal of ['早餐','午餐','晚餐'])for(const area of m.provinces) {
  const values=m.candidates({meal,scope:'地方特色',area},empty);
  assert(values.length && values.every(x=>x.region===area),area+meal);
}
for(const meal of m.meals) {
  const list=m.candidates({meal,scope:meal==='饮品'?'全部':'日常'},empty);
  assert(list.length>1&&list.every(x=>!x.region));
  for(const x of list)assert.notEqual(m.label(m.draw(list,m.label(x))),m.label(x));
}
for(const shop of ['古茗','瑞幸','茶百道','一点点','蜜雪冰城','沪上阿姨',...Object.keys(m.shops)]) {
  const list=m.candidates({meal:'饮品',scope:'门店',shop},empty);
  assert(list.length>=3&&list.every(x=>x.shop===shop));
  const direct=env.open('kitchen','bar',shop);direct.button('抽一杯');
  assert(direct.find('result')[0].firstElementChild.textContent.startsWith(shop+' · '));
}
assert(m.pool.some(x=>x.name==='牛奶豆花'&&x.how));
assert(!m.pool.some(x=>x.kind==='小瓶酒'));
for(const x of m.drinks) {
  const file=read(x.photo);assert.equal(file.toString('ascii',8,12),'WEBP');assert(file.length>3000);
}
const cabinet=env.open('living','wine');
assert.equal(cabinet.find('photo').length,m.drinks.length-2);
cabinet.button('小瓶酒');assert.equal(cabinet.find('photo').length,2);
cabinet.button('门店点单');assert.equal(cabinet.find('shop').length,Object.keys(m.shops).length);
const stove=env.open('kitchen','stove');
assert.equal(stove.find('steps').length,m.recipes.length);
for(const name of ['青椒炒肉','酸辣白菜','糖醋里脊','双皮奶'])assert(m.recipes.some(x=>x.name===name&&x.how&&x.ingredients));
const bar=env.open('kitchen','bar');
bar.button('午餐');bar.select('想从哪儿挑','地方特色');bar.select('地区','湖北');
bar.button('帮我选一份');const first=env.HouseState.get('mealHistory')[0];
bar.button('换一个');assert.notEqual(first,env.HouseState.get('mealHistory')[0]);
bar.button('排除这一项');assert.equal(env.HouseState.get('menuPrefs').hidden.length,1);
bar.button('全部恢复');bar.select('想从哪儿挑','家常菜');bar.select('口味','不辣');
const search=bar.find('search').at(-1);search.value='酸辣白菜';search.oninput();
assert(bar.find('primary')[0].disabled);bar.button('清除搜索');
bar.select('口味','酸辣');search.value='酸辣白菜';search.oninput();bar.button('帮我选一份');
assert.equal(env.HouseState.get('mealHistory')[0],'酸辣白菜');
bar.button('+ 我的菜单');
const input=bar.find('editor')[0].find('search')[0];
input.value='楼下小馆，食堂一楼、楼下小馆';bar.button('加入并抽选');
const reloaded=page(), choices=reloaded.HouseState.get('menuPrefs').saved.午餐;
assert.equal(choices.join(','),'酸辣白菜,楼下小馆,食堂一楼');
const next=reloaded.open('kitchen','bar');next.button('午餐');next.select('想从哪儿挑','我的菜单');
next.button('帮我选一份');assert(choices.includes(reloaded.HouseState.get('mealHistory')[0]));
next.button('晚餐');next.select('想从哪儿挑','我的菜单');assert(next.find('primary')[0].disabled);
console.log('PASS', {choices:m.pool.length,regions:m.provinces.length,shops:Object.keys(m.shops).length,
  drinks:m.pool.filter(x=>x.meals.includes('饮品')).length,photos:m.drinks.length,recipes:m.recipes.length});

for(const [query,href] of [['今天吃什么','#/kitchen/bar/mealdraw'],['想喝奶茶','#/kitchen/bar/mealdraw'],['有没有家常菜','#/kitchen/stove/favorites'],['饮品图鉴','#/living/wine/drinks']]) {
  const response=env.HouseDialogue.answer(query,{roomId:'living'});
  assert.equal(response?.options?.[0]?.href,href,query);
}
