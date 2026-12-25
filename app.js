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
function load(){return structuredClone(defaults)}
let hasUnsavedChanges=false;
let cloudSaving=false;
function updateSaveButton(){
  const button=$("saveChangesBtn");
  if(!button)return;
  button.disabled=!cloudUser||!hasUnsavedChanges||cloudSaving;
  button.textContent=cloudSaving?"Saving…":hasUnsavedChanges?"Save changes":"Changes saved";
  button.classList.toggle("is-pending",hasUnsavedChanges&&!cloudSaving);
}
function save(){
  renderPreview();
  if(cloudLoading)return;
  hasUnsavedChanges=true;
  updateSaveButton();
  if(!cloudUser)setCloudStatus("Sign in to save your changes","local");
  else setCloudStatus("Unsaved changes","pending");
}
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
$("avatarInput").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;if(file.size>1200000){toast("Please choose an image under 1.2 MB.");return}if(!file.type.startsWith("image/")){toast("Please choose a valid image file.");return}const reader=new FileReader();reader.onload=()=>{state.avatar=reader.result;save();toast(cloudUser?"Image selected; uploading to cloud…":"Sign in before uploading your profile image.")};reader.readAsDataURL(file)});
$("addLinkBtn").addEventListener("click",()=>{const platform=$("newPlatform").value;state.links.push({id:Date.now(),platform,url:"",enabled:true});save();renderLinks();toast(platform+" added")});
$("copyBtn").addEventListener("click",async()=>{const url=location.href.split("?")[0]+"?card=public";try{await navigator.clipboard.writeText(url);toast("Preview link copied. Publish the site to share it publicly.")}catch(e){toast("Copy is unavailable in this browser.")}});
$("viewPublicBtn").addEventListener("click",()=>{const url=location.href.split("?")[0]+"?card=public";window.open(url,"_blank")});
$("qrBtn").addEventListener("click",()=>$("qrDialog").showModal());$("closeQrBtn").addEventListener("click",()=>$("qrDialog").close());
$("saveChangesBtn").addEventListener("click",async()=>{if(!cloudUser){openCloudLogin();return}if(!hasUnsavedChanges||cloudSaving)return;await saveOwnerCloudData()});
$("resetBtn").addEventListener("click",()=>{if(confirm("Reset your profile fields to defaults and save the changes to your cloud profile?")){state=structuredClone(defaults);save();syncInputs();toast("Profile reset")}});
function publicMode(){if(new URLSearchParams(location.search).get("card")!=="public")return;document.querySelector(".sidebar").style.display="none";document.querySelector(".editor").style.display="none";document.querySelector(".preview-column").style.cssText="display:block;border:0;max-width:520px;margin:30px auto;background:transparent";document.querySelector(".preview-heading").style.display="none";document.querySelector(".device-frame").style.cssText="max-width:420px;border:0;padding:0;background:transparent;box-shadow:none";document.querySelector(".public-card").style.minHeight="80vh";document.querySelector(".preview-actions").style.display="none";document.querySelector(".preview-caption").style.display="none";document.querySelector(".topbar").style.display="none";document.querySelector(".footer").style.display="none";document.body.style.background=state.background}
syncInputs();publicMode();

/* Supabase cloud integration */
const SUPABASE_URL = "https://ibnyghzbqsqutjcvdtmh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_uiAXReEVDasZ4FMQ5NvprA_DGR5duMI";
const supabaseClient = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
let cloudUser = null;
let cloudIsPublished = false;
let cloudLoading = false;

