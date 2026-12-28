import RulesModal from '@/components/modals/RulesModal';
import SettingsModal from '@/components/modals/SettingsModal';
import CustomHeardlePageContent from './content';
import CustomHeardleModal from '@/components/modals/CustomHeardleModal';
import { Metadata } from 'next';
import prisma from '@/utils/db';

interface CustomPageProps {
  params: Promise<{ customId: string }>;
}

export async function generateMetadata(props: CustomPageProps): Promise<Metadata> {
  const params = await props.params;
  const customHeardle = await prisma.customHeardle.findUnique({
    where: {
      id: params.customId
    },
    include: {
      user: true
    }
  });

  if (!customHeardle) {
    return {
      title: 'Custom EDEN Heardle'
    };
  }

  return {
    title: `${customHeardle?.user.name}'s Custom EDEN Heardle`
  };
}

export default async function CustomHeardlePage(props: CustomPageProps) {
  const params = await props.params;
  return (
    // https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns#supported-pattern-passing-server-components-to-client-components-as-props
    <CustomHeardlePageContent params={params}>
      <RulesModal />
      <SettingsModal />
      <CustomHeardleModal />
    </CustomHeardlePageContent>
  );
}
