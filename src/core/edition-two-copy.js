import {revisions, departures} from './edition-two-lines.js';

// The same line can appear in a briefing, a script, a recap and the story
// model. Scope exact matches to one quest and keep legacy save scripts intact.
export function applyEditionTwoCopy(quest, matched) {
  const lines = revisions[quest.id];
  if (!lines) return quest;
  const prefix = quest.model?.preserveAcceptedStory && quest.model.currentStoryScriptPrefix;
  function visit(value) {
    const action = value.storyAction?.action ?? value.action;
    const option = typeof action === 'string' && departures[quest.id]?.[action];
    if (option && value.text === option[0]) value.text = option[1];
    for (const [key, child] of Object.entries(value)) {
      if (value === quest.model && key === 'storyUpgrades') continue;
      if (prefix && value === quest.scripts && !key.startsWith(prefix)) continue;
      if (typeof child === 'string' && Object.hasOwn(lines, child)) {
        matched?.add(child);
        value[key] = lines[child];
      } else if (child && typeof child === 'object') visit(child);
    }
  }
  visit(quest);
  return quest;
}
