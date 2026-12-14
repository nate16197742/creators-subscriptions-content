import { useRef, useState } from 'react';
import { Coins, Crown, Globe, ImagePlus, Loader2, Users, X, Video as VideoIcon } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { VISIBILITY_META, getCreator, type PostMedia, type PostVisibility } from '@/data/platform';

const VIS_ICONS = { PUBLIC: Globe, FOLLOWERS: Users, SUBSCRIBERS: Crown, PAY_PER_VIEW: Coins };
const MAX_BYTES = 50 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime'];

// Generate a compact thumbnail (data URL) so media survives page reloads in demo storage.
const imageThumb = (file: File) =>
  new Promise<{ url: string; duration?: number }>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 900 / img.width);
      const c = document.createElement('canvas');
      c.width = img.width * scale; c.height = img.height * scale;
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      resolve({ url: c.toDataURL('image/jpeg', 0.78) });
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });

const videoThumb = (file: File) =>
  new Promise<{ url: string; duration?: number }>((resolve, reject) => {
    const v = document.createElement('video');
    v.muted = true; v.preload = 'auto'; v.src = URL.createObjectURL(file);
    v.onloadeddata = () => { v.currentTime = Math.min(1, v.duration / 2); };
    v.onseeked = () => {
      const scale = Math.min(1, 900 / v.videoWidth);
      const c = document.createElement('canvas');
      c.width = v.videoWidth * scale; c.height = v.videoHeight * scale;
      c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height);
      resolve({ url: c.toDataURL('image/jpeg', 0.78), duration: Math.round(v.duration) });
    };
    v.onerror = reject;
  });

export default function PostComposer() {
  const { createPost, studioCreatorId } = usePlatform();
  const creator = getCreator(studioCreatorId);
  const fileRef = useRef<HTMLInputElement>(null);
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState<PostVisibility>('SUBSCRIBERS');
  const [price, setPrice] = useState('4.99');
  const [media, setMedia] = useState<PostMedia | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const onFile = async (file?: File) => {
    if (!file) return;
    setError('');
    if (!ACCEPTED.includes(file.type)) return setError('Unsupported file type. Use JPG, PNG, WEBP, GIF, MP4, WEBM or MOV.');
    if (file.size > MAX_BYTES) return setError('File is larger than 50 MB.');
    setProcessing(true);
    try {
      const isVideo = file.type.startsWith('video/');
      const { url, duration } = isVideo ? await videoThumb(file) : await imageThumb(file);
      setMedia({ id: `m-${Date.now()}`, type: isVideo ? 'VIDEO' : 'IMAGE', url, durationSeconds: duration, sortOrder: 0 });
    } catch {
      setError('Could not process this file.');
    } finally {
      setProcessing(false);
    }
  };

  const submit = (status: 'PUBLISHED' | 'DRAFT') => {
    setError('');
    if (!content.trim() && !media) return setError('Write something or attach media.');
    const priceNum = parseFloat(price);
    if (visibility === 'PAY_PER_VIEW' && (isNaN(priceNum) || priceNum < 0.99 || priceNum > 500)) return setError('Pay-per-view price must be between $0.99 and $500.');
    createPost({
      content: content.trim(),
      type: media ? media.type : 'TEXT',
      visibility,
      status,
      isLocked: visibility !== 'PUBLIC',
      price: visibility === 'PAY_PER_VIEW' ? +priceNum.toFixed(2) : undefined,
      currency: visibility === 'PAY_PER_VIEW' ? 'USD' : undefined,
      publishedAt: new Date().toISOString(),
      media: media ? [media] : [],
    });
    setContent(''); setMedia(null); setVisibility('SUBSCRIBERS'); setPrice('4.99');
  };

  return (
    <div id="composer" className="rounded-2xl border border-white/[0.06] bg-[#1A1A1D] p-5">
      <div className="flex gap-3">
        <img src={creator.avatar} alt="" className="h-11 w-11 rounded-full object-cover" />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          maxLength={2000}
          placeholder="Share something with your fans…"
          className="flex-1 resize-none bg-transparent text-[15px] text-white placeholder:text-white/35 focus:outline-none"
        />
      </div>

      {processing && <div className="skeleton mt-4 h-48 rounded-xl" />}
      {media && !processing && (
        <div className="relative mt-4 overflow-hidden rounded-xl">
          <img src={media.url} alt="Upload preview" className="max-h-72 w-full object-cover" />
          {media.type === 'VIDEO' && <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-xs text-white"><VideoIcon className="h-3 w-3" /> Video · {media.durationSeconds}s</span>}
          <button onClick={() => setMedia(null)} className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black" aria-label="Remove media"><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className="mt-5">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Who can see this?</div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {(Object.keys(VISIBILITY_META) as PostVisibility[]).map((v) => {
            const Icon = VIS_ICONS[v];
            return (
              <button
                key={v}
                onClick={() => setVisibility(v)}
                className={`rounded-xl border p-3 text-left transition ${visibility === v ? 'border-violet-500 bg-violet-600/15' : 'border-white/10 hover:border-white/25'}`}
              >
                <Icon className={`h-4 w-4 ${visibility === v ? 'text-violet-300' : 'text-white/50'}`} />
                <div className="mt-2 text-sm font-semibold text-white">{VISIBILITY_META[v].label}</div>
                <div className="text-[11px] text-white/45">{VISIBILITY_META[v].description}</div>
              </button>
            );
          })}
        </div>
        {visibility === 'PAY_PER_VIEW' && (
          <div className="mt-3 flex items-center gap-3">
            <label className="text-sm text-white/60">Unlock price</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50">$</span>
              <input type="number" step="0.01" min="0.99" value={price} onChange={(e) => setPrice(e.target.value)} className="h-10 w-32 rounded-xl border border-white/10 bg-white/[0.04] pl-7 pr-3 text-white focus:border-violet-500/60 focus:outline-none" />
            </div>
            <span className="text-xs text-white/40">You earn {parseFloat(price) > 0 ? `$${(parseFloat(price) * 0.9).toFixed(2)}` : '$0.00'} per unlock</span>
          </div>
        )}
      </div>

      {error && <p className="mt-4 rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
        <input ref={fileRef} type="file" accept={ACCEPTED.join(',')} className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
        <button onClick={() => fileRef.current?.click()} disabled={processing} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-violet-300 hover:bg-violet-500/10">
          {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Upload photo or video
        </button>
        <span className="text-xs text-white/35">{content.length}/2000</span>
        <div className="ml-auto flex gap-2">
          <button onClick={() => submit('DRAFT')} className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/5">Save draft</button>
          <button onClick={() => submit('PUBLISHED')} className="rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-500">Publish</button>
        </div>
      </div>
    </div>
  );
}
