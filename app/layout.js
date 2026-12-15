import './base.css';
import './globals.css';

export const metadata = {
  title: {
    default: '生成式人工智能青少年模式的多主体协同治理机制研究 · 项目数字展厅',
    template: '%s · 项目数字展厅',
  },
  description: '大学生科技创新研究项目《生成式人工智能青少年模式的多主体协同治理机制研究》数字展厅：项目历程、研究体系、团队风采、项目成果、媒体中心与项目介绍。',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#061528',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
