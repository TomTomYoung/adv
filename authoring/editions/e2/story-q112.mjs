import {story, O, set, give, move, and, or, not, ref, when} from '../../story-kit.mjs';
import {connectWorld} from '../../world-story-kit.mjs';

const q='q112';
const crew=['rio','patient','runner','walker'];
const cast={
  rio:['監督リオ','三人の帰りを自分の目で確かめたい'],
  patient:['負傷した坑夫','歩ける仲間を先に帰したい'],
  runner:['連絡役の坑夫','地上の担架班を連れて戻る'],
  walker:['添え手の坑夫','仲間の脚を支え、地上で受け入れを整える'],
  team:['地上の救助班','坑夫の居場所を確かめて担架を運ぶ']
};
export const rescueCharacters=Object.fromEntries(Object.entries(cast).map(([who,[name,goal]])=>[
  'e2_q112_'+who,{id:'e2_q112_'+who,name,goal,detail:goal+'。',quests:[q]}
]));

export function rescueSource(){
  const places={surface:'廃坑・地上の搬出口',cut:'崩れた切羽',cache:'脇道の灯油庫',lamp:'分岐の中継灯',safe:'支保枠の安全区画'};
  const point=(key,x,y)=>({kind:'dungeon',dungeon:'region_2',map:'region_2_f1',x,y,event:'q112_rescue_'+key});
  const world={surface:{kind:'town',location:'e2_cart_surface'},cut:point('cut',5,1),cache:point('cache',5,3),lamp:point('lamp',5,2),safe:point('safe',2,1)};
  const s=story(112,places,[['surface','cut']]);
  for(const who of Object.keys(cast))s.entity(who,['rio','team'].includes(who)?'surface':'cut','e2_q112_'+who);
  s.enum('mobility','assisted',['assisted'],'負傷者は担架または肩を貸す介助者と移動する');
  s.story.entities.patient.mobility='mobility';
  s.entity('gear','cut').entity('lantern','rio');
  s.int('patientHP',2,1,2,'負傷者の搬送体力。1では荷を持った搬送に耐えられない');
  s.int('roundTrips',0,0,1,'連絡役が地上班と安全区画へ戻った回数');
  for(const flag of ['cleared','cache','lit','signal','relay','called','returnedDate','handed'])s.bool(flag);
  const fit=s.is('patientHP',2),enoughLight={op:'gte',left:ref('light'),right:2};
  const canSearch=and(enoughLight,not(s.is('cleared')));
  const on=condition=>({when:condition,visibleWhen:condition});
  const allAt=where=>and(...crew.map(w=>s.is(w+'At',where)));
  const rescueByTeam={...move('rio patient runner walker team','cut','surface'),assistant:'team'};
  const dispatchTeam=[
    {...move('team','surface','cut'),assistant:'team'},rescueByTeam,set('handed')
  ];
  const resources={format:'リオの担架灯では、荷まで運ぶ時間が足りない。隊の灯火 {light}、負傷者HP {hp}/2、予備灯油 {oil}個。灯油庫までは灯火2が要る。荷ごと運ぶには中継灯と負傷者HP2が要る。',values:{
    light:ref('light'),hp:s.v('patientHP'),oil:ref('inventory.torch')
  }};
  // An inventory entry can be absent in an old save or an empty pack.
  const oilCount={op:'has_item',item:'torch',count:1};
  const status=when(oilCount,resources,{...resources,values:{...resources.values,oil:0}});
  const scene=(key,place,who,text,options)=>s.node(key,place,who,text,options);
  scene('entry','surface',['rio','team'],'リオは坑口で三人分の名札を握っていた。「歩けるのは二人。もう一人は脚をやった。わしの担架灯じゃ、荷まで運ぶあいだはもたん」。地上班は空の担架を降ろし、知らせを待った。',[
    O('descend','リオと坑道を下りる','injured')
  ]);
  scene('injured','cut',crew,[
    when(s.is('cleared'),'脇道が開いている。リオが負傷者の脚に巻いた布を押さえた。','壁にひとつ、古い灯の煤跡がある。「ここで一人、待たせた」。リオの手が止まる。「歩ける二人を先に」と、負傷者の方から声がした。'),
    status,when(enoughLight,'脇道の奥に空の油缶が横たわっている。','脇道を探る明かりが足りない。出口までは手綱をたどれる。')
  ],[
    O('fight','灯油庫への脇道を開く','cleared',[set('cleared'),set('patientHP',1)],{combat:'guard_2',when:canSearch,visibleWhen:not(s.is('cleared')),combatRequirement:'灯火2以上。勝利で開通、逃走で切羽へ、全滅で地上班に委任。'}),
    O('cache','開いた脇道で灯油庫へ','store',[],{...on(and(s.is('cleared'),not(s.is('lit')))),once:false}),
    O('splint','添え木で脚を固定する','braced',[set('patientHP',2)],on(not(fit))),
    O('loaded','荷を担架に結ぶ','loaded',[give('gear','cut','walker')],{when:and(fit,s.is('lit')),visibleWhen:s.is('lit')}),
    O('signal','地上との連絡手順を聞く','plan',[set('signal')]),
    O('lighten','荷を置いて三人と上がる','lightExit')
  ]);
  scene('cleared','cut',crew,'魔物が退いた。戦いを待つうちに負傷者の震えが強くなった。リオが脚を支える。「庫を見てきてくれ。ここで待つ」',[
    O('search','灯油庫へ下りる','store'),
    O('reconsider','負傷者のもとへ','injured')
  ]);
  scene('store','cache',[],'戸の奥には底の乾いた油缶が並んでいた。帰りの分岐に、中継灯を掛ける鉤が見える。空き缶の横には古い救助日誌の切れ端がある。',[
    O('find','油缶と日誌を調べる','found',[set('cache'),set('returnedDate')],{once:false})
  ]);
  scene('found','cache',[],'日誌の日付は煤跡の翌日だった。リオは援軍と戻っていた。収容者の欄に、あの日待たせた一人の名はなかった。',[
    O('lamp','分岐の中継灯へ','unlit',[],{once:false})
  ]);
  scene('unlit','lamp',[],when(oilCount,'芯を引き出した。手持ちの予備灯油を一つ注げば、担架と荷を運ぶ間も分岐を照らせる。','芯を引き出したが、予備灯油がない。補給後はこの中継灯から再開できる。'),[
    O('oil','灯油を注ぐ','burning',[set('lit')],{cost:{torch:1}}),
    O('back','切羽へ戻る','injured',[],{once:false})
  ]);
  scene('burning','lamp',[],'火が芯に移った。二つに分かれる通路のどちらからも、鉤に掛かった灯が見える。切羽で待つ三人を迎えに行く。',[
    O('fetch','切羽へ戻る','injured')
  ]);
  scene('braced','cut',crew,'坑夫が添え木の革紐を握り返した。「それなら担架を揺らしても大丈夫だ」。負傷者HPが2に戻った。',[
    O('ready','搬送の手順を決める','injured')
  ]);
  scene('loaded','cut',crew,'二人が荷を担いだ。リオは中継灯を見通せる側から、添え木をした脚に肩を貸す。',[
    O('haul','担架と荷を地上へ','supplyExit')
  ]);
  scene('plan','cut',crew,'支保枠の内側で待てば、声が地上へ抜ける。連絡役は歩ける二人で上がり、担架班を連れて一度だけ戻る。負傷者が「俺はここで説明を聞いて決めたい」と言った。',[
    O('agree','一人ずつ返事を聞く','agreed',[set('relay')],{when:s.is('signal')}),
    O('delegate','地上の救助班に引き継ぐ','handoff'),
    O('lighten','荷を置いて一緒に上がる','lightExit')
  ]);
  scene('agreed','cut',crew,'「待てる」と負傷者。「俺が必ず戻る」と連絡役。もう一人も「俺は上で引き受ける」と頷いた。リオは三人の顔を順に見た。「わしがそばに残る。それで行こう」',[
    O('shelter','三人を安全区画へ','sheltered')
  ]);
  scene('sheltered','safe',crew,'リオは支保枠に自分の灯を掛け、負傷者の隣に腰を下ろした。煤跡の下に、昔リオが援軍と戻った日付が刻まれている。「今度はこの灯まで帰ってこい」',[
    O('out','二人と地上へ','call',[],{when:and(s.is('signal'),s.is('relay'))})
  ]);
  scene('call','surface',['runner','walker','team'],'連絡役が坑道の曲がりと灯の位置を指でなぞった。一緒に上がった坑夫は受け入れに残る。地上班が担架を持ち上げた。',[
    O('return','援軍と灯へ戻る','aid')
  ]);
  scene('aid','safe',['rio','patient','runner','team'],'連絡役が約束の灯を指した。リオの手はまだ負傷者の手に重なっていた。担架班が着き、負傷者を乗せて、灯をリオに手渡す。',[
    O('lift','担架を地上へ','relayExit',[],{when:s.is('roundTrips',1)})
  ]);
  scene('handoff','surface',['team'],'隊から居場所を聞いた地上班が担架を下ろした。リオは切羽で待っている。「古い救助印をたどろう。翌日の日付は、あの監督が俺たちを連れて戻った日だ」',[
    O('receive','三人の帰着を確認する','@delegate',[...dispatchTeam,set('returnedDate')])
  ]);
  scene('lightExit','surface',[...crew,'team'],'空けた両手で負傷者を支え、三人が搬出口を越えた。帰りに見た煤跡には、援軍と戻った翌日の日付があった。「あの人は間に合わなかった」。リオは三枚の名札を本人に返した。',[
    O('count','三人の帰着を確認する','@lighten')
  ]);
  scene('supplyExit','surface',[...crew,'team'],'担架の後ろに、坑夫が道具袋を三つ並べた。あの分岐では、帰りも中継灯が荷の縁まで照らしていた。',[
    O('unload','三人と荷を引き渡す','@supply',[give('gear','walker','surface')])
  ]);
  scene('relayExit','surface',[...crew,'team'],'地上に残った坑夫が担架を迎える。連絡役は一往復を終え、リオは三人が揃ったところで自分の灯を消した。',[
    O('count','地上で三人の名を確かめる','@relay')
  ]);

  const trip=connectWorld(s,world,1);
  trip('entry_descend','cut',{companions:['rio']});
  for(const key of ['cleared_search','injured_cache'])trip(key,'cache');
  trip('found_lamp','lamp');
  trip('unlit_back','cut');trip('burning_fetch','cut');
  trip('loaded_haul','surface',{companions:crew});
  for(const key of ['injured_lighten','plan_lighten'])trip(key,'surface',{companions:crew,arrive:[set('returnedDate')]});
  trip('plan_delegate','surface');
  trip('agreed_shelter','safe',{companions:crew,arrive:[give('lantern','rio','safe'),set('returnedDate')]});
  trip('sheltered_out','surface',{companions:['runner','walker']});
  trip('call_return','safe',{companions:['runner','team'],depart:[set('called')],arrive:[set('roundTrips',1)]});
  trip('aid_lift','surface',{companions:['rio','patient','runner','team'],depart:[give('lantern','safe','rio')]});
  s.story.actions.injured_loss={from:['injured'],ending:'delegate',requires:not(s.is('cleared')),once:true,effects:dispatchTeam};
  s.story.endings={
    delegate:and(s.is('handed'),allAt('surface')),lighten:and(allAt('surface'),s.is('gearAt','cut')),
    supply:and(allAt('surface'),fit,s.is('lit'),s.is('gearAt','surface')),
    relay:and(allAt('surface'),s.is('roundTrips',1),s.is('lanternAt','rio'))
  };
  s.invariant('safePassage',or(not(s.is('lit')),and(s.is('cleared'),s.is('cache'))),'灯油庫を確認してから中継灯を点ける。');
  s.invariant('roundTrip',or(s.is('roundTrips',0),and(s.is('signal'),s.is('relay'),s.is('called'))),'全員の同意と地上への連絡を経て援軍が到着する。');
  for(const scene of Object.values(s.story.scenes)){
    scene.cast.forEach((member,index)=>{
      member.display={x:Math.round(100*(index+0.5)/scene.cast.length),y:10,layer:index};
    });
  }
  return s.done();
}
