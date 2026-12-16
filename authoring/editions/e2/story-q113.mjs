import {O, and, give, not, or, set, when} from '../../story-kit.mjs';
import {facilityQuest} from './facility-quest.mjs';

export const snowRoad={
  id:'e2_snow_road',parent:'e2_cart_surface',name:'雪解けを待つ山道',background:'location_e2_snow_road',links:[],
  description:'廃坑搬出口の先で宿と苗床が道を挟む。旧道と町への迂回路は峠の道標で分かれる。'
};

export default facilityQuest(113,snowRoad.id,{
  inn:['峠下の宿','長い荷を寝かせられる土間から、谷と峠の分岐が見える。','location_e2_q113_inn'],
  lookout:['旧道の見張り場','案内人が積雪の深さと雪庇の割れを記録している。','location_e2_q113_lookout'],
  post:['麓の郵便所','町から届いた手紙が、山を上がる人の到着を待つ。','location_e2_q113_post'],
  pass:['峠の道標','第一の登りが終わる。尾根へ出る旧道と、町へ下る迂回路が分かれる。','location_e2_q113_pass'],
  freight:['雪解け便の荷預所','春に庭へ向かう便が苗の冬越しも引き受ける。','location_e2_q113_freight'],
  bed:['谷の苗床','北風を避ける垣の内に仮植えの場所がある。','location_e2_q113_bed'],
  home:['娘の家','迂回路が町に下りきった先に、小さな庭と空けてある部屋がある。','location_e2_q113_home']
},{
  odo:['庭師オド','inn','妻が予約した苗を運びたい'],
  guide:['山の案内人','lookout','雪庇の割れと通れる道を伝える'],
  postmaster:['郵便係','post','娘が預けた便りを父親に渡す'],
  owner:['旧庭の新所有者','freight','庭で育てる木を自分で引き受けたい'],
  keeper:['苗床の番人','bed','春まで根を守る'],
  daughter:['オドの娘','home','父を自分の家に迎えたい']
},(s,scene)=>{
  s.entity('box','odo').entity('sapling','box').entity('letter','postmaster');
  for(const flag of ['roots','permission','secondLetter','weather','ownerConsent','booked'])s.bool(flag);
  s.int('stages',0,0,2,'今の山行で到着済みの区間。宿へ引き返すと0に戻る');
  s.enum('destination','undecided',['undecided','old_garden','daughter','valley'],'苗の引受先');
  const repeat={once:false},withOdo={...repeat,companions:['odo']};
  const homeward=()=>O('back','宿へ戻る','lobby',[],{...withOdo,arrive:[set('stages',0)]});
  const gated=condition=>({when:condition,visibleWhen:condition});
  const knowsLetter=s.is('secondLetter'),weather=s.is('weather'),consent=s.is('ownerConsent');
  const chooseHome=and(knowsLetter,weather,s.is('stages',1));
  const consulted=or(weather,knowsLetter);

  scene('entry','inn',['odo'],'長い箱を抱いたオドは、宿の窓から墓地へ続く坂を見ている。「雪が閉じる前に、こいつを連れて帰りたい」。箱の隙間から、白いものが一筋のぞいた。',[
    O('look','箱の中を確かめる','lobby',[set('roots')])
  ]);
  scene('lobby','inn',['odo'],when(knowsLetter,'オドは娘の手紙を内ポケットに戻した。箱を膝に乗せ、宿の窓から峠を見ている。',
    '白いのは土を探す生きた根だった。「あれが生きてるうちに頼んだ苗だ。庭を仕上げたら、わしも少しは」。オドは箱に濡れ布を戻した。'),[
    O('scout','旧道を偵察する','survey',[],repeat),
    O('post','娘への伝言を頼みに行く','mail',[],withOdo),
    O('climb','第一の区間を上る','summit',[],{...withOdo,when:consulted,arrive:[set('stages',1)]}),
    O('wait','谷の苗床へ','nursery',[],withOdo)
  ]);
  scene('survey','lookout',['guide'],'案内人が測り竿の昨日の刻みを見せた。今朝はその上まで雪が積もり、旧道を覆う雪庇に割れ目が走っている。オドと苗木は宿で待っている。',[
    O('report','通れる道を聞く','surveyed',[set('weather')],repeat),
    O('back','宿へ戻る','lobby',[],repeat)
  ]);
  scene('surveyed','lookout',['guide'],'「旧道には入るな。娘さんの町へ下る南道は歩ける」。案内人は同じ報告を峠の道標にも掲げてあると言った。',[
    O('back','宿へ戻る','lobby',[],repeat)
  ]);
  scene('mail','post',['odo','postmaster'],when(s.is('letterAt','postmaster'),'オドが「苗は宿まで来た」と娘への伝言を頼むと、郵便係が二通目の手紙を出した。封には父親の名がある。',
    when(knowsLetter,'郵便係が次の便を仕分けている。二通目の手紙はオドが持っている。',when(s.is('permission'),'オドは持ち帰った紙をもう一度開いた。「さっきの続きを頼めるか」','封はまだ閉じている。オドが返事を決めるまで、手紙は本人が持つ。'))),[
    O('receive','オドに手紙を渡す','mail',[give('letter','postmaster','odo')],gated(s.is('letterAt','postmaster'))),
    O('permission','読んでよいか尋ねる','permitted',[set('permission')],gated(and(s.is('letterAt','odo'),not(s.is('permission'))))),
    O('read','一緒に手紙を読む','letterRead',[set('secondLetter')],gated(and(s.is('permission'),not(knowsLetter)))),
    homeward()
  ]);
  scene('permitted','post',['odo','postmaster'],'オドが自分で封を切り、紙をこちらに向けた。「一緒に読んでくれ。何て返したらいいかも聞いてほしい」',[
    O('read','一緒に手紙を読む','letterRead',[set('secondLetter')]),homeward()
  ]);
  scene('letterRead','post',['odo','postmaster'],'「庭は売った。父さんの部屋は残した」。オドは二度目も声に出して読んだ。「苗を植えたら終わると思ったんだ」。娘の家なら、南道から帰れる。',[
    homeward()
  ]);
  scene('summit','pass',['odo'],when(weather,'峠の道標に着いた。第一の区間はここまでだ。案内人の報告どおり、旧道の雪には長い割れ目がある。南道は娘の町へ、荷預所への枝道は谷へ下る。',
    '峠の道標に着いた。第一の区間はここまでだ。次の道を選ぶ前に、道標に結んである案内人の現場報告を確かめられる。'),[
    O('report','現場報告を読む','summit',[set('weather')],gated(not(weather))),
    O('daughter','南道で娘の家へ','atHome',[set('destination','daughter')],{companions:['odo'],when:chooseHome,arrive:[set('stages',2)]}),
    O('owner','新所有者を訪ねる','request',[],{...withOdo,when:weather}),
    O('valley','谷の苗床へ','nursery',[],withOdo),homeward()
  ]);
  scene('request','freight',['odo','owner'],when(consent,'新所有者が箱のために春の便を空けて待っている。送り出すかは、まだオドが決められる。',
    '旧庭を買った家族の一人が、荷預所で春の農具を選んでいる。オドが箱の蓋を開くと、その人は根を包む布の前にしゃがんだ。'),[
    O('offer','苗の受入れを頼む','answer',[set('ownerConsent')],gated(not(consent))),
    O('book','春の便に託す','shipping',[give('box','odo','owner'),set('destination','old_garden'),set('booked')],gated(consent)),
    O('valley','確約せず谷へ','nursery',[],withOdo),homeward()
  ]);
  scene('answer','freight',['odo','owner'],'「春になったら、うちの庭に植えます。雪が消えるまではここで根を守れますよ」。新所有者は箱に手を伸ばさず、オドの返事を待った。',[
    O('book','春の便に託す','shipping',[give('box','odo','owner'),set('booked'),set('destination','old_garden')]),
    O('valley','確約せず谷へ','nursery',[],withOdo),homeward()
  ]);
  scene('shipping','freight',['odo','owner'],'新所有者が苗の箱を受け取り、冬越しの棚に置いた。荷札には雪解け後の便と行き先の庭を書き、植え付けの日は空けてある。',[
    O('note','水やりの手紙を添える','@garden')
  ]);
  scene('nursery','bed',['odo','keeper'],'番人が垣の内側の土を手でほぐした。「春までここで根を張れる」。苗を下ろすまで、箱はオドの腕の中にある。',[
    O('entrust','春まで苗を預ける','@valley',[give('sapling','box','bed'),set('destination','valley')]),homeward()
  ]);
  scene('atHome','home',['odo','daughter'],'南道を下りきると、娘が小さな庭の木戸を開けた。「ここになら一本、植えられるよ」。二階の部屋には父が使っていた椅子が置いてある。',[
    O('plant','娘と一本植える','@daughter',[give('sapling','box','home')])
  ]);
  s.invariant('privateLetter',or(not(knowsLetter),and(s.is('permission'),s.is('letterAt','odo'))),'オドが手紙を受け取り、読むことを許してから内容を共有する。');
  s.invariant('secondLeg',or(not(s.is('stages',2)),and(knowsLetter,weather,s.is('destination','daughter'))),'現場報告と手紙を確認し、南道で娘の町に着くと第二区間が完了する。');
  s.invariant('springShipment',or(not(s.is('booked')),and(consent,s.is('boxAt','owner'),s.is('destination','old_garden'))),'新所有者が承諾し、実際に箱を受け取ったときに雪解け便へ託す。');
  return {valley:and(s.is('destination','valley'),s.is('saplingAt','bed'),s.is('odoAt','bed')),
    daughter:and(s.is('stages',2),s.is('saplingAt','home'),s.is('odoAt','home')),
    garden:and(s.is('booked'),s.is('saplingAt','box'),s.is('odoAt','freight'))};
});
