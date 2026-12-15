import './admin.css';

export const metadata = {
  title: '后台管理',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return children;
}
