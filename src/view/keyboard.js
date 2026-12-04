import {buttons,closePicker,focusButton,isEditing,moveFocus,visible} from './focus.js';
import {DEFAULT_BINDINGS,NAVIGATION_KEYS,eventCode,keyAction} from './key-bindings.js';

// Idle dungeons use direct movement/inspection; windows use button navigation.
export function handleGameKey(event,{view,model,dispatch,bindings=DEFAULT_BINDINGS,modalOpen=false,activeElement=document.activeElement}){
  if(event.defaultPrevented||modalOpen||event.ctrlKey||event.metaKey||event.altKey||event.isComposing)return;
  if(view.playback?.active){
    const action=keyAction(event,bindings);
    const enter=event.key==='Enter'&&!event.shiftKey;
    if(enter||action==='confirm'||action==='cancel'){
      event.preventDefault();
      if(enter||!event.repeat)view.playback.skip();
    }else if(action||event.key==='Tab')event.preventDefault();
    return;
  }
  const scope=view.inputScope?.()??view.root;
  const cancel=()=>{event.preventDefault();view.tabNavigation=false;if(!closePicker(view.root))view.cancel?.();};
  if(eventCode(event)==='Escape'){cancel();return;}
  if(isEditing(activeElement))return;
  const exploring=view.explorationInput();
  const action=keyAction(event,bindings,{allowShift:exploring&&event.shiftKey});
  if(action==='cancel'){cancel();return;}
  if(event.key==='Tab'&&scope?.classList.contains('button-picker')){const nodes=buttons(scope),index=nodes.indexOf(activeElement);event.preventDefault();focusButton(nodes[(index+(event.shiftKey?-1:1)+nodes.length)%nodes.length]);return;}
  if(exploring){
    // Tab deliberately enters native button traversal, for extra commands/menus.
    if(event.key==='Tab')view.tabNavigation=true;
    const normal={up:'forward',down:'back',left:'left',right:'right',forward:'forward',backward:'back',turnLeft:'left',turnRight:'right'};
    const shifted={up:'forward',down:'back',left:'strafe_left',right:'strafe_right',forward:'forward',backward:'back',turnLeft:'strafe_left',turnRight:'strafe_right'};
    const direction=(event.shiftKey?shifted:normal)[action];
    if(direction){event.preventDefault();view.tabNavigation=false;dispatch({type:'move',direction});return;}
    if(action==='inspectManual'||action==='inspect'||action==='confirm'&&!view.tabNavigation){
      event.preventDefault();if(!event.repeat)dispatch({type:'player.command',id:action==='inspectManual'?'inspect':'interact'});return;
    }
  }
  if(scope&&NAVIGATION_KEYS[action]){moveFocus(scope,{key:NAVIGATION_KEYS[action],preventDefault:()=>event.preventDefault()});return;}
  if(action==='confirm'){
    event.preventDefault();if(event.repeat)return;
    view.tabNavigation=false;
    const selected=activeElement?.tagName==='BUTTON'&&view.root.contains(activeElement)&&visible(activeElement)&&(!scope.classList.contains('button-picker')||scope.contains(activeElement))?activeElement:buttons(scope)[0];
    selected?.click();return;
  }
  // Unassigned Enter/Space must not activate a focused native button anyway.
  if(['Enter','Space'].includes(eventCode(event)))event.preventDefault();
  if(view.handleKey?.(event)||view.blocksGameInput())return;
  if(!action&&!event.shiftKey&&view.tab!=='party'&&model.dialog?.type==='choice'&&/^[1-9]$/.test(event.key)){
    event.preventDefault();if(view.canChoose?.()===false)return;
    const option=model.dialog.options[Number(event.key)-1];if(option?.enabled)dispatch({type:'choose',id:option.id});return;
  }
}
