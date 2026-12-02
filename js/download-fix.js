// 下载修复（为本 fork 添加）：
// 原版下载用 <a download> 点开音频直链，iOS Safari 会直接播放、不存文件。
// 这里覆盖 downloadSong：改为一律走本站 /proxy 并带 dl=1，
// 由代理回传 Content-Disposition: attachment，手机上按下载即存为文件。
async function downloadSong(song, quality = "320") {
    try {
        showNotification("正在准备下载...");

        const audioUrl = API.getSongUrl(song, quality);
        const audioData = await API.fetchJson(audioUrl);

        if (!audioData || !audioData.url) {
            throw new Error("无法获取下载地址");
        }

        const preferredExtension = quality === "999" ? "flac" : quality === "740" ? "ape" : "mp3";
        let fileExtension = preferredExtension;
        try {
            const match = new URL(audioData.url).pathname.match(/\.([a-z0-9]+)$/i);
            if (match) {
                fileExtension = match[1];
            }
        } catch (error) {
            console.warn("无法从下载链接中解析扩展名:", error);
        }

        const artistText = Array.isArray(song.artist) ? song.artist.join(", ") : song.artist;
        const fileName = `${song.name} - ${artistText}.${fileExtension}`;
        const proxyBase = (typeof API !== "undefined" && API.baseUrl) ? API.baseUrl : "/proxy";
        const downloadUrl = `${proxyBase}?target=${encodeURIComponent(audioData.url)}&dl=1&name=${encodeURIComponent(fileName)}`;

        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showNotification("下载已开始", "success");
    } catch (error) {
        console.error("下载失败:", error);
        showNotification("下载失败，请稍后重试", "error");
    }
}
