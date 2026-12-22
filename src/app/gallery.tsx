import { onlineManager } from '@tanstack/react-query';
import { Redirect, router, Stack } from 'expo-router';
import { CloudOff, FileText, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Avatar } from '@/components/avatar';
import { Backdrop } from '@/components/backdrop';
import { Button } from '@/components/button';
import { EmergencyBanner } from '@/components/emergency-banner';
import { NewUser } from '@/components/overview/new-user';
import { FilterChips } from '@/components/filter-chips';
import { LanguageSwitch } from '@/components/language-switch';
import { InfoRow, ListGroup, NavRow, OptionRow } from '@/components/list-group';
import { ErrorState, MessageState } from '@/components/message-state';
import { RecordList } from '@/components/record-list';
import { RecordListSkeleton } from '@/components/record-list-skeleton';
import { SearchField } from '@/components/search-field';
import { SectionHeader } from '@/components/section-header';
import { SegmentedControl } from '@/components/segmented-control';
import { ShareCard } from '@/components/share-card';
import { StatusBadge } from '@/components/status-badge';
import { TextField } from '@/components/text-field';
import { UploadSteps } from '@/components/upload/upload-steps';
import { ApiError } from '@/data/errors';
import { useOnline } from '@/data/online';
import { entries, patient, shares } from '@/data/sample';
import type { Entry } from '@/data/types';
import { expireSession } from '@/state/session';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { useUpload } from '@/state/upload';
import { colors, spacing, statusColors, type Status } from '@/theme';

// A state the sample data doesn't have.
const pendingEntry: Entry = {
  id: 'gallery-pending',
  type: 'prescription',
  status: 'pendingReview',
  title: 'Prescription · amlodipine',
  summary: '',
  clinicalDate: '2026-12-02',
  uploadedAt: '2026-12-21T09:00:00Z',
};

/** Developer-only page that shows every shared component. Not reachable in a release build. */
export default function GalleryScreen() {
  const { t } = useT();
  const online = useOnline();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [name, setName] = useState(patient.name);
  const [days, setDays] = useState(7);
  const [ticked, setTicked] = useState(true);

  if (!__DEV__) return <Redirect href="/" />;

  return (
    <View style={styles.page}>
      <Stack.Screen options={{ headerShown: true, title: 'Component gallery' }} />
      <Backdrop />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Group name="LanguageSwitch">
          <View style={styles.wrap}>
            <LanguageSwitch />
          </View>
        </Group>
        <Group name="Button">
          <Button label={t('pt.shareBtn')} icon={Share2} onPress={() => showToast(t('pt.stopped'))} />
          <Button label={t('common.viewAll')} variant="secondary" onPress={() => {}} />
          <Button label={t('pt.stop')} variant="destructive" onPress={() => {}} />
          <Button label={t('pt.uploadTitle')} disabled onPress={() => {}} />
          <Button label={t('pt.step1')} loading onPress={() => {}} />
        </Group>
        <Group name="StatusBadge">
          <View style={styles.wrap}>
            {(Object.keys(statusColors) as Status[]).map((status) => (
              <StatusBadge key={status} status={status} />
            ))}
          </View>
        </Group>
        <Group name="SearchField, FilterChips">
          <SearchField value={query} onChangeText={setQuery} placeholder={t('ov.searchPh')} />
          <FilterChips
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: t('common.all') },
              { value: 'visit', label: t('type.visit') },
              { value: 'prescription', label: t('type.prescription') },
              { value: 'lab', label: t('type.lab') },
              { value: 'upload', label: t('status.patientUpload') },
            ]}
          />
        </Group>
        <Group name="TextField">
          <TextField label={t('pt.purpose')} value={name} onChangeText={setName} />
          <TextField label={t('pt.dob')} placeholder="18/04/1972" error="Example error text" />
        </Group>
        <Group name="SegmentedControl">
          <SegmentedControl
            label={t('pt.duration')}
            value={days}
            onChange={setDays}
            options={[
              { value: 1, label: t('pt.oneDay') },
              { value: 7, label: t('pt.days', { n: 7 }) },
              { value: 30, label: t('pt.days', { n: 30 }) },
            ]}
          />
        </Group>
        <Group name="ListGroup, InfoRow, NavRow, OptionRow">
          <ListGroup title={t('prof.yourRecords')}>
            <InfoRow label={t('pt.patientId')} value={patient.id} />
            <NavRow label={t('pt.clinic')} value={shares[0].clinic.name} onPress={() => {}} />
            <OptionRow
              role="checkbox"
              title={t('share.allReleased')}
              selected={ticked}
              onPress={() => setTicked(!ticked)}
            />
          </ListGroup>
        </Group>
        <Group name="SectionHeader, RecordList">
          <SectionHeader title={t('nav.timeline')} action={{ label: t('common.viewAll'), onPress: () => {} }} />
          <RecordList entries={[pendingEntry, ...entries]} onPressEntry={(entry) => showToast(entry.title)} />
        </Group>
        <Group name="RecordListSkeleton">
          <RecordListSkeleton />
        </Group>
        <Group name="ShareCard">
          {shares.map((share) => (
            <ShareCard key={share.id} share={share} onStop={() => showToast(t('pt.stopped'))} />
          ))}
        </Group>
        <Group name="UploadSteps">
          <UploadSteps
            steps={[
              { label: t('pt.step1'), state: 'done' },
              { label: t('pt.step2'), state: 'active' },
              { label: t('pt.step3'), state: 'todo' },
            ]}
          />
          <UploadSteps steps={[{ label: t('pt.step1'), state: 'failed' }]} />
          <Button
            variant="secondary"
            label="Open the failed upload screen"
            onPress={() => {
              useUpload.setState({
                file: { uri: '', name: 'example.pdf', mimeType: 'application/pdf', size: 2_400_000 },
                status: 'failed',
                step: 0,
              });
              router.dismissTo('/upload');
            }}
          />
        </Group>
        <Group name="NewUser (Overview with no records)">
          <NewUser />
        </Group>
        <Group name="EmergencyBanner">
          <EmergencyBanner />
        </Group>
        <Group name="Avatar">
          <View style={styles.wrap}>
            <Avatar name={patient.name} />
            <Avatar name="Dr. K. Rajapaksha" size={56} />
          </View>
        </Group>
        <Group name="MessageState, ErrorState">
          <MessageState
            icon={FileText}
            title={t('pt.none')}
            message={t('pt.shareDesc')}
            action={{ label: t('pt.shareBtn'), onPress: () => {} }}
          />
          <MessageState icon={CloudOff} tone="neutral" title={t('common.noResults')} />
          <ErrorState error={new ApiError(500, 'REQ-7F3A21')} onRetry={() => {}} />
        </Group>
        <Group name="Shared states">
          <Button
            variant="secondary"
            label={online ? 'Pretend to be offline' : 'Go back online'}
            onPress={() => onlineManager.setOnline(!online)}
          />
          <Button
            variant="secondary"
            label="Open a record that isn’t available"
            onPress={() => router.dismissTo('/record/none', { withAnchor: true })}
          />
          <Button variant="secondary" label="End the session" onPress={expireSession} />
        </Group>
      </ScrollView>
    </View>
  );
}

function Group({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <AppText variant="caption" lang="en" color={colors.slate}>
        {name}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { gap: spacing.xxl, padding: spacing.lg, paddingBottom: 120 },
  group: { gap: spacing.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
});
