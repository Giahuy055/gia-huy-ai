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
button{padding:13px 18px;border:0;border-radius:10px;background:#e51b32;color:white;font-weight:bold;margin-top:8px}
#out{white-space:pre-wrap;line-height:1.5;margin-top:18px}img{max-width:100%;border-radius:12px;margin-top:12px}
.small{font-size:13px;color:#999}
</style></head>
<body><main>
<h1>GIAHUY AI 🚀</h1><p>Nhập lệnh để bắt đầu.</p>
<input id="cmd" placeholder=".giúp hoặc .nhạc tên bài hoặc .taivideo link">
<button onclick="send()">Gửi lệnh</button>
<div id="out">Sẵn sàng.</div>
<script>
async function send(){
 const input=document.getElementById('cmd'), out=document.getElementById('out');
 out.textContent='Đang xử lý...';
 try{
  const r=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:input.value})});
  const d=await r.json();
  out.textContent=d.reply||d.error||'Không có phản hồi';
  if(d.title) out.textContent+='\\n🎬 '+d.title+'\\n👤 '+(d.author||'Không rõ tác giả');
  if(d.thumbnail){const img=document.createElement('img');img.src=d.thumbnail;img.alt='Ảnh xem trước video';out.appendChild(img);}
  if(d.spotify) {const a=document.createElement('a');a.href=d.spotify;a.textContent='Mở Spotify';a.target='_blank';a.style='display:block;color:#55dd88;margin-top:12px';out.appendChild(a);}
 }catch(e){out.textContent='Không kết nối được máy chủ.'}
}
</script><p class="small">Video chỉ được tải khi nền tảng và chủ sở hữu cho phép.</p>
</main></body></html>`;

app.get("/", (req, res) => res.type("html").send(page));
app.get("/health", (req, res) => res.json({ status: "ok", app: "GIAHUY AI" }));

async function previewVideo(rawUrl) {
  let parsed;
  try { parsed = new URL(rawUrl); } catch { throw new Error("Link không hợp lệ."); }
  if (parsed.protocol !== "https:") throw new Error("Chỉ nhận link HTTPS.");

  const host = parsed.hostname.toLowerCase();
  let endpoint;
  let platform;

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
  if (message === ".giúp" || message === ".help") {
    return res.json({ reply: "📚 GIAHUY AI\\n.giúp — Xem danh sách lệnh\\n.nhạc [tên bài] — Tìm bài trên Spotify\\n.taivideo [link] — Xem thông tin video TikTok/YouTube" });
  }
  if (message.toLowerCase().startsWith(".nhạc ")) {
    const song = message.slice(6).trim();
    if (!song) return res.json({ reply: "Hãy nhập tên bài hát sau .nhạc nhé." });
    return res.json({ reply: "🎵 Kết quả tìm kiếm: " + song, spotify: "https://open.spotify.com/search/" + encodeURIComponent(song) });
  }
  if (message.toLowerCase().startsWith(".taivideo ")) {
    const url = message.slice(10).trim();
    try {
      const data = await previewVideo(url);
      return res.json({ reply: "✅ Đã nhận diện " + data.platform + ". Đây là thông tin xem trước; máy chủ chưa tải tệp video.", ...data, original_url: url });
    } catch (error) {
      return res.status(400).json({ reply: "❌ " + error.message });
    }
  }
  return res.json({ reply: "Mình chưa hiểu lệnh. Nhập .giúp để xem hướng dẫn." });
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => console.log("GIAHUY AI đang chạy ở cổng " + port));
