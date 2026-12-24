import IconButton from '@/components/common/IconButton';
import { copyToClipboard } from '@/lib/clipboard';
import {
  describeAccess,
  describeOptionalAccess,
} from '@/lib/extensions/access';
import { cn } from '@/lib/utils';
import type { ReportEntry } from '@/types/extension';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';

/** Whether a row has anything to show when it is opened. */
export const hasDetails = (entry: ReportEntry) =>
  entry.status === 'found' || Boolean(entry.flags ?? entry.machines);

function Fact({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="gap-x-6 @lg:flex">
      <dt className="text-muted-foreground @lg:w-24 @lg:shrink-0">{name}</dt>
      <dd className="min-w-0 flex-1 break-words">{children}</dd>
    </div>
  );
}

function Machines({ names }: { names: string[] }) {
  const copy = async () => {
    if (await copyToClipboard(names.join('\n'))) {
      toast.success('Machine names copied');
    } else {
      toast.error('Could not copy the machine names');
    }
  };

  return (
    <div className="flex items-start gap-2">
      <p className="max-h-40 min-w-0 flex-1 overflow-y-auto font-mono text-[13px] leading-6 break-words">
        {names.join(', ')}
      </p>
      <span className="-my-2 shrink-0">
        <IconButton label="Copy machine names" onClick={copy}>
          <Copy size={16} />
        </IconButton>
      </span>
    </div>
  );
}

export default function ExtensionDetails({ entry }: { entry: ReportEntry }) {
  const found = entry.status === 'found' ? entry : null;
  const access = found && describeAccess(found);
  const optional = found ? describeOptionalAccess(found) : [];

  return (
    <dl className="space-y-3 text-sm">
      {entry.flags && (
        <Fact name="Reported">
          <ul className="space-y-1">
            {entry.flags.map((flag) => (
              <li key={flag.source}>
                {flag.reason}
                <span className="text-muted-foreground">
                  {' by '}
                  {flag.url ? (
                    <a
                      href={flag.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-foreground"
                    >
                      {flag.source}
                    </a>
                  ) : (
                    flag.source
                  )}
                  {flag.date && `, ${flag.date}`}
                </span>
              </li>
            ))}
          </ul>
        </Fact>
      )}
      {entry.machines && (
        <Fact name="Machines">
          <Machines names={entry.machines} />
        </Fact>
      )}
      {entry.status !== 'found' && (
        <Fact name="Store">
          {entry.status === 'not_found' ? 'Not Found' : 'Could not check'}
        </Fact>
      )}
      {found && (
        <Fact name="Can access">
          {access === null ? (
            <span className="text-muted-foreground">The store did not say</span>
          ) : access.length === 0 ? (
            'Nothing sensitive'
          ) : (
            <ul className="space-y-1">
              {access.map(({ text, sensitive }) => (
                <li
                  key={text}
                  className={cn(!sensitive && 'text-muted-foreground')}
                >
                  {text}
                </li>
              ))}
            </ul>
          )}
        </Fact>
      )}
      {optional.length > 0 && (
        <Fact name="Can ask for">
          <ul className="space-y-1 text-muted-foreground">
            {optional.map(({ text }) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </Fact>
      )}
      {found?.developer && <Fact name="Developer">{found.developer}</Fact>}
      {found?.users !== undefined && (
        <Fact name="Users">{found.users.toLocaleString('en-US')}</Fact>
      )}
      {found?.version && <Fact name="Version">{found.version}</Fact>}
      {found?.updated && <Fact name="Updated">{found.updated}</Fact>}
    </dl>
  );
}
