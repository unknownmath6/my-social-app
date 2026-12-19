const b="https://www.gstatic."+"com/firebasejs/10.12.2/";
const {initializeApp}=await import(b+"firebase-app.js");
const {getFirestore,collection,addDoc,onSnapshot,query,orderBy,where,doc,updateDoc,deleteDoc,arrayUnion,increment}=await import(b+"firebase-firestore.js");

const db=getFirestore(initializeApp({
  apiKey:"AIzaSyArKzPkHlDeSWx5-xFAPNV6crZUDtjIY34",
  authDomain:"vibegram-ff2c4"+".firebaseapp.com",
  projectId:"vibegram-ff2c4",
  storageBucket:"vibegram-ff2c4"+".firebasestorage.app",
  messagingSenderId:"260560761831",
  appId:"1:260560761831:web:d0096ed344f24c50910342"
}));

const postsCol=collection(db,"posts"),storiesCol=collection(db,"stories");
let u=localStorage.getItem('vibegram_user')||'guest',liked=JSON.parse(localStorage.getItem('vibegram_liked')||'[]'),all=[],stories=[],term='',img='',activeStory=null;

const feed=document.getElementById('feedContainer'),sBar=document.getElementById('storiesBar'),sInFile=document.getElementById('storyInput'),sMod=document.getElementById('storyModal'),modal=document.getElementById('postModal'),imgIn=document.getElementById('imageInput'),prev=document.getElementById('imagePreview'),ph=document.getElementById('uploadPlaceholder'),cap=document.getElementById('captionInput'),pub=document.getElementById('publishBtn'),uBtn=document.getElementById('userBtn'),sIn=document.getElementById('searchInput');
const esc=s=>String(s).replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
const upU=()=>{uBtn.textContent='@'+u+' ✎'};

