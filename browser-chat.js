// Browser-only inference; downloaded weights are cached by Transformers.js.
window.browserChat = async function (url, init) {
  const payload = JSON.parse(init.body);
  const badge = document.getElementById('modelbadge');
  const worker = window.shadowWorker ??= new Worker('/browser-worker.js', {type:'module'});
  let sources=[], note='';
  if(payload.research){
    try {const response=await fetch('/api/research',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:payload.messages.at(-1).content})}); if(!response.ok)throw Error('Research unavailable'); sources=(await response.json()).sources;}
    catch {note='Research lookup failed. Independent sources were not retrieved.';}
  }
  const encoder=new TextEncoder();
  const stream=new ReadableStream({start(controller){
    const emit=data=>controller.enqueue(encoder.encode('data: '+JSON.stringify(data)+'\n\n'));
    emit({sources,note});
    let finished=false;
    function finish(message){if(finished)return;finished=true;if(message)emit({choices:[{delta:{content:'\n\n'+message}}]});worker.removeEventListener('message',onMessage);worker.removeEventListener('error',onError);badge.textContent='Free browser AI';controller.close();}
    function onMessage(e){const data=e.data;if(data.type==='status'){badge.textContent=data.text;return;}if(data.type==='token'){emit({choices:[{delta:{content:data.text}}]});return;}if(data.type==='error')return finish(data.text);if(data.type==='done')finish();}
    function onError(){worker.terminate();window.shadowWorker=null;finish('The model could not load. Reload the page and try again in Chrome or Edge.');}
    worker.addEventListener('message',onMessage);worker.addEventListener('error',onError);
    badge.textContent='Loading free AI…';worker.postMessage({messages:payload.messages,style:payload.style,document:payload.document,sources,note});
  }});
  return new Response(stream,{headers:{'Content-Type':'text/event-stream'}});
};
