import NurseDetailsClient from './NurseDetailsClient';

const NurseDetails = ({ params }) => {
  return <NurseDetailsClient nurseId={params.id} />;
};

export default NurseDetails;