function setCloudStatus(message, mode=""){
  const el = $("saveStatus");
  if (!el) return;
  el.innerHTML = '<i></i> ' + message;
  el.dataset.mode = mode;
}
function addCloudAuthUI(){
  const actions = document.querySelector(".top-actions");
  if (!actions || $("cloudAuthBtn")) return;
  const button = document.createElement("button");
  button.id = "cloudAuthBtn";
  button.className = "button button-outline";
  button.type = "button";
  button.textContent = "Sign in";
  button.addEventListener("click", () => cloudUser ? cloudSignOut() : openCloudLogin());
  actions.insertBefore(button, actions.firstChild);
  const publishButton=document.createElement("button");
  publishButton.id="publishCardBtn";
  publishButton.className="button button-primary";
  publishButton.type="button";
  publishButton.textContent="Publish card";
  publishButton.hidden=true;
  publishButton.addEventListener("click",async()=>{
    if(!cloudUser){openCloudLogin();return;}
    const next=!cloudIsPublished;
    if(next&&!confirm("Publish this profile so anyone with its public link can view it?"))return;
    const previous=cloudIsPublished;
    cloudIsPublished=next;
    const saved=await saveOwnerCloudData();
    if(!saved){
      cloudIsPublished=previous;
      updateCloudAuthUI();
      return;
    }
    updateCloudAuthUI();
    toast(cloudIsPublished?"Card published":"Card unpublished");
  });
  actions.insertBefore(publishButton,button);

  const dialog = document.createElement("dialog");
  dialog.id = "cloudLoginDialog";
  dialog.className = "qr-dialog";
  dialog.innerHTML = '<button class="dialog-close" id="cloudLoginClose" aria-label="Close">×</button><h2>Owner sign in</h2><p>Sign in to save your profile and social links to the cloud.</p><form id="cloudLoginForm"><label class="field"><span>Email address</span><input id="cloudEmail" type="email" required autocomplete="email" placeholder="you@example.com"></label><button class="button button-primary" type="submit">Send sign-in link</button></form><p id="cloudLoginMessage" aria-live="polite"></p>';
  document.body.append(dialog);
  $("cloudLoginClose").addEventListener("click",()=>dialog.close());
  $("cloudLoginForm").addEventListener("submit",cloudSignIn);
}
function openCloudLogin(){
  $("cloudLoginMessage").textContent="";
  $("cloudLoginDialog").showModal();
}
async function cloudSignIn(event){
  event.preventDefault();
  if(!supabaseClient){$("cloudLoginMessage").textContent="Supabase could not initialize. Check the project URL and CDN connection.";return;}
  const email=$("cloudEmail").value.trim();
  const submit=$("cloudLoginForm").querySelector("button");
  submit.disabled=true;submit.textContent="Sending…";
  const {error}=await supabaseClient.auth.signInWithOtp({
    email,
    options:{emailRedirectTo:location.origin+location.pathname}
  });
  submit.disabled=false;submit.textContent="Send sign-in link";
  $("cloudLoginMessage").textContent=error?error.message:"Sign-in link sent. Open the email on this device to finish signing in.";
}
async function cloudSignOut(){
  if(!supabaseClient)return;
  const {error}=await supabaseClient.auth.signOut();
  if(error){toast("Could not sign out: "+error.message);return;}
  cloudUser=null;
  $("cloudAuthBtn").textContent="Sign in";
  state=structuredClone(defaults);
  cloudIsPublished=false;
  syncInputs();
  setCloudStatus("Signed out — sign in to load your profile");
  toast("Signed out");
}
function updateCloudAuthUI(){
  const button=$("cloudAuthBtn");
  if(button)button.textContent=cloudUser?"Sign out":"Sign in";
  const publishButton=$("publishCardBtn");
  if(publishButton){publishButton.hidden=!cloudUser;publishButton.textContent=cloudIsPublished?"Unpublish card":"Publish card";publishButton.className=cloudIsPublished?"button button-outline":"button button-primary";}
  setCloudStatus(cloudUser?(hasUnsavedChanges?"Unsaved changes":"Cloud connected"):"Sign in to save your changes",cloudUser?"connected":"local");
  updateSaveButton();
}
function mapProfileToState(profile, links, appearance){
  if(profile){
    cloudIsPublished=profile.is_published===true;
    state.name=profile.display_name??state.name;
    state.bio=profile.bio??state.bio;
    state.location=profile.location??"";
    state.website=profile.website??"";
    if(profile.avatar_url && /^https?:\/\//i.test(profile.avatar_url))state.avatar=profile.avatar_url;
  }
  if(Array.isArray(links)){
    state.links=links.map((item,index)=>({
      id:item.id||index+1,
      platform:item.platform||"Other",
      url:item.url||"",
      enabled:item.enabled!==false
    }));
  }
  if(appearance){
    state.background=appearance.background_color||state.background;
    state.accent=appearance.accent_color||state.accent;
    state.layout=appearance.layout||state.layout;
    state.buttonStyle=appearance.button_style||state.buttonStyle;
    state.showLocation=appearance.show_location??state.showLocation;
    state.showWebsite=appearance.show_website??state.showWebsite;
  }
}
async function loadOwnerCloudData(){
  if(!supabaseClient||!cloudUser)return;
  cloudLoading=true;
  setCloudStatus("Loading cloud profile…");
  const id=cloudUser.id;
  const [profileRes,linksRes,appearanceRes]=await Promise.all([
    supabaseClient.from("profiles").select("*").eq("id",id).maybeSingle(),
    supabaseClient.from("social_links").select("*").eq("profile_id",id).order("sort_order",{ascending:true}),
    supabaseClient.from("appearance_settings").select("*").eq("profile_id",id).maybeSingle()
  ]);
  cloudLoading=false;
  const firstError=profileRes.error||linksRes.error||appearanceRes.error;
  if(firstError){
    setCloudStatus("Cloud setup needs attention");
    toast("Database read failed: "+firstError.message);
    return;
  }
  mapProfileToState(profileRes.data,linksRes.data,appearanceRes.data);
  syncInputs();
  hasUnsavedChanges=false;
  updateSaveButton();
  setCloudStatus("Cloud connected","connected");
}
async function uploadAvatarIfNeeded(userId){
  if(!state.avatar||!state.avatar.startsWith("data:image/"))return state.avatar||null;
  const response=await fetch(state.avatar);
  const blob=await response.blob();
  const extension=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif" })[blob.type]||"jpg";
  const path=userId+"/avatar-"+Date.now()+"."+extension;
  const {error}=await supabaseClient.storage.from("avatars").upload(path,blob,{contentType:blob.type,upsert:true});
  if(error)throw new Error("Avatar upload failed: "+error.message+" (check the public 'avatars' storage bucket and its policies).");
  const {data}=supabaseClient.storage.from("avatars").getPublicUrl(path);
  state.avatar=data.publicUrl;
  return data.publicUrl;
}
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
function load(){return structuredClone(defaults)}
let hasUnsavedChanges=false;
let cloudSaving=false;
function updateSaveButton(){
  const button=$("saveChangesBtn");
  if(!button)return;
  button.disabled=!cloudUser||!hasUnsavedChanges||cloudSaving;
  button.textContent=cloudSaving?"Saving…":hasUnsavedChanges?"Save changes":"Changes saved";
  button.classList.toggle("is-pending",hasUnsavedChanges&&!cloudSaving);
}
function save(){
  renderPreview();
  if(cloudLoading)return;
  hasUnsavedChanges=true;
  updateSaveButton();
  if(!cloudUser)setCloudStatus("Sign in to save your changes","local");
  else setCloudStatus("Unsaved changes","pending");
}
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
$("avatarInput").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;if(file.size>1200000){toast("Please choose an image under 1.2 MB.");return}if(!file.type.startsWith("image/")){toast("Please choose a valid image file.");return}const reader=new FileReader();reader.onload=()=>{state.avatar=reader.result;save();toast(cloudUser?"Image selected; uploading to cloud…":"Sign in before uploading your profile image.")};reader.readAsDataURL(file)});
$("addLinkBtn").addEventListener("click",()=>{const platform=$("newPlatform").value;state.links.push({id:Date.now(),platform,url:"",enabled:true});save();renderLinks();toast(platform+" added")});
$("copyBtn").addEventListener("click",async()=>{const url=location.href.split("?")[0]+"?card=public";try{await navigator.clipboard.writeText(url);toast("Preview link copied. Publish the site to share it publicly.")}catch(e){toast("Copy is unavailable in this browser.")}});
$("viewPublicBtn").addEventListener("click",()=>{const url=location.href.split("?")[0]+"?card=public";window.open(url,"_blank")});
$("qrBtn").addEventListener("click",()=>$("qrDialog").showModal());$("closeQrBtn").addEventListener("click",()=>$("qrDialog").close());
$("saveChangesBtn").addEventListener("click",async()=>{if(!cloudUser){openCloudLogin();return}if(!hasUnsavedChanges||cloudSaving)return;await saveOwnerCloudData()});
$("resetBtn").addEventListener("click",()=>{if(confirm("Reset your profile fields to defaults and save the changes to your cloud profile?")){state=structuredClone(defaults);save();syncInputs();toast("Profile reset")}});
function publicMode(){if(new URLSearchParams(location.search).get("card")!=="public")return;document.querySelector(".sidebar").style.display="none";document.querySelector(".editor").style.display="none";document.querySelector(".preview-column").style.cssText="display:block;border:0;max-width:520px;margin:30px auto;background:transparent";document.querySelector(".preview-heading").style.display="none";document.querySelector(".device-frame").style.cssText="max-width:420px;border:0;padding:0;background:transparent;box-shadow:none";document.querySelector(".public-card").style.minHeight="80vh";document.querySelector(".preview-actions").style.display="none";document.querySelector(".preview-caption").style.display="none";document.querySelector(".topbar").style.display="none";document.querySelector(".footer").style.display="none";document.body.style.background=state.background}
syncInputs();publicMode();

