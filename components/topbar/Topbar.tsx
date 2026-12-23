import BrandMark from '@/components/brand/BrandMark';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/config/site';
import { Plus } from 'lucide-react';

export default function Topbar({ onStartOver }: { onStartOver: () => void }) {
  return (
    <header className="flex items-center justify-between p-5">
      <div className="flex items-center gap-2.5">
        <BrandMark className="size-[30px]" />
        <span className="sr-only">{siteConfig.name}</span>
      </div>
      <Button
        variant="ghost"
        onClick={onStartOver}
        className="h-11 text-gray-200 md:h-9"
      >
        <Plus aria-hidden="true" />
        New lookup
      </Button>
    </header>
  );
}
