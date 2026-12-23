'use client';

import ExtensionInput from '@/components/ExtensionInput';
import ExtensionList from '@/components/ExtensionList';
import ListActions from '@/components/ListActions';
import { siteConfig } from '@/config/site';
import { useExtensionList } from '@/hooks/useExtensionList';

export default function Home() {
  const { items, add, retry, clear } = useExtensionList();

  return (
    <main className="mx-auto w-full max-w-2xl px-5 pt-[14vh] pb-16">
      <h1 className="text-xl font-medium tracking-tight">{siteConfig.name}</h1>
      <ExtensionInput onAdd={add} />
      {items.length > 0 && (
        <>
          <ListActions items={items} onRetry={retry} onClear={clear} />
          <ExtensionList items={items} />
        </>
      )}
    </main>
  );
}
