import type { AltarMark } from "@/lib/altar-stage";
import { cn } from "@/lib/utils";
import {
  AltarMemberFigure,
  GroupPlateFigure,
  type StageIllustration,
} from "./AltarFigure";
import type { StageMember } from "./AltarStage";

/** 按明确左中右顺序站立的佛坛。 */
export function OrderedAltar({
  orderedMembers,
  showMarks,
  compactPlaque = false,
}: {
  orderedMembers: StageMember[];
  showMarks: boolean;
  compactPlaque?: boolean;
}) {
  const isTriple = orderedMembers.length === 3;

  return (
    <div className="mt-4">
      {isTriple ? (
        <div className="grid grid-cols-3 text-center font-sans text-label text-muted-foreground">
          <span>观者左侧</span>
          <span className="border-x border-border">居中</span>
          <span>观者右侧</span>
        </div>
      ) : (
        <p className="text-center font-sans text-label text-muted-foreground">
          观者视角，从左到右
        </p>
      )}

      {/* 坛基线：各成员容器带 viewTransitionName 与 bg-background，换位动画时不露纸底框。 */}
      <div
        className="mt-3 grid items-end gap-2 border-b border-foreground px-1 sm:gap-5 sm:px-3"
        style={{
          gridTemplateColumns: `repeat(${orderedMembers.length}, minmax(0, 1fr))`,
        }}
      >
        {orderedMembers.map((member) => (
          <div
            key={member.name}
            className="flex flex-col items-center bg-background"
            style={{ viewTransitionName: member.slotKey }}
          >
            <AltarMemberFigure
              name={member.name}
              illustration={member.illustration}
              half={member.half}
              mark={member.primaryMark}
              showMarks={showMarks}
              size={compactPlaque ? "plaque" : "stage"}
            />
          </div>
        ))}
      </div>

      <div
        className="mt-2.5 grid gap-2 px-1 sm:gap-5 sm:px-3"
        style={{
          gridTemplateColumns: `repeat(${orderedMembers.length}, minmax(0, 1fr))`,
        }}
      >
        {orderedMembers.map((member) => (
          <div
            key={member.name}
            className="flex flex-col items-center text-center"
          >
            {!compactPlaque && (
              <span className="font-serif text-body font-semibold tracking-[0.14em] text-foreground [writing-mode:vertical-rl]">
                {member.name}
              </span>
            )}
            <p
              className={cn(
                "line-clamp-2 max-w-[14rem] font-sans text-caption text-muted-foreground",
                !compactPlaque && "mt-1.5",
              )}
            >
              {member.tell}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 只定中尊、两侧待核的佛坛：中尊居中，两侧收进浅虚线框，不硬排左右。 */
export function CenterAltar({
  centerMember,
  flankMembers,
  showMarks,
}: {
  centerMember: StageMember;
  flankMembers: StageMember[];
  showMarks: boolean;
}) {
  return (
    <div className="mt-4">
      <p className="text-center font-sans text-label text-muted-foreground">
        观者视角 · 中尊居中
      </p>

      <div className="mx-auto mt-3 flex max-w-md flex-col items-center">
        <div className="flex w-full justify-center border-b border-foreground px-4">
          <div className="bg-background">
            <AltarMemberFigure
              name={centerMember.name}
              illustration={centerMember.illustration}
              half={centerMember.half}
              mark={centerMember.primaryMark}
              showMarks={showMarks}
              size="medium"
            />
          </div>
        </div>
        <div className="mt-2 flex flex-col items-center text-center">
          <span className="font-serif text-body font-semibold tracking-[0.14em] text-foreground">
            {centerMember.name}
          </span>
          <p className="mt-0.5 line-clamp-2 max-w-[18rem] font-sans text-caption text-muted-foreground">
            {centerMember.tell}
          </p>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-xl border border-dashed border-border bg-background px-4 pt-2.5 pb-3.5">
        <p className="text-center font-sans text-caption text-muted-foreground">
          两侧左右待核
        </p>
        <div
          className={cn(
            "mt-2.5 grid items-end gap-4 border-b border-border px-2",
            flankMembers.length === 2 ? "grid-cols-2" : "grid-cols-1",
          )}
        >
          {flankMembers.map((member) => (
            <div
              key={member.name}
              className="flex justify-center bg-background"
            >
              <AltarMemberFigure
                name={member.name}
                illustration={member.illustration}
                half={member.half}
                mark={member.primaryMark}
                showMarks={showMarks}
                size="compact"
              />
            </div>
          ))}
        </div>
        <div
          className={cn(
            "mt-2 grid gap-4 px-2",
            flankMembers.length === 2 ? "grid-cols-2" : "grid-cols-1",
          )}
        >
          {flankMembers.map((member) => (
            <div
              key={member.name}
              className="flex flex-col items-center text-center"
            >
              <span className="font-serif text-label font-semibold tracking-[0.08em] text-foreground">
                {member.name}
              </span>
              <p className="mt-0.5 line-clamp-2 max-w-[14rem] font-sans text-caption text-muted-foreground">
                {member.tell}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** arrangements 为空的群像舞台（如四大天王）：整幅群像加成员逐行口诀。 */
export function UnorderedGroupStage({
  illustration,
  marks,
  members,
  showMarks,
}: {
  illustration?: StageIllustration;
  marks: AltarMark[];
  members: StageMember[];
  showMarks: boolean;
}) {
  return (
    <>
      {illustration && (
        <div className="mt-6 flex justify-center border-b border-foreground pb-2">
          <GroupPlateFigure
            illustration={illustration}
            marks={marks}
            showMarks={showMarks}
          />
        </div>
      )}

      <ul className="mt-6 divide-y divide-border border-b border-border">
        {members.map((member) => (
          <li
            key={member.name}
            className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-4"
          >
            <span className="shrink-0 font-serif text-body font-semibold text-foreground sm:w-28">
              {member.name}
            </span>
            <span className="font-sans text-label text-muted-foreground">
              {member.tell}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
