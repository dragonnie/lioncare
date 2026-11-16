/* 统一内联 SVG 图标(Lucide 风格,stroke 继承 currentColor)
   导航与操作图标一律走这里,禁止再使用字符/Emoji 充当图标 */
export default function Icon({ name, size = 18, className }: {
  name: IconName; size?: number; className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
         className={className} aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

export type IconName =
  | 'users' | 'orders' | 'services' | 'card' | 'logout'
  | 'chevron' | 'search' | 'check' | 'x' | 'user-plus' | 'shield'
  | 'plus' | 'tag' | 'menu';

const PATHS: Record<IconName, React.ReactNode> = {
  // 用户登记:双人群
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  // 确认订单:单据 + 笔
  orders: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <path d="M14 2v5a1 1 0 0 0 1 1h5" />
      <path d="M10.4 12.6a1.7 1.7 0 0 1 2.4 2.4L9 19l-2.4.6L7 17.2Z" />
    </>
  ),
  // 服务管理:列表行
  services: (
    <>
      <path d="M3 6h.01M8 6h13M3 12h.01M8 12h13M3 18h.01M8 18h13" />
    </>
  ),
  // 我的名片:证卡
  card: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <circle cx="8" cy="11" r="2" />
      <path d="M5 16.5c.6-1.4 1.8-2 3-2s2.4.6 3 2" />
      <path d="M14 10h5M14 14h5" />
    </>
  ),
  // 退出:门 + 外向箭头
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
  chevron: <path d="m6 9 6 6 6-6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  'user-plus': (
    <>
      <path d="M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M19 8v6M22 11h-6" />
    </>
  ),
  shield: <path d="M12 3 5 5.5v5.2c0 4.6 2.9 8 7 10.3 4.1-2.3 7-5.7 7-10.3V5.5Z" />,
  plus: <path d="M5 12h14M12 5v14" />,
  tag: <path d="M20.59 13.41 13.42 20.59a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z" />,
  menu: (
    <>
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="6" y2="6" />
      <line x1="4" x2="20" y1="18" y2="18" />
    </>
  ),
};
