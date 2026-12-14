import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export type ViewMode = "illustration" | "photo";

interface Props {
  mode: ViewMode;
  count: number;
  onChange: (mode: ViewMode) => void;
}

export default function VisualSwitch({ mode, count, onChange }: Props) {
  return (
    <ToggleGroup
      value={[mode]}
      onValueChange={([next]) => {
        if (next === "illustration" || next === "photo") onChange(next);
      }}
      aria-label="画面切换"
      spacing={1}
      className="rounded-full border border-border bg-background p-0.5"
    >
      {(["illustration", "photo"] as const).map((value) => (
        <ToggleGroupItem
          key={value}
          value={value}
          size="sm"
          className="h-8 rounded-full px-3 font-sans text-caption text-muted-foreground transition-colors duration-150 hover:bg-transparent hover:text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground data-[pressed]:bg-primary data-[pressed]:text-primary-foreground"
        >
          {value === "illustration" ? "AI 白描" : `实拍 ${count} 张`}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
