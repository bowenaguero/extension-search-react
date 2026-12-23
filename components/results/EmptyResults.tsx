import Fingerprint from '@/components/extension/Fingerprint';
import { Button } from '@/components/ui/button';

const EXAMPLE_IDS = [
  'aapbdbdomjkkjkaonfhkkikfgjllcleb',
  'gbmgphmejlcoihgedabhgjdkcahacjlj',
  'jldhpllghnbhlbpcmnajkpdmadaolakh',
  'lcbjdhceifofjlpecfpeimnnphbcjgnc',
];

interface EmptyResultsProps {
  onLoadExample: (text: string) => void;
}

export default function EmptyResults({ onLoadExample }: EmptyResultsProps) {
  return (
    <div className="flex max-w-md flex-col items-start gap-5 px-3 py-4 lg:m-auto lg:py-0">
      <div className="flex gap-2">
        {EXAMPLE_IDS.map((id) => (
          <Fingerprint key={id} id={id} className="size-14 lg:size-20" />
        ))}
      </div>
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-balance">
          Every extension ID has its own pattern
        </h2>
        <p className="mt-2 text-pretty text-muted-foreground">
          Add some IDs and they line up here, ready to be matched to a name in
          the Chrome and Edge stores.
        </p>
        <p className="mt-2 text-pretty text-muted-foreground">
          To find an ID, open your browser’s extensions page and turn on
          Developer mode.
        </p>
      </div>
      <Button
        variant="outline"
        className="h-11"
        onClick={() => onLoadExample(EXAMPLE_IDS.join('\n'))}
      >
        Try these four
      </Button>
    </div>
  );
}
