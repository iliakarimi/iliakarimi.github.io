// Runs in <head>: applies saved theme before first paint (default: light)
(()=>{const r=document.documentElement;r.classList.add('js');addEventListener('load',()=>{if(!window.mainReady)r.classList.remove('js')});
try{if(localStorage.getItem('theme')==='dark')r.dataset.theme='dark'}catch(e){}})();
