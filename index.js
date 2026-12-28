const express = require("express");

const app = express();
app.use(express.json({ limit: "32kb" }));

const page = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>GIAHUY AI</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:dark}
body{margin:0;min-height:100vh;padding:24px 14px;display:grid;place-items:center;overflow-x:hidden;background:radial-gradient(ellipse at 18% 12%,#263e654d,transparent 38%),radial-gradient(ellipse at 82% 85%,#7a1d3940,transparent 42%),linear-gradient(145deg,#050912,#101827 52%,#090b14);color:#f5f8ff;font:16px Inter,system-ui,Arial,sans-serif}
body:before,body:after{content:"";position:fixed;width:340px;height:340px;border-radius:50%;filter:blur(90px);opacity:.22;pointer-events:none;z-index:0}
body:before{background:#568dff;top:-160px;left:-130px}body:after{background:#e34b85;right:-150px;bottom:-160px}
#snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
main{position:relative;z-index:2;width:min(650px,100%);padding:clamp(20px,5vw,34px);border:1px solid #ffffff30;border-radius:28px;background:linear-gradient(135deg,#ffffff19,#ffffff08);backdrop-filter:blur(24px) saturate(155%);-webkit-backdrop-filter:blur(24px) saturate(155%);box-shadow:0 24px 80px #0008,inset 0 1px #ffffff35;overflow:hidden}
main:before{content:"";position:absolute;inset:0 0 auto;height:2px;background:linear-gradient(90deg,transparent,#a9d7ff,#fff,#ff9cc4,transparent);opacity:.9}
h1{margin:0 0 8px;font-size:clamp(28px,7vw,38px);letter-spacing:.04em;background:linear-gradient(90deg,#fff,#b9dcff 45%,#ffb9d2);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 0 32px #9acbff33}
p{color:#c6d0e2}input{width:100%;padding:16px;border-radius:15px;border:1px solid #ffffff35;background:#07101c99;color:white;margin:10px 0;outline:none;box-shadow:inset 0 1px 8px #0005;transition:.2s}
input:focus{border-color:#a9d8ff;box-shadow:0 0 0 3px #8bcaff24,0 0 24px #8bcaff24}
button{padding:13px 20px;border:1px solid #ffffff55;border-radius:14px;background:linear-gradient(135deg,#8fcfff,#557ee8 55%,#a76ad8);color:#fff;font-weight:750;margin-top:8px;cursor:pointer;box-shadow:0 8px 24px #628fe955;transition:transform .2s,filter .2s}
button:hover{transform:translateY(-2px);filter:brightness(1.12)}button:active{transform:scale(.98)}
#out{white-space:pre-wrap;line-height:1.55;margin-top:20px}.small{font-size:13px;color:#aab8ce}
.music{display:flex;gap:14px;align-items:flex-start;margin-top:16px;padding:14px;background:#07101c88;border:1px solid #ffffff24;border-radius:18px;backdrop-filter:blur(16px);box-shadow:inset 0 1px #ffffff12}
.music img{width:104px;height:104px;object-fit:cover;border-radius:13px;box-shadow:0 8px 24px #0007}.music-info{min-width:0;flex:1}.music-info strong{display:block;margin-bottom:7px;overflow-wrap:anywhere}.music-info span{color:#bdcce0;font-size:13px}
.music iframe{display:block;max-width:100%;margin-top:12px;border-radius:13px;background:#000}
.player{margin-top:14px}.player audio{width:100%;margin-top:8px}.music button{margin-right:6px}.result{padding:10px 0;border-bottom:1px solid #ffffff20}
a{color:#a9dcff;text-decoration:none}a:hover{text-decoration:underline}
@media(max-width:480px){main{border-radius:22px}.music{gap:10px;padding:10px}.music img{width:76px;height:76px}.music-info{width:100%}.music iframe{height:190px}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}
</style></head>
<body><canvas id="snow" aria-hidden="true"></canvas><main>
<h1>GIAHUY AI 🚀</h1><p>Nhập lệnh hoặc trò chuyện tự nhiên với GIAHUY AI.</p>
<input id="cmd" placeholder=".giup hoặc .nhac ten bai hoặc .taivideo link">
<button onclick="send()">Gửi lệnh</button>
<div id="out">Sẵn sàng.</div>
<script>
const out=document.getElementById('out');
// Snowfall effect: lightweight canvas animation, respects reduced-motion settings.
(function(){
 const canvas=document.getElementById('snow');
 const ctx=canvas.getContext('2d');
 if(!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 let flakes=[],w=0,h=0,raf=0;
 function resize(){w=canvas.width=window.innerWidth*devicePixelRatio;h=canvas.height=window.innerHeight*devicePixelRatio;canvas.style.width=window.innerWidth+'px';canvas.style.height=window.innerHeight+'px';ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);w=window.innerWidth;h=window.innerHeight;flakes=Array.from({length:Math.min(85,Math.floor(w/7))},()=>({x:Math.random()*w,y:Math.random()*h,r:1+Math.random()*2.4,s:.35+Math.random()*.9,d:Math.random()*1.2}));}
 function draw(){ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(235,246,255,.78)';for(const f of flakes){ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();f.y+=f.s;f.x+=Math.sin(f.y*.012)*f.d*.25;if(f.y>h+5){f.y=-5;f.x=Math.random()*w;}if(f.x>w+5)f.x=-5;}raf=requestAnimationFrame(draw);}
 resize();window.addEventListener('resize',resize,{passive:true});draw();
 window.addEventListener('pagehide',()=>cancelAnimationFrame(raf),{once:true});
})();
async function send(){
 const input=document.getElementById('cmd');
 const message=input.value.trim();
 out.textContent='Đang xử lý...';
 try{
  const r=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});
  const d=await r.json();
  out.replaceChildren();
  const p=document.createElement('div');p.textContent=d.reply||d.error||'Không có phản hồi';out.appendChild(p);
  if(d.videos && d.videos.length){
   d.videos.forEach(video=>{
    const card=document.createElement('div');card.className='music';
    const img=document.createElement('img');img.src=video.thumbnail||'';img.alt='Ảnh video';card.appendChild(img);
    const info=document.createElement('div');info.className='music-info';
    const name=document.createElement('strong');name.textContent=video.title;info.appendChild(name);
    const artist=document.createElement('span');artist.textContent=video.channelTitle;info.appendChild(artist);
    const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(video.videoId);frame.title=video.title;frame.width='100%';frame.height='190';frame.style.border='0';frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';info.appendChild(frame);
    const link=document.createElement('a');link.href='https://www.youtube.com/watch?v='+encodeURIComponent(video.videoId);link.target='_blank';link.rel='noopener';link.textContent='Mở trên YouTube';link.style.display='block';link.style.marginTop='8px';info.appendChild(link);
    card.appendChild(info);out.appendChild(card);
   });
  }
  if(d.searchUrl){const a=document.createElement('a');a.href=d.searchUrl;a.target='_blank';a.rel='noopener';a.textContent='🔎 Mở kết quả tìm kiếm YouTube';a.style.display='inline-block';a.style.marginTop='12px';out.appendChild(a);}
  if(d.title){const v=document.createElement('p');v.textContent='🎬 '+d.title+' — '+(d.author||'Không rõ tác giả');out.appendChild(v);}
  if(d.thumbnail){const img=document.createElement('img');img.src=d.thumbnail;img.alt='Ảnh xem trước video';img.style.maxWidth='100%';img.style.borderRadius='12px';out.appendChild(img);}
 }catch(e){out.textContent='Không kết nối được máy chủ.'}
}
document.getElementById('cmd').addEventListener('keydown',e=>{if(e.key==='Enter')send()});
</script><p class="small">Trình phát dùng bản nghe thử được cung cấp chính thức; video chỉ xem trước thông tin.</p>
</main></body></html>`;

app.get("/", (req, res) => res.type("html").send(page));
app.get("/health", (req, res) => res.json({ status: "ok", app: "GIAHUY AI" }));

async function searchYouTube(query) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    return { needsKey: true, searchUrl: "https://www.youtube.com/results?search_query=" + encodeURIComponent(query) };
  }
  const endpoint = "https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=8&q=" + encodeURIComponent(query) + "&key=" + encodeURIComponent(key);
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error("YouTube API không phản hồi. Kiểm tra API key hoặc hạn mức.");
  const data = await response.json();
  return { videos: (data.items || []).filter(x => x.id && x.id.videoId).map(x => ({
    videoId: x.id.videoId,
    title: x.snippet.title,
    channelTitle: x.snippet.channelTitle,
    thumbnail: x.snippet.thumbnails?.medium?.url || x.snippet.thumbnails?.default?.url || ""
  })) };
}

async function previewVideo(rawUrl) {
  let parsed;
  try { parsed = new URL(rawUrl); } catch { throw new Error("Link không hợp lệ."); }
  if (parsed.protocol !== "https:") throw new Error("Chỉ nhận link HTTPS.");
  const host = parsed.hostname.toLowerCase();
  let endpoint, platform;
  if (host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com")) {
    endpoint = "https://www.youtube.com/oembed?url=" + encodeURIComponent(parsed.href) + "&format=json";
    platform = "YouTube";
  } else if (host === "tiktok.com" || host.endsWith(".tiktok.com")) {
    endpoint = "https://www.tiktok.com/oembed?url=" + encodeURIComponent(parsed.href);
    platform = "TikTok";
  } else {
    throw new Error("Chỉ hỗ trợ link TikTok và YouTube.");
  }
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error("Nền tảng không trả thông tin video này.");
  const data = await response.json();
  return { platform, title: data.title || "Không có tiêu đề", author: data.author_name || "Không rõ", thumbnail: data.thumbnail_url || null };
}


async function chatWithAI(message) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    const text = message.toLowerCase();
    if (/^(xin chào|chào|hello|hi|hey)\b/.test(text)) {
      return "Chào bạn! 👋 Mình là GIAHUY AI. Bạn cứ trò chuyện tự nhiên hoặc nhập .giup để xem các lệnh nhé. Để mình trả lời được nhiều câu hỏi thông minh hơn, quản trị viên cần cấu hình GEMINI_API_KEY trên Render.";
    }
    if (/bạn là ai|cậu là ai|mày là ai/.test(text)) {
      return "Mình là GIAHUY AI 🤖. Mình có thể xử lý các lệnh nhạc, tìm video và trò chuyện cơ bản. Muốn trả lời câu hỏi tự nhiên đầy đủ, cần bật kết nối AI trên máy chủ.";
    }
    return "Mình đã nhận được tin nhắn của bạn 💬. Hiện chế độ trò chuyện AI chưa được kết nối. Cần thêm GEMINI_API_KEY trong Environment của Render để mình có thể hiểu và trả lời tự nhiên như chatbot AI nhé.";
  }
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(key);
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: "Bạn là GIAHUY AI, chatbot tiếng Việt thân thiện, hữu ích. Trả lời tự nhiên, rõ ràng, phù hợp với học sinh. Không tự nhận đã thực hiện hành động bên ngoài." }] },
      contents: [{ role: "user", parts: [{ text: message }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 700 }
    }),
    signal: AbortSignal.timeout(20000)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Dịch vụ AI chưa phản hồi.");
  return data.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim() || "Mình chưa tạo được câu trả lời. Bạn thử hỏi lại nhé.";
}

app.post("/chat", async (req, res) => {
  const message = String(req.body?.message || "").trim();
  const lower = message.toLowerCase();
  if (lower === ".giup" || lower === ".help" || lower === ".giúp") {
    return res.json({ reply: "📚 GIAHUY AI\n.giup — Xem danh sách lệnh\n.nhac [ten bai] — Tìm nhạc và phát video YouTube trên web\n.tacgia [ten nghe si] — Xem danh sách bài hát của nghệ sĩ\n.taivideo [link] — Xem thông tin video TikTok/YouTube" });
  }
  if (lower.startsWith(".nhac ") || lower.startsWith(".nhạc ")) {
    const song = message.slice(message.indexOf(" ") + 1).trim();
    if (!song) return res.json({ reply: "Hãy nhập tên bài hát sau .nhac nhé." });
    try {
      const result = await searchYouTube(song);
      if (result.needsKey) return res.json({ reply: "🔎 Chưa cấu hình YouTube API key trên Render. Bạn có thể tìm ngay trên YouTube bằng liên kết bên dưới; sau khi thêm key, GIAHUY AI sẽ hiện video và trình phát ngay trên web.", searchUrl: result.searchUrl });
      if (!result.videos.length) return res.json({ reply: "Không tìm thấy video phù hợp. Thử tên bài hoặc nghệ sĩ khác nhé." });
      return res.json({ reply: "🎵 Tìm thấy " + result.videos.length + " video. Bấm phát ngay trong khung YouTube bên dưới nhé!", videos: result.videos });
    } catch (error) {
      return res.status(502).json({ reply: "❌ " + error.message });
    }
  }
  if (lower.startsWith(".tacgia ") || lower.startsWith(".tácgiả ")) {
    let artist = message.slice(message.indexOf(" ") + 1).trim();
    artist = artist.replace(/^[ (\\[]/, "").replace(/[)\\]]$/, "").trim();
    if (!artist) return res.json({ reply: "Hãy nhập tên nghệ sĩ, ví dụ: .tacgia (King Von)." });
    try {
      const result = await searchYouTube(artist + " official music");
      if (result.needsKey) return res.json({ reply: "🔎 Chưa cấu hình YouTube API key trên Render. Tìm danh sách nhạc của " + artist + " trực tiếp trên YouTube tại liên kết bên dưới.", searchUrl: "https://www.youtube.com/results?search_query=" + encodeURIComponent(artist + " official music") });
      if (!result.videos.length) return res.json({ reply: "Chưa tìm thấy video nhạc của nghệ sĩ này." });
      return res.json({ reply: "🎤 Video nhạc tìm được cho " + artist + ":", videos: result.videos });
    } catch (error) {
      return res.status(502).json({ reply: "❌ " + error.message });
    }
  }
  if (lower.startsWith(".taivideo ")) {
    const url = message.slice(10).trim();
    try {
      const data = await previewVideo(url);
      return res.json({ reply: "✅ Đã nhận diện " + data.platform + ". Đây là thông tin xem trước; máy chủ chưa tải tệp video.", ...data, original_url: url });
    } catch (error) {
      return res.status(400).json({ reply: "❌ " + error.message });
    }
  }
  return res.json({ reply: "Mình chưa hiểu lệnh. Bạn cứ nhắn tự nhiên nhé, hoặc nhập .giup để xem danh sách lệnh." });
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => console.log("GIAHUY AI đang chạy ở cổng " + port));
