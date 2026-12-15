'use client';

import { useEffect, useMemo, useState } from 'react';
import VideoPlayer from './VideoPlayer';

function formatBytes(n) {
  if (!n && n !== 0) return '';
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export default function MediaGallery({ images, videos, files, categories }) {
  const [imageCat, setImageCat] = useState('全部');
  const [videoCat, setVideoCat] = useState('全部');
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const imageCats = ['全部', ...categories.image];
  const videoCats = ['全部', ...categories.video];

  const shownImages = useMemo(
    () => (imageCat === '全部' ? images : images.filter((m) => m.category === imageCat)),
    [images, imageCat],
  );
  const shownVideos = useMemo(
    () => (videoCat === '全部' ? videos : videos.filter((m) => m.category === videoCat)),
    [videos, videoCat],
  );

  const current = shownImages[Math.min(active, Math.max(0, shownImages.length - 1))];

  useEffect(() => {
    if (active > shownImages.length - 1) setActive(0);
  }, [shownImages.length, active]);

  useEffect(() => {
    if (!lightbox) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowLeft') setActive((i) => (i - 1 + shownImages.length) % shownImages.length);
      if (e.key === 'ArrowRight') setActive((i) => (i + 1) % shownImages.length);
    }
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightbox, shownImages.length]);

  function go(delta) {
    if (shownImages.length < 2) return;
    setActive((i) => (i + delta + shownImages.length) % shownImages.length);
  }

  return (
    <>
      <div className="media-toolbar reveal" role="group" aria-label="按类别筛选图片">
        <div className="ach-filters">
          {imageCats.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-btn${imageCat === cat ? ' is-active' : ''}`}
              aria-pressed={imageCat === cat}
              onClick={() => { setImageCat(cat); setActive(0); setLightbox(false); }}
            >
              {cat}
            </button>
          ))}
        </div>
        <span className="media-toolbar__count">图片 {images.length} 张 · 视频 {videos.length} 条 · 文件 {files.length} 份</span>
      </div>

      {images.length === 0 ? (
        <p className="media-empty">暂无图片资料。管理员可在后台“媒体中心”上传。</p>
      ) : shownImages.length === 0 ? (
        <p className="media-empty">该分类下暂无图片。</p>
      ) : (
        <>
          <div className="media-stage reveal is-visible">
            <img
              src={current.url}
              alt={current.alt || current.title || '媒体图片'}
              onClick={() => setLightbox(true)}
              title="点击放大预览"
            />
            {shownImages.length > 1 && (
              <>
                <button type="button" className="media-stage__nav media-stage__nav--prev" onClick={() => go(-1)} aria-label="上一张图片">←</button>
                <button type="button" className="media-stage__nav media-stage__nav--next" onClick={() => go(1)} aria-label="下一张图片">→</button>
              </>
            )}
            <div className="media-stage__caption">
              <div>
                <h3>{current.title || '项目图片'}</h3>
                <p style={{ marginTop: 4, fontSize: 12, color: 'rgba(220,236,255,0.7)' }}>{current.alt}</p>
              </div>
              <span>{String(active + 1).padStart(2, '0')} / {String(shownImages.length).padStart(2, '0')}{current.category ? ` · ${current.category}` : ''}</span>
            </div>
          </div>

          <div className="media-thumbs" role="group" aria-label="图片缩略图">
            {shownImages.map((m, i) => (
              <button
                key={m.id}
                type="button"
                className={`media-thumb${i === active ? ' is-active' : ''}`}
                onClick={() => setActive(i)}
                aria-label={`显示第 ${i + 1} 张：${m.title || '图片'}`}
                aria-current={i === active ? 'true' : undefined}
              >
                <img src={m.thumb || m.url} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </>
      )}

      {lightbox && current && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={current.title || '图片预览'} onClick={(e) => { if (e.target === e.currentTarget) setLightbox(false); }}>
          <img src={current.url} alt={current.alt || current.title || '图片预览'} />
          <button type="button" className="lightbox__close" onClick={() => setLightbox(false)} aria-label="关闭预览">×</button>
          {shownImages.length > 1 && (
            <>
              <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="上一张">←</button>
              <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="下一张">→</button>
            </>
          )}
          <p className="lightbox__cap">
            {current.title}{current.alt ? ` · ${current.alt}` : ''}（{active + 1} / {shownImages.length}）
          </p>
        </div>
      )}

      <div id="video" style={{ marginTop: 54 }}>
        <div className="section-title reveal" style={{ marginBottom: 18 }}>
          <span className="eyebrow"><i aria-hidden="true" />VIDEO ARCHIVE / 视频资料</span>
          <h2>视频资料</h2>
          <p>支持站内 MP4 / WebM 视频播放与白名单平台外链。视频由管理员在后台设置标题、分类、封面与排序。</p>
        </div>
        {videos.length === 0 ? (
          <p className="media-empty">暂无视频资料。管理员可在后台“媒体中心”上传视频或添加外部视频链接。</p>
        ) : (
          <>
            <div className="ach-filters reveal" role="group" aria-label="按类别筛选视频" style={{ marginBottom: 20 }}>
              {videoCats.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-btn${videoCat === cat ? ' is-active' : ''}`}
                  aria-pressed={videoCat === cat}
                  onClick={() => setVideoCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            {shownVideos.length === 0 ? (
              <p className="media-empty">该分类下暂无视频。</p>
            ) : (
              <div className="video-section-grid">
                {shownVideos.map((v) => (
                  <article className="video-entry reveal is-visible" id={`video-${v.id}`} key={v.id}>
                    <div className="video-entry__media">
                      <VideoPlayer video={v} />
                    </div>
                    <h3>{v.title}</h3>
                    {v.alt && <p>{v.alt}</p>}
                    <div className="video-entry__meta">
                      {v.category && <span className="status-chip">{v.category}</span>}
                      {v.source === 'external' && <span className="status-chip">外部链接</span>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div id="files" style={{ marginTop: 54 }}>
        <div className="section-title reveal" style={{ marginBottom: 18 }}>
          <span className="eyebrow"><i aria-hidden="true" />DOCUMENTS / 文件资料</span>
          <h2>资料下载</h2>
          <p>调研报告、阶段总结、说明材料等 PDF、Office 与 ZIP 文件。所有下载链接均指向服务器持久化存储。</p>
        </div>
        {files.length === 0 ? (
          <p className="media-empty">暂无文件资料。管理员可在后台“媒体中心”上传。</p>
        ) : (
          <div className="file-list">
            {files.map((f) => (
              <div className="file-row reveal is-visible" key={f.id}>
                <span className="file-row__name">{f.title || f.original_name || '资料文件'}</span>
                <span className="file-row__meta">{f.category ? `${f.category} · ` : ''}{formatBytes(f.size)}</span>
                <a href={`/api/media/${f.id}?download=1`} target="_blank" rel="noreferrer">下载 ↓</a>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
