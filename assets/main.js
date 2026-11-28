(function(){
  var exts=['jpg','jpeg','png','webp','JPG','JPEG','PNG','WEBP'];
  document.querySelectorAll('img[data-img]').forEach(function(img){
    var base=img.dataset.img,i=0;
    img.onerror=function(){ if(++i<exts.length){img.src=base+'.'+exts[i];}else{img.onerror=null;img.hidden=true;} };
    img.src=base+'.'+exts[0];
  });
  document.querySelectorAll('img[data-skill-icon],.skill-image-slot img').forEach(function(img){
    img.addEventListener('error',function(){img.hidden=true;var f=img.parentNode.querySelector('.skill-fallback');if(f)f.hidden=false;});
  });
  var burger=document.getElementById('burger'),drawer=document.getElementById('drawer');
  function toggle(o){drawer.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);}
  burger.addEventListener('click',function(){toggle(!drawer.classList.contains('open'));});
  drawer.addEventListener('click',function(e){if(e.target.tagName==='A')toggle(false);});
  var v=document.getElementById('viewer'),vi=document.getElementById('vimg');
  document.querySelectorAll('.frame').forEach(function(f){f.addEventListener('click',function(){
    var im=f.querySelector('img');if(!im||im.hidden)return;vi.src=im.src;vi.alt=im.alt;v.showModal();});});
  document.getElementById('vclose').onclick=function(){v.close();};
  v.addEventListener('click',function(e){if(e.target===v)v.close();});
  var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
})();
