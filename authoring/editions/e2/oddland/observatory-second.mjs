import {set,give,ref,eq,or} from '../../../story-kit.mjs';
import {observatorySource} from './observatory-common.mjs';
const not=arg=>({op:'not',arg});

export function observatorySecondSource(q,{cast=true}={}){
 const {x,node,choice,town,field,entity,opt,add,route,end,v,transfer,int,finish}=observatorySource(q);
 const result=ref(`flags.relocatedBattleResult.${q.id}`),escaped=eq(result,'escape'),failed=or(escaped,eq(result,'lose'));
 if(q.number===181){
  field('entry','白い矢筒を準備する陣地','front',1,3);field('mercenaries','慣習を伝える傭兵の持場','front',5,3);field('signal','返礼を受ける前線','front',9,3);field('meeting','使者が対面する場所','front',13,3);field('rescue','誤射された使者の退避先','front',5,7);entity('envoy','entry','person');entity('veteran','entry','person');entity('captain','entry','person');entity('quiver','envoy');const companions=['envoy','veteran'];node('signal').place='signal';
  route('entry','ask','briefed',{companions});add('briefed','mercenaries','古参と傭兵の持場へ来て、白い矢筒の慣習と使者の通る道を説明した。',[opt('signal','使者と前線へ出て返礼を確かめる','signal',{companions})]);
  route('signal','meet','meeting',{companions});add('meeting','meeting','使者が対面した。遺体回収に限る短い休戦の時間を取り決める。',[opt('return','取り決めを陣地へ持ち帰る','agreed',{companions,depart:[set('agreed')]})]);end('agreed','entry','陣地へ戻り、合意した時間と範囲を隊長へ報告する。','meet',[give('quiver','envoy','captain'),give('quiver','captain','veteran')]);
  route('entry','front','misfire',{companions});add('misfire','signal','使者と前へ出ると、通達を受けていない傭兵が誤射した。使者を退避させる。',[opt('rescue','使者と退避先へ移る','rescued',{companions})]);add('rescued','rescue','使者を前線から運び出した。陣地へ戻り、印だけに頼った手順を伝え直す。',[opt('return','使者と陣地へ帰る','rescue_report',{companions})]);end('rescue_report','entry','使者が陣地へ戻った。誤射と救援を報告し、伝達の手順を見直す。','rescue');
  for(const from of ['entry','signal'])route(from,'withdraw','withdrawn',{companions});end('withdrawn','entry','使者と陣地へ戻り、今回の伝達を撤回したと報告する。','withdraw');
 }
 if(q.number===182){
  node('entry').id='gun';node('gun').place='gun';field('entry','砲を搬入する出発点','artillery',1,1);field('gun','岩壁を向いた砲の設置点','artillery',9,3);field('command','用途を相談する司令の持場','artillery',1,3);field('evac','合図を待つ避難隊','artillery',5,7);field('safe','照らされた避難路の出口','artillery',13,7);entity('cannon','entry');entity('crystal','cannon');entity('evacuees','evac','group');int('charge',1);x.registry.charge.initial=1;x.registry.charge.container='crystal';int('spent',1);const consume={op:'consume',key:'charge',amount:1,sink:'spent'};
  add('entry','entry','オルが砲の搬入を待っている。最後の魔石を載せた砲を、岩壁の見える設置点へ運ぶ。',[opt('deploy','砲を設置点へ運ぶ','gun',{depart:[give('cannon','entry','party')],effects:[give('cannon','party','gun')]})]);
  for(const key of ['command','evac']){route('gun',key,key+'_agreed');add(key+'_agreed',key,key==='command'?'司令の持場で用途と軍の危険を説明し、合意を得た。':'避難隊のいる場所へ来て、点灯の合図と進む道を決めた。',[opt('return','砲の設置点へ戻る','gun')]);}
  route('gun','light','lit',{effects:[consume,set('lit')]});add('lit','gun','魔石一つ分の力を照明へ使い、岩壁と避難路を照らした。避難隊と合流する。',[opt('join','避難隊の待機地点へ向かう','evac_ready')]);add('evac_ready','evac','合図を確認した避難隊と合流した。照らされた道を出口まで案内する。',[opt('escort','避難隊と出口へ向かう','safe',{companions:['evacuees']})]);end('safe','safe','避難隊が出口へ着いた。砲声を使わずに移動できたことを確かめる。','light');choice('gun','attack').effects=[consume,set('attacked')];
  route('gun','hold','stored',{depart:[give('crystal','cannon','party')]});end('stored','entry','未使用の魔石を出発点へ持ち帰り、次の判断まで保管する。','hold',[give('crystal','party','entry')]);
 }
 if(q.number===183){
  field('entry','名札の同じ軍服が届く洗濯場','camp',3,3);town('families','遺族が軍服を受け取る家々','observatory_families');town('relief','遺族給付の受給確認窓口','observatory_relief');town('records','帰還記録を訂正する受付','observatory_muster');node('support').place='families';entity('uniforms','entry');entity('certificate','relief');int('rationsGiven',2);choice('entry','families').depart=[give('uniforms','entry','party')];
  route('support','goods','supported_ready',{effects:[set('rationsGiven',2),set('aidSecured'),give('uniforms','party','families')]});add('supported_ready','families','糧食二つと洗濯物を家へ渡した。当面の支援を確かめてから記録の受付へ行く。',[opt('correct','帰還記録の受付へ訂正を届ける','supported')]);
  route('support','official','official');add('official','relief','窓口で遺族給付の受給を確認した。確認書を家へ届け、口約束だけで終えない。',[opt('deliver','受給確認書と洗濯物を家へ届ける','confirmed',{depart:[give('certificate','relief','party')],effects:[give('certificate','party','families'),give('uniforms','party','families'),set('aidSecured')]})]);add('confirmed','families','家で受給確認書を渡した。次は帰還記録を訂正する。',[opt('correct','帰還記録の受付へ訂正を届ける','supported')]);end('supported','records','支援の確保を示し、帰還記録を訂正する。','supported',[set('corrected')]);
  route('entry','report','report_now',{depart:[give('uniforms','entry','party')]});route('support','report','report_now');add('report_now','records','支援の切替を待たず、帰還記録を訂正する。死の知らせと洗濯物を家へ届ける。',[opt('deliver','訂正した知らせと洗濯物を届ける','reported',{depart:[set('corrected')],effects:[give('uniforms','party','families')]})]);end('reported','families','家へ死の知らせを届けた。給付の切替や処分が済んだとは伝えない。','report');choice('support','hidden').effects=[give('uniforms','party','families')];
 }
 if(q.number===184){
  field('entry','ジャルが鍋を使う隠し厨房','camp',9,3);field('store','別鍋を貸し出す倉庫','camp',1,7);field('ordinary','普通食を作る厨房','camp',3,7);field('inspection','食材を検査する場所','camp',11,5);entity('jarl','entry','person');entity('cook','ordinary','person');entity('supervisor','inspection','person');entity('pot','jarl');entity('spare','store');entity('ingredients','entry');entity('prisoners','entry','group');node('joint').place='inspection';
  route('entry','take','taken',{depart:[give('pot','jarl','party')]});end('taken','ordinary','没収した大鍋を普通食の厨房へ戻す。食事を選ぶ人の不満までは解決していない。','take',[give('pot','party','cook')]);
  choice('entry','joint').companions=['jarl'];choice('entry','joint').depart=[give('ingredients','entry','party')];route('joint','agree','checked',{effects:[set('inspected')]});add('checked','inspection','合意した食材の検査を済ませた。ジャルと監督で普通食の料理人を呼びに行く。',[opt('invite','普通食の料理人へ共同炊事を伝える','invite',{companions:['jarl','supervisor']})]);add('invite','ordinary','普通食も選べることを確かめ、料理人を共同の厨房へ案内する。',[opt('escort','二人の料理人と監督で厨房へ向かう','joint_cooking',{companions:['jarl','supervisor','cook'],effects:[give('ingredients','party','entry')]})]);end('joint_cooking','entry','食材の検査を終えた厨房に二人の料理人と監督が揃った。共同炊事の手順を確定する。','joint',[set('cooking')]);
  for(const from of ['entry','joint'])route(from,'other','spare',{companions:['jarl']});add('spare','store','倉庫へ別鍋を借りに来た。ジャルと厨房へ運び、元の大鍋を返す。',[opt('carry','別鍋をジャルと厨房へ運ぶ','swap',{companions:['jarl'],depart:[give('spare','store','party')],effects:[transfer('ingredients','party','entry')]})]);add('swap','entry','別鍋を厨房へ運んだ。ジャルへ貸し、元の大鍋を普通食の厨房へ返す。',[opt('return','別鍋を貸し、元の鍋を返しに行く','parallel',{depart:[give('spare','party','jarl'),give('pot','jarl','party')]})]);end('parallel','ordinary','元の大鍋を普通食の料理人へ戻す。別の厨房ではジャルが借りた鍋を使う。','other',[give('pot','party','cook')]);
 }
 if(q.number===185){
  field('entry','橋を封鎖する操作足場','bridge',1,3);field('near','荷車が通過を待つ橋頭','bridge',5,3);field('bank','橋を渡った先の足場','bridge',11,3);field('dock','別の渡河の乗場','bridge',5,7);field('landing','舟が着く対岸','bridge',11,7);town('report','残る救援を引き継ぐ受付','royal_rescue');entity('nev','entry','person');entity('troops','entry','group');entity('families','near','group');entity('carts','near','group');entity('unarmed','near','person');entity('weapons','near');entity('boat','dock','group');const own=['nev','troops'],all=[...own,'families','carts','unarmed'];
  route('entry','hold','guard',{companions:own});delete choice('entry','hold').combat;delete choice('entry','hold').escape;delete choice('entry','hold').loss;
  add('guard','near','荷車の待つ橋頭へ来た。追手に対処して通過の時間を稼ぐ。',[opt('battle','追手と戦って時間を稼ぐ','won',{combat:'guard_9',recordBattleResult:true,when:not(failed)}),opt('early','全員の通過を待たず、封鎖と救援引継ぎへ回る','early',{companions:own})]);add('won','near','追手を退けた。家族と荷車、装備を置いた兵を対岸へ案内する。',[opt('escort','待っていた一行と橋を渡る','crossed',{companions:all})]);add('crossed','bank','待っていた一行が橋を渡った。ネヴと自軍で操作足場へ戻る。',[opt('close','橋の封鎖足場へ戻る','families_done',{companions:own})]);end('families_done','entry','最後の車輪の印を確認し、橋を閉じる。','families',[set('closed')]);
  route('entry','boat','rent',{companions:own});delete choice('entry','boat').cost;choice('entry','boat').text='別の渡河の乗場へ舟を確保しに行く';add('rent','dock','舟の確保には40Gが必要だ。払う前なら操作足場へ戻れる。',[opt('pay','40Gで舟を確保する','rented',{cost:{gold:40},effects:[set('boatPaid')]}),opt('back','支払わず操作足場へ戻る','entry',{companions:own})]);add('rented','dock','舟を確保した。荷車の待つ橋頭へ戻り、別の渡しへ案内する。',[opt('fetch','橋頭の一行を迎えに行く','fetch',{companions:own})]);add('fetch','near','待っていた家族と荷車へ別の渡しを知らせた。',[opt('board','一行と別の乗場へ移る','board',{companions:all})]);add('board','dock','一行が乗場へ着いた。確保した舟で対岸へ渡す。',[opt('cross','舟と一行を対岸へ渡す','landed',{companions:[...all,'boat']})]);add('landed','landing','別の渡しの対岸へ一行が着いた。ネヴと自軍は橋の封鎖へ戻る。',[opt('close','橋の封鎖足場へ戻る','boat_done',{companions:own})]);end('boat_done','entry','別の渡河を確かめてから橋を閉じる。','boat',[set('closed')]);
  route('entry','early','early');add('early','entry','橋を閉じ、自軍を先に退く。通れなかった組の位置を救援の受付へ届ける。',[opt('report','自軍と救援の引継ぎへ戻る','early_done',{companions:own,depart:[set('closed')]})]);end('early_done','report','残る組の位置を後続へ引き継ぐ。全員が渡ったとは報告しない。','early');
 }
 if(q.number===186){
  node('entry').id='parley';node('parley').place='parley';field('entry','返書を持って出る交渉陣地','fort',1,3);field('parley','若い通信士と話す砦の前','fort',5,3);field('authority','代理状を待つ連絡所','fort',13,7);field('gate','砦の守備隊の持場','fort',9,3);field('fort','制圧後に捕虜を保護する砦','fort',13,3);field('exchange','負傷者交換と搬入の場所','fort',5,7);town('report','交渉の留保を届ける受付','observatory_muster');node('authority').place='authority';entity('proxy','authority');entity('communicator','parley','person');entity('ours','entry','group');entity('theirs','exchange','group');entity('supplies','entry');entity('captives','fort','group');
  add('entry','entry','時刻だけを変えた返書を携え、砦の通信士へ対面を求める。',[opt('visit','砦の前へ会いに行く','parley')]);
  route('parley','authority','authority',{effects:[set('limited')]});route('authority','limited','limited_offer',{depart:[give('proxy','authority','party')],effects:[give('proxy','party','communicator')]});add('limited_offer','parley','代理状を通信士と確かめた。今日の負傷者交換に限った合意を作る。',[opt('agree','権限内の交換を取り決め、負傷者を迎える','gather',{depart:[set('localAgreed')]})]);route('parley','local','gather',{depart:[set('localAgreed')]});
  add('gather','entry','陣地へ戻り、交換する負傷者を集めた。代理状が負傷者交換だけに限る場合、物資搬入は行わない。',[opt('escort','負傷者を交換場所へ案内する','exchange',{companions:['ours'],depart:[{...give('supplies','entry','party'),when:not(v('limited'))}],effects:[transfer('supplies','party','exchange')]})]);add('exchange','exchange','相手側の負傷者と交換場所で会った。こちらの負傷者を引き渡し、受け取った人を陣地へ連れ帰る。',[opt('return','受け取った負傷者と陣地へ戻る','local_done',{companions:['theirs']})]);end('local_done','entry','交換した負傷者が陣地へ着いた。今日の小さな合意として記録する。','local');
  route('parley','break','assault');delete choice('parley','break').combat;delete choice('parley','break').escape;
  add('assault','gate','守備隊の持場へ来た。交渉とは分けて戦闘へ進む。',[opt('battle','砦の守備隊と戦う','secured',{combat:'guard_9',recordBattleResult:true,retryOnLoss:true,when:not(escaped)}),opt('back','通信士の前へ戻って相談し直す','parley',{when:not(escaped)}),opt('withdraw','強硬策を切り上げて安全の伝言を残す','withdrawn')]);add('secured','fort','砦へ到達し、捕虜を確認した。戦闘による制圧として報告し、安全な陣地へ案内する。',[opt('escort','捕虜を陣地へ案内する','battle_done',{companions:['captives']})]);end('battle_done','entry','捕虜が陣地へ着いた。戦闘と保護を別に報告する。','battle');
  for(const from of ['parley','authority'])route(from,'withdraw','withdrawn');add('withdrawn','parley','砦の前へ戻り、捕虜の安全を求める伝言を残した。正式停戦は成立していない。',[opt('report','受付へ交渉の留保を持ち帰る','withdraw_report')]);end('withdraw_report','report','正式停戦を留保したことと、安全を求める伝言を分けて記録する。','withdraw');
 }
 if(q.number===187){
  field('entry','カドが話をする村の入口','village',3,3);field('gate','野盗を防ぐ村の外縁','village',9,3);field('refuge','住民が退避する場所','village',1,7);field('contract','村長と相談する井戸の前','village',9,5);field('officer','将校の任用窓口','village',13,3);field('bridge','限定契約で守る橋','village',11,7);field('exit','村から出る道','village',1,1);entity('kado','entry','person');entity('residents','entry','group');entity('mayor','contract','person');node('contract').place='contract';
  route('entry','fight','defend',{companions:['kado']});delete choice('entry','fight').combat;delete choice('entry','fight').escape;
  add('defend','gate','カドと村の外縁へ来た。逃走した場合も、勝利を前提にせず契約を相談できる。',[opt('battle','カドと野盗に対処する','contract',{combat:'guard_9',recordBattleResult:true,retryOnLoss:true,when:not(escaped),companions:['kado']}),opt('escaped','撤退の結果を持って村長のもとへ戻る','contract',{when:escaped,companions:['kado']}),opt('back','入口へ戻って避難を相談する','entry',{when:not(escaped),companions:['kado']})]);
  route('entry','evac','evacuated',{companions:['kado','residents']});add('evacuated','refuge','カドと住民を退避先まで案内した。村長のもとへ戻って今後の責任を相談する。',[opt('contract','カドと井戸の前へ戻る','contract',{companions:['kado']})]);
  route('contract','army','army',{companions:['kado']});end('army','officer','カドと任用窓口へ来た。補給と命令を受け入れる条件を本人と将校が確認する。','army');route('contract','village','bridge',{companions:['kado']});add('bridge','bridge','カドと守る橋を確かめた。井戸へ戻り、村長と範囲と費用を署名する。',[opt('sign','カドと井戸へ戻り契約を結ぶ','village_done',{companions:['kado']})]);end('village_done','contract','橋と井戸を守る範囲、責任、村の費用を取り決める。','village');route('contract','leave','left',{companions:['kado']});end('left','exit','カドを村から出る道まで案内した。村は別の人手を探す。','leave');
 }
 if(q.number===188){
  node('entry').id='family';node('family').place='home';town('entry','帰郷の護衛を始める受付','observatory_muster');town('home','帰還兵と妻と弟の家','observatory_home');town('room','妻に個別に理由を聞く部屋','observatory_room');town('backroom','弟に個別に理由を聞く部屋','observatory_backroom');town('lodging','別居を選んだ住まい','observatory_lodging');entity('soldier','entry','person');entity('wife','home','person');entity('brother','home','person');node('work').place='backroom';
  add('entry','entry','帰還兵を故郷の家まで護衛する。家庭の判断とは別に、安全な到着を確認する。',[opt('escort','帰還兵と家へ向かう','family',{companions:['soldier'],effects:[set('arrived')]})]);route('family','talk','wife',{companions:['soldier','wife']});add('wife','room','妻と別室へ来た。怪我をしても届くよう、棚と席を変えた理由を聞く。',[opt('next','帰還兵と弟のいる家へ戻る','brother',{companions:['soldier']})]);add('brother','home','家に残っていた弟にも、個別に店を支えた事情を聞く。',[opt('talk','弟と帰還兵で奥の部屋へ移る','work',{companions:['brother','soldier']})]);
  for(const scene of ['wife','brother','work'])node(scene).options.push(opt('arrived','護衛の完了を報告し、家の仕事は家族に任せる','@arrived'));
  for(const key of ['old','share']){route('work',key,'invite_'+key,{companions:['soldier','brother']});add('invite_'+key,'room','妻にも相談を伝え、三人で家の仕事を決め直す。',[opt('gather','三人と家へ戻って取り決めを確認する','agreed_'+key,{companions:['soldier','brother','wife']})]);end('agreed_'+key,'home',key==='old'?'弟の次の仕事を探す負担も含め、昔の役割へ戻す合意を確認する。':'三人で仕事を分け直し、机を一緒に新しい位置へ動かす。',key);}
  route('work','apart','apart',{companions:['soldier']});end('apart','lodging','本人と別の住まいへ来た。家族との交流を続ける意思を確認する。','apart');
 }
 if(q.number===189){
  field('entry','最後の一節が聞こえた避難室','camp',3,7);field('private','私的に歌うための小部屋','camp',13,7);field('guard','確認方法を申し送る看守の持場','camp',1,3);town('archive','軍の用途以前の歌集を調べる資料室','observatory_archive');entity('refugees','entry','group');entity('warden','entry','person');entity('songbook','archive');node('explain').place='archive';
  route('explain','public','explanation',{depart:[give('songbook','archive','party')]});add('explanation','entry','歌集を持って避難室へ戻った。避難者の名や出身を公表せず、看守へ曲の由来を説明する。',[opt('report','看守と持場へ行き、確認方法を申し送る','explained',{companions:['warden'],depart:[give('songbook','party','warden')]})]);end('explained','guard','看守の持場で確認方法を改める。子供へ公開の証言を求めない。','explain');
  route('entry','private','private_room',{companions:['refugees']});route('explain','private','private_permission');add('private_permission','entry','避難室へ戻り、私的に歌う場所を使えるよう頼んだ。',[opt('escort','避難者を小部屋へ案内する','private_room',{companions:['refugees']})]);end('private_room','private','避難者が小部屋へ着いた。歌える場所を確保したことを確かめる。','private');
  for(const key of ['hold','ban']){route('entry',key,key+'_record',{companions:['warden']});end(key+'_record','guard',key==='hold'?'処罰を保留し、歌集と慣習を調べる時間を取ると記録する。':'所内の歌唱を禁止する札を掲示する。由来の調査が済んだことにはしない。',key);}
 }
 if(q.number===190){
  field('entry','フウと住民のいる補給村','supply',1,3);field('battle','骸骨獣を防ぐ村の外縁','supply',9,3);field('store','軍が受入れを確認する保管庫','supply',13,7);field('refuge','補給村の避難先','supply',1,7);entity('fuu','entry','person');entity('villagers','entry','group');entity('collectors','store','group');int('sites',3);
  for(const [i,xp,yp] of [[1,5,1],[2,13,5],[3,5,7]]){field('site'+i,'軍用魔石の第'+i+'区画','supply',xp,yp);entity('crystal'+i,'site'+i);x.flags['sealed'+i]=false;}
  route('entry','battle','defend',{companions:['fuu']});delete choice('entry','battle').combat;delete choice('entry','battle').escape;delete choice('entry','battle').loss;delete choice('entry','battle').set;
  add('defend','battle','村の外縁へフウと来た。骸骨獣を防ぎ、勝利したら残った魔石の後処理を相談する。',[opt('battle','骸骨獣の襲撃を防ぐ','cleanup',{combat:'story_190',recordBattleResult:true,when:not(failed),companions:['fuu']}),opt('evac','村へ戻って避難を優先する','evac_ready',{companions:['fuu']})]);route('entry','evac','evac_ready');add('evac_ready','entry','補給村へ戻り、住民を集めた。魔石の回収は残し、避難を先に行う。',[opt('escort','住民とフウを避難先へ案内する','evacuated',{companions:['fuu','villagers']})]);end('evacuated','refuge','住民が避難先へ着いた。残った軍用魔石の回収を別に要請する。','evac');
  route('cleanup','site','select_site');delete choice('cleanup','site').set;delete choice('cleanup','site').textAfter;
  add('select_site','entry','地図から、まだ封鎖していない区画を選ぶ。',[...Array.from({length:3},(_,k)=>{const i=k+1;return opt('site'+i,'第'+i+'区画へ向かう','site'+i,{when:not(v('sealed'+i)),companions:['fuu']});}),opt('back','区画の選択をやめる','cleanup')]);
  for(let i=1;i<=3;i++){
   add('site'+i,'site'+i,'第'+i+'区画へ来た。軍の地図と現地を照合して封鎖札を掛ける。',[opt('seal','この区画を封鎖する','sealed'+i,{effects:[set('sealed'+i),set('sites',{op:'add',args:[v('sites'),1]})]})]);add('sealed'+i,'site'+i,'この区画を封鎖した。魔石はまだ現場に残っている。',[opt('return','フウと補給村へ戻る','cleanup',{companions:['fuu']})]);
  }
  route('cleanup','store','store_checked',{companions:['fuu']});add('store_checked','store','保管庫へ来て、安全な保管先と軍の受入れを確認した。回収を始める前に、三つの区画の封鎖も必要だ。',[opt('return','フウと補給村へ戻る','cleanup',{companions:['fuu']})]);
  route('cleanup','collect','collectors',{companions:['fuu']});add('collectors','store','三つの封鎖と受入れを確認し、軍の回収班と合流した。',[opt('first','フウと回収班で第1区画へ向かう','collect1',{companions:['fuu','collectors']})]);
  for(let i=1;i<=3;i++)add('collect'+i,'site'+i,'封鎖した第'+i+'区画で魔石を回収する。',[opt('carry',i===3?'回収した魔石を保管庫へ運ぶ':'魔石を持って次の区画へ向かう',i===3?'collected':'collect'+(i+1),{companions:['fuu','collectors'],depart:[give('crystal'+i,'site'+i,'party')]})]);
  end('collected','store','回収班と三か所の魔石を保管庫へ運び込んだ。軍の受入れを確認して引き渡す。','collect',[1,2,3].map(i=>give('crystal'+i,'party','store')));
 }
 if(q.number===181&&cast){
  for(const id of ['envoy','veteran','captain'])x.entities[id].character='q181_'+id;
  for(const [id,place,kind,character] of [['postMercenaries','mercenaries','group','q181_post_mercenaries'],['frontMercenaries','signal','group','q181_front_mercenaries'],['counterpart','meeting','person','q181_counterpart']]){entity(id,place,kind);x.entities[id].character=character;}
  for(const n of x.nodes){
   const extra=['entry','agreed','rescue_report','withdrawn'].includes(n.id)?'captain':n.id==='briefed'?'postMercenaries':n.id==='misfire'?'frontMercenaries':n.id==='meeting'?'counterpart':null;
   const people=['envoy','veteran',...(extra?[extra]:[])],positions=extra?[20,50,80]:[31,69];n.cast=people.map((entity,i)=>({entity,display:{x:positions[i]}}));
  }
  node('entry').text='古参は矢尻を外した。使者は白い矢筒を掲げ、隊長は古参を臆病だと笑う。敵側にも同じ筒が上がったが、傭兵はまだ弓を構えている。';
 }
 if(q.number===182&&cast){
  entity('ol','entry','person');entity('commander','command','person');
  for(const id of ['ol','commander','evacuees'])x.entities[id].character='q182_'+id;
  choice('entry','deploy').companions=['ol'];
  for(const [scene,person] of Object.entries({entry:'ol',gun:'ol',lit:'ol',command_agreed:'commander',evac_agreed:'evacuees',evac_ready:'evacuees',safe:'evacuees'}))node(scene).cast=[{entity:person,display:{x:50}}];
 }
 if(q.number===183&&cast){
  entity('soldiers','entry','group');entity('bereaved','families','group');
  for(const id of ['soldiers','bereaved'])x.entities[id].character='q183_'+id;
  node('entry').cast=[{entity:'soldiers',display:{x:50}}];
  for(const scene of ['support','supported_ready','confirmed','reported'])node(scene).cast=[{entity:'bereaved',display:{x:50}}];
 }
 if(q.number===184&&cast){
  for(const id of ['jarl','cook','supervisor','prisoners'])x.entities[id].character='q184_'+id;
  const scenes={entry:['jarl','prisoners'],joint:['jarl','supervisor'],taken:['cook'],checked:['jarl','supervisor'],invite:['jarl','supervisor','cook'],joint_cooking:['jarl','supervisor','cook'],spare:['jarl'],swap:['jarl'],parallel:['cook']};
  for(const [scene,people] of Object.entries(scenes)){const positions=people.length===3?[20,50,80]:people.length===2?[31,69]:[50];node(scene).cast=people.map((entity,i)=>({entity,display:{x:positions[i]}}));}
 }
 if(q.number===185&&cast){
  for(const id of ['nev','troops','families','unarmed'])x.entities[id].character='q185_'+id;
  node('early').text='橋を閉じて自軍を先に退く方針を決めた。通れなかった組の位置を救援の受付へ届ける。';
  for(const scene of ['entry','guard','won','crossed','families_done','rent','rented','fetch','board','landed','boat_done','early','early_done']){
   const people=['nev','troops',...(['guard','won','crossed','fetch','board','landed'].includes(scene)?['families','unarmed']:[])],positions=people.length===4?[14,38,62,86]:[31,69];
   node(scene).cast=people.map((entity,i)=>({entity,display:{x:positions[i]}}));
  }
 }
 if(q.number===186&&cast){
  for(const id of ['communicator','ours','theirs','captives'])x.entities[id].character='q186_'+id;
  const scenes={parley:['communicator'],limited_offer:['communicator'],gather:['ours'],exchange:['ours','theirs'],local_done:['theirs'],secured:['captives'],battle_done:['captives']};
  for(const [scene,people] of Object.entries(scenes)){const positions=people.length===2?[31,69]:[50];node(scene).cast=people.map((entity,i)=>({entity,display:{x:positions[i]}}));}
 }
 if(q.number===187&&cast){
  entity('officerPerson','officer','person');
  for(const id of ['kado','residents','mayor','officerPerson'])x.entities[id].character='q187_'+id;
  const scenes={entry:['kado'],contract:['kado','mayor'],defend:['kado'],evacuated:['kado','residents'],army:['kado','officerPerson'],bridge:['kado'],village_done:['kado','mayor'],left:['kado']};
  for(const [scene,people] of Object.entries(scenes)){const positions=people.length===2?[31,69]:[50];node(scene).cast=people.map((entity,i)=>({entity,display:{x:positions[i]}}));}
  choice('defend','battle').readyCast=[{entity:'kado',display:{x:50}}];
 }
 if(q.number===188&&cast){
  for(const id of ['soldier','wife','brother'])x.entities[id].character='q188_'+id;
  const scenes={entry:['soldier'],family:['soldier','wife','brother'],wife:['soldier','wife'],brother:['soldier','brother'],work:['soldier','brother'],invite_old:['soldier','wife','brother'],agreed_old:['soldier','wife','brother'],invite_share:['soldier','wife','brother'],agreed_share:['soldier','wife','brother'],apart:['soldier']};
  for(const [scene,people] of Object.entries(scenes)){const positions=people.length===3?[20,50,80]:people.length===2?[31,69]:[50];node(scene).cast=people.map((entity,i)=>({entity,display:{x:positions[i]}}));}
 }
 if(q.number===189&&cast){
  entity('asa','entry','person');
  for(const id of ['asa','refugees','warden'])x.entities[id].character='q189_'+id;
  choice('entry','private').companions=['refugees','asa'];
  choice('private_permission','escort').companions=['refugees','asa'];
  const scenes={entry:['asa','refugees','warden'],explanation:['asa','refugees','warden'],explained:['warden'],private_permission:['asa','refugees','warden'],private_room:['asa','refugees'],hold_record:['warden'],ban_record:['warden']};
  for(const [scene,people] of Object.entries(scenes)){const positions=people.length===3?[20,50,80]:people.length===2?[31,69]:[50];node(scene).cast=people.map((entity,i)=>({entity,display:{x:positions[i]}}));}
 }
 if(q.number===190&&cast){
  for(const id of ['fuu','villagers','collectors'])x.entities[id].character='q190_'+id;
  for(const n of x.nodes){
   const people=['fuu',...(['entry','evac_ready','evacuated'].includes(n.id)?['villagers']:[]),...(['collectors','collect1','collect2','collect3','collected'].includes(n.id)?['collectors']:[])];
   const positions=people.length===2?[31,69]:[50];n.cast=people.map((entity,i)=>({entity,display:{x:positions[i]}}));
  }
  choice('defend','battle').readyCast=[{entity:'fuu',display:{x:50}}];
 }
 return finish();
}
