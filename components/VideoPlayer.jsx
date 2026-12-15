export default function VideoPlayer({ video, className = '' }) {
  if (!video) return null;
  if (video.source === 'external') {
    if (!video.embed_url) return null;
    return (
      <div className={`video-player video-player--embed ${className}`}>
        <iframe
          src={video.embed_url}
          title={video.title || '项目视频'}
          allow="fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    );
  }
  return (
    <div className={`video-player ${className}`}>
      <video controls playsInline preload="metadata" poster={video.poster?.url || undefined} aria-label={video.title || '项目视频'}>
        <source src={video.url} type={video.mime || 'video/mp4'} />
        当前浏览器不支持 HTML5 视频播放。
      </video>
    </div>
  );
}
