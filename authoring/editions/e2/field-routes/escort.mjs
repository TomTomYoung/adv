import {O,and,not,or,set,give,when} from '../../../story-kit.mjs';
import {facilityQuest} from '../facility-quest.mjs';

export const escortDistricts=[];
function route(number,parent,name,description,sites,people,author){
  const id='e2_q'+number+'_district';
  escortDistricts.push({id,parent,name,description,background:'location_'+id,links:[]});
  return facilityQuest(number,id,sites,people,(s,scene)=>{
    const endings=author(s,scene);
    s.enum('resolution','open',['open',...Object.keys(endings)],'現場で確定した結末');
    for(const action of Object.values(s.story.actions))if(action.ending)action.effects.push(set('resolution',action.ending));
    return Object.fromEntries(Object.entries(endings).map(([key,condition])=>[key,and(condition,s.is('resolution',key))]));
  });
}
const repeat={once:false};
const travel=(...companions)=>({once:false,companions});
const gate=condition=>({when:condition,visibleWhen:condition});

const cook=route(115,'e2_ferry_landing','宮廷裏門と船出の港','宮廷の裏門から石段を下りると、朝市の先に白帆の船が並ぶ桟橋が見える。',{
  gate:['宮廷の裏門','料理人が旅装に着替え、行き先を伏せて待っている。','location_e2_q115_gate'],
  alley:['裏通り','港へ下る静かな路地で、足音が追いつく。','location_e2_q115_alley'],
  market:['朝の市場','仕込みの買物を終えた助手が包みを持って走ってくる。','location_e2_q115_market'],
  kitchen:['宮廷の厨房','助手の献立で、いつもの昼食の支度が進んでいる。','location_e2_q115_kitchen'],
  port:['出港桟橋','船名と出港時刻を掲げた乗り口がある。','location_e2_q115_port']
},{
  sabi:['料理人サビ','gate','行き先を伏せて港へ向かう'],
  helper:['厨房の助手','kitchen','研いだ包丁を本人に返す'],
  employer:['宮廷の厨房長','kitchen','退職した料理人の選択を尊重する']
},(s,scene)=>{
  s.entity('knife','helper');for(const k of ['terms','timetable','farewell','stay'])s.bool(k);
  const escort=travel('sabi');
  scene('entry','gate',['sabi'],'サビが外套の襟を立てた。「行き先は内緒だ。港まで頼む」。木戸の向こうで、昼の仕込みの鐘が鳴る。',[
    ...[['alley','裏通りを行く'],['market','市場を抜ける']].map(([p,label])=>O(p,label,p,[],{...escort,arrive:[{op:'move',entities:['helper'],path:['kitchen','transit',p]}]}))
  ]);
  for(const p of ['alley','market']){
    scene(p,p,['sabi','helper'],'サビが肩越しに振り返った。後をついてきた助手が息を切らして布包みを差し出す。布の端に、研いだばかりの刃が光った。',[
      O('send','行き先を伏せて港へ','port',[],escort),
      O('listen','助手の話を聞く',p+'Knife',[give('knife','helper','sabi'),set('terms')])
    ]);
    scene(p+'Knife',p,['sabi','helper'],'「忘れ物です」。サビは刃の角度を指で確かめた。「退職は親方も承知だ。追われてるような気がしたのは、俺の方だ」。助手は自分の献立を初めて任されたと笑った。',[
      O('port','港へ向かう','port',[],escort),
      O('schedule','戻れる便を確かめる',p+'Time',[set('terms'),set('timetable')])
    ]);
    scene(p+'Time',p,['sabi','helper'],'次の船まで一刻ある。厨房に寄っても乗れると確かめると、サビが自分で言った。「あいつの料理、ひと口だけ味見していくか」',[
      O('return','サビと厨房へ戻る','taste',[],travel('sabi','helper')),O('port','そのまま港へ','port',[],escort)
    ]);
  }
  scene('taste','kitchen',['sabi','helper','employer'],'「塩が少し薄いぞ」。助手は味見をして、そのまま皿を出した。厨房長は新しい献立の横に席をひとつ空けた。',[
    O('sail','別れを告げて港へ','port',[set('farewell')],escort),
    O('stay','別の役目を相談する','@stay',[set('stay')])
  ]);
  scene('port','port',['sabi'],'サビは桟橋に立ち、自分で船名を確かめた。行き先を尋ねる者はいない。',[
    O('board','船を見送る','@secret',[],gate(not(s.is('farewell')))),
    O('wave','船を見送る','@farewell',[],gate(s.is('farewell')))
  ]);
  return {secret:s.is('sabiAt','port'),farewell:and(s.is('sabiAt','port'),s.is('farewell'),s.is('timetable')),stay:and(s.is('sabiAt','kitchen'),s.is('stay'))};
});

