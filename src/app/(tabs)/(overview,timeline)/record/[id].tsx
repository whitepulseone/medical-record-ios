import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';

import { ErrorState, LoadingState } from '@/components/message-state';
import { RecordDetails } from '@/components/record/record-details';
import { RecordUnavailable } from '@/components/record/record-unavailable';
import { SubPage } from '@/components/sub-page';
import { repository } from '@/data/repository';

export default function RecordScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const record = useQuery({ queryKey: ['record', id], queryFn: () => repository.getRecord(id) });
  return (
    <SubPage aboveTabBar>
      {record.isPending ? <LoadingState /> : null}
      {record.isError ? <ErrorState error={record.error} onRetry={() => record.refetch()} /> : null}
      {record.data === null ? <RecordUnavailable id={id} /> : null}
      {record.data ? <RecordDetails entry={record.data} /> : null}
    </SubPage>
  );
}
