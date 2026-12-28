import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { Download, FileText } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { IconTile } from '@/components/icon-tile';
import { InfoRow, ListGroup, NavRow, OptionRow } from '@/components/list-group';
import { SubPage } from '@/components/sub-page';
import { NothingToExportError } from '@/data/errors';
import { repository } from '@/data/repository';
import type { ExportSection } from '@/data/types';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, spacing } from '@/theme';

const SECTIONS: ExportSection[] = ['visit', 'prescription', 'lab', 'document', 'upload'];

export default function ExportScreen() {
  const { t } = useT();
  // Set by the period page. Missing means all time.
  const params = useLocalSearchParams<{ months?: string }>();
  const months = Number(params.months) || null;
  const [sections, setSections] = useState<ExportSection[]>(['visit', 'prescription', 'lab', 'document']);
  const queryClient = useQueryClient();
  const create = useMutation({
    mutationFn: repository.createExport,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['exports'] }),
  });

  const toggle = (section: ExportSection) =>
    setSections(sections.includes(section) ? sections.filter((s) => s !== section) : [...sections, section]);

  const submit = () =>
    create.mutate(
      { sections, months },
      {
        onSuccess: () => {
          router.back();
          showToast(t('export.started'));
        },
      },
    );

  return (
    <SubPage aboveTabBar>
      <AppCard style={styles.intro}>
        <IconTile icon={FileText} size={44} />
        <View style={styles.introText}>
          <AppText variant="headline">{t('export.heading')}</AppText>
          <AppText color={colors.slate}>{t('export.desc')}</AppText>
        </View>
      </AppCard>
      <ListGroup title={t('export.include')}>
        {SECTIONS.map((section) => (
          <OptionRow
            key={section}
            role="checkbox"
            title={t(`export.${section}`)}
            selected={sections.includes(section)}
            onPress={() => toggle(section)}
          />
        ))}
      </ListGroup>
      <View style={styles.dates}>
        <ListGroup title={t('export.dates')}>
          <NavRow
            label={t('export.period')}
            value={months ? t('export.lastMonths', { n: months }) : t('export.allTime')}
            onPress={() => router.push({ pathname: '/profile/export-period', params: { months: params.months } })}
          />
        </ListGroup>
        <AppText variant="label" color={colors.slate} style={styles.note}>
          {t('export.note')}
        </AppText>
      </View>
      <ReadyExports />
      <View style={styles.footer}>
        {create.isError ? (
          <AppText variant="label" color={colors.dangerText} accessibilityRole="alert" style={styles.centred}>
            {t(create.error instanceof NothingToExportError ? 'export.nothing' : 'common.error')}
          </AppText>
        ) : null}
        <Button
          label={t('export.create')}
          icon={Download}
          onPress={submit}
          loading={create.isPending}
          disabled={sections.length === 0}
        />
      </View>
    </SubPage>
  );
}

const EXPORTS_SHOWN = 3;
const CHECK_AGAIN_MS = 5000;

/** The latest PDFs, to open. Shows nothing until there is one. */
function ReadyExports() {
  const { t, date } = useT();
  const exports = useQuery({
    queryKey: ['exports'],
    queryFn: repository.getExports,
    refetchInterval: ({ state }) => (state.data?.some(({ status }) => status === 'preparing') ? CHECK_AGAIN_MS : false),
  });
  const open = useMutation({
    mutationFn: async (id: string) => openBrowserAsync(await repository.getExportLink(id)),
    onError: () => showToast(t('common.error')),
  });
  if (!exports.data?.length) return null;
  return (
    <ListGroup title={t('export.yours')}>
      {exports.data.slice(0, EXPORTS_SHOWN).map(({ id, status, createdAt }) =>
        status === 'ready' ? (
          <NavRow key={id} icon={FileText} label={date(createdAt)} value={t('export.open')} onPress={() => open.mutate(id)} />
        ) : (
          <InfoRow
            key={id}
            label={date(createdAt)}
            value={t(status === 'preparing' ? 'export.preparing' : 'export.failed')}
          />
        ),
      )}
    </ListGroup>
  );
}

const styles = StyleSheet.create({
  intro: { flexDirection: 'row', gap: 14 },
  introText: { flex: 1, gap: spacing.xs },
  dates: { gap: spacing.sm },
  note: { paddingHorizontal: spacing.lg },
  footer: { marginTop: 'auto', gap: spacing.md },
  centred: { textAlign: 'center' },
});
