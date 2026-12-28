# 鲸居本地歌单

将有权使用的 MP3、FLAC、OGG、WAV 或 M4A 文件放入本目录或任意子目录。使用「歌手 - 歌名」命名可自动分列。然后在项目根目录运行 `node tools/sync-music.mjs`，或启动「启动鲸居与同步书库.bat」。实机可播格式取决于浏览器支持的编解码器。

可添加 `music/config.json` 来配置网易云歌单和已装语音包，例如 `{"neteasePlaylistId":"","voiceCues":["thinking","reply","playlist","books"]}`。语音文件放到 `assets/voices/`，文件名与标识相同，扩展名为 `.mp3`。放入 `media/easter-egg.mp4` 后重新同步也会更新片尾放映入口。

访客临时选入的音频只在当前浏览器标签页播放。
