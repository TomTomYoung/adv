export const SHOP_LABELS=Object.freeze({goods:'道具屋',equipment:'武器・防具屋'});
export const itemShopKind=item=>item?.slot?'equipment':'goods';
export const shopLabel=location=>SHOP_LABELS[location?.shopKind]??'ショップ';

// An untyped merchant retains the complete legacy catalogue. Named town stores
// share prices and unlock conditions, but only stock their own class of goods.
export function shopGoods(data,location){
  const kind=location?.shopKind;
  return data.shops.goods.filter(good=>!kind||itemShopKind(data.items[good.item])===kind);
}
