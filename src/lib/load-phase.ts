/**
 * 一覧がいま何を出すか。DataTable と同じ決まりです: 失敗は中身の代わり、最初の読み込みは形だけ、
 * 読み直しの間は前の中身を残し、空の表示は読み込みが終わってから
 */
export function loadPhase({ loading, failed, isEmpty }: { loading: boolean; failed: boolean; isEmpty: boolean }) {
  if (failed) return "error";
  if (isEmpty) return loading ? "loading" : "empty";
  return loading ? "refreshing" : "ready";
}
