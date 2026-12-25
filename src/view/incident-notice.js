// Same non-modal reward strip for both layouts. Keep movement controls live.
export function incidentNotice(model, className) {
  const card=document.createElement('div'), head=document.createElement('strong');
  const [title,body]=model.dungeon.incidents.message.split('\n');
  head.textContent=title;
  card.className=className+' incident-notice';
  card.setAttribute('role','status');
  const description=document.createElement('span');
  description.textContent=body??'';
  if (title) card.append(head,description);
  const objective=model.dungeon.incidents.objective;
  if (objective) {
    const progress=document.createElement('div');
    progress.textContent=objective;
    card.append(progress);
  }
  return card;
}
