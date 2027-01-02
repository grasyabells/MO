const API_BASE="https://api.themoviedb.org/3";
const IMG="https://image.tmdb.org/t/p/w500";
const videoSources=JSON.parse(localStorage.getItem("mo-authorized-video-sources")||"{}");
const state={view:"home",genre:"all",results:[],watchlist:JSON.parse(localStorage.getItem("mo-watchlist")||"[]"),query:"",continueWatching:JSON.parse(localStorage.getItem("mo-continue-watching")||"[]")};
const $=s=>document.querySelector(s),grid=$("#poster-grid"),statusBox=$("#status"),title=$("#page-title");
const token=()=>localStorage.getItem("mo-tmdb-token")||"";
const esc=(s="")=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const year=x=>{const d=x.release_date||x.first_air_date||"";return d?d.slice(0,4):"Year unknown"};
const poster=x=>x.poster_path?IMG+x.poster_path:"";
function setStatus(m){statusBox.textContent=m;statusBox.classList.remove("hidden")}
async function api(path){const t=token();if(!t)throw Error("Add your TMDB API Read Access Token in Settings to load titles.");const r=await fetch(API_BASE+path,{headers:{Authorization:"Bearer "+t,Accept:"application/json"}});if(!r.ok)throw Error("TMDB request failed ("+r.status+"). Check your token.");return r.json()}
function card(x){const n=x.title||x.name||"Untitled",type=x.media_type||(x.first_air_date?"tv":"movie");return `<article class="poster-card" data-id="${x.id}" data-type="${type}"><img class="poster-image" src="${poster(x)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div class="poster-title">${esc(n)}</div><div class="poster-meta">${year(x)} · ★ ${Number(x.vote_average||0).toFixed(1)}</div></article>`}
function render(items){state.results=items||[];grid.innerHTML=state.results.length?state.results.map(card).join(""):'<div class="empty-state">No titles found. Try another search.</div>';statusBox.classList.add("hidden")}
async function loadHome(){$("#open-cinema-note").classList.add("hidden");title.textContent="Trending now";$("#result-note").textContent="MOVIES & SERIES";try{const d=await api("/trending/all/week?language=en-US");render((d.results||[]).filter(x=>x.media_type!=="person").slice(0,24))}catch(e){setStatus(e.message)}}
async function loadCategory(type){title.textContent=type==="movie"?"Popular movies":"Popular series";try{const d=await api("/"+type+"/popular");render((d.results||[]).map(x=>({...x,media_type:type})).slice(0,24))}catch(e){setStatus(e.message)}}
async function loadGenre(g){state.genre=g;$("#open-cinema-note").classList.toggle("hidden",g!=="open");if(g==="open")return loadOpenCinema();if(g==="all")return loadHome();if(g==="movie"||g==="tv")return loadCategory(g);title.textContent=g==="korean"?"Korean dramas & series":"Anime & animation";try{const path=g==="korean"?"/discover/tv?with_original_language=ko&sort_by=popularity.desc":"/discover/tv?with_genres=16&sort_by=popularity.desc";const d=await api(path);render((d.results||[]).map(x=>({...x,media_type:"tv"})).slice(0,24))}catch(e){setStatus(e.message)}}
async function search(q){state.query=q;title.textContent="Search results";if(!q.trim())return loadHome();try{const d=await api("/search/multi?query="+encodeURIComponent(q)+"&include_adult=false");render((d.results||[]).filter(x=>x.media_type!=="person").slice(0,30))}catch(e){setStatus(e.message)}}
function renderContinue(){
 const section=$("#continue-section"),box=$("#continue-grid");if(!section||!box)return;
 const items=state.continueWatching.filter(x=>x.duration>0&&x.currentTime>5&&x.currentTime<x.duration-5).sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,10);
 section.classList.toggle("hidden",!items.length);box.innerHTML="";
 items.forEach(item=>{const card=document.createElement("article");card.className="poster-card continue-card";card.dataset.key=item.key;
 const img=document.createElement("img");img.className="poster-image";img.loading="lazy";img.alt="";img.src=item.poster||"";img.onerror=()=>img.style.visibility="hidden";
 const name=document.createElement("div");name.className="poster-title";name.textContent=item.label;
 const meta=document.createElement("div");meta.className="poster-meta";meta.textContent="Resume · "+Math.max(1,Math.round((item.duration-item.currentTime)/60))+" min left";
 const track=document.createElement("div");track.className="progress-track";const bar=document.createElement("span");bar.style.width=Math.min(100,item.currentTime/item.duration*100)+"%";track.appendChild(bar);
 card.append(img,name,meta,track);box.appendChild(card);});
}
function saveContinue(){localStorage.setItem("mo-continue-watching",JSON.stringify(state.continueWatching));renderContinue();}

