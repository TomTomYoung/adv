import {O, and, not, or, set, when} from '../../story-kit.mjs';
import {facilityQuest} from './facility-quest.mjs';

export const ferryLanding={
  id:'e2_ferry_landing',parent:'e2_wharf',name:'川渡し場',background:'location_square',links:[],
  description:'上流の桟橋に救命具と量水板が並ぶ。岸沿いの道は下の渡しにも通じている。'
};

export default facilityQuest(114,ferryLanding.id,{
  pier:['渡し守の桟橋','料金の帳面の横に、足跡を数える呪具が据え付けてある。'],
  scale:['空舟の係留場','舟腹に引いた白線と杭の目盛りで、舟の沈みを比べられる。'],
  ward:['岸の結界標','二本の標の間に鈴を張り、通ったものを数える。'],
  boat:['渡し舟の甲板','水面を渡る風で、帆の下の小さな鈴が揺れる。'],
  far:['対岸の舟着場','係留杭のそばに、旅人がひと踊りできる石畳がある。'],
  lower:['下の渡し','川沿いの小径の先で、別の舟が岸に綱を掛けている。']
},{
  nela:['旅芸人ネラ','pier','亡き姉と二人で踊る舞を伝えたい'],
  ferryman:['渡し守','pier','転覆を繰り返さぬよう救命具と結界を確かめたい']
},(s,scene)=>{
  for(const flag of ['weightTest','boundaryTest','consent','recorded','echoHidden','duet'])s.bool(flag);
  s.enum('crossing','unset',['unset','double','dismissed','exception'],'乗船券の料金区分');
  const cast=['nela','ferryman'],travel={companions:cast,once:false},repeat={once:false};
  const both=and(s.is('weightTest'),s.is('boundaryTest')),consent=s.is('consent'),hidden=s.is('echoHidden');
  const gated=condition=>({when:condition,visibleWhen:condition});
  const isFare=fare=>s.is('crossing',fare);
  const back=()=>O('back','桟橋へ戻る','entry',[],travel);
  scene('entry','pier',cast,when(or(s.is('weightTest'),s.is('boundaryTest')),
    '渡し守は帳面を開いた。片方の欄には舟の重さ、もう片方には結界を抜ける足跡を書く。',
    'ネラが片足を上げると、隣の輪郭が半拍遅れて続いた。亡き姉の舞だ。「舞台では二人、渡るときだけ一人かい」。渡し守は二組の足跡を指した。「前に舟がひっくり返ってから、この数だけ救命具を積んでる」'),[
    O('pay','二人分40Gを払う','ticket',[set('crossing','double')],{cost:{gold:40}}),
    O('weight','空舟の係留場へ','weigh',[],travel),
    O('boundary','岸の結界標へ','count',[],travel),
    O('exception','例外料金20Gを払う','ticket',[set('recorded'),set('crossing','exception')],{...gated(both),cost:{gold:20}}),
    O('dismiss','ネラに相談する','consult',[],repeat),
    O('walk','別の渡しへ回る','detour',[],{companions:['nela']})
  ]);
  scene('weigh','scale',cast,when(s.is('weightTest'),
    '白線は空舟でいちばん高く、ネラが乗ると指二本ぶん下がった。姉の輪郭がその隣に加わっても、線は同じ目盛りにある。',
    '渡し守が空舟を杭へ寄せた。「まず空の線を覚えてくれ。次にあんた一人、最後に舞台と同じ二人で乗ってみてくれ」'),[
    O('measure','舟の沈みを比べる','weigh',[set('weightTest')],gated(not(s.is('weightTest')))),back()
  ]);
  scene('count','ward',cast,when(s.is('boundaryTest'),
    'ネラの足に一度、姉の輪郭が結界をまたいだときにもう一度、鈴が鳴った。渡し守が掌の呪具を開くと、足跡が二組残っている。',
    '岸に立てた標には細い鈴糸が渡してある。ネラは足先をそろえ、姉の出番をひと呼吸ずらした。'),[
    O('show','一人ずつ結界を通る','count',[set('boundaryTest')],gated(not(s.is('boundaryTest')))),back()
  ]);
  scene('consult','pier',cast,when(consent,
    '「降りたら、私が姉さんを呼ぶ。それならいい」。ネラが答えた。まだ二つの影が桟橋に落ちている。',
    '「姉さんの舞は、私が呼ぶの」。ネラは船縁に手を置いた。輪郭を休ませるなら、この川を渡る間だけにできるという。'),[
    O('ask','ネラの返事を聞く','consult',[set('consent')],gated(not(consent))),
    O('single','一人分10Gを払う','ticket',[set('crossing','dismissed')],{...gated(consent),cost:{gold:10}}),
    O('back','桟橋へ戻る','entry',[],repeat)
  ]);
  scene('ticket','pier',cast,when(isFare('exception'),
    '「救命具は一つ。結界を通る足跡は二組」。渡し守は二つの試験結果と例外料金を帳面に書き、次のために欄を残した。舟が来て、乗船札に鋏が入る。',
    when(isFare('dismissed'),'一人分の札を受け取った。ネラは桟橋の端まで姉と並んで歩き、舟に足を掛ける前に合図を決めた。',
    '二人分の札をネラに渡すと、渡し守は、救命具を二つ舟へ積んだ。「すぐ出られるよ」と舫いを解く。')),[
    O('board','舟に乗る','sailing',[],{companions:cast,...gated(not(isFare('dismissed')))}),
    O('quiet','分身を休ませて乗る','sailing',[set('echoHidden')],{companions:cast,...gated(isFare('dismissed'))})
  ]);
  scene('sailing','boat',cast,when(hidden,
    'ネラは一人で欄干にもたれた。船縁に映る影も一つ。向こう岸の石畳に届くまで、姉の出番はお休みだ。',
    when(s.is('duet'),'姉が片袖を返す。ネラがもう片方を返す。渡し守は櫂を動かしたまま、二人の拍子を足で取った。',
    '舟が両岸を離れた。ネラが櫂の拍子を拾うと、妹と姉の袖が並んで風を受けた。')),[
    O('dance','姉と舞を合わせる','sailing',[set('duet')],gated(and(not(hidden),not(s.is('duet'))))),
    O('land','対岸へ渡る','ashore',[],{companions:cast,arrive:[set('echoHidden',false)]})
  ]);
  scene('ashore','far',cast,when(isFare('dismissed'),
    '舟底が砂を擦った。対岸に立ったネラが石畳を二度踏むと、遅れて姉の輪郭が戻り、二つの袖が重なった。',
    '石畳へ上がったネラが、もう一人ぶんの場所を空けた。渡し守は綱を杭に回して、舞が始まるのを待っている。'),[
    ...[['double','pay'],['exception','exception'],['dismissed','dismiss']].map(([fare,outcome])=>O('finish_'+outcome,'二人の舞を見届ける','@'+outcome,[],gated(isFare(fare))))
  ]);
  scene('detour','lower',['nela'],'ネラは姉と岸沿いの道を歩き、下の渡しの船頭に声を掛けた。上流の渡し守は、元の桟橋で次の客を待っている。',[
    O('finish','下の渡しを選ぶ','@walk')
  ]);
  s.invariant('ledger',and(or(not(isFare('exception')),s.is('recorded')),or(not(s.is('recorded')),and(isFare('exception'),both))),'例外の記載には重量と結界の二つの実演を要する。');
  s.invariant('consent',or(not(isFare('dismissed')),consent),'一人分の札はネラが承諾してから買う。');
  s.invariant('silence',or(not(hidden),and(isFare('dismissed'),or(s.is('nelaAt','transit'),s.is('nelaAt','boat')))),'分身を休ませるのは本人が承諾した渡河の間だけ。');
  const ashore=fare=>and(isFare(fare),s.is('nelaAt','far'),not(hidden));
  return {pay:ashore('double'),exception:ashore('exception'),dismiss:ashore('dismissed'),walk:and(isFare('unset'),s.is('nelaAt','lower'))};
});