uBtn.onclick=()=>{const n=prompt('नया यूजरनेम लिखें:',u);if(n&&n.trim()){u=n.trim().replace(/\s+/g,'_').toLowerCase();localStorage.setItem('vibegram_user',u);upU();render();renderStories()}};
const fmt=ts=>ts?new Date(ts).toLocaleDateString('en-IN',{day:'numeric',month:'short'})+', '+new Date(ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'';

function compress(file,maxW,q,cb){
  const r=new FileReader();r.readAsDataURL(file);
  r.onload=ev=>{const i=new Image();i.src=ev.target.result;i.onload=()=>{const c=document.createElement('canvas'),sc=i.width>maxW?maxW/i.width:1;c.width=i.width*sc;c.height=i.height*sc;c.getContext('2d').drawImage(i,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',q))}};
}

function renderStories(){
  sBar.innerHTML=`<div class="story-item" onclick="document.getElementById('storyInput').click()"><div class="story-ring add"><div class="story-inner">+</div></div><span class="story-name">Your Story</span></div>`+stories.map((s,idx)=>`<div class="story-item" onclick="openStory(${idx})"><div class="story-ring"><div class="story-inner"><img src="${s.image}"/></div></div><span class="story-name">@${esc(s.username)}</span></div>`).join('');
}

window.openStory=idx=>{const s=stories[idx];if(!s)return;activeStory=s;document.getElementById('svUser').textContent='@'+s.username;document.getElementById('svTime').textContent=fmt(s.createdAt);document.getElementById('svImg').src=s.image;document.getElementById('svDelBtn').classList.toggle('hidden',s.username!==u);sMod.classList.remove('hidden')};
document.getElementById('svCloseBtn').onclick=()=>{sMod.classList.add('hidden');activeStory=null};
document.getElementById('svDelBtn').onclick=async()=>{if(activeStory&&confirm('स्टोरी डिलीट करें?')){await deleteDoc(doc(db,"stories",activeStory.id));sMod.classList.add('hidden')}};

sInFile.onchange=e=>{const f=e.target.files.item(0);if(!f)return;compress(f,550,.6,async data=>{try{await addDoc(storiesCol,{username:u,image:data,createdAt:Date.now()});sInFile.value=''}catch(err){alert('Story Error: '+err.message)}})};
onSnapshot(query(storiesCol,where("createdAt",">",Date.now()-86400000),orderBy("createdAt","desc")),s=>{stories=s.docs.map(d=>({id:d.id,...d.data()}));renderStories()});

function render(){
  const list=all.filter(p=>(p.username||'').toLowerCase().includes(term)||(p.caption||'').toLowerCase().includes(term));
  feed.innerHTML=list.length?list.map(p=>`<article class="card"><div class="card-head"><div style="display:flex;align-items:center"><span class="avatar">${esc((p.username||'g').charAt(0).toUpperCase())}</span><div><strong>@${esc(p.username||'guest')}</strong><span style="display:block;font-size:11px;color:#6b7280">${fmt(p.createdAt)}</span></div></div>${p.username===u?`<button type="button" onclick="delPost('${p.id}')" class="btn-del">Delete</button>`:''}</div><img src="${p.image}" class="post-img"/><div class="card-body"><div><button type="button" onclick="likePost('${p.id}')" class="btn-like ${liked.includes(p.id)?'liked':''}">${liked.includes(p.id)?'❤️':'🤍'} ${p.likes||0} Likes</button><span style="font-size:13px;color:#9ca3af">💬 ${(p.comments||new Array()).length}</span></div>${p.caption?`<p style="font-size:14px;color:#d1d5db"><strong style="color:#fff">@${esc(p.username)}</strong> ${esc(p.caption)}</p>`:''}<div class="cmt-box">${(p.comments||new Array()).map(c=>`<div class="cmt-item"><strong style="color:#fff">@${esc(c.user)}</strong> ${esc(c.text)}</div>`).join('')}<form class="cmt-form" onsubmit="addCmt(event,'${p.id}')"><input class="cmt-input" placeholder="कमेंट लिखें..." required maxlength="150"/><button type="submit" class="cmt-btn">Post</button></form></div></div></article>`).join(''):`<p style="text-align:center;color:#9ca3af;margin-top:40px">${term?'कोई पोस्ट नहीं मिली।':'अभी कोई पोस्ट नहीं है। 🚀'}</p>`;
}

sIn.oninput=e=>{term=e.target.value.trim().toLowerCase();render()};
onSnapshot(query(postsCol,orderBy("createdAt","desc")),s=>{all=s.docs.map(d=>({id:d.id,...d.data()}));render()},e=>{feed.innerHTML=`<p style="text-align:center;color:#f87171;margin-top:40px">Error: ${e.message}</p>`});

window.likePost=async id=>{const ok=liked.includes(id);liked=ok?liked.filter(x=>x!==id):[...liked,id];localStorage.setItem('vibegram_liked',JSON.stringify(liked));await updateDoc(doc(db,"posts",id),{likes:increment(ok?-1:1)})};
window.delPost=async id=>{if(confirm('पोस्ट डिलीट करें?'))await deleteDoc(doc(db,"posts",id))};
window.addCmt=async(e,id)=>{e.preventDefault();const inp=e.target.querySelector('input'),t=inp.value.trim();if(!t)return;inp.value='';await updateDoc(doc(db,"posts",id),{comments:arrayUnion({user:u,text:t})})};

const rst=()=>{img='';imgIn.value='';cap.value='';prev.src='';prev.classList.add('hidden');ph.classList.remove('hidden');pub.disabled=true;pub.textContent='Publish Globally';modal.classList.add('hidden')};
document.getElementById('openModalBtn').onclick=()=>modal.classList.remove('hidden');
document.getElementById('closeModalBtn').onclick=rst;

imgIn.onchange=e=>{const f=e.target.files.item(0);if(!f)return;pub.disabled=true;pub.textContent='Compressing...';compress(f,650,.65,data=>{img=data;prev.src=img;prev.classList.remove('hidden');ph.classList.add('hidden');pub.disabled=false;pub.textContent='Publish Globally'})};
document.getElementById('postForm').onsubmit=async e=>{e.preventDefault();if(!img)return;pub.disabled=true;pub.textContent='Publishing...';try{await addDoc(postsCol,{username:u,caption:cap.value.trim(),image:img,likes:0,comments:new Array(),createdAt:Date.now()});rst()}catch(err){alert('Error: '+err.message);pub.disabled=false;pub.textContent='Publish Globally'}};

upU();renderStories();
