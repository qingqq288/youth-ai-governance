import Link from 'next/link';
import { getMediaLibrary } from '@/lib/content';
import MediaGallery from '@/components/MediaGallery';

export const metadata = { title: '媒体中心' };

export default function MediaPage() {
  const { settings, images, videos, files, categories } = getMediaLibrary();

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <span className="eyebrow"><i aria-hidden="true" />MEDIA CENTER / 媒体中心</span>
          <h1>{settings.media_title || '影像与资料，\n记录项目的每一步'}</h1>
          <p>{settings.media_intro}</p>
          <div className="page-hero__meta">
            <span>图片 {String(images.length).padStart(2, '0')} 张</span>
            <span>视频 {String(videos.length).padStart(2, '0')} 条</span>
            <span>文件 {String(files.length).padStart(2, '0')} 份</span>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="section-title reveal">
            <span className="eyebrow"><i aria-hidden="true" />IMAGE ARCHIVE / 图片资料</span>
            <h2>图片资料库</h2>
            <p>按分类筛选图片，使用缩略图切换大图，点击大图可放大预览并用键盘方向键切换。</p>
          </div>
          <MediaGallery images={images} videos={videos} files={files} categories={categories} />
          <div className="page-back">
            <Link className="btn btn--primary btn--small" href="/achievements">查看项目成果 →</Link>
            <Link className="text-link" href="/about">了解项目与联系我们 →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
