import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { ExtensionResult, StoreName } from '@/types/extension';
import { CircleAlert, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const STORE_LOGOS: Record<StoreName, string> = {
  Chrome: '/images/Chrome_Logo.svg',
  Edge: '/images/Edge_Logo.svg',
};

const MISSING = {
  not_found: { Icon: X, text: 'Not Found', color: 'text-destructive' },
  error: {
    Icon: CircleAlert,
    text: 'Could not check',
    color: 'text-amber-700 dark:text-amber-400',
  },
};

// Beside the name when the panel has room for both, below it otherwise.
const ID_CLASS = 'font-mono text-[13px] break-all @lg:w-68 @lg:shrink-0';

function StoreLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn('text-primary hover:underline', className)}
    >
      {children}
    </Link>
  );
}

function ResultRow({ result }: { result: ExtensionResult }) {
  if (result.status === 'found') {
    return (
      <Row
        icon={
          <Image
            src={STORE_LOGOS[result.store]}
            alt={result.store}
            height={20}
            width={20}
          />
        }
        id={
          <StoreLink
            href={result.url}
            className={cn(ID_CLASS, 'text-muted-foreground @lg:text-primary')}
          >
            {result.id}
          </StoreLink>
        }
        name={
          <StoreLink href={result.url} className="min-w-0 break-words">
            {result.title}
          </StoreLink>
        }
      />
    );
  }

  const { Icon, text, color } = MISSING[result.status];
  return (
    <Row
      className={color}
      icon={<Icon className="size-5" aria-hidden />}
      id={<span className={ID_CLASS}>{result.id}</span>}
      name={<span>{text}</span>}
    />
  );
}

interface RowProps {
  icon: React.ReactNode;
  id: React.ReactNode;
  name: React.ReactNode;
  className?: string;
}

function Row({ icon, id, name, className }: RowProps) {
  return (
    <TableRow className={className}>
      <TableCell className="w-14 py-3 pl-5 @lg:w-18 @lg:pl-8">{icon}</TableCell>
      <TableCell className="py-3 pr-5">
        <div className="flex flex-col-reverse items-start gap-x-6 gap-y-0.5 @lg:flex-row @lg:items-center">
          {id}
          {name}
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function ResultsTable({
  results,
}: {
  results: ExtensionResult[];
}) {
  return (
    <div className="@container">
      <Table>
        <TableBody>
          {results.map((result) => (
            <ResultRow key={result.id} result={result} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
