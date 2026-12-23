import type { ExtensionResult, StoreName } from '@/types/extension';
import { CircleSlash, TriangleAlert } from 'lucide-react';
import Image from 'next/image';

const STORES: Record<StoreName, { logo: string; tone: string }> = {
  Chrome: {
    logo: '/images/Chrome_Logo.svg',
    tone: 'border-amber-300/40 text-amber-100',
  },
  Edge: {
    logo: '/images/Edge_Logo.svg',
    tone: 'border-sky-400/35 text-sky-100',
  },
};

const BADGE =
  'inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 text-xs whitespace-nowrap';

export default function StoreBadge({ result }: { result: ExtensionResult }) {
  if (result.status === 'found') {
    const { logo, tone } = STORES[result.store];
    return (
      <span className={`${BADGE} ${tone}`}>
        <Image src={logo} alt="" width={14} height={14} />
        {result.store}
      </span>
    );
  }
  if (result.status === 'error') {
    return (
      <span className={`${BADGE} border-orange-300/40 text-orange-100`}>
        <TriangleAlert className="size-3.5" aria-hidden="true" />
        Not checked
      </span>
    );
  }
  return (
    <span className={`${BADGE} border-gray-600 text-gray-300`}>
      <CircleSlash className="size-3.5" aria-hidden="true" />
      Not found
    </span>
  );
}