const map=route(116,'e2_snow_road','渡り鳥の民の帰り道','雪の尾根を下ると、地図師の窓の下から青い鳥旗をたどって草原へ出られる。',{
  town:['地図師の机','町から外へ伸びる道が描かれた原図を広げる。'],
  camp:['空の野営地','消えた火の跡に、行き先を結んだ移転標が残る。'],
  home:['今季の営地','風を避ける炊事場から煙が上がる。']
},{fen:['地図師フェン','town','地図に描かれた帰り道を歩く'],elder:['渡り鳥の民の老婆','town','季節の印と帰り道の読み方を伝える'],resident:['営地の住人','home','読み方と居場所の公開を分けて決める']},(s,scene)=>{
  s.entity('map','fen');for(const k of ['season','followed','consent'])s.bool(k);
  const walk=travel('fen');
  scene('entry','town',['fen','elder'],'「この線を逆にたどれば町へ帰れるのか」とフェンが聞くと、老婆は首を振った。「私らが帰る先は、その月で変わるよ」',[
    O('season','季節の印を聞く','season',[set('season')]),O('try','一本の道を歩く','empty',[],walk)
  ]);
  scene('season','town',['fen','elder'],'老婆が出発月に当たる結び目を示した。フェンは印を写し、原図を持った。',[
    O('walk','今季の道を歩く','arrival',[],{...walk,arrive:[set('followed')]})
  ]);
  scene('empty','camp',['fen'],'鍋を掛けた跡が残っている。次に移った方角を示す結び目が、炉の脇の枝にある。',[
    O('follow','移転標をたどる','arrival',[],{...walk,arrive:[set('followed')]})
  ]);
  scene('arrival','home',['fen','resident'],'同じ組み方の枝に、今度は煮炊きの鍋が掛かっていた。フェンは住人に、どこまで地図へ載せてよいか尋ねた。',[
    O('agree','住人の返事を聞く','reply',[set('consent')])
  ]);
  scene('reply','home',['fen','resident'],'「帰り方なら教えていい。今夜、子供たちがどこで寝るかまでは書かないでくれ」。フェンは営地の座標を帳面から外した。',[
    O('report','町へ戻って報告する','report',[],walk)
  ]);
  scene('report','town',['fen','elder'],'フェンが余白のある地図を広げた。確かめた道をどう伝えるか、老婆も隣で待っている。',[
    O('fixed','定住者向けの案内図を描く','@fixed'),O('moving','読み方を講習で伝える','@moving'),
    O('return','原図を老婆に返す','@return',[give('map','fen','elder')])
  ]);
  const done=and(s.is('followed'),s.is('consent'),s.is('fenAt','town'));return {fixed:done,moving:done,return:and(done,s.is('mapAt','elder'))};
});

const coffin=route(117,'e2_cart_surface','老騎士の家と墓地','馬車の庭を抜けると、老騎士の家の門が見える。塀に沿う小道の先が墓地だ。',{
  yard:['護送馬車の庭','封をした棺を荷車へ載せる。'],gate:['老騎士の家の門','息子が家の鍵を手に待つ。'],
  grave:['家の墓地','称号を刻む石のそばで墓守が待っている。']
},{val:['老騎士ヴァル','yard','鎧を納めて退役したい'],son:['騎士の息子','gate','生きた父との関係を残したい'],keeper:['墓守','grave','本人が選んだものを納める']},(s,scene)=>{
  s.entity('coffin','val').entity('armour','coffin').entity('weapon','val');
  s.bool('heard').bool('opened').bool('accepted');const walk=travel('val');
  scene('entry','yard',['val'],'封をした棺から、車輪が跳ねるたびに金属の音がする。ヴァルが棺の脇の留め具を締め直した。',[
    O('escort','家の門まで護送する','gate',[],walk)]);
  scene('gate','gate',['val','son'],'「家督は受け取るよ。でも親父はどこへ帰るんだ」。息子は道を空け、話すかどうかを父に任せた。',[
    O('son','息子の話を聞く','son',[set('heard'),set('opened')]),O('grave','そのまま墓地へ','grave',[],{...walk,arrive:[set('opened')]})]);
  scene('son','gate',['val','son'],'父が自分で封を解く。棺の中には、人の形に組んだ鎧だけがあった。',[
    O('grave','鎧を墓地まで運ぶ','grave',[set('opened')],walk)]);
  scene('grave','grave',['val','keeper'],when(s.is('heard'),'墓守は開いた棺をのぞき、父親が名を告げるのを待った。','ヴァルが自分で棺を開き、墓守に鎧を見せた。「弔うのは称号だ」'),[
    O('bury','本人の鎧を納める','@bury',[set('opened'),give('armour','coffin','grave')]),
    O('return','鎧を家へ運び戻す','home',[set('opened')],{...walk,...gate(s.is('heard'))}),
    O('oath','武器だけを納めて誓う','@oath',[set('opened'),give('weapon','val','grave')])]);
  scene('home','gate',['val','son'],'息子が棺の前で膝をついた。「預かるよ。親父の椅子も家にある」。父が鎧の留め具を外して息子へ渡す。',[
    O('accept','息子に鎧を渡す','@return',[give('armour','coffin','son'),set('accepted')])]);
  return {bury:s.is('armourAt','grave'),return:and(s.is('accepted'),s.is('armourAt','son')),oath:s.is('weaponAt','grave')};
});

