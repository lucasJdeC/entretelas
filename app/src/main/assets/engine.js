const DAY=86400000;
function shuffled(list){
    const copy=[...list];
    for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
    return copy;
}
function nextQuestion(items,stats,now){
    const due=items.filter(q=>stats[q.concept] && stats[q.concept].due<=now);
    const fresh=items.filter(q=>!stats[q.concept]);
    const pool=due.length?due:fresh.length?fresh:items;
    const choice=shuffled(pool)[0], last=stats[choice.concept];
    const q=last ? items.find(x=>x.concept===choice.concept && x.dir!==last.dir)||choice : choice;
    const options=shuffled(q.options);
    if(q.dir===6 && [q.lead,...options].join(' ')===q.answer)options.push(options.shift());
    return {id:q.id, options, attempts:0, hint:false, result:null};
}
function record(q,session,correct,old,now){
    const independent=correct && !session.hint && session.attempts===0;
    const previous=old||{box:0,due:0,first:now};
    const eligible=!old||previous.due<=now;
    const box=!correct||session.attempts>0?0:independent && eligible?Math.min(4,previous.box+1):previous.box;
    const due=eligible || box<previous.box ? now+[600000,DAY,3*DAY,7*DAY,21*DAY][box]:previous.due;
    return {box,due,first:previous.first,dir:q.dir,independent,retained:!!(previous.retained || (independent && eligible && now-previous.first>=DAY))};
}
