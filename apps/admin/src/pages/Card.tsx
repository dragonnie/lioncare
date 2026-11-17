import { useEffect, useRef, useState } from 'react';
import { apiClient, loadQrObjectUrl, Salesperson } from '../lib';
import { useToast } from '../App';

export default function Card({ me }: { me: Salesperson }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  // 二维码受鉴权保护,<img> 无法带 Authorization:取 blob 后转 objectURL 展示
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  // 上传成功后 +1,触发重新拉取(登录时 wecom_qr 为空的场景也能立刻看到新码)
  const [version, setVersion] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const hasQr = !!me.wecom_qr || version > 0;

  useEffect(() => {
    if (!hasQr) { setQrUrl(null); return; }
    let objUrl: string | null = null;
    let alive = true;
    loadQrObjectUrl(me.id)
      .then(u => {
        if (!alive) { URL.revokeObjectURL(u); return; }
        objUrl = u;
        setQrUrl(u);
      })
      .catch(() => { if (alive) setQrUrl(null); });
    return () => {
      alive = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [me.id, hasQr, version]);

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
      // 递增版本号,重新经鉴权拉取新二维码(objectURL 自带新内容,无需破缓存)
      setVersion(v => v + 1);
    } catch (e) { toast((e as Error).message, true); }
    finally { setBusy(false); }
  };

  return (
    <div className="card">
      <h2>我的企微名片<span className="sub">{me.name}</span></h2>
      <div className="qr-box">
        {qrUrl
          ? <img className="qr-img" src={qrUrl} alt="企业微信名片二维码"
                 loading="eager" decoding="sync"
                 onError={() => setQrUrl(null)} />
          : <div className="qr-empty">尚未设置企业微信名片二维码<br />用户无法扫码添加您</div>}
        <div>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" style={{ display: 'none' }}
            onChange={e => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ''; }} />
          <button className="btn" onClick={() => fileRef.current?.click()} disabled={busy}>
            {qrUrl ? '更换二维码' : '上传二维码'}
          </button>
          <p className="caption">用户扫此码添加您的企业微信。建议上传企业微信「联系我」二维码(支持 PNG / JPG / WebP,≤2MB)。</p>
        </div>
      </div>
    </div>
  );
}