const whistle=route(118,'e2_ferry_landing','測量隊の川筋','川の監視所から、綱を張る杭と下流の曲がり角が見える。高岸へは脇道を登る。',{
  watch:['川の監視所','川筋を示した図の前で二人の救助員が待つ。'],line:['救助綱の杭','曲がり角からも見える杭が立つ。'],
  ridge:['川の高岸','高みから二つの川筋と旗の向きが見える。'],bank:['下流の曲がり角','測量隊が水面から出た枝の下で待つ。']
},{sora:['元救助員ソラ','watch','足場と旗から川を読む'],rookie:['新人救助員','watch','音と手信号で位置を伝える']},(s,scene)=>{
  for(const k of ['signals','line','route'])s.bool(k);const cast=['sora','rookie'],walk=travel(...cast);
  scene('entry','watch',cast,'ソラが窓から水鳥を指しても、新人にはどちらへ向かうのか伝わらなかった。「角を曲がる前に、三つだけ合図を決めよう」',[
    O('signals','三つの手信号を実演する','entry',[set('signals')],gate(not(s.is('signals')))),
    O('line','救助綱の杭へ','rig',[],walk),O('river','高岸へ向かう','ridge',[],walk)]);
  scene('rig','line',cast,when(s.is('line'),'杭には救助綱が張ってある。','縄を張る杭はある。まだ綱は掛かっていない。'),[
    O('tie','縄を一本使って張る','rig',[set('line')],{cost:{rope:1},...gate(not(s.is('line')))}),
    O('river','高岸へ向かう','ridge',[],walk),O('back','監視所へ戻る','entry',[],walk)]);
  scene('ridge','ridge',cast,'水鳥が西の水面から一斉に上がった。新人は東の岩で反響する笛を聞き、ソラはその下流の旗が逆を向くのを見た。',[
    O('trace','二つの手掛かりを照合する','river',[],{...walk,arrive:[set('route')]})]);
  scene('river','bank',cast,'二人が示した曲がり角で、枝につかまる測量隊を見つけた。',[
    O('rescue','用意した綱で救助する','@rescue',[],{when:and(s.is('signals'),s.is('line'))}),
    O('help','位置を応援班に伝える','@help'),O('notes','流れ着いた資料を回収する','@notes'),O('ready','監視所へ戻る','entry',[],walk)]);
  return {rescue:and(s.is('route'),s.is('line'),s.is('signals')),help:s.is('route'),notes:s.is('route')};
});

const guard=route(119,'e2_cart_surface','商隊の夜営路','荷馬車の明かりを囲んで丘と峠が連なる。丘の先の道標までは開けた道だ。',{
  camp:['商隊の夜営地','警戒の交代を告げる鐘が鳴る。'],hill:['見張りの丘','丘の向こうに、食事を待つ男たちが見える。'],
  guard:['荷馬車の守り場','荷馬車の間で商隊長が報告を待つ。'],parley:['会談の道標','双方の見張りが見える空き地。'],detour:['迂回路の峠','商隊が遅れを引き受けて選んだ道。']
},{rana:['見張り番ラナ','camp','弟を野盗から離したい'],deku:['商隊長デク','guard','商隊を無事に通す'],brother:['ラナの弟','parley','姉に身元を引き受けてもらいたい']},(s,scene)=>{
  for(const k of ['contact','leak','warned','agreement'])s.bool(k);const walk=travel('rana');
  scene('entry','camp',['rana'],'夜番のラナは豆だけをよけ、食事を包んだ。見張り交代の後、丘へ向かっていく。',[
    O('follow','ラナを見届ける','hill',[],{...walk,arrive:[set('contact')]})]);
  const warn=()=>O('warn','商隊へ報告する','guard',[],{...walk,arrive:[set('warned')]});
  scene('hill','hill',['rana'],'食事を受け取った男の後ろに数人が残っている。ラナひとりの説明だけでは商隊の安全は決まらない。',[
    O('ask','ラナに直接尋ねる','sister',[set('leak')]),warn()]);
  scene('sister','hill',['rana'],'「弟には道を教えた。襲わないと約束したのに、あんなに連れてきて」。ラナは包みを置いた手を握りしめた。',[warn()]);
  const detour=()=>O('detour','商隊を迂回路へ','delay',[],travel('deku','rana'));
  scene('guard','guard',['deku','rana'],'デクは荷馬車の並びを変え、見張りを残したまま返事を待った。',[
    O('fight','野盗を退ける','@guard',[],{combat:'guard_2',resumeOnEscape:true}),O('parley','警戒したまま会談へ','parley',[],travel('deku','rana')),detour()]);
  scene('parley','parley',['rana','brother','deku'],'「抜けるなら身元を引き受けてくれ」。ラナは弟の借りと働き口の話まで聞く。商隊の見張りはまだ持ち場にいる。',[
    O('agree','姉弟の合意を確かめる','@parley',[set('agreement')]),detour()]);
  scene('delay','detour',['deku','rana'],'荷車が最後の曲がりを越えるのをデクが数えた。「納め先には、遅れると正直に言おう」',[O('pass','商隊の通過を見届ける','@detour')]);
  return {guard:s.is('warned'),parley:and(s.is('warned'),s.is('agreement')),detour:s.is('dekuAt','detour')};
});

