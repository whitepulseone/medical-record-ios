import { router, useLocalSearchParams } from 'expo-router';

import { ListGroup, OptionRow } from '@/components/list-group';
import { SubPage } from '@/components/sub-page';
import { useT } from '@/state/settings';

const PERIODS = [null, 12, 6, 3];

export default function ExportPeriodScreen() {
  const { t } = useT();
  const params = useLocalSearchParams<{ months?: string }>();
  const current = Number(params.months) || null;
  return (
    <SubPage aboveTabBar>
      <ListGroup>
        {PERIODS.map((months) => (
          <OptionRow
            key={months}
            role="radio"
            title={months ? t('export.lastMonths', { n: months }) : t('export.allTime')}
            selected={months === current}
            onPress={() =>
              router.dismissTo({
                pathname: '/profile/export',
                params: { months: months ? String(months) : undefined },
              })
            }
          />
        ))}
      </ListGroup>
    </SubPage>
  );
}
