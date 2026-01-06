import './Home.scss';

import { DeviceInfo, ImageGrid } from '../../components';

export const Home: React.FC = () => {
  return (
    <div className='page-container home'>
      <DeviceInfo />
      <ImageGrid />
    </div>
  );
};
