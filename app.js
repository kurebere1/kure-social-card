const defaults = {
  name:"Kure Bere", bio:"Creative Technologist · Design, Technology & AI", location:"", website:"",
  avatar:"", background:"#110703", accent:"#FF7A14", layout:"centered", buttonStyle:"filled",
  showLocation:false, showWebsite:false,
  links:[
    ["Instagram",""],["Facebook",""],["LinkedIn",""],["TikTok",""],["YouTube",""],
    ["X",""],["WhatsApp",""],["Telegram",""],["Behance",""],["Dribbble",""],["Threads",""]
  ].map((x,i)=>({id:i+1,platform:x[0],url:"",enabled:true}))
};
let state = load();
let activePanel = "profile";
const $ = id => document.getElementById(id);
function load(){try{return {...structuredClone(defaults),...JSON.parse(localStorage.getItem("kureSocialCard")||"{}")}}catch(e){return structuredClone(defaults)}}
function save(){localStorage.setItem("kureSocialCard",JSON.stringify(state));$("saveStatus").innerHTML="<i></i> Saved locally";renderPreview()}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function safeUrl(url){try{const u=new URL(url);return ["http:","https:"].includes(u.protocol)?u.href:""}catch(e){return ""}}
function initials(name){return (name||"K").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()}
function iconClass(name){
  const brands={
    Instagram:"fa-brands fa-instagram",Facebook:"fa-brands fa-facebook-f",
    LinkedIn:"fa-brands fa-linkedin-in",TikTok:"fa-brands fa-tiktok",
    YouTube:"fa-brands fa-youtube",X:"fa-brands fa-x-twitter",
    WhatsApp:"fa-brands fa-whatsapp",Telegram:"fa-brands fa-telegram",
    Behance:"fa-brands fa-behance",Dribbble:"fa-brands fa-dribbble",
    Threads:"fa-brands fa-threads"
  };
  return brands[name]||(name==="Website"?"fa-solid fa-arrow-up-right-from-square":"fa-solid fa-link");
}
function makeIcon(name){
  const i=document.createElement("i");
  i.className=iconClass(name);
  i.setAttribute("aria-hidden","true");
  return i;
}
function renderPreview(){
  $("publicName").textContent=state.name||"Your name";$("publicBio").textContent=state.bio||"";
  const meta=[];if(state.showLocation&&state.location)meta.push(state.location);if(state.showWebsite&&state.website)meta.push("Website ↗");
  $("publicMeta").textContent=meta.join(" · ");$("publicMeta").style.display=meta.length?"block":"none";
  $("publicAvatar").textContent=state.avatar?"":initials(state.name);$("publicAvatar").style.backgroundImage=state.avatar?`url("${state.avatar}")`:"";
  $("avatarPreview").textContent=state.avatar?"":initials(state.name);$("avatarPreview").style.backgroundImage=state.avatar?`url("${state.avatar}")`:"";
  const card=$("publicCard");card.style.setProperty("--card-bg",state.background);card.style.setProperty("--card-accent",state.accent);
  card.classList.toggle("layout-compact",state.layout==="compact");card.classList.remove("style-outline","style-accent");if(state.buttonStyle==="outline")card.classList.add("style-outline");if(state.buttonStyle==="accent")card.classList.add("style-accent");
  $("publicLinks").innerHTML="";
  state.links.filter(x=>x.enabled&&x.url.trim()).forEach(link=>{
    const a=document.createElement("a");a.className="public-link";a.href=safeUrl(link.url)||"#";a.target="_blank";a.rel="noopener noreferrer";
    const sym=document.createElement("span");sym.className="link-symbol";sym.append(makeIcon(link.platform));
    const label=document.createElement("span");label.textContent=link.platform;
    const arrow=document.createElement("span");arrow.className="arrow";arrow.textContent="↗";
    a.append(sym,label,arrow);$("publicLinks").append(a);
  });
}
function syncInputs(){
  $("nameInput").value=state.name;$("bioInput").value=state.bio;$("locationInput").value=state.location;$("websiteInput").value=state.website;
  $("backgroundInput").value=state.background;$("accentInput").value=state.accent;$("backgroundValue").textContent=state.background.toUpperCase();$("accentValue").textContent=state.accent.toUpperCase();
  $("layoutInput").value=state.layout;$("buttonStyleInput").value=state.buttonStyle;$("showLocationInput").checked=state.showLocation;$("showWebsiteInput").checked=state.showWebsite;
  renderLinks();renderPreview();
}
function renderLinks(){
  const root=$("linksEditor");root.innerHTML="";
  state.links.forEach((link,index)=>{
    const row=document.createElement("div");row.className="link-row";
    const mark=document.createElement("div");mark.className="platform-mark";mark.append(makeIcon(link.platform));
    const fields=document.createElement("div");fields.className="link-fields";
    const title=document.createElement("b");title.textContent=link.platform;
    const input=document.createElement("input");input.type="url";input.placeholder="https://...";input.value=link.url;input.setAttribute("aria-label",link.platform+" URL");
    input.addEventListener("input",()=>{state.links[index].url=input.value;save()});
    fields.append(title,input);
    const controls=document.createElement("div");controls.className="link-controls";
    const toggle=document.createElement("label");toggle.className="switch";const check=document.createElement("input");check.type="checkbox";check.checked=link.enabled;check.setAttribute("aria-label","Show "+link.platform);check.addEventListener("change",()=>{state.links[index].enabled=check.checked;save()});const slider=document.createElement("span");toggle.append(check,slider);
    const up=document.createElement("button");up.className="icon-button";up.textContent="↑";up.title="Move up";up.disabled=index===0;up.onclick=()=>move(index,-1);
    const down=document.createElement("button");down.className="icon-button";down.textContent="↓";down.title="Move down";down.disabled=index===state.links.length-1;down.onclick=()=>move(index,1);
    const del=document.createElement("button");del.className="icon-button";del.textContent="×";del.title="Delete";del.onclick=()=>{state.links.splice(index,1);save();renderLinks()};
    controls.append(toggle,up,down,del);row.append(mark,fields,controls);root.append(row);
  });
}
function move(i,d){const j=i+d;if(j<0||j>=state.links.length)return;[state.links[i],state.links[j]]=[state.links[j],state.links[i]];save();renderLinks()}
function setPanel(panel){
  activePanel=panel;document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.panel===panel));
  document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.id==="panel-"+panel));
  const titles={profile:["Profile","Manage the information people see on your card."],links:["Social links","Manage your social profiles and custom links."],appearance:["Appearance","Customize the look and feel of your public card."]};
  $("panelTitle").textContent=titles[panel][0];$("panelDescription").textContent=titles[panel][1];
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>setPanel(b.dataset.panel)));
["nameInput","bioInput","locationInput","websiteInput"].forEach(id=>$(id).addEventListener("input",e=>{const key={nameInput:"name",bioInput:"bio",locationInput:"location",websiteInput:"website"}[id];state[key]=e.target.value;save()}));
["backgroundInput","accentInput"].forEach(id=>$(id).addEventListener("input",e=>{const key=id==="backgroundInput"?"background":"accent";state[key]=e.target.value;$(key+"Value").textContent=e.target.value.toUpperCase();save()}));
$("layoutInput").addEventListener("change",e=>{state.layout=e.target.value;save()});$("buttonStyleInput").addEventListener("change",e=>{state.buttonStyle=e.target.value;save()});
$("showLocationInput").addEventListener("change",e=>{state.showLocation=e.target.checked;save()});$("showWebsiteInput").addEventListener("change",e=>{state.showWebsite=e.target.checked;save()});
$("avatarInput").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;if(file.size>1200000){toast("Please choose an image under 1.2 MB.");return}const reader=new FileReader();reader.onload=()=>{state.avatar=reader.result;save()};reader.readAsDataURL(file)});
$("addLinkBtn").addEventListener("click",()=>{const platform=$("newPlatform").value;state.links.push({id:Date.now(),platform,url:"",enabled:true});save();renderLinks();toast(platform+" added")});
$("copyBtn").addEventListener("click",async()=>{const url=location.href.split("?")[0]+"?card=public";try{await navigator.clipboard.writeText(url);toast("Preview link copied. Publish the site to share it publicly.")}catch(e){toast("Copy is unavailable in this browser.")}});
$("viewPublicBtn").addEventListener("click",()=>{const url=location.href.split("?")[0]+"?card=public";window.open(url,"_blank")});
$("qrBtn").addEventListener("click",()=>$("qrDialog").showModal());$("closeQrBtn").addEventListener("click",()=>$("qrDialog").close());
$("resetBtn").addEventListener("click",()=>{if(confirm("Reset all local edits and restore the demo profile?")){state=structuredClone(defaults);save();syncInputs();toast("Demo profile restored")}});
function publicMode(){if(new URLSearchParams(location.search).get("card")!=="public")return;document.querySelector(".sidebar").style.display="none";document.querySelector(".editor").style.display="none";document.querySelector(".preview-column").style.cssText="display:block;border:0;max-width:520px;margin:30px auto;background:transparent";document.querySelector(".preview-heading").style.display="none";document.querySelector(".device-frame").style.cssText="max-width:420px;border:0;padding:0;background:transparent;box-shadow:none";document.querySelector(".public-card").style.minHeight="80vh";document.querySelector(".preview-actions").style.display="none";document.querySelector(".preview-caption").style.display="none";document.querySelector(".topbar").style.display="none";document.querySelector(".footer").style.display="none";document.body.style.background=state.background}
syncInputs();publicMode();