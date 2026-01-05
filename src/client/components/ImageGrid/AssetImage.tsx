import axios from 'axios';
import { type FC, useEffect, useState } from 'react';

import Placeholder from '../../assets/placeholder.png';

interface IProps {
  deviceId: string;
  assetId: string;
  onClick?: () => void;
}

export const AssetImage: FC<IProps> = ({ deviceId, assetId, onClick }) => {
  const [image, setImage] = useState<string>(Placeholder);

  useEffect(() => {
    axios
      .get(`/api/immich/assets/${deviceId}/${assetId}`, {
        responseType: 'blob',
      })
      .then((response) => {
        setImage(URL.createObjectURL(response.data));
      })
      .catch(() => {
        setImage(Placeholder);
      });
  }, [deviceId, assetId]);

  return (
    <div className='asset-image-container' onClick={onClick}>
      <img src={image} />
    </div>
  );
};
