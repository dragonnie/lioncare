import { useRef, useState } from 'react';
import { apiClient, Salesperson } from '../lib';
import { useToast } from '../App';

export default function Card({ me }: { me: Salesperson }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState<string | null>(me.wecom_qr ? apiClient.qrImageUrl(me.id) : null);
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = async (f: File) => {
    if (!f.type.startsWith('image/')) { toast('请选择图片文件', true); return; }
    if (f.size > 2 * 1024 * 1024) { toast('图片不能超过 2MB', true); return; }
    setBusy(true);
    try {
      const b64 = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(new Error('读取文件失败'));
        r.readAsDataURL(f);
      });
      await apiClient.uploadQr(me.id, b64);
      toast('名片二维码已更新');
      // 带时间戳破缓存:强制重新拉取 /uploads 上的新二维码
      setQr(apiClient.qrImageUrl(me.id, Date.now()));
    } catch (e) { toast((e as Error).message, true); }
    finally { setBusy(false); }
  };

  return (
    <div className="card">
      <h2>我的企微名片<span className="sub">{me.name}</span></h2>
      <div className="qr-box">
        {qr
          ? <img className="qr-img" src={qr} alt="企业微信名片二维码"
                 loading="eager" decoding="sync"
                 onError={() => setQr(null)} />
          : <div className="qr-empty">尚未设置企业微信名片二维码<br />用户无法扫码添加您</div>}
        <div>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" style={{ display: 'none' }}
            onChange={e => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ''; }} />
          <button className="btn" onClick={() => fileRef.current?.click()} disabled={busy}>
            {qr ? '更换二维码' : '上传二维码'}
          </button>
          <p className="caption">用户扫此码添加您的企业微信。建议上传企业微信「联系我」二维码(支持 PNG / JPG / WebP,≤2MB)。</p>
        </div>
      </div>
    </div>
  );
}
