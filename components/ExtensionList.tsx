import type { ExtensionItem } from '@/hooks/useExtensionList';
import type { StoreName } from '@/types/extension';
import Image from 'next/image';

const STORE_LOGOS: Record<StoreName, string> = {
  Chrome: '/images/Chrome_Logo.svg',
  Edge: '/images/Edge_Logo.svg',
};

const UNNAMED = {
  loading: 'Looking up…',
  not_found: 'Not listed',
  error: 'Couldn’t check',
};

function Name({ item }: { item: ExtensionItem }) {
  if (item.status !== 'found') {
    return <span className="text-quiet">{UNNAMED[item.status]}</span>;
  }
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="underline-offset-4 hover:underline"
    >
      {item.title}
    </a>
  );
}

export default function ExtensionList({ items }: { items: ExtensionItem[] }) {
  return (
    <ul aria-label="Extensions" className="mt-4">
      {items.map((item) => (
        <li
          key={item.id}
          className="grid grid-cols-[1rem_minmax(0,1fr)] items-baseline gap-x-3 py-2.5 sm:grid-cols-[1rem_minmax(0,1fr)_auto]"
        >
          {item.status === 'found' ? (
            <Image
              src={STORE_LOGOS[item.store]}
              alt={item.store}
              width={16}
              height={16}
              className="translate-y-0.5"
            />
          ) : (
            <span />
          )}
          <Name item={item} />
          <span className="col-start-2 truncate font-mono text-xs text-quiet sm:col-start-3">
            {item.id}
          </span>
        </li>
      ))}
    </ul>
  );
}