async function loadOpenCinema(){
 title.textContent="Open Cinema · Public-domain films";$("#result-note").textContent="FREE TO WATCH · PUBLIC DOMAIN";
 $("#open-cinema-note").classList.remove("hidden");
 setStatus("Loading public-domain films from the Internet Archive…");
 try{
  const q="collection:prelinger AND mediatype:movies AND licenseurl:*publicdomain*";
  const params=new URLSearchParams({q:q,"fl[]":"identifier","fl[]":"title","fl[]":"year","fl[]":"creator","fl[]":"licenseurl","sort[]":"downloads desc",rows:"24",output:"json"});
  const response=await fetch("https://archive.org/advancedsearch.php?"+params.toString());if(!response.ok)throw Error("Archive unavailable");
  const data=await response.json();const items=(data.response&&data.response.docs)||[];state.results=items;
  grid.innerHTML=items.length?items.map(x=>"<article class=\"poster-card archive-card\" data-archive=\""+esc(x.identifier)+"\"><img class=\"poster-image\" src=\"https://archive.org/services/img/"+encodeURIComponent(x.identifier)+"\" alt=\"\" loading=\"lazy\"><div class=\"poster-title\">"+esc(x.title||x.identifier)+"</div><div class=\"poster-meta\">"+esc(String(x.year||"Classic film"))+" · Public domain</div></article>").join(""):"<div class=\"empty-state\">No public-domain films found right now.</div>";
  statusBox.classList.add("hidden");
 }catch(e){setStatus("Open Cinema could not load right now. Please try again later.");}
}
async function openArchiveFilm(identifier){
 setStatus("Checking film licence and preparing playback…");
 try{
  const response=await fetch("https://archive.org/metadata/"+encodeURIComponent(identifier));if(!response.ok)throw Error("Metadata unavailable");
  const data=await response.json();const meta=data.metadata||{};const licence=String(meta.licenseurl||"").toLowerCase();
  if(!licence.includes("publicdomain")){setStatus("This item does not declare a public-domain licence, so Mo will not play it.");return;}
  const candidates=(data.files||[]).filter(f=>f.name&&/\.mp4$/i.test(f.name)&&!/(512kb|thumb|sample)/i.test(f.name));
  candidates.sort((a,b)=>Number(b.width||0)-Number(a.width||0));
  if(!candidates.length){setStatus("No compatible MP4 playback file is available for this film.");return;}
  const file=candidates[0];const key="archive:"+identifier;
  videoSources[key]="https://archive.org/download/"+encodeURIComponent(identifier)+"/"+file.name.split("/").map(encodeURIComponent).join("/");
  localStorage.setItem("mo-authorized-video-sources",JSON.stringify(videoSources));
  playVideo(key,meta.title||identifier,{poster_path:"https://archive.org/services/img/"+identifier});
 }catch(e){setStatus("Could not verify or load this archive item. Please try another film.");}
}

function showWatchlist(){title.textContent="My List";$("#result-note").textContent="SAVED TITLES";if(!state.watchlist.length){grid.innerHTML='<div class="empty-state">Your list is empty. Open a title and tap “Add to My List”.</div>';statusBox.classList.add("hidden");return}render(state.watchlist)}

