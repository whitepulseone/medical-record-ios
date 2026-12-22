import { router } from 'expo-router';

import { ListGroup, OptionRow } from '@/components/list-group';
import { SubPage } from '@/components/sub-page';
import { useNewShare } from '@/state/new-share';

export default function ChooseClinicScreen() {
  const { clinics, clinic, setClinic } = useNewShare();
  return (
    <SubPage>
      <ListGroup>
        {clinics.map((option) => (
          <OptionRow
            key={option.id}
            role="radio"
            title={option.name}
            titleLang="en"
            subtitle={option.city}
            selected={option.id === clinic.id}
            onPress={() => {
              setClinic(option);
              router.back();
            }}
          />
        ))}
      </ListGroup>
    </SubPage>
  );
}
