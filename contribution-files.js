'use strict';
// Only a public function URL belongs here. Credentials stay on the server.
const zooContributions=(()=>{
  const endpoint='https://afcxtxnwtdtzpfjdztvp.supabase.co/functions/v1/zoo-files';
  const email='sarah.li@uva.nl';
  const formats=new Set(['pdf','png','jpg','jpeg','gif','webp','txt','md','tex']);
  const extension=file=>file.name.split('.').pop().toLowerCase();
  const size=bytes=>bytes<1048576?Math.ceil(bytes/1024)+' KB':(bytes/1048576).toFixed(1)+' MB';
  const help='Sending by email? Attach files in your email app.';
  function check(file,items){
    if(!file.name.includes('.')||!formats.has(extension(file)))return 'Choose a PDF, PNG, JPEG, GIF, WebP, TXT, MD or TeX file.';
    if(!file.size)return 'This file is empty.';
    if(file.size>5*1048576)return 'Choose a file up to 5 MB.';
    if(items.some(i=>i.file.name===file.name&&i.file.size===file.size&&i.file.lastModified===file.lastModified))return 'Already attached.';
    if(items.length>=5||items.reduce((sum,i)=>sum+i.file.size,file.size)>10*1048576)return 'Up to 5 files and 10 MB in total.';
    return '';
  }
  function mailURL(title,body){
    const subject=('[Quantum Circuit Zoo] '+title).replace(/[\r\n]/g,' ');
    return 'mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body.replace(/\r?\n/g,'\r\n'));
  }
  async function upload(item){
    const abort=new AbortController();
    const timeout=setTimeout(()=>abort.abort(),60000);
    try{
      const response=await fetch(endpoint+'?ext='+extension(item.file),{
        method:'POST',body:item.file,headers:{'Content-Type':'application/octet-stream','X-Zoo-Upload':item.id},
        referrerPolicy:'no-referrer',credentials:'omit',redirect:'error',signal:abort.signal
      });
      if(!response.ok)throw Error(response.status===429?'Upload limit reached. Try later or use email.':
        response.status===415?'This file does not match its format.':'Could not upload this file. Retry or use email.');
      const result=await response.json();
      if(result.id!==item.id)throw Error('Could not verify the file link. Please retry.');
      item.url=endpoint+'?file='+item.id;
    }finally{clearTimeout(timeout)}
  }
  function attach(form,reset){
    const drop=$('#file-drop'), input=$('#local-files'), list=$('#attached-files'), notice=$('#file-notice');
    const git=$('#github-draft'), mail=$('#email-draft'), instructions=$('#file-help');
    const items=[], uploadButton=$('#upload-files');
    let busy=false;
    const pending=()=>items.some(item=>!item.url);
    function refresh(){
      list.replaceChildren();
      for(const item of items){
        const row=document.createElement('div'), label=document.createElement('span');
        row.className='attached-file';
        label.textContent=item.file.name+' · '+size(item.file.size);
        label.dir='auto';
        const remove=document.createElement('button');
        remove.type='button';
        remove.className='textbtn';
        remove.textContent='Remove';
        remove.disabled=busy;
        remove.setAttribute('aria-label','Remove '+item.file.name);
        remove.onclick=()=>{
          items.splice(items.indexOf(item),1);
          reset();
          notice.textContent=item.url?'Link removed from the draft. The uploaded file is still available.':'';
          refresh();
          drop.focus();
        };
        row.append(label);
        if(item.url){
          const link=document.createElement('a');
          link.href=item.url;
          link.textContent='File link';
          link.target='_blank';
          link.rel='noopener noreferrer';
          row.append(link);
        }
        row.append(remove);
        list.append(row);
      }
      input.disabled=drop.disabled=mail.disabled=uploadButton.disabled=busy;
      uploadButton.hidden=!endpoint||!pending();
      git.hidden=!uploadButton.hidden;
      git.disabled=busy||git.hidden;
      uploadButton.textContent=busy?'Please wait…':'Upload files for GitHub';
      git.textContent=!endpoint&&pending()?'Open GitHub without files':'Review on GitHub';
      const github=pending()?(endpoint?'Anyone with a Supabase link can download the file, even before you post. Email Sarah to remove it.':
        'For GitHub, attach the files in the issue editor.'):'Your GitHub draft will include the uploaded links.';
      instructions.textContent=items.length?
        help+' '+github:help;
    }
    function addFiles(files){
      if(busy)return;
      const errors=[];
      for(const file of files){
        const reason=check(file,items);
        if(reason)errors.push(file.name+' — '+reason);
        else items.push({file,id:crypto.randomUUID(),url:null});
      }
      reset();
      refresh();
      notice.textContent=errors.join(' ');
    }
    drop.onclick=()=>input.click();
    input.onchange=()=>{addFiles(input.files);input.value=''};
    drop.ondragover=event=>{event.preventDefault();drop.classList.add('over')};
    drop.ondragleave=()=>drop.classList.remove('over');
    drop.ondrop=event=>{
      event.preventDefault();
      drop.classList.remove('over');
      addFiles(event.dataTransfer.files);
    };
    form.addEventListener('drop',event=>{
      if(event.dataTransfer?.files.length&&!drop.contains(event.target)){
        event.preventDefault();
        addFiles(event.dataTransfer.files);
      }
    });
    async function prepare(){
      if(busy||!endpoint||!pending())return;
      busy=true;
      refresh();
      try{
        for(const item of items){
          if(item.url)continue;
          if(!form.isConnected)break;
          notice.textContent='Uploading '+item.file.name+'…';
          await upload(item);
        }
        notice.textContent='Links added. Review your draft on GitHub when you’re ready.';
      }catch(err){
        notice.textContent=err.name==='AbortError'?'Upload timed out. Retry or use email.':
          (err instanceof TypeError?'Upload unavailable. Retry or use email.':err.message);
      }finally{busy=false;refresh()}
    }
    // A deliberate click is required. Enter in a text field must never upload a file.
    uploadButton.onclick=()=>{if(form.reportValidity())prepare()};
    return {
      get count(){return items.length},
      get urls(){return items.map(item=>item.url).filter(Boolean)},
      get needsUpload(){return endpoint&&pending()},
      get busy(){return busy}
    };
  }
  return {attach,check,email,help,mailURL};
})();
