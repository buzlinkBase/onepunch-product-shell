import type { RecordSlug } from "../../constants/record-kinds.const";
import { useRecordChoice } from "../../hooks/use-master-record-queries";

interface Props {
  slug: RecordSlug;
  id: string | null;
}

/** The name behind an id in a list (an item's category). */
export function RecordName({ slug, id }: Props) {
  const { data } = useRecordChoice(slug, id);
  return <>{data?.name ?? "—"}</>;
}
