import {atWorldPlace,resolveStoryWorldPlace} from '../core/world.js';

// A close-up belongs to a story place, never to the map cell by itself.
// Keep it out of the saved presentation so the road returns when dialogue ends.
export const fieldBackdrops=[
  {edition:'e2',quest:'q179',place:'house1',asset:'field_q179_house1',label:'第1家・朱塗りの戸と干し唐辛子'},
  {edition:'e2',quest:'q179',place:'house2',asset:'field_q179_house2',label:'第2家・藍の戸と陶器の魚'},
  {edition:'e2',quest:'q179',place:'house3',asset:'field_q179_house3',label:'第3家・緑の戸と葡萄棚'},
];

export function projectFieldBackdrop({data,state},quest,scene){
  if(!scene||state.mode!=='dungeon'||state.battle||state.journey)return;
  const entry=fieldBackdrops.find(b=>b.edition===state.scenarioEdition&&b.quest===quest.id&&b.place===scene.place);
  if(!entry)return;
  const place=resolveStoryWorldPlace(quest.story,state.stories[quest.id],entry.place);
  const url=data.assets.images[entry.asset];
  if(url&&place?.kind==='dungeon'&&atWorldPlace(state,place))return {url,label:entry.label};
}
