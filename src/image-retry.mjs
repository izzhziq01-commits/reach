// A dropped connection must not leave a hole in the exhibit: a picture that fails to load is asked for again.
const waits=[300,1000,2500,5000,10000];

export function retryImages(target=document) {
  target.addEventListener('error',e=>{
    const img=e.target;
    if (img.tagName!=='IMG') return;
    const tries=Number(img.dataset.retry||0);
    if (tries>=waits.length) { delete img.dataset.waiting; return; }
    const url=new URL(img.currentSrc||img.src,document.baseURI);
    img.dataset.retry=tries+1;
    img.dataset.waiting='';
    setTimeout(()=>{
      if (!img.isConnected) return;
      url.searchParams.set('retry',tries+1); // a new address, because browsers may remember the failure
      img.removeAttribute('srcset');
      img.src=url.href;
    },waits[tries]);
  },true);
  target.addEventListener('load',e=>{
    const img=e.target;
    if (img.tagName!=='IMG' || !('waiting' in img.dataset)) return;
    delete img.dataset.waiting;
    img.closest('.gallery-frame')?.classList.remove('missing');
  },true);
}
