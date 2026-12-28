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
*{box-sizing:border-box}body{margin:0;background:#090909;color:#f4f4f4;font:16px Arial,sans-serif;display:grid;place-items:center;min-height:100vh;padding:20px}
main{width:min(560px,100%);border:1px solid #a71924;border-radius:18px;padding:22px;background:#141414;box-shadow:0 0 24px #650b1744}
h1{color:#ff3948;margin-top:0}p{color:#bbb}input{width:100%;padding:14px;border-radius:10px;border:1px solid #555;background:#090909;color:white;margin:8px 0}
button{padding:13px 18px;border:0;border-radius:10px;background:#e51b32;color:white;font-weight:bold;margin-top:8px;cursor:pointer}
#out{white-space:pre-wrap;line-height:1.5;margin-top:18px}.small{font-size:13px;color:#999}
.music{display:flex;gap:14px;align-items:center;margin-top:16px;padding:12px;background:#202020;border:1px solid #333;border-radius:14px}
.music img{width:104px;height:104px;object-fit:cover;border-radius:10px}.music-info{min-width:0;flex:1}.music-info strong{display:block;margin-bottom:6px}.music-info span{color:#aaa;font-size:13px}
.player{margin-top:14px}.player audio{width:100%;margin-top:8px}.music button{margin-right:6px}.result{padding:10px 0;border-bottom:1px solid #333}
a{color:#65d995}
</style></head>
<body><main>
<h1>GIAHUY AI 🚀</h1><p>Nhập lệnh để bắt đầu.</p>
<input id="cmd" placeholder=".giup hoặc .nhac ten bai hoặc .taivideo link">
<button onclick="send()">Gửi lệnh</button>
<div id="out">Sẵn sàng.</div>
<script>
const out=document.getElementById('out');
async function send(){
 const input=document.getElementById('cmd');
 const message=input.value.trim();
 out.textContent='Đang xử lý...';
 try{
  const r=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});
  const d=await r.json();
  out.replaceChildren();
  const p=document.createElement('div');p.textContent=d.reply||d.error||'Không có phản hồi';out.appendChild(p);
  if(d.music && d.music.length){
   d.music.forEach((track,index)=>{
    const card=document.createElement('div');card.className='music';
    const img=document.createElement('img');img.src=track.artworkUrl100||'';img.alt='Ảnh bìa';card.appendChild(img);
    const info=document.createElement('div');info.className='music-info';
    const name=document.createElement('strong');name.textContent=track.trackName;info.appendChild(name);
    const artist=document.createElement('span');artist.textContent=track.artistName;info.appendChild(artist);
    const album=document.createElement('div');album.className='small';album.textContent=track.collectionName||'';info.appendChild(album);
    const play=document.createElement('button');play.textContent='▶ Nghe thử';play.onclick=()=>{const audio=document.getElementById('music-audio');audio.src=track.previewUrl;audio.play();document.getElementById('now-playing').textContent='Đang phát: '+track.trackName+' — '+track.artistName;};info.appendChild(play);
    const link=document.createElement('a');link.href=track.trackViewUrl;link.target='_blank';link.rel='noopener';link.textContent='Xem bài hát';link.style.display='block';link.style.marginTop='8px';info.appendChild(link);
    card.appendChild(info);out.appendChild(card);
   });
   const player=document.createElement('div');player.className='player';
   const label=document.createElement('div');label.id='now-playing';label.className='small';label.textContent='Chọn một bài để nghe thử';player.appendChild(label);
   const audio=document.createElement('audio');audio.id='music-audio';audio.controls=true;audio.preload='none';player.appendChild(audio);out.appendChild(player);
   const note=document.createElement('p');note.className='small';note.textContent='Bản nghe thử ngắn do Apple cung cấp; muốn nghe đầy đủ, mở trang bài hát chính thức.';out.appendChild(note);
  }
  if(d.title){const v=document.createElement('p');v.textContent='🎬 '+d.title+' — '+(d.author||'Không rõ tác giả');out.appendChild(v);}
  if(d.thumbnail){const img=document.createElement('img');img.src=d.thumbnail;img.alt='Ảnh xem trước video';img.style.maxWidth='100%';img.style.borderRadius='12px';out.appendChild(img);}
 }catch(e){out.textContent='Không kết nối được máy chủ.'}
}
document.getElementById('cmd').addEventListener('keydown',e=>{if(e.key==='Enter')send()});
</script><p class="small">Trình phát dùng bản nghe thử được cung cấp chính thức; video chỉ xem trước thông tin.</p>
</main></body></html>`;

app.get("/", (req, res) => res.type("html").send(page));
app.get("/health", (req, res) => res.json({ status: "ok", app: "GIAHUY AI" }));

async function searchMusic(query) {
  const endpoint = "https://itunes.apple.com/search?term=" + encodeURIComponent(query) + "&entity=song&limit=8";
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error("Không tìm được dữ liệu nhạc lúc này.");
  const data = await response.json();
  return (data.results || []).filter(x => x.previewUrl).map(x => ({
    trackName: x.trackName,
    artistName: x.artistName,
    collectionName: x.collectionName,
    artworkUrl100: x.artworkUrl100,
    previewUrl: x.previewUrl,
    trackViewUrl: x.trackViewUrl
  }));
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

app.post("/chat", async (req, res) => {
  const message = String(req.body?.message || "").trim();
  const lower = message.toLowerCase();
  if (lower === ".giup" || lower === ".help" || lower === ".giúp") {
    return res.json({ reply: "📚 GIAHUY AI\n.giup — Xem danh sách lệnh\n.nhac [ten bai] — Tìm và nghe thử nhạc ngay trên web\n.tacgia [ten nghe si] — Xem danh sách bài hát của nghệ sĩ\n.taivideo [link] — Xem thông tin video TikTok/YouTube" });
  }
  if (lower.startsWith(".nhac ") || lower.startsWith(".nhạc ")) {
    const song = message.slice(message.indexOf(" ") + 1).trim();
    if (!song) return res.json({ reply: "Hãy nhập tên bài hát sau .nhac nhé." });
    try {
      const music = await searchMusic(song);
      if (!music.length) return res.json({ reply: "Không tìm thấy bản nghe thử cho bài này. Thử tên bài hoặc nghệ sĩ khác nhé." });
      return res.json({ reply: "🎵 Tìm thấy " + music.length + " kết quả. Chọn Nghe thử để phát ngay trên website!", music });
    } catch (error) {
      return res.status(502).json({ reply: "❌ " + error.message });
    }
  }
  if (lower.startsWith(".tacgia ") || lower.startsWith(".tácgiả ")) {
    let artist = message.slice(message.indexOf(" ") + 1).trim();
    artist = artist.replace(/^[(\\[]/, "").replace(/[)\\]]$/, "").trim();
    if (!artist) return res.json({ reply: "Hãy nhập tên nghệ sĩ, ví dụ: .tacgia (King Von)." });
    try {
      const music = await searchMusic(artist);
      const exact = music.filter(track => track.artistName.toLowerCase().includes(artist.toLowerCase()));
      const results = exact.length ? exact : music;
      if (!results.length) return res.json({ reply: "Chưa tìm thấy bài hát của nghệ sĩ này. Thử tên khác nhé." });
      return res.json({ reply: "🎤 Danh sách bài hát tìm được cho " + artist + " (" + results.length + " kết quả). Chọn Nghe thử để phát trên web!", music: results });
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
  return res.json({ reply: "Mình chưa hiểu lệnh. Nhập .giup để xem hướng dẫn." });
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => console.log("GIAHUY AI đang chạy ở cổng " + port));