/* Supabase cloud integration */
const SUPABASE_URL = "https://ibnyghzbqsqutjcvdtmh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_uiAXReEVDasZ4FMQ5NvprA_DGR5duMI";
const supabaseClient = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
let cloudUser = null;
let cloudIsPublished = false;
let cloudLoading = false;

function setCloudStatus(message, mode=""){
  const el = $("saveStatus");
  if (!el) return;
  el.innerHTML = '<i></i> ' + message;
  el.dataset.mode = mode;
}
function addCloudAuthUI(){
  const actions = document.querySelector(".top-actions");
  if (!actions || $("cloudAuthBtn")) return;
  const button = document.createElement("button");
  button.id = "cloudAuthBtn";
  button.className = "button button-outline";
  button.type = "button";
  button.textContent = "Sign in";
  button.addEventListener("click", () => cloudUser ? cloudSignOut() : openCloudLogin());
  actions.insertBefore(button, actions.firstChild);
  const publishButton=document.createElement("button");
  publishButton.id="publishCardBtn";
  publishButton.className="button button-primary";
  publishButton.type="button";
  publishButton.textContent="Publish card";
  publishButton.hidden=true;
  publishButton.addEventListener("click",async()=>{
    if(!cloudUser){openCloudLogin();return;}
    const next=!cloudIsPublished;
    if(next&&!confirm("Publish this profile so anyone with its public link can view it?"))return;
    const previous=cloudIsPublished;
    cloudIsPublished=next;
    const saved=await saveOwnerCloudData();
    if(!saved){
      cloudIsPublished=previous;
      updateCloudAuthUI();
      return;
    }
    updateCloudAuthUI();
    toast(cloudIsPublished?"Card published":"Card unpublished");
  });
  actions.insertBefore(publishButton,button);

  const dialog = document.createElement("dialog");
  dialog.id = "cloudLoginDialog";
  dialog.className = "qr-dialog";
  dialog.innerHTML = '<button class="dialog-close" id="cloudLoginClose" aria-label="Close">×</button><h2>Owner sign in</h2><p>Sign in to save your profile and social links to the cloud.</p><form id="cloudLoginForm"><label class="field"><span>Email address</span><input id="cloudEmail" type="email" required autocomplete="email" placeholder="you@example.com"></label><button class="button button-primary" type="submit">Send sign-in link</button></form><p id="cloudLoginMessage" aria-live="polite"></p>';
  document.body.append(dialog);
  $("cloudLoginClose").addEventListener("click",()=>dialog.close());
  $("cloudLoginForm").addEventListener("submit",cloudSignIn);
}
function openCloudLogin(){
  $("cloudLoginMessage").textContent="";
  $("cloudLoginDialog").showModal();
}
async function cloudSignIn(event){
  event.preventDefault();
  if(!supabaseClient){$("cloudLoginMessage").textContent="Supabase could not initialize. Check the project URL and CDN connection.";return;}
  const email=$("cloudEmail").value.trim();
  const submit=$("cloudLoginForm").querySelector("button");
  submit.disabled=true;submit.textContent="Sending…";
  const {error}=await supabaseClient.auth.signInWithOtp({
    email,
    options:{emailRedirectTo:location.origin+location.pathname}
  });
  submit.disabled=false;submit.textContent="Send sign-in link";
  $("cloudLoginMessage").textContent=error?error.message:"Sign-in link sent. Open the email on this device to finish signing in.";
}
async function cloudSignOut(){
  if(!supabaseClient)return;
  const {error}=await supabaseClient.auth.signOut();
  if(error){toast("Could not sign out: "+error.message);return;}
  cloudUser=null;
  $("cloudAuthBtn").textContent="Sign in";
  state=structuredClone(defaults);
  cloudIsPublished=false;
  syncInputs();
  setCloudStatus("Signed out — sign in to load your profile");
  toast("Signed out");
}
function updateCloudAuthUI(){
  const button=$("cloudAuthBtn");
  if(button)button.textContent=cloudUser?"Sign out":"Sign in";
  const publishButton=$("publishCardBtn");
  if(publishButton){publishButton.hidden=!cloudUser;publishButton.textContent=cloudIsPublished?"Unpublish card":"Publish card";publishButton.className=cloudIsPublished?"button button-outline":"button button-primary";}
  setCloudStatus(cloudUser?(hasUnsavedChanges?"Unsaved changes":"Cloud connected"):"Sign in to save your changes",cloudUser?"connected":"local");
  updateSaveButton();
}
function mapProfileToState(profile, links, appearance){
  if(profile){
    cloudIsPublished=profile.is_published===true;
    state.name=profile.display_name??state.name;
    state.bio=profile.bio??state.bio;
    state.location=profile.location??"";
    state.website=profile.website??"";
    if(profile.avatar_url && /^https?:\/\//i.test(profile.avatar_url))state.avatar=profile.avatar_url;
  }
  if(Array.isArray(links)){
    state.links=links.map((item,index)=>({
      id:item.id||index+1,
      platform:item.platform||"Other",
      url:item.url||"",
      enabled:item.enabled!==false
    }));
  }
  if(appearance){
    state.background=appearance.background_color||state.background;
    state.accent=appearance.accent_color||state.accent;
    state.layout=appearance.layout||state.layout;
    state.buttonStyle=appearance.button_style||state.buttonStyle;
    state.showLocation=appearance.show_location??state.showLocation;
    state.showWebsite=appearance.show_website??state.showWebsite;
  }
}
async function loadOwnerCloudData(){
  if(!supabaseClient||!cloudUser)return;
  cloudLoading=true;
  setCloudStatus("Loading cloud profile…");
  const id=cloudUser.id;
  const [profileRes,linksRes,appearanceRes]=await Promise.all([
    supabaseClient.from("profiles").select("*").eq("id",id).maybeSingle(),
    supabaseClient.from("social_links").select("*").eq("profile_id",id).order("sort_order",{ascending:true}),
    supabaseClient.from("appearance_settings").select("*").eq("profile_id",id).maybeSingle()
  ]);
  cloudLoading=false;
  const firstError=profileRes.error||linksRes.error||appearanceRes.error;
  if(firstError){
    setCloudStatus("Cloud setup needs attention");
    toast("Database read failed: "+firstError.message);
    return;
  }
  mapProfileToState(profileRes.data,linksRes.data,appearanceRes.data);
  syncInputs();
  setCloudStatus("Cloud connected","connected");
}
async function uploadAvatarIfNeeded(userId){
  if(!state.avatar||!state.avatar.startsWith("data:image/"))return state.avatar||null;
  const response=await fetch(state.avatar);
  const blob=await response.blob();
  const extension=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif" })[blob.type]||"jpg";
  const path=userId+"/avatar-"+Date.now()+"."+extension;
  const {error}=await supabaseClient.storage.from("avatars").upload(path,blob,{contentType:blob.type,upsert:true});
  if(error)throw new Error("Avatar upload failed: "+error.message+" (check the public 'avatars' storage bucket and its policies).");
  const {data}=supabaseClient.storage.from("avatars").getPublicUrl(path);
  state.avatar=data.publicUrl;
  return data.publicUrl;
}
async function performCloudSave(){
  if(!supabaseClient||!cloudUser||cloudLoading)return false;
  const id=cloudUser.id;
  setCloudStatus("Saving to cloud…");
  let avatarUrl=null;
  try{avatarUrl=await uploadAvatarIfNeeded(id)}catch(error){setCloudStatus("Cloud save failed");toast(error.message);return false;}
  const profile={
    id,
    username:(state.name||"member").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"member",
    display_name:state.name||"",
    bio:state.bio||"",
    location:state.location||"",
    website:state.website||"",
    avatar_url:avatarUrl,
    is_published:cloudIsPublished
  };
  const profileResult=await supabaseClient.from("profiles").upsert(profile,{onConflict:"id"});
  if(profileResult.error){setCloudStatus("Cloud save failed");toast("Profile save failed: "+profileResult.error.message);return false;}

  const deleteResult=await supabaseClient.from("social_links").delete().eq("profile_id",id);
  if(deleteResult.error){setCloudStatus("Cloud save failed");toast("Social links could not be updated: "+deleteResult.error.message);return false;}
  const rows=state.links.map((link,index)=>({
    profile_id:id,platform:link.platform,url:link.url||"",sort_order:index,enabled:!!link.enabled
  }));
  if(rows.length){
    const linksResult=await supabaseClient.from("social_links").insert(rows);
    if(linksResult.error){setCloudStatus("Cloud save failed");toast("Social links save failed: "+linksResult.error.message);return false;}
  }
  const appearance={
    profile_id:id,
    background_color:state.background,
    accent_color:state.accent,
    layout:state.layout,
    button_style:state.buttonStyle,
    show_location:!!state.showLocation,
    show_website:!!state.showWebsite
  };
  const appearanceResult=await supabaseClient.from("appearance_settings").upsert(appearance,{onConflict:"profile_id"});
  if(appearanceResult.error){setCloudStatus("Cloud save failed");toast("Appearance save failed: "+appearanceResult.error.message);return false;}
  setCloudStatus("Saved to cloud","connected");
  return true;
}
async function saveOwnerCloudData(){
  if(cloudSaving||!supabaseClient||!cloudUser||cloudLoading)return false;
  cloudSaving=true;
  updateSaveButton();
  try{
    const saved=await performCloudSave();
    if(saved){
      hasUnsavedChanges=false;
      updateSaveButton();
      setCloudStatus("Saved to cloud","connected");
    }
    return saved;
  }catch(error){
    console.error("Cloud save failed:",error);
    setCloudStatus("Cloud save failed");
    toast("Could not save changes. Please try again.");
    return false;
  }finally{
    cloudSaving=false;
    updateSaveButton();
  }
}
function setPublicLoading(message,done=false){
  const overlay=$("publicLoadingOverlay");
  if(!overlay)return;
  const status=$("publicLoadingStatus");
  if(status)status.textContent=message;
  overlay.classList.toggle("is-done",done);
  overlay.setAttribute("aria-busy",done?"false":"true");
}
async function loadPublicCloudCard(){
  setPublicLoading("Connecting to your profile…");
  if(!supabaseClient){setPublicLoading("Unable to connect. Please refresh to try again.");return;}
  try{
    const params=new URLSearchParams(location.search);
    const requestedUsername=params.get("username")||"kurebere";
    setPublicLoading("Retrieving profile information…");
    setCloudStatus("Loading public card…");
    let profileResult=await supabaseClient.from("profiles").select("*").eq("username",requestedUsername).eq("is_published",true).maybeSingle();
    if(!profileResult.data&&!profileResult.error){
      profileResult=await supabaseClient.from("profiles").select("*").eq("is_published",true).limit(1).maybeSingle();
    }
    if(profileResult.error||!profileResult.data){
      setPublicLoading(profileResult.error?"We couldn't load this profile. Please refresh and try again.":"This profile is not available.");
      return;
    }
    const profile=profileResult.data;
    setPublicLoading("Loading social links and appearance…");
    const [linksResult,appearanceResult]=await Promise.all([
      supabaseClient.from("social_links").select("*").eq("profile_id",profile.id).order("sort_order",{ascending:true}),
      supabaseClient.from("appearance_settings").select("*").eq("profile_id",profile.id).maybeSingle()
    ]);
    if(linksResult.error||appearanceResult.error){
      setPublicLoading("Some profile information couldn't be loaded. Please refresh to try again.");
      return;
    }
    mapProfileToState(profile,linksResult.data,appearanceResult.data);
    syncInputs();
    setCloudStatus("Public profile","connected");
    setPublicLoading("Your profile is ready.",true);
  }catch(error){
    console.error("Public card loading failed:",error);
    setPublicLoading("Something went wrong while loading this profile. Please refresh to try again.");
  }
}
async function initializeCloud(){
  addCloudAuthUI();
  if(!supabaseClient){setCloudStatus("Supabase unavailable");if(new URLSearchParams(location.search).get("card")==="public")setPublicLoading("Unable to connect. Please refresh to try again.");return;}
  const publicModeActive=new URLSearchParams(location.search).get("card")==="public";
  if(publicModeActive){await loadPublicCloudCard();return;}
  const {data,error}=await supabaseClient.auth.getSession();
  if(error){setCloudStatus("Authentication unavailable");toast(error.message);return;}
  cloudUser=data.session?.user||null;
  updateCloudAuthUI();
  if(cloudUser)await loadOwnerCloudData();
  supabaseClient.auth.onAuthStateChange((_event,session)=>{
    cloudUser=session?.user||null;
    updateCloudAuthUI();
    if(cloudUser){
      $("cloudLoginDialog")?.close();
      setTimeout(()=>loadOwnerCloudData(),0);
    }
  });
}
initializeCloud();