function sourceKey(type,id){return type+":"+id}
function saveVideoSource(key){const url=prompt("Paste a direct HTTPS MP4 or WebM video URL that you own or are authorized to stream.");if(!url)return false;try{const u=new URL(url);if(u.protocol!=="https:"||!(/\.(mp4|webm)(\?|#|$)/i.test(u.pathname+u.search+u.hash)))throw Error();videoSources[key]=u.href;localStorage.setItem("mo-authorized-video-sources",JSON.stringify(videoSources));alert("Video source saved on this device.");return true}catch(e){alert("Use a valid HTTPS direct MP4 or WebM URL.");return false}}
function playVideo(key,label,item){if(!videoSources[key]&&!saveVideoSource(key))return;let dlg=$("#player-dialog");if(!dlg){dlg=document.createElement("dialog");dlg.id="player-dialog";dlg.className="player-dialog";dlg.innerHTML='<button class="dialog-close" id="player-close" aria-label="Close">×</button><h2 id="player-title"></h2><video id="mo-video" controls playsinline preload="metadata"></video><p class="muted small">Playback uses the authorized video source saved for this title.</p>';document.body.appendChild(dlg);$("#player-close").onclick=()=>{ $("#mo-video").pause();dlg.close() };dlg.addEventListener("click",e=>{if(e.target===dlg){ $("#mo-video").pause();dlg.close() }})}const video=$("#mo-video");$("#player-title").textContent=label;video.pause();video.src=videoSources[key];const prior=state.continueWatching.find(x=>x.key===key);video.onloadedmetadata=()=>{if(prior&&prior.duration>0&&prior.currentTime<video.duration-5)video.currentTime=prior.currentTime};let lastSaved=0;video.ontimeupdate=()=>{if(!item||!video.duration||!Number.isFinite(video.duration)||video.currentTime-lastSaved<5)return;lastSaved=video.currentTime;const record={key:key,label:label,poster:poster(item),currentTime:video.currentTime,duration:video.duration,updatedAt:Date.now()};const i=state.continueWatching.findIndex(x=>x.key===key);if(i>=0)state.continueWatching[i]=record;else state.continueWatching.unshift(record);saveContinue()};video.onended=()=>{state.continueWatching=state.continueWatching.filter(x=>x.key!==key);saveContinue()};dlg.showModal();video.play().catch(()=>{})}
function showTrailer(videos){const v=(videos||[]).find(v=>v.site==="YouTube"&&(v.type==="Trailer"||v.type==="Teaser")&&v.key);const box=$("#trailer-area");if(!box)return;if(v){box.innerHTML=`<h3>Watch trailer</h3><div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.key)}?rel=0" title="Official trailer" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="muted small">Trailer playback is provided by YouTube. Full movie and episode playback requires an authorized video source.</p>`}else{box.innerHTML='<p class="muted small">No official trailer is listed for this title yet.</p>'}}
async function loadEpisodes(showId,seasonNo){const box=$("#episode-list");box.innerHTML='<p class="muted small">Loading episodes…</p>';try{const d=await api("/tv/"+showId+"/season/"+seasonNo+"?language=en-US");box.innerHTML=(d.episodes||[]).map(ep=>`<article class="episode-row"><div class="episode-thumb">${ep.still_path?`<img src="https://image.tmdb.org/t/p/w300${ep.still_path}" alt="">`:""}</div><div><b>${ep.episode_number}. ${esc(ep.name||"Episode")}</b><p class="muted small">${ep.air_date||"Release date unavailable"} · ${ep.runtime?ep.runtime+" min":""}</p><p class="muted small">${esc(ep.overview||"No episode summary available.")}</p></div></article>`).join("")||'<p class="muted small">No episode information available.</p>'}catch(e){box.innerHTML='<p class="muted small">Episode information is temporarily unavailable.</p>'}}
async function openDetail(id,type){try{const [d,credits,videos]=await Promise.all([api("/"+type+"/"+id+"?language=en-US"),api("/"+type+"/"+id+"/credits"),api("/"+type+"/"+id+"/videos?language=en-US")]);const name=d.title||d.name,saved=state.watchlist.some(x=>x.id===id&&x.media_type===type),cast=(credits.cast||[]).slice(0,5).map(x=>x.name).join(", ");const seasons=type==="tv"?(d.seasons||[]).filter(s=>s.season_number>=0):[];$("#detail-content").innerHTML=`<div class="detail-layout"><img src="${poster({...d,media_type:type})}" alt=""><div><p class="detail-tag">${type.toUpperCase()} · ${year(d)}</p><h2>${esc(name)}</h2><p class="muted small">★ ${Number(d.vote_average||0).toFixed(1)} / 10 · ${esc(d.original_language||"")}</p><p class="muted">${esc(d.overview||"No synopsis available.")}</p><p class="muted small"><b>Cast:</b> ${esc(cast||"Not available")}</p><div class="detail-actions"><button class="primary-button" id="play-in-mo">▶ Play in Mo</button><button class="secondary-button" id="add-video-source">＋ Add video source</button><button class="secondary-button" id="save-title">${saved?"✓ In My List":"＋ Add to My List"}</button></div><p class="muted small">Mo has no ads or subscription. Full-length playback is available only when an authorized video source is connected to Mo.</p></div></div><section id="trailer-area" class="trailer-section"></section>${type==="tv"&&seasons.length?`<section class="episode-section"><h3>Episodes</h3><label for="season-select" class="muted small">Choose season</label><select id="season-select">${seasons.map(s=>`<option value="${s.season_number}">${esc(s.name||"Season "+s.season_number)} · ${s.episode_count||0} episodes</option>`).join("")}</select><div id="episode-list"></div></section>`:""}`;showTrailer(videos.results||[]);const videoKey=sourceKey(type,id);$("#play-in-mo").onclick=()=>playVideo(videoKey,name,{...d,media_type:type});$("#add-video-source").onclick=()=>{if(saveVideoSource(videoKey))$("#play-in-mo").textContent="▶ Play in Mo";};$("#save-title").onclick=()=>toggleSaved({...d,media_type:type});if(type==="tv"&&seasons.length){const sel=$("#season-select");sel.onchange=()=>loadEpisodes(id,Number(sel.value));loadEpisodes(id,Number(sel.value))}$("#detail-dialog").showModal()}catch(e){setStatus(e.message)}}
function toggleSaved(item){const i=state.watchlist.findIndex(x=>x.id===item.id&&x.media_type===item.media_type);if(i>=0)state.watchlist.splice(i,1);else state.watchlist.unshift(item);localStorage.setItem("mo-watchlist",JSON.stringify(state.watchlist));if($("#detail-dialog").open)$("#save-title").textContent=i>=0?"＋ Add to My List":"✓ In My List";if(state.view==="watchlist")showWatchlist()}
function setView(v){state.view=v;document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===v));$("#search-panel").classList.add("hidden");if(v==="watchlist")showWatchlist();else if(v==="movies")loadCategory("movie");else if(v==="tv")loadCategory("tv");else loadHome();window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));
grid.addEventListener("click",e=>{const c=e.target.closest(".poster-card");if(!c)return;if(c.dataset.archive)openArchiveFilm(c.dataset.archive);else openDetail(Number(c.dataset.id),c.dataset.type)});
$("#continue-grid").addEventListener("click",e=>{const c=e.target.closest(".continue-card");if(!c)return;const item=state.continueWatching.find(x=>x.key===c.dataset.key);if(item)playVideo(item.key,item.label,{poster_path:item.poster?item.poster.replace(IMG,""):null})});
$("#genre-chips").addEventListener("click",e=>{const b=e.target.closest("[data-genre]");if(!b)return;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x===b));loadGenre(b.dataset.genre)});
$("#search-toggle").onclick=()=>{$("#search-panel").classList.toggle("hidden");$("#search-input").focus()};
$("#search-input").addEventListener("keydown",e=>{if(e.key==="Enter")search(e.target.value)});
$("#search-clear").onclick=()=>{$("#search-input").value="";loadHome()};
$("#settings-toggle").onclick=()=>{$("#tmdb-key").value=token();$("#settings-dialog").showModal()};
$("#save-key").onclick=()=>{const v=$("#tmdb-key").value.trim();if(v)localStorage.setItem("mo-tmdb-token",v);else localStorage.removeItem("mo-tmdb-token");$("#settings-dialog").close();loadHome()};
$("#explore-button").onclick=()=>$("#main-content").scrollIntoView({behavior:"smooth"});
$("#hero-list-button").onclick=()=>setView("watchlist");
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
document.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close()}));
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
renderContinue();loadHome();