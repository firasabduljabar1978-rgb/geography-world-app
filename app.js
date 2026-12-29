const BLOG = "https://www.firasabdabduljabar.com";
const postsEl = document.getElementById("posts");
const noteEl = document.getElementById("feedNote");
document.getElementById("year").textContent = new Date().getFullYear();

function cleanText(html=""){
  const doc = new DOMParser().parseFromString(html,"text/html");
  return (doc.body.textContent || "").replace(/\s+/g," ").trim();
}
function dateText(value){
  if(!value) return "";
  const d = new Date(value);
  return isNaN(d) ? "" : new Intl.DateTimeFormat("ar-IQ",{year:"numeric",month:"long",day:"numeric"}).format(d);
}
async function loadPosts(){
  const url = `${BLOG}/feeds/posts/default?alt=json&max-results=6`;
  try{
    const response = await fetch(url);
    if(!response.ok) throw new Error("feed");
    const data = await response.json();
    const entries = data.feed?.entry || [];
    if(!entries.length) throw new Error("empty");
    postsEl.innerHTML = "";
    entries.forEach(entry=>{
      const link = (entry.link || []).find(x=>x.rel==="alternate")?.href || BLOG;
      const title = cleanText(entry.title?.$t || "منشور جغرافي");
      const date = dateText(entry.published?.$t);
      const excerpt = cleanText(entry.summary?.$t || entry.content?.$t || "").slice(0,150);
      const article = document.createElement("article");
      article.className = "post";
      const time = document.createElement("time"); time.textContent = date;
      const heading = document.createElement("h3"); heading.textContent = title;
      const desc = document.createElement("p"); desc.textContent = excerpt; desc.className="note";
      const anchor = document.createElement("a"); anchor.href=link; anchor.target="_blank"; anchor.rel="noopener"; anchor.textContent="قراءة المنشور ←";
      article.append(time,heading,desc,anchor); postsEl.append(article);
    });
    noteEl.textContent = "تُعرض المنشورات من خلاصة الموقع الإلكتروني.";
  }catch(e){
    postsEl.innerHTML = `<article class="post"><h3>المحتوى الأكاديمي</h3><p class="note">تعذر تحميل المنشورات تلقائياً في هذه اللحظة. يمكنك زيارة الموقع للاطلاع على أحدث المواد.</p><a href="${BLOG}" target="_blank" rel="noopener">زيارة الموقع ←</a></article>`;
    noteEl.textContent = "قد يتطلب الربط تفعيل خلاصة Blogger أو ضبط صلاحياتها.";
  }
}
loadPosts();

let deferredPrompt;
const installBtn = document.getElementById("installBtn");
window.addEventListener("beforeinstallprompt", e=>{
  e.preventDefault(); deferredPrompt=e; installBtn.hidden=false;
});
installBtn.addEventListener("click", async()=>{
  if(!deferredPrompt) return;
  deferredPrompt.prompt(); await deferredPrompt.userChoice;
  deferredPrompt=null; installBtn.hidden=true;
});
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