const flag=route(120,'e2_snow_road','聖門への巡礼路','集会所の先で巡礼の道が山へ向きを変える。休み石を経て聖門まで坂が続く。',{
  head:['巡礼団の集会所','出発前の列が写真の下に集まる。'],rear:['最後尾の道標','老婆が繕った旗を持って待っている。'],rest:['一里の休み石','腰を下ろせる平らな石がある。'],rise:['門前の坂','遠くに聖門の鐘が見える。'],gate:['山の聖門','門番が到着の刻を確かめる。']
},{elder:['最後尾の老婆','rear','今年も最後の一人を見届けたい'],young:['若い旗持ち','head','旗を誰のために持つかを選ぶ']},(s,scene)=>{
  s.int('leg',0,0,3).int('time',0,0,6);for(const k of ['history','rearFlag','shared','split','cartConsent'])s.bool(k);
  scene('entry','head',['young'],'若い旗持ちは列の先を見ている。宿の壁の古い巡礼写真には、今の旗と同じ継ぎがある。',[
    O('photo','古い写真を見る','entry',[set('history')],gate(not(s.is('history')))),
    O('start','最後尾に会いに行く','leg0',[],travel('young'))]);
  const cast=['elder','young'],walk=travel(...cast),places=['rear','rest','rise','gate'];
  for(let i=0;i<3;i++){
    const key='leg'+i,next=i===2?'gate':'leg'+(i+1),advance=(hours,extra=[])=>({...walk,arrive:[set('leg',i+1),set('time',{op:'add',args:[s.v('time'),hours]}),...extra]});
    scene(key,places[i],cast,'第'+(i+1)+'区間。全員の歩調なら二刻、二隊か車なら一刻。門が開いているのは四刻までだ。',[
      O('flag','若者に最後尾を任せる',key,[set('rearFlag')],gate(and(s.is('history'),not(s.is('rearFlag'))))),
      O('slow','歩調をそろえる（二刻）',next,[],advance(2,[set('shared')])),
      O('fast','二隊で進む（一刻）',next,[],advance(1,[set('split')])),
      O('ask','本人に車の利用を相談する',key+'Cart',[set('cartConsent')],repeat)]);
    scene(key+'Cart',places[i],cast,'老婆が自分で乗り口を確かめた。「この区間だけなら、ありがたい」。車賃は一区間20Gだ。',[
      O('cart','車賃20Gを払う',key+'Ride',[],{cost:{gold:20}}),O('back','歩き方を選び直す',key,[],repeat)]);
    scene(key+'Ride',places[i],cast,'車夫が受け取った車賃をしまい、皆が乗るまで手綱を引いて待った。',[O('ride','車で一区間進む（一刻）',next,[],advance(1))]);
  }
  const onTime={op:'lte',left:s.v('time'),right:4};
  scene('gate','gate',cast,when(onTime,'三つの区間を終えた。門番はまだ扉を開けて待っている。','三つの区間を終えた時には閉門の鐘が鳴っていた。門外にも皆で祈れる場所がある。'),[
    O('enter','聖門をくぐる','@enter',[],gate(onTime)),O('outside','門外で祈る','@outside',[],gate(not(onTime)))]);
  return {enter:and(s.is('leg',3),onTime),outside:and(s.is('leg',3),not(onTime))};
});

export const escortQuests=[cook,map,coffin,whistle,guard,flag];
