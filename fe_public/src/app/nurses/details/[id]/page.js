import NurseDetailsClient from './NurseDetailsClient';
import { userAPI } from '../../../../services/api';

// Generate static params for all nurse IDs
export async function generateStaticParams() {
  try {
    // Use the public API endpoint that doesn't require authentication
    const response = await userAPI.getAllNurses();
    const nurses = response.nurses || response || [];
    
    // Return array of params for each nurse
    return nurses.map((nurse) => ({
      id: nurse._id,
    }));
  } catch (error) {
    console.error('Error fetching nurses for static generation:', error);
    // Return empty array if API fails during build
    return [];
  }
}

const NurseDetails = ({ params }) => {
  return <NurseDetailsClient nurseId={params.id} />;
};

export default NurseDetails;
